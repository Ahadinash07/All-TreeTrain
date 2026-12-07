import 'server-only'
import { BlobNotFoundError, BlobPreconditionFailedError, get, put } from '@vercel/blob'

export const hasBlob = () =>
  Boolean(
    process.env.BLOB_READ_WRITE_TOKEN?.trim() ||
    (process.env.BLOB_STORE_ID?.trim() && (process.env.VERCEL || process.env.VERCEL_OIDC_TOKEN?.trim()))
  )

export async function readBlobJson<T>(pathname: string): Promise<{ data: T | null; etag?: string }> {
  try {
    const result = await get(pathname, { access: 'private', useCache: false })
    if (!result || result.statusCode !== 200) return { data: null }
    const text = await new Response(result.stream).text()
    return { data: JSON.parse(text) as T, etag: result.blob.etag }
  } catch (e) {
    if (e instanceof BlobNotFoundError) return { data: null }
    throw e
  }
}

export async function writeBlobJson(pathname: string, value: unknown, etag?: string): Promise<void> {
  await put(pathname, JSON.stringify(value, null, 2), {
    access: 'private',
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 60,
    ...(etag ? { ifMatch: etag } : {}),
  })
}

export async function mutateBlobJson<T>(pathname: string, fallback: T, mutator: (current: T) => T): Promise<T> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, etag } = await readBlobJson<T>(pathname)
    const next = mutator(data === null ? fallback : data)
    try {
      await writeBlobJson(pathname, next, etag)
      return next
    } catch (e) {
      if (e instanceof BlobPreconditionFailedError && attempt < 4) continue
      throw e
    }
  }
  throw new Error(`Could not update ${pathname} after concurrent retries`)
}

export async function putBlobWebp(pathname: string, buffer: Buffer): Promise<void> {
  await put(pathname, buffer, {
    access: 'private',
    allowOverwrite: true,
    contentType: 'image/webp',
    cacheControlMaxAge: 31536000,
  })
}

export async function getBlobPrivate(pathname: string) {
  try {
    const result = await get(pathname, { access: 'private' })
    if (!result || result.statusCode !== 200) return null
    return result
  } catch (e) {
    if (e instanceof BlobNotFoundError) return null
    throw e
  }
}
