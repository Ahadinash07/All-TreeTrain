import type { Content } from '@/lib/content'
import AdAttribution from './AdAttribution'

// IDs are checked against strict patterns because they are placed inside scripts.
const valid = (v: string, re: RegExp) => (re.test(v.trim()) ? v.trim() : '')

export const trackingIds = (t: Content['tracking']) => ({
  gtm: valid(t.gtmId, /^GTM-[A-Z0-9]+$/),
  ga4: valid(t.ga4Id, /^G-[A-Z0-9]+$/),
  ads: valid(t.googleAdsId, /^AW-\d+$/),
  adsLabel: valid(t.googleAdsLeadLabel, /^[A-Za-z0-9_-]+$/),
  adsCallLabel: valid(t.googleAdsCallLabel, /^[A-Za-z0-9_-]+$/),
  pixel: valid(t.metaPixelId, /^\d{5,20}$/),
})

// Plain inline scripts run while the page is parsed, so they are ready before any conversion fires.
const Script = ({ code }: { code: string }) => <script dangerouslySetInnerHTML={{ __html: code }} />

export default function Tracking({ ids }: { ids: Content['tracking'] }) {
  const { gtm, ga4, ads, adsLabel, adsCallLabel, pixel } = trackingIds(ids)
  const google = ga4 || ads
  return (
    <>
      <AdAttribution />
      <Script code={`window.dataLayer=window.dataLayer||[];window.__ads=${JSON.stringify({ ads, adsLabel, adsCallLabel })};`} />
      {gtm && (
        <>
          <Script code={`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`} />
          <noscript>
            <iframe src={`https://www.googletagmanager.com/ns.html?id=${gtm}`} height="0" width="0" style={{ display: 'none', visibility: 'hidden' }} />
          </noscript>
        </>
      )}
      {google && (
        <>
          <script async src={`https://www.googletagmanager.com/gtag/js?id=${google}`} />
          <Script code={`window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());${[ga4, ads].filter(Boolean).map((id) => `gtag('config','${id}');`).join('')}`} />
        </>
      )}
      {pixel && (
        <Script code={`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`} />
      )}
    </>
  )
}
