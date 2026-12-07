'use client'
import { Fragment, useMemo, useState } from 'react'
import type { Attribution, Lead, TrackEvent } from '@/lib/leads'

const DAY_MS = 24 * 60 * 60 * 1000
const RETENTION_DAYS = 30

function channelOf(a?: Attribution): string {
  if (!a) return 'Direct'
  if (a.gclid || a.gbraid || a.wbraid || a.gadSource) return 'Google Ads'
  if (a.fbclid) return 'Meta Ads'
  if (a.msclkid) return 'Microsoft Ads'
  if (a.ttclid) return 'TikTok Ads'
  if (a.utmSource) return a.utmMedium ? `${a.utmSource} / ${a.utmMedium}` : a.utmSource
  if (a.referrer) {
    try {
      return `Referral (${new URL(a.referrer).hostname})`
    } catch {
      return 'Referral'
    }
  }
  return 'Direct'
}

function isPaid(a?: Attribution): boolean {
  if (!a) return false
  return Boolean(a.gclid || a.gbraid || a.wbraid || a.gadSource || a.fbclid || a.msclkid || a.ttclid || a.utmSource)
}

function fmtDate(iso: string) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

function daysLeft(iso: string) {
  const ageDays = Math.floor((Date.now() - Date.parse(iso)) / DAY_MS)
  return Math.max(0, RETENTION_DAYS - ageDays)
}

