import type { Metadata } from 'next'
import { isLoggedIn } from '@/lib/auth'
import { hasBlob } from '@/lib/blob'
import { readRawContent } from '@/lib/content'
import { readLeads } from '@/lib/leads'
import Login from './Login'
import Editor from './Editor'

export const metadata: Metadata = { title: 'Website Admin', robots: { index: false, follow: false } }

export default async function AdminPage() {
  if (!isLoggedIn()) return <Login />
  const [content, { leads }] = await Promise.all([readRawContent(), readLeads()])
  const storageMode = hasBlob() ? 'blob' : process.env.VERCEL && !process.env.DATA_DIR ? 'ephemeral' : 'disk'
  return <Editor initial={content} initialLeads={leads} storageMode={storageMode} />
}
