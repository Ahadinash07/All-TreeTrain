const SIZES = {
  'tree-0466': [384, 640, 828, 1080, 1440],
  'tree-0629': [384, 640, 828, 1080, 1440],
  'tree-0646': [384, 640, 828, 1080, 1440],
  'tree-0650': [384, 640, 828, 1080, 1440],
  'hero-wide': [640, 1080, 1440, 1920],
  logo: [48, 96, 128],
}

export default function imageLoader({ src, width }) {
  const name = src.split('/').pop().replace('.webp', '')
  const sizes = SIZES[name]
  if (!sizes) return src
  const w = sizes.find((s) => s >= width) || sizes[sizes.length - 1]
  return `/images/${name}-${w}.webp`
}
