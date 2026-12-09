/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  images: {
    loader: 'custom',
    loaderFile: './image-loader.js',
    deviceSizes: [420, 640, 828, 1080, 1440, 1920],
  },
  poweredByHeader: false,
  compress: true,
  async redirects() {
    return [
      {
        source: '/',
        has: [{ type: 'host', value: 'www.allterraintreeserviceinc.com' }],
        destination: 'https://allterraintreeserviceinc.com/',
        permanent: true,
      },
      {
        source: '/:path+',
        has: [{ type: 'host', value: 'www.allterraintreeserviceinc.com' }],
        destination: 'https://allterraintreeserviceinc.com/:path+',
        permanent: true,
      },
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/index.php', destination: '/', permanent: true },
      { source: '/home', destination: '/', permanent: true },
      { source: '/home.html', destination: '/', permanent: true },
      { source: '/about', destination: '/#about', permanent: true },
      { source: '/about-us', destination: '/#about', permanent: true },
      { source: '/about.html', destination: '/#about', permanent: true },
      { source: '/about-us.html', destination: '/#about', permanent: true },
      { source: '/services', destination: '/#services', permanent: true },
      { source: '/services.html', destination: '/#services', permanent: true },
      { source: '/tree-removal', destination: '/#services', permanent: true },
      { source: '/tree-trimming', destination: '/#services', permanent: true },
      { source: '/tree-pruning', destination: '/#services', permanent: true },
      { source: '/stump-grinding', destination: '/#services', permanent: true },
      { source: '/emergency-tree-service', destination: '/#services', permanent: true },
      { source: '/tree-care', destination: '/#services', permanent: true },
      { source: '/arborist', destination: '/#arborist-services', permanent: true },
      { source: '/arborist-services', destination: '/#arborist-services', permanent: true },
      { source: '/arborist-consultation', destination: '/#arborist-services', permanent: true },
      { source: '/contact', destination: '/#contact', permanent: true },
      { source: '/contact-us', destination: '/#contact', permanent: true },
      { source: '/contact.html', destination: '/#contact', permanent: true },
      { source: '/free-estimate', destination: '/#contact', permanent: true },
      { source: '/estimate', destination: '/#contact', permanent: true },
      { source: '/quote', destination: '/#contact', permanent: true },
      { source: '/gallery', destination: '/#gallery', permanent: true },
      { source: '/our-work', destination: '/#gallery', permanent: true },
      { source: '/service-areas', destination: '/#service-areas', permanent: true },
      { source: '/areas', destination: '/#service-areas', permanent: true },
      { source: '/reviews', destination: '/#reviews', permanent: true },
      { source: '/testimonials', destination: '/#reviews', permanent: true },
      { source: '/faq', destination: '/#faq', permanent: true },
      { source: '/faqs', destination: '/#faq', permanent: true },
      { source: '/privacy', destination: '/privacy-policy', permanent: true },
      { source: '/privacy-policy.html', destination: '/privacy-policy', permanent: true },
    ]
  },
  async headers() {
    return [
      {
        source: '/images/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/favicon.ico',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
};

export default nextConfig;
