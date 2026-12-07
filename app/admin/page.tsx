import type { Metadata } from 'next'
import { isLoggedIn } from '@/lib/auth'
import { readRawContent } from '@/lib/content'
import Login from './Login'
import Editor from './Editor'

export const metadata: Metadata = { title: 'Website Admin', robots: { index: false, follow: false } }

export default async function AdminPage() {
  if (!isLoggedIn()) return <Login />
  return <Editor initial={await readRawContent()} />
}
