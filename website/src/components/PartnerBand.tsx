'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Container } from '@/components/Container'
import { Mark } from '@/components/Mark'
import { partners } from '@/lib/partners'

export function PartnerBand() {
  const track = useRef<HTMLUListElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(true)
  const multiple = partners.length > 1
  const partner = partners[activeIndex]

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(preference.matches)
    update()
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  const moveTo = useCallback((index: number) => {
    const list = track.current
    if (!list) return
    const current = Math.round(list.scrollLeft / list.clientWidth)
    list.scrollTo({ left: index * list.clientWidth, behavior: reducedMotion || Math.abs(index - current) > 1 ? 'auto' : 'smooth' })
  }, [reducedMotion])

  useEffect(() => {
    if (!multiple || paused || hovered || focused || reducedMotion) return
    const timer = window.setInterval(() => {
      if (!document.hidden) moveTo((activeIndex + 1) % partners.length)
    }, 7000)
    return () => window.clearInterval(timer)
  }, [activeIndex, multiple, paused, hovered, focused, reducedMotion, moveTo])

  if (!partner) return null

  return <section id="partners" aria-label="Rallymetrica analytics partners" className="pb-8 sm:pb-12">
    <Container>
      <div className="partner-band bg-surface/50" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}>
        <div className="partner-band-halves">
          <div className="partner-band-logos">
            <span className="partner-logo-box" role="img" aria-label="Rallymetrica"><Mark className="partner-rally-mark" /></span>
            <svg className="partner-cross text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
            <ul ref={track} className="partner-logo-track" aria-label="Partner teams" onPointerDown={() => { if (multiple) setPaused(true) }} onWheel={() => { if (multiple) setPaused(true) }} onScroll={event => {
              const list = event.currentTarget
              if (list.clientWidth) setActiveIndex(Math.min(partners.length - 1, Math.max(0, Math.round(list.scrollLeft / list.clientWidth))))
            }}>
              {partners.map((item, index) => <li key={item.id} className="partner-logo-slide"><a href={item.href} target="_blank" rel="noopener noreferrer" className="partner-logo-link" aria-label={`${item.name} website`} aria-current={activeIndex === index ? 'true' : undefined} onFocus={() => moveTo(index)}><img src={item.logo} width={item.width} height={item.height} alt="" className="partner-team-logo" /></a></li>)}
            </ul>
          </div>
          <div className="partner-band-copy">
            <p className="text-base font-medium tracking-[.12em] text-accent uppercase">{partner.relationship}</p>
            <p className="mt-2 text-2xl leading-8 font-semibold tracking-tight text-ink"><a href={partner.href} target="_blank" rel="noopener noreferrer" className="hover:underline">{partner.name}</a></p>
          </div>
        </div>
        {multiple && <div className="mt-5 flex items-center justify-center gap-3" role="group" aria-label="Partner scrolling controls">
          <button type="button" aria-label="Previous partner" className="partner-scroll-control" onClick={() => { setPaused(true); moveTo((activeIndex - 1 + partners.length) % partners.length) }}><span aria-hidden="true">‹</span></button>
          {!reducedMotion && <button type="button" className="partner-scroll-control px-4 text-xs" aria-label={paused ? 'Start automatic partner scrolling' : 'Pause automatic partner scrolling'} onClick={() => setPaused(value => !value)}>{paused ? 'Play' : 'Pause'}</button>}
          <button type="button" aria-label="Next partner" className="partner-scroll-control" onClick={() => { setPaused(true); moveTo((activeIndex + 1) % partners.length) }}><span aria-hidden="true">›</span></button>
        </div>}
      </div>
    </Container>
  </section>
}
