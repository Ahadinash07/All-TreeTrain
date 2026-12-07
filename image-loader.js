const SIZES = {
  'tree-0466': [384, 640, 828, 1080, 1440],
  'tree-0629': [384, 640, 828, 1080, 1440],
  'tree-0646': [384, 640, 828, 1080, 1440],
  'tree-0650': [384, 640, 828, 1080, 1440],
  'hero-wide': [640, 1080, 1440, 1920],
  'pear-before': [384, 480],
  'pear-after': [384, 480],
  'sycamore-before': [384, 480],
  'sycamore-after': [384, 480],
  'camphor-before': [384, 480],
  'camphor-after': [384, 480],
  'pine-before': [384, 640, 718],
  'pine-after': [384, 640, 718],
  'cedar-climb': [384, 640, 744],
  'cedar-cut': [384, 640, 744],
  'stump-grind': [384, 640, 744],
  'oak-home': [384, 640, 744],
  'emergency-service': [384, 576],
  'logo': [192, 384, 640, 1080, 1920],
}

export default function imageLoader({ src, width }) {
  // Images uploaded from /admin carry their available widths in the file name.
  const upload = src.match(/^\/media\/(.+__([\d_]+))\.webp$/)
  if (upload) {
    const widths = upload[2].split('_').map(Number)
    return `/media/${upload[1]}-${widths.find((s) => s >= width) || widths[widths.length - 1]}.webp`
  }
  const name = src.split('/').pop().replace('.webp', '')
  const sizes = SIZES[name]
  if (!sizes) return src
  const w = sizes.find((s) => s >= width) || sizes[sizes.length - 1]
  return `/images/${name}-${w}.webp`
}
