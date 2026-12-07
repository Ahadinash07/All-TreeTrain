'use client'
import { Fragment, useMemo, useState } from 'react'
import type { Attribution, Lead } from '@/lib/leads'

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
  storageMode,
  onChange,
}: {
  leads: Lead[]
  storageMode: 'blob' | 'ephemeral' | 'disk'
  onChange: (nextLeads: Lead[]) => void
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
      onChange(data.leads || [])
      setNotice(data.pruned > 0 ? `Refreshed. Auto-removed ${data.pruned} expired (>30d) lead(s).` : 'Refreshed.')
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
        onChange(data.leads || [])
        setNotice('Lead deleted.')
      }
    } finally {
      setBusy('')
    }
  }

  const clearAll = async () => {
    if (!window.confirm('Delete ALL captured leads? Export CSV first if needed.')) return
    setBusy('clear')
    try {
      const res = await fetch('/api/admin/leads?scope=all', { method: 'DELETE' })
      if (res.ok) {
        const data = await res.json()
        onChange(data.leads || [])
        setNotice('All leads cleared.')
      }
    } finally {
      setBusy('')
    }
  }

  const stats = useMemo(() => {
    let paidCount = 0
    const byService = new Map<string, number>()
    const byChannel = new Map<string, number>()
    for (const l of leads) {
      if (isPaid(l.attribution)) paidCount++
      if (l.service) byService.set(l.service, (byService.get(l.service) || 0) + 1)
      const ch = channelOf(l.attribution)
      byChannel.set(ch, (byChannel.get(ch) || 0) + 1)
    }
    const topService = Array.from(byService.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || '—'
    const topChannel = Array.from(byChannel.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || '—'
    const last7d = leads.filter((l) => Date.now() - Date.parse(l.createdAt) <= 7 * DAY_MS).length
    return { paidCount, topService, topChannel, last7d }
  }, [leads])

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
      {/* Header & CSV */}
      <div className="bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 border-l-4 border-[#F28C28]">
        <div>
          <h2 className="text-lg font-black font-heading text-[#060E09]">Captured Leads</h2>
          <p className="text-xs text-gray-600 mt-0.5">
            {storageMode === 'blob'
              ? 'Stored as private JSON (`data/leads.json`) in Vercel Blob.'
              : 'Stored in JSON (`data/leads.json`).'}{' '}
            Leads older than {RETENTION_DAYS} days are automatically deleted.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={refresh} disabled={busy === 'refresh'} className="border border-gray-300 bg-white px-3 py-2 text-xs font-bold hover:border-[#F28C28]">
            {busy === 'refresh' ? 'Refreshing...' : 'Refresh'}
          </button>
          <a href="/api/admin/leads?format=csv" className="bg-[#173F2B] text-white px-4 py-2 text-xs font-bold hover:bg-[#102D20]">
            Download CSV
          </a>
        </div>
      </div>

      {storageMode === 'ephemeral' && (
        <div role="alert" className="bg-amber-50 border border-amber-300 text-amber-950 p-4 text-xs leading-relaxed">
          <strong>Vercel Blob Not Active Yet:</strong> Connect your Blob store to this project (or set <code>BLOB_STORE_ID</code> / <code>BLOB_READ_WRITE_TOKEN</code>) and <strong>Redeploy</strong> in Vercel so leads persist in <code>data/leads.json</code>.
        </div>
      )}

      {notice && <p role="status" className="text-xs font-semibold text-[#173F2B] bg-white px-4 py-2 border border-gray-200">{notice}</p>}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 border-t-4 border-[#F28C28]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Total Leads (30d)</div>
          <div className="text-3xl font-black font-heading text-[#060E09] mt-1">{leads.length}</div>
          <div className="text-xs text-gray-500 mt-1">{stats.last7d} in the last 7 days</div>
        </div>
        <div className="bg-white p-4 border-t-4 border-[#173F2B]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Paid Ad Leads</div>
          <div className="text-3xl font-black font-heading text-[#060E09] mt-1">{stats.paidCount}</div>
          <div className="text-xs text-gray-500 mt-1">With UTM or click IDs</div>
        </div>
        <div className="bg-white p-4 border-t-4 border-[#173F2B]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Top Service</div>
          <div className="text-lg font-black font-heading text-[#060E09] mt-2 truncate">{stats.topService}</div>
        </div>
        <div className="bg-white p-4 border-t-4 border-[#173F2B]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Top Channel</div>
          <div className="text-lg font-black font-heading text-[#060E09] mt-2 truncate">{stats.topChannel}</div>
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
              disabled={busy === 'clear'}
              onClick={clearAll}
              className="border border-red-200 text-red-600 px-3 py-2 text-xs font-bold hover:bg-red-50 disabled:opacity-40"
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
            <table className="w-full text-left text-sm border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b-2 border-gray-200 text-xs uppercase text-gray-500">
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 pr-3">Contact</th>
                  <th className="py-2.5 pr-3">City / Service</th>
                  <th className="py-2.5 pr-3">Project Description</th>
                  <th className="py-2.5 pr-3">Ad Source / UTM</th>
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
