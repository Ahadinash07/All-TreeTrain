'use client'
import type { Content } from '@/lib/content'
import { useState } from 'react'
import Image from 'next/image'
import Reveal from './Reveal'

type Pair = Content['beforeAfter']['pairs'][number]

function Slider({ title, before, after }: Pair) {
  const [pos, setPos] = useState(50)
  const sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'

  return (
    <figure>
      <div className="relative aspect-[2/3] overflow-hidden select-none bg-[#0D2318] focus-within:ring-2 focus-within:ring-[#F28C28]">
        <Image src={after} alt={`${title}, after`} fill sizes={sizes} className="object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Image src={before} alt={`${title}, before`} fill sizes={sizes} className="object-cover" />
        </div>
        <span className="absolute top-3 left-3 bg-black/70 text-white text-[11px] font-bold tracking-widest px-3 py-1">BEFORE</span>
        <span className="absolute top-3 right-3 bg-[#F28C28] text-white text-[11px] font-bold tracking-widest px-3 py-1">AFTER</span>
        <div className="absolute inset-y-0 w-0.5 bg-white pointer-events-none" style={{ left: `${pos}%` }}>
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white text-[#173F2B] flex items-center justify-center shadow-xl">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7l-5 5 5 5M16 7l5 5-5 5" /></svg>
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label={`Compare before and after: ${title}`}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize touch-pan-y"
        />
      </div>
      <figcaption className="mt-3 text-white font-bold font-heading">{title}</figcaption>
    </figure>
  )
}

// For shots taken from different spots, where a slider would not line up.
function SideBySide({ title, before, after }: Pair) {
  return (
    <figure className="sm:col-span-2 lg:col-span-3">
      <div className="grid sm:grid-cols-2 gap-2">
        {[{ src: before, label: 'BEFORE', badge: 'bg-black/70' }, { src: after, label: 'AFTER', badge: 'bg-[#F28C28]' }].map((p) => (
          <div key={p.label} className="relative aspect-[3/2] overflow-hidden bg-[#0D2318]">
            <Image src={p.src} alt={`${title}, ${p.label.toLowerCase()}`} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
            <span className={`absolute top-3 left-3 ${p.badge} text-white text-[11px] font-bold tracking-widest px-3 py-1`}>{p.label}</span>
          </div>
        ))}
      </div>
      <figcaption className="mt-3 text-white font-bold font-heading">{title}</figcaption>
    </figure>
  )
}

export default function BeforeAfter({ data }: { data: Content['beforeAfter'] }) {
  const pairs = data.pairs.filter((p) => p.before && p.after)
  if (!pairs.length) return null

  return (
    <section id="before-after" className="section-pad cv-auto bg-[#060E09]" aria-label="Before and after tree work">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal className="mb-10 md:mb-14">
          <div className="eyebrow mb-4">{data.eyebrow}</div>
          <h2 className="h2-white">
            {data.title}<br />
            <span className="font-serif-accent font-normal text-[#F28C28]">{data.accent}</span>
          </h2>
          <p className="text-white/70 mt-4">{data.text}</p>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {pairs.map((p) =>
            p.sideBySide ? <SideBySide key={p.title} {...p} /> : <Slider key={p.title} {...p} />
          )}
        </div>
      </div>
    </section>
  )
}
