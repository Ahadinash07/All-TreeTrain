import type { Metadata } from 'next'
import { isLoggedIn } from '@/lib/auth'
import { readRawContent } from '@/lib/content'
import { hasKv, isEphemeralServerless } from '@/lib/kv'
import { readEvents, readLeads } from '@/lib/leads'
import Login from './Login'
import Editor from './Editor'

export const metadata: Metadata = { title: 'Website Admin', robots: { index: false, follow: false } }

export default async function AdminPage() {
  if (!isLoggedIn()) return <Login />
  const [content, { leads }, { events }] = await Promise.all([readRawContent(), readLeads(), readEvents()])
  const storageMode = hasKv() ? 'kv' : isEphemeralServerless() ? 'ephemeral' : 'disk'
  return <Editor initial={content} initialLeads={leads} initialEvents={events} storageMode={storageMode} />
}
