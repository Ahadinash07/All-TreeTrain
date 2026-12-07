import { promises as fs } from 'fs'
import path from 'path'
import { UPLOAD_DIR } from '@/lib/content'

export const dynamic = 'force-dynamic'

export async function GET(_: Request, { params }: { params: { file: string } }) {
  if (!/^u[a-f0-9]{16}__[\d_]+(-\d+)?\.webp$/.test(params.file)) return new Response('Not found', { status: 404 })
  try {
    const data = await fs.readFile(path.join(UPLOAD_DIR, params.file))
    return new Response(new Uint8Array(data), {
      headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' },
    })
  } catch {
    return new Response('Not found', { status: 404 })
  }
}
