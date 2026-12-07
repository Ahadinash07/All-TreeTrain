import { NextRequest, NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import { promises as fs } from 'fs'
import path from 'path'
import sharp from 'sharp'
import { isLoggedIn, sameOrigin } from '@/lib/auth'
import { hasBlob, putBlobWebp } from '@/lib/blob'
import { UPLOAD_DIR } from '@/lib/content'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  if (!sameOrigin(req) || !isLoggedIn()) return NextResponse.json({ error: 'Please log in again.' }, { status: 401 })
  if (Number(req.headers.get('content-length')) > 11_000_000) return NextResponse.json({ error: 'Image must be under 10 MB' }, { status: 413 })
  const file = (await req.formData()).get('file')
  if (!(file instanceof File) || file.size > 10_000_000) return NextResponse.json({ error: 'Choose an image under 10 MB' }, { status: 400 })

  try {
    const input = Buffer.from(await file.arrayBuffer())
    const meta = await sharp(input).metadata()
    if (!['jpeg', 'png', 'webp', 'gif', 'avif'].includes(meta.format || '')) throw new Error('format')
    const full = (meta.orientation || 1) >= 5 ? meta.height! : meta.width!
    const max = Math.min(full, 1920)
    const widths = [...[384, 640, 1080, 1440].filter((w) => w < max), max]
    // The widths are part of the name so the image loader can pick a size.
    const name = `u${randomBytes(8).toString('hex')}__${widths.join('_')}`
    const useBlob = hasBlob()
    if (!useBlob) await fs.mkdir(UPLOAD_DIR, { recursive: true })
    for (const w of widths) {
      const out = await sharp(input).rotate().resize({ width: w }).webp({ quality: 80 }).toBuffer()
      if (useBlob) {
        await putBlobWebp(`media/${name}-${w}.webp`, out)
        if (w === max) await putBlobWebp(`media/${name}.webp`, out)
      } else {
        await fs.writeFile(path.join(UPLOAD_DIR, `${name}-${w}.webp`), out)
        if (w === max) await fs.writeFile(path.join(UPLOAD_DIR, `${name}.webp`), out)
      }
    }
    return NextResponse.json({ path: `/media/${name}.webp` })
  } catch (e) {
    console.error('Upload failed', e)
    return NextResponse.json({ error: 'Could not read this image. Use JPG, PNG or WebP.' }, { status: 400 })
  }
}