export default function LeadsPanel({
  leads,
  events,
  storageMode,
  onChange,
}: {
  leads: Lead[]
  events: TrackEvent[]
  storageMode: 'kv' | 'ephemeral' | 'disk'
  onChange: (nextLeads: Lead[], nextEvents: TrackEvent[]) => void
}) {
  const [search, setSearch] = useState('')
  const [channelFilter, setChannelFilter] = useState('all')
  const [serviceFilter, setServiceFilter] = useState('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState('')

  const refresh = async () => {
    setBusy('refresh')
    setNotice('')
    try {
      const res = await fetch('/api/admin/leads', { cache: 'no-store' })
      if (!res.ok) throw new Error()
      const data = await res.json()
      onChange(data.leads || [], data.events || [])
      const prunedTotal = (data.pruned?.leads || 0) + (data.pruned?.events || 0)
      setNotice(prunedTotal > 0 ? `Refreshed. Auto-removed ${prunedTotal} expired (>30d) record(s).` : 'Refreshed.')
    } catch {
      setNotice('Could not refresh leads.')
    } finally {
      setBusy('')
    }
  }

  const removeLead = async (id: string) => {
    if (!window.confirm('Delete this lead permanently?')) return
    setBusy(id)
    try {
      const res = await fetch(`/api/admin/leads?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      if (res.ok) {
        const data = await res.json()
        onChange(data.leads || [], events)
        setNotice('Lead deleted.')
      }
    } finally {
      setBusy('')
    }
  }

  const clearScope = async (scope: 'all_leads' | 'all_events', msg: string) => {
    if (!window.confirm(msg)) return
    setBusy(scope)
    try {
      const res = await fetch(`/api/admin/leads?scope=${scope}`, { method: 'DELETE' })
      if (res.ok) {
        const data = await res.json()
        onChange(scope === 'all_leads' ? data.leads || [] : leads, scope === 'all_events' ? data.events || [] : events)
        setNotice(scope === 'all_leads' ? 'All leads cleared.' : 'Ad click logs cleared.')
      }
    } finally {
      setBusy('')
    }
  }

  const stats = useMemo(() => {
    let pageViews = 0
    let paidVisits = 0
    let phoneClicks = 0
    let ctaClicks = 0
    let formStarts = 0
    const placements = new Map<string, { phone: number; cta: number }>()
    const campaigns = new Map<string, { channel: string; campaign: string; visits: number; phone: number; cta: number; leads: number }>()

    const ensureCamp = (a?: Attribution) => {
      const channel = channelOf(a)
      const campaign = a?.utmCampaign || '(none)'
      const key = `${channel}::${campaign}`
      let row = campaigns.get(key)
      if (!row) {
        row = { channel, campaign, visits: 0, phone: 0, cta: 0, leads: 0 }
        campaigns.set(key, row)
      }
      return row
    }

    for (const e of events) {
      const camp = ensureCamp(e.attribution)
      if (e.type === 'page_view') {
        pageViews++
        camp.visits++
        if (isPaid(e.attribution)) paidVisits++
      } else if (e.type === 'phone_click') {
        phoneClicks++
        camp.phone++
        const loc = e.location || 'unknown'
        const p = placements.get(loc) || { phone: 0, cta: 0 }
        p.phone++
        placements.set(loc, p)
      } else if (e.type === 'cta_click') {
        ctaClicks++
        camp.cta++
        const loc = e.location || 'unknown'
        const p = placements.get(loc) || { phone: 0, cta: 0 }
        p.cta++
        placements.set(loc, p)
      } else if (e.type === 'form_start') {
        formStarts++
      }
    }

    for (const l of leads) {
      ensureCamp(l.attribution).leads++
    }

    const campaignRows = Array.from(campaigns.values()).sort((a, b) => (b.leads - a.leads) || (b.visits - a.visits)).slice(0, 12)
    const placementRows = Array.from(placements.entries())
      .map(([location, counts]) => ({ location, ...counts, total: counts.phone + counts.cta }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10)

    const convRate = pageViews > 0 ? ((leads.length / pageViews) * 100).toFixed(1) : '0.0'
    return { pageViews, paidVisits, phoneClicks, ctaClicks, formStarts, convRate, campaignRows, placementRows }
  }, [events, leads])

  const services = useMemo(() => Array.from(new Set(leads.map((l) => l.service).filter(Boolean))).sort(), [leads])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return leads.filter((l) => {
      const ch = channelOf(l.attribution)
      if (channelFilter === 'paid' && !isPaid(l.attribution)) return false
      if (channelFilter === 'google' && ch !== 'Google Ads') return false
      if (channelFilter === 'meta' && ch !== 'Meta Ads') return false
      if (channelFilter === 'microsoft' && ch !== 'Microsoft Ads') return false
      if (channelFilter === 'direct' && isPaid(l.attribution)) return false
      if (serviceFilter !== 'all' && l.service !== serviceFilter) return false
      if (!q) return true
      const hay = [
        l.name, l.phone, l.email, l.city, l.service, l.message, ch,
        l.attribution?.utmSource, l.attribution?.utmCampaign, l.attribution?.utmTerm,
        l.attribution?.gclid, l.attribution?.fbclid, l.attribution?.msclkid,
      ].join(' ').toLowerCase()
      return hay.includes(q)
    })
  }, [leads, search, channelFilter, serviceFilter])

  return (
    <div className="space-y-6">
      {/* Retention & Actions */}
      <div className="bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 border-l-4 border-[#F28C28]">
        <div>
          <h2 className="text-lg font-black font-heading text-[#060E09]">Leads &amp; Ad Tracking</h2>
          <p className="text-xs text-gray-600 mt-0.5">
            {storageMode === 'kv'
              ? 'Stored in persistent Redis/KV storage.'
              : 'Stored in JSON (`data/leads.json` & `data/events.json`).'}{' '}
            Records older than {RETENTION_DAYS} days are automatically deleted.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={refresh} disabled={busy === 'refresh'} className="border border-gray-300 bg-white px-3 py-2 text-xs font-bold hover:border-[#F28C28]">
            {busy === 'refresh' ? 'Refreshing...' : 'Refresh'}
          </button>
          <a href="/api/admin/leads?format=csv&type=leads" className="bg-[#173F2B] text-white px-4 py-2 text-xs font-bold hover:bg-[#102D20]">
            Download Leads CSV
          </a>
          <a href="/api/admin/leads?format=csv&type=events" className="border border-[#173F2B] text-[#173F2B] bg-white px-3 py-2 text-xs font-bold hover:bg-[#173F2B] hover:text-white">
            Download Clicks CSV
          </a>
        </div>
      </div>

      {storageMode === 'ephemeral' && (
        <div role="alert" className="bg-amber-50 border border-amber-300 text-amber-950 p-4 text-xs leading-relaxed">
          <strong>Vercel Serverless Notice:</strong> Vercel does not share <code>/tmp</code> between <code>/api/contact</code> and <code>/admin</code>, so leads submitted on Vercel won&apos;t appear here until persistent storage is connected.
          In your Vercel Dashboard, go to <strong>Storage → Create Database → Upstash Redis</strong> and connect it to this project (auto-sets <code>KV_REST_API_URL</code> / <code>UPSTASH_REDIS_REST_URL</code>), then redeploy.
        </div>
      )}

      {notice && <p role="status" className="text-xs font-semibold text-[#173F2B] bg-white px-4 py-2 border border-gray-200">{notice}</p>}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 border-t-4 border-[#F28C28]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Captured Leads (30d)</div>
          <div className="text-3xl font-black font-heading text-[#060E09] mt-1">{leads.length}</div>
          <div className="text-xs text-gray-500 mt-1">{stats.convRate}% visit-to-lead rate</div>
        </div>
        <div className="bg-white p-4 border-t-4 border-[#173F2B]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Tracked Visits</div>
          <div className="text-3xl font-black font-heading text-[#060E09] mt-1">{stats.pageViews}</div>
          <div className="text-xs text-gray-500 mt-1">{stats.paidVisits} from UTM / Ad Click IDs</div>
        </div>
        <div className="bg-white p-4 border-t-4 border-[#173F2B]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Phone Call Clicks</div>
          <div className="text-3xl font-black font-heading text-[#060E09] mt-1">{stats.phoneClicks}</div>
          <div className="text-xs text-gray-500 mt-1">All `tel:` buttons tracked</div>
        </div>
        <div className="bg-white p-4 border-t-4 border-[#173F2B]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">CTA &amp; Form Starts</div>
          <div className="text-3xl font-black font-heading text-[#060E09] mt-1">{stats.ctaClicks}</div>
          <div className="text-xs text-gray-500 mt-1">{stats.formStarts} started estimate form</div>
        </div>
      </div>

      {/* Campaign & Click Placement Breakdowns */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white p-4 sm:p-5 overflow-x-auto">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-[#060E09]">Ad Channel &amp; Campaign Performance</h3>
            {events.length > 0 && (
              <button type="button" onClick={() => clearScope('all_events', 'Clear all tracked click/visit logs?')} className="text-xs text-red-600 font-semibold hover:underline">
                Clear click logs
              </button>
            )}
          </div>
          {stats.campaignRows.length === 0 ? (
            <p className="text-sm text-gray-500 py-4">No ad visits or clicks recorded yet.</p>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 uppercase">
                  <th className="py-2 pr-3">Channel</th>
                  <th className="py-2 pr-3">Campaign</th>
                  <th className="py-2 px-2 text-right">Visits</th>
                  <th className="py-2 px-2 text-right">Calls</th>
                  <th className="py-2 px-2 text-right">CTAs</th>
                  <th className="py-2 pl-2 text-right">Leads</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats.campaignRows.map((r) => (
                  <tr key={`${r.channel}-${r.campaign}`}>
                    <td className="py-2 pr-3 font-semibold text-[#060E09]">{r.channel}</td>
                    <td className="py-2 pr-3 text-gray-600">{r.campaign}</td>
                    <td className="py-2 px-2 text-right tabular-nums">{r.visits}</td>
                    <td className="py-2 px-2 text-right tabular-nums">{r.phone}</td>
                    <td className="py-2 px-2 text-right tabular-nums">{r.cta}</td>
                    <td className="py-2 pl-2 text-right font-bold text-[#173F2B] tabular-nums">{r.leads}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-white p-4 sm:p-5 overflow-x-auto">
          <h3 className="text-sm font-black uppercase tracking-wider text-[#060E09] mb-3">Clicks by Button Placement</h3>
          {stats.placementRows.length === 0 ? (
            <p className="text-sm text-gray-500 py-4">No button clicks tracked yet.</p>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 uppercase">
                  <th className="py-2 pr-3">Location</th>
                  <th className="py-2 px-2 text-right">Call</th>
                  <th className="py-2 pl-2 text-right">CTA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats.placementRows.map((p) => (
                  <tr key={p.location}>
                    <td className="py-2 pr-3 font-medium text-[#060E09]">{p.location}</td>
                    <td className="py-2 px-2 text-right tabular-nums">{p.phone}</td>
                    <td className="py-2 pl-2 text-right tabular-nums">{p.cta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, city, campaign, GCLID..."
            className="flex-1 min-w-[220px] border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-[#F28C28]"
          />
          <select value={channelFilter} onChange={(e) => setChannelFilter(e.target.value)} className="border border-gray-300 bg-white px-3 py-2 text-sm">
            <option value="all">All Channels</option>
            <option value="paid">All Paid / UTM</option>
            <option value="google">Google Ads</option>
            <option value="meta">Meta Ads</option>
            <option value="microsoft">Microsoft Ads</option>
            <option value="direct">Direct / Organic</option>
          </select>
          <select value={serviceFilter} onChange={(e) => setServiceFilter(e.target.value)} className="border border-gray-300 bg-white px-3 py-2 text-sm">
            <option value="all">All Services</option>
            {services.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {leads.length > 0 && (
            <button
              type="button"
              onClick={() => clearScope('all_leads', 'Delete ALL captured leads from data/leads.json? Export CSV first if needed.')}
              className="border border-red-200 text-red-600 px-3 py-2 text-xs font-bold hover:bg-red-50"
            >
              Clear All Leads
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-gray-500 py-8 text-center">
            {leads.length === 0 ? 'No form leads captured yet.' : 'No leads match your current filter.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b-2 border-gray-200 text-xs uppercase text-gray-500">
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 pr-3">Contact</th>
                  <th className="py-2.5 pr-3">City / Service</th>
                  <th className="py-2.5 pr-3">Project Message</th>
                  <th className="py-2.5 pr-3">Ad Attribution</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 align-top">
                {filtered.map((l) => {
                  const ch = channelOf(l.attribution)
                  const open = expandedId === l.id
                  const a = l.attribution
                  return (
                    <Fragment key={l.id}>
                      <tr className="hover:bg-gray-50">
                        <td className="py-3 pr-3 whitespace-nowrap text-xs">
                          <div className="font-semibold text-[#060E09]">{fmtDate(l.createdAt)}</div>
                          <div className="text-gray-400 mt-0.5">{daysLeft(l.createdAt)}d left</div>
                        </td>
                        <td className="py-3 pr-3">
                          <div className="font-bold text-[#060E09]">{l.name}</div>
                          <a href={`tel:${l.phone.replace(/[^\d+]/g, '')}`} className="text-xs font-semibold text-[#F28C28] hover:underline block">{l.phone}</a>
                          {l.email && <div className="text-xs text-gray-500 truncate max-w-[180px]">{l.email}</div>}
                        </td>
                        <td className="py-3 pr-3">
                          <div className="font-semibold text-xs text-[#060E09]">{l.city}</div>
                          <span className="inline-block mt-1 bg-[#F4F1E8] text-[#173F2B] text-[11px] font-bold px-2 py-0.5">{l.service}</span>
                        </td>
                        <td className="py-3 pr-3 max-w-xs">
                          <p className={`text-xs line-clamp-2 whitespace-pre-line ${l.message ? 'text-gray-700' : 'text-gray-400 italic'}`}>
                            {l.message || 'No description provided'}
                          </p>
                          <button type="button" onClick={() => setExpandedId(open ? null : l.id)} className="text-[11px] font-bold text-[#173F2B] underline mt-1">
                            {open ? 'Hide details' : 'View details'}
                          </button>
                        </td>
                        <td className="py-3 pr-3 text-xs">
                          <span className={`inline-block font-bold px-2 py-0.5 text-[11px] ${isPaid(a) ? 'bg-[#173F2B] text-white' : 'bg-gray-100 text-gray-700'}`}>
                            {ch}
                          </span>
                          {a?.utmCampaign && <div className="text-gray-700 mt-1 truncate max-w-[160px]" title={a.utmCampaign}>Camp: {a.utmCampaign}</div>}
                          {a?.utmTerm && <div className="text-gray-500 truncate max-w-[160px]" title={a.utmTerm}>Term: {a.utmTerm}</div>}
                          {a?.device && <div className="text-gray-400 uppercase text-[10px] mt-0.5">{a.device}</div>}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            disabled={busy === l.id}
                            onClick={() => removeLead(l.id)}
                            className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-40"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                      {open && (
                        <tr className="bg-[#FAF8F4]">
                          <td colSpan={6} className="p-4 text-xs space-y-2">
                            <div><span className="font-bold">Full message:</span> <span className="whitespace-pre-line text-gray-800">{l.message || '—'}</span></div>
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-2 border-t border-gray-200 text-gray-600">
                              <div><strong>UTM Source:</strong> {a?.utmSource || '—'}</div>
                              <div><strong>UTM Medium:</strong> {a?.utmMedium || '—'}</div>
                              <div><strong>UTM Campaign:</strong> {a?.utmCampaign || '—'}</div>
                              <div><strong>UTM Term:</strong> {a?.utmTerm || '—'}</div>
                              <div><strong>UTM Content:</strong> {a?.utmContent || '—'}</div>
                              <div><strong>GCLID / GBRAID / WBRAID:</strong> {[a?.gclid, a?.gbraid, a?.wbraid].filter(Boolean).join(', ') || '—'}</div>
                              <div><strong>FBCLID:</strong> {a?.fbclid || '—'}</div>
                              <div><strong>MSCLKID:</strong> {a?.msclkid || '—'}</div>
                              <div><strong>Landing Page:</strong> {a?.landingPage || '—'}</div>
                              <div className="sm:col-span-2"><strong>Referrer:</strong> {a?.referrer || '—'}</div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
