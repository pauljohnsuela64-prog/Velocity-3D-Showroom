import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { StoryProgress } from './storyProgress'
import { useStore } from 'zustand'
import { createGraphics } from './graphics'
import { createVisitorControls, type VisitorCommand } from './visitorControls'

const shortcuts: Partial<Record<string, VisitorCommand>> = {
  ArrowLeft: 'left', ArrowRight: 'right', '+': 'closer', '=': 'closer',
  '-': 'farther', Home: 'reset', Escape: 'exit',
}

const cameraViews = [
  ['front', 'Front view'], ['side', 'Side view'], ['rear', 'Rear view'],
  ['wheel', 'Front wheel'], ['lamp', 'Headlamp'],
] as const

const messages = {
  loading: 'Loading the 3D vehicle…',
  revealing: 'Revealing the vehicle.',
  ready: '3D vehicle ready.',
  unsupported: 'WebGL is unavailable. The studio image shows factory paint only.',
  error: 'The 3D vehicle could not load. The studio image shows factory paint only.',
  lost: 'The graphics connection was interrupted. The studio image shows factory paint only.',
}

export type StageState = keyof typeof messages

export default function VehicleStage({ story }: { story?: StoryProgress }) {
  const [skip] = useState(() => new AbortController())
  const [visitor] = useState(createVisitorControls)
  const [graphics] = useState(createGraphics)
  const quality = useStore(graphics.store)
  const inspecting = useSyncExternalStore(visitor.onActive, visitor.isActive)
  const helpId = useId()
  const figure = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const credits = useRef<HTMLAnchorElement>(null)
  const mount = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<StageState>('loading')
  const skipButton = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    if (inspecting) mount.current?.focus({ preventScroll: true })
  }, [inspecting])

  useEffect(() => visitor.onActive(active => {
    if (!active && figure.current?.contains(document.activeElement) && document.activeElement !== credits.current) {
      toggle.current?.focus({ preventScroll: true })
    }
  }), [visitor])

  const report = useCallback((next: StageState) => {
    const lostView = next === 'lost' || next === 'error' || next === 'unsupported'
    if ((next !== 'revealing' && skipButton.current === document.activeElement) ||
        (lostView && figure.current?.contains(document.activeElement))) {
      credits.current?.focus({ preventScroll: true })
    }
    setState(next)
  }, [])

  useEffect(() => {
    const host = mount.current
    if (!host) return
    const lifecycle = new AbortController()
    const skipOnNavigation = () => skip.abort()
    window.addEventListener('hashchange', skipOnNavigation, { signal: lifecycle.signal })
    const skipWhenHidden = () => { if (document.hidden) skip.abort() }
    document.addEventListener('visibilitychange', skipWhenHidden, { signal: lifecycle.signal })
    if (location.hash === '#studio' || document.hidden) skip.abort()
    const start = async () => {
      try {
        const { mountStudio } = await import('./studio')
        if (!lifecycle.signal.aborted) await mountStudio(host, lifecycle.signal, report, skip.signal, story, visitor, graphics)
      } catch {
        if (!lifecycle.signal.aborted) setState('error')
      }
    }
    let observer: IntersectionObserver | undefined
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        if (entry?.isIntersecting) {
          observer?.disconnect()
          void start()
        }
      }, { rootMargin: '120px' })
      observer.observe(host)
    } else {
      void start()
    }
    return () => {
      observer?.disconnect()
      lifecycle.abort()
    }
  }, [skip, report, story, visitor, graphics])

  return (
    <figure ref={figure} onKeyDown={event => {
      if (inspecting && event.key === 'Escape' && event.target !== mount.current &&
          !(event.target instanceof HTMLSelectElement)) visitor.send('exit')
    }}>
      <div className="studio-stage" data-state={state} data-inspecting={inspecting}>
        <div className="studio-canvas" ref={mount} tabIndex={inspecting ? 0 : undefined}
          role={inspecting ? 'group' : undefined} aria-label={inspecting ? 'Interactive vehicle view' : undefined}
          aria-describedby={inspecting ? helpId : undefined}
          onKeyDown={event => {
            if (!inspecting || event.altKey || event.ctrlKey || event.metaKey) return
            const command = shortcuts[event.key]
            if (command) {
              event.preventDefault()
              visitor.send(command)
            }
          }} />
        <button type="button" className="vehicle-hotspot" data-hotspot="wheel" aria-label="Inspect front wheel"
          title="Inspect front wheel" onClick={() => visitor.send('wheel')}>+</button>
        <button type="button" className="vehicle-hotspot" data-hotspot="lamp" aria-label="Inspect headlamp"
          title="Inspect headlamp" onClick={() => visitor.send('lamp')}>+</button>
        {state !== 'ready' && state !== 'revealing' && state !== 'loading' && (
          <img className="studio-still" src="/models/vehicle.webp" alt="Three-quarter studio view of the vehicle" />
        )}
        <p role="status" className={state === 'ready' || state === 'revealing' ? 'sr-only' : 'stage-status'}>{messages[state]}</p>
        {state === 'revealing' && <button ref={skipButton} type="button" className="skip-reveal" onClick={() => skip.abort()}>Skip reveal</button>}
      </div>
      <figcaption className="stage-caption">
        {inspecting && <div role="group" aria-label="Camera controls" className="camera-controls">
          <select aria-label="Camera view" value="" onChange={event => {
            const view = cameraViews.find(([value]) => value === event.target.value)
            if (view) visitor.send(view[0])
          }}>
            <option value="" disabled>Camera view</option>
            {cameraViews.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <button type="button" aria-label="Rotate left" title="Rotate left" onClick={() => visitor.send('left')}>&larr;</button>
          <button type="button" aria-label="Rotate right" title="Rotate right" onClick={() => visitor.send('right')}>&rarr;</button>
          <button type="button" aria-label="Zoom out" title="Zoom out" onClick={() => visitor.send('farther')}>&minus;</button>
          <button type="button" aria-label="Zoom in" title="Zoom in" onClick={() => visitor.send('closer')}>+</button>
        </div>}
        {(state === 'ready' || state === 'revealing') &&
          <button type="button" className="inspect-toggle" ref={toggle} aria-pressed={inspecting}
            onClick={() => visitor.send(inspecting ? 'exit' : 'enter')}>{inspecting ? 'Exit inspection' : 'Inspect vehicle'}</button>}
        {inspecting && <button type="button" className="reset-view" onClick={() => visitor.send('reset')}>Reset view</button>}
        <a className="stage-credit" ref={credits} href="/models/CREDITS.txt">Vehicle credits</a>
        {state === 'ready' && <label className="graphics-quality">Graphics quality
          <select value={quality.mode} onChange={event => graphics.select(event.target.value)}>
            <option value="auto">Auto ({quality.level})</option>
            <option value="economy">Economy</option><option value="balanced">Balanced</option><option value="high">High</option>
          </select>
        </label>}
        {inspecting && <span id={helpId} className="sr-only">Drag horizontally or use the left and right arrow keys to rotate.
          Use plus and minus to zoom, Home to reset, or Escape to exit. Scroll to continue the studio story.</span>}
      </figcaption>
    </figure>
  )
}
