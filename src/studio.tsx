import gsap from 'gsap'
import { createRoot, extend } from '@react-three/fiber'
import {
  Box3, Color, DirectionalLight, Fog, Material, Mesh, MeshStandardMaterial,
  Object3D, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Texture,
  Vector2, Vector3, WebGLRenderer, type WebGLRenderTarget,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { StageState } from './VehicleStage'
import type { StoryProgress } from './storyProgress'
import { photoRatios, photoWidth, type VisitorControls } from './visitorControls'
import { bindOrbit, VisitorCamera } from './visitorCamera'
import { bindBodyPaint } from './bodyPaint'
import { exportPhoto, photoCrop } from './photoExport'
import { createGraphics, profiles } from './graphics'

extend({ DirectionalLight, Mesh, MeshStandardMaterial, PlaneGeometry })

function releaseModel(model: Object3D) {
  const geometries = new Set<Mesh['geometry']>()
  const materials = new Set<Material>()
  const textures = new Set<Texture>()
  model.traverse(object => {
    if (object instanceof Mesh) {
      geometries.add(object.geometry)
      for (const material of [object.material].flat()) materials.add(material)
    }
  })
  for (const geometry of geometries) geometry.dispose()
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value instanceof Texture) textures.add(value)
    }
    material.dispose()
  }
  for (const texture of textures) {
    texture.dispose()
    if (typeof ImageBitmap !== 'undefined' && texture.image instanceof ImageBitmap) texture.image.close()
  }
}

// Project the eight corners onto the camera axes, leaving a margin on every edge.
function frame(camera: PerspectiveCamera, box: Box3, aspect: number, progress: number, viewDirection?: Vector3) {
  const center = box.getCenter(new Vector3())
  const direction = viewDirection ?? new Vector3(0.7 + 0.38 * (1 - progress), 0.32 - 0.12 * (1 - progress), 1)
  direction.normalize()
  const right = new Vector3().crossVectors(camera.up, direction).normalize()
  const up = new Vector3().crossVectors(direction, right)
  const slope = Math.tan(camera.fov * Math.PI / 360)
  let distance = 0
  for (const x of [box.min.x, box.max.x]) {
    for (const y of [box.min.y, box.max.y]) {
      for (const z of [box.min.z, box.max.z]) {
        const corner = new Vector3(x, y, z).sub(center)
        const projected = Math.max(Math.abs(corner.dot(right)) / aspect, Math.abs(corner.dot(up)))
        distance = Math.max(distance, corner.dot(direction) + 1.12 * projected / slope)
      }
    }
  }
  camera.aspect = aspect
  camera.position.copy(center).addScaledVector(direction, distance * (1 + 0.08 * (1 - progress)))
  camera.lookAt(center)
  camera.updateProjectionMatrix()
}

// The two lamps share a mesh. Select near-side vertices after the GLB's root transform.
function storyShots(model: Object3D, bounds: Box3) {
  const wheel = model.getObjectByName('WheelFrontR')
  const lamps = model.getObjectByName('BodyHeadlights')
  if (!wheel || !(lamps instanceof Mesh)) throw new Error('Vehicle detail geometry unavailable')
  const wheelBox = new Box3().setFromObject(wheel, true)
  const lampBox = new Box3()
  const point = new Vector3()
  const vertices = lamps.geometry.getAttribute('position')
  const middle = bounds.getCenter(new Vector3()).z
  for (let i = 0; i < vertices.count; i++) {
    point.fromBufferAttribute(vertices, i).applyMatrix4(lamps.matrixWorld)
    if (point.z > middle) lampBox.expandByPoint(point)
  }
  if (lampBox.isEmpty()) throw new Error('Near-side lamp geometry unavailable')
  // Include the fender and hood around the details for orientation.
  const wheelHeight = wheelBox.max.y - wheelBox.min.y
  const wheelMarker = wheelBox.getCenter(new Vector3())
  wheelMarker.z = wheelBox.max.z
  const lampMarker = lampBox.getCenter(new Vector3())
  return [
    { box: bounds, direction: new Vector3(0.7, 0.32, 1), light: 1.02 },
    { box: wheelBox.expandByScalar(wheelHeight * 0.25), direction: new Vector3(0.22, 0.18, 1), light: 0.90, marker: wheelMarker },
    { box: lampBox.expandByScalar(wheelHeight * 0.42), direction: new Vector3(1, 0.48, 0.75), light: 1.08, marker: lampMarker },
  ] as const
}

export async function mountStudio(host: HTMLElement, lifetime: AbortSignal, report: (state: StageState) => void, skip?: AbortSignal, story?: StoryProgress, controls?: VisitorControls, graphics = createGraphics()) {
  if (lifetime.aborted) return
  const canvas = document.createElement('canvas')
  canvas.setAttribute('role', 'img')
  canvas.setAttribute('aria-label', 'Three-quarter studio view of the vehicle')
  let gl: WebGLRenderer
  try {
    gl = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'low-power' })
  } catch {
    report('unsupported')
    return
  }
  host.append(canvas)
  const session = new AbortController()
  const scene = new Scene()
  let model: Object3D | undefined
  let environment: WebGLRenderTarget | undefined
  let root: ReturnType<typeof createRoot> | undefined
  let observer: ResizeObserver | undefined
  let reveal: gsap.core.Tween | undefined
  let revealFrame = 0
  let unsubscribeStory: (() => void) | undefined
  let unsubscribeVisitor: (() => void) | undefined
  let releasePaint: (() => void) | undefined
  let releaseGraphics: (() => void) | undefined
  let releasePhotography: (() => void) | undefined
  let probe = 0
  const stop = () => {
    if (session.signal.aborted) return
    session.abort()
    lifetime.removeEventListener('abort', stop)
    cancelAnimationFrame(revealFrame)
    unsubscribeStory?.()
    unsubscribeVisitor?.()
    releasePhotography?.()
    releasePaint?.()
    releaseGraphics?.()
    cancelAnimationFrame(probe)
    controls?.setActive(false)
    reveal?.kill()
    observer?.disconnect()
    // The PMREM render target owns this texture, including during Fiber teardown.
    scene.environment = null
    root?.unmount()
    environment?.dispose()
    if (model) releaseModel(model)
    gl.dispose()
    gl.forceContextLoss()
    canvas.remove()
  }
  lifetime.addEventListener('abort', stop, { once: true })
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
    report('lost')
    stop()
  }, { signal: session.signal })

  try {
    const response = await fetch('/models/vehicle.glb', { signal: session.signal })
    if (!response.ok) throw new Error('Vehicle unavailable')
    const data = await response.arrayBuffer()
    session.signal.throwIfAborted()
    const gltf = await new GLTFLoader().parseAsync(data, '/models/')
    model = gltf.scene
    if (session.signal.aborted) {
      releaseModel(model)
      return
    }
    model.traverse(object => {
      if (object instanceof Mesh) object.castShadow = true
    })
    const bounds = new Box3().setFromObject(model, true)
    const camera = new PerspectiveCamera(32, 1, 0.1, 100)
    scene.background = new Color('#191b1e')
    scene.fog = new Fog('#191b1e', 7, 21)
    const room = new RoomEnvironment()
    const generator = new PMREMGenerator(gl)
    try {
      environment = generator.fromScene(room, 0.025, 0.1, 100, { size: 128 })
    } finally {
      generator.dispose()
      room.dispose()
    }
    scene.environment = environment.texture
    scene.environmentRotation.set(0, -0.28, 0)
    const size = host.getBoundingClientRect()
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const shots = storyShots(model, bounds)
    let position = preference.matches ? 0 : story?.get() ?? 0
    const motion = { progress: position > 0 || preference.matches || skip?.aborted || document.hidden ? 1 : 0 }
    let aspect = size.width / size.height
    const target = new Box3()
    const direction = new Vector3()
    let visitor: VisitorCamera | undefined
    const stage = host.closest('.studio-stage')
    function updateMarker(name: string, point: Vector3, facing: boolean) {
      const marker = stage?.querySelector<HTMLElement>(`[data-hotspot="${name}"]`)
      if (!marker) return
      const projected = point.clone().project(camera)
      marker.hidden = !facing || Math.abs(projected.x) > 0.94 || Math.abs(projected.y) > 0.94
        || Math.abs(projected.z) > 1
      marker.style.setProperty('--hotspot-x', `${(1 + projected.x) * 50}%`)
      marker.style.setProperty('--hotspot-y', `${(1 - projected.y) * 50}%`)
    }
    function compose() {
      if (visitor) {
        const subject = visitor.subject
        const shot = subject === 'wheel' ? shots[1] : subject === 'lamp' ? shots[2] : shots[0]
        const view = subject === 'vehicle' ? visitor.direction() : shot.direction.clone()
        camera.zoom = visitor.magnification
        frame(camera, shot.box, aspect, 1, view)
        camera.updateMatrixWorld()
        scene.environmentIntensity = shot.light
        canvas.setAttribute('aria-label', subject === 'wheel' ? 'Front wheel and fender detail' :
          subject === 'lamp' ? 'Front headlamp and hood detail' : 'Interactive vehicle view')
        updateMarker('wheel', shots[1].marker, subject === 'vehicle' && view.z > 0.28)
        updateMarker('lamp', shots[2].marker, subject === 'vehicle' && view.x > 0.15 && view.z > -0.1)
        return
      }
      camera.zoom = 1
      const description = position < 0.25 ? 'Three-quarter studio view of the vehicle' :
        position < 0.75 ? 'Front wheel and fender detail' : 'Front headlamp and hood detail'
      if (canvas.getAttribute('aria-label') !== description) canvas.setAttribute('aria-label', description)
      if (position === 0) {
        frame(camera, bounds, aspect, motion.progress)
        scene.environmentIntensity = 0.50 + (shots[0].light - 0.50) * motion.progress
        return
      }
      const [from, to] = position <= 0.5 ? [shots[0], shots[1]] : [shots[1], shots[2]]
      const t = position <= 0.5 ? 2 * position : 2 * position - 1
      const mix = t * t * (3 - 2 * t)
      target.min.copy(from.box.min).lerp(to.box.min, mix)
      target.max.copy(from.box.max).lerp(to.box.max, mix)
      direction.copy(from.direction).lerp(to.direction, mix)
      // Lift gently over the arch between chapters while keeping both endpoints exact.
      direction.y += 0.075 * 4 * mix * (1 - mix)
      frame(camera, target, aspect, 1, direction)
      scene.environmentIntensity = from.light + (to.light - from.light) * mix
    }
    compose()
    root = createRoot(canvas)
    await root.configure({ gl, scene, camera, size, shadows: true, frameloop: 'demand', dpr: [1, 1.5] })
    if (session.signal.aborted) return
    let presented = false
    let light: DirectionalLight | null = null
    let activeFrame = false
    scene.onBeforeRender = () => {
      if (!activeFrame) return
      activeFrame = false
      if (probe || document.hidden || graphics.store.getState().mode !== 'auto') return
      const start = performance.now()
      probe = requestAnimationFrame(() => {
        probe = 0
        if (!document.hidden && !session.signal.aborted) graphics.sample(performance.now() - start, performance.now())
      })
    }
    const store = root.render(<>
      <directionalLight ref={node => { light = node }} position={[2, 6, 3.5]} intensity={2.05} color="#ffefd9" castShadow
        shadow-autoUpdate={false} shadow-needsUpdate={true}
        shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-normalBias={0.015} />
      <primitive object={model} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, bounds.min.y - 0.003, 0]} receiveShadow
        onAfterRender={() => {
          if (!presented && !session.signal.aborted) {
            presented = true
            if (motion.progress === 1) report('ready')
            else {
              reveal = gsap.to(motion, {
                progress: 1, duration: 1.45, ease: 'power2.inOut', paused: true,
                onUpdate: () => {
                  activeFrame = true
                  compose()
                  store.getState().invalidate()
                },
                onComplete: () => {
                  cancelAnimationFrame(revealFrame)
                  report('ready')
                },
              })
              // Seek by elapsed time so sparse GPU frames retain the intended shot duration.
              const shot = reveal
              let started: number | undefined
              const advance = () => {
                // Eased camera progress may reach 1 before the timeline completes.
                if (session.signal.aborted || reveal !== shot || shot.progress() === 1) return
                const now = performance.now()
                if (started === undefined) {
                  // The first GPU submission can block before the browser presents it.
                  started = now
                  report('revealing')
                }
                shot.time((now - started) / 1000)
                if (shot.progress() < 1) revealFrame = requestAnimationFrame(advance)
              }
              revealFrame = requestAnimationFrame(advance)
            }
          }
        }}>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#1d1e22" roughness={0.94} />
      </mesh>
    </>)
    releasePaint = bindBodyPaint(model, () => store.getState().invalidate())
    const applyQuality = () => {
      const profile = profiles[graphics.store.getState().level]
      const state = store.getState()
      const dpr = Math.min(profile.cap, window.devicePixelRatio * profile.scale)
      if (state.viewport.dpr !== dpr) state.setDpr(dpr)
      if (light && light.shadow.mapSize.x !== profile.shadow) {
        light.shadow.dispose()
        light.shadow.map = null
        light.shadow.mapPass = null
        light.shadow.mapSize.setScalar(profile.shadow)
        light.shadow.needsUpdate = true
        state.invalidate()
      }
    }
    releaseGraphics = graphics.store.subscribe((next, previous) => {
      if (next.mode !== previous.mode) {
        cancelAnimationFrame(probe)
        probe = 0
      }
      applyQuality()
    })
    applyQuality()
    const settle = () => {
      if (reveal ? reveal.progress() === 1 : motion.progress === 1) return
      reveal?.progress(1)
      motion.progress = 1
      compose()
      store.getState().invalidate()
    }
    const renderVisitor = () => {
      activeFrame = true
      compose()
      store.getState().invalidate()
    }
    const endDrag = bindOrbit(canvas, session.signal, () => Boolean(visitor), radians => {
      visitor?.rotate(radians)
      renderVisitor()
    })
    if (controls) {
      let inspection: VisitorCamera | undefined
      let photoSession: AbortController | undefined
      const unsubscribe = controls.onPhoto(() => {
        endDrag()
        if (controls.isPhoto() && visitor) {
          inspection = visitor
          visitor = Object.assign(new VisitorCamera(), inspection)
          photoSession = new AbortController()
        } else {
          photoSession?.abort()
          photoSession = undefined
          if (visitor && inspection) {
            visitor = inspection
            compose()
            store.getState().invalidate()
          }
          inspection = undefined
        }
      })
      const unbind = controls.bindCapture((ratio, signal) => {
        if (!photoSession || document.hidden || gl.getContext().isContextLost()) {
          throw new Error('Live frame unavailable.')
        }
        const size = gl.getSize(new Vector2())
        const dpr = gl.getPixelRatio()
        const crop = photoCrop(size.x, size.y, ratio)
        const shot = camera.clone()
        shot.setViewOffset(size.x, size.y, crop.x, crop.y, crop.width, crop.height)
        // Exclude the explicit capture workload from automatic interactive timing.
        cancelAnimationFrame(probe)
        probe = 0
        activeFrame = false
        try {
          gl.setDrawingBufferSize(photoWidth, photoWidth / photoRatios[ratio], 1)
          gl.render(scene, shot)
          // Copy before returning to the browser or resizing its transient buffer.
          return exportPhoto(canvas, ratio, AbortSignal.any([signal, photoSession.signal, session.signal]))
        } finally {
          gl.setDrawingBufferSize(size.x, size.y, dpr)
          store.getState().invalidate()
        }
      })
      releasePhotography = () => {
        photoSession?.abort()
        unsubscribe()
        unbind()
      }
    }
    const releaseVisitor = () => {
      if (!visitor) return
      endDrag()
      visitor = undefined
      canvas.style.removeProperty('touch-action')
      canvas.style.removeProperty('cursor')
      controls?.setActive(false)
      renderVisitor()
    }
    unsubscribeVisitor = controls?.subscribe(command => {
      if (command === 'enter') {
        if (visitor || !presented) return
        settle()
        visitor = new VisitorCamera()
        canvas.style.touchAction = 'pan-y pinch-zoom'
        canvas.style.cursor = 'grab'
        controls.setActive(true)
      } else if (command === 'exit') {
        releaseVisitor()
        return
      } else if (!visitor || !visitor.apply(command)) {
        return
      }
      renderVisitor()
    })
    const seek = () => {
      const next = preference.matches ? 0 : story?.get() ?? 0
      if (next === position) return
      // Settle the elapsed-time reveal before scroll takes permanent camera ownership.
      settle()
      position = next
      if (controls?.isPhoto()) return
      activeFrame = true
      if (visitor) {
        releaseVisitor()
        return
      }
      compose()
      store.getState().invalidate()
    }
    const options = { signal: session.signal }
    window.addEventListener('hashchange', releaseVisitor, options)
    preference.addEventListener('change', () => { settle(); seek() }, options)
    skip?.addEventListener('abort', settle, options)
    const visibility = () => {
      cancelAnimationFrame(probe)
      probe = 0
      activeFrame = false
      graphics.clear()
      store.getState().setFrameloop(document.hidden ? 'never' : 'demand')
      if (document.hidden) settle()
      else store.getState().invalidate()
    }
    document.addEventListener('visibilitychange', visibility, options)
    if (document.hidden) visibility()
    if (skip?.aborted || preference.matches || document.hidden) settle()
    unsubscribeStory = story?.subscribe(seek)
    seek()
    observer = new ResizeObserver(() => {
      const { width, height } = host.getBoundingClientRect()
      if (width && height) {
        applyQuality()
        store.getState().setSize(width, height)
        aspect = width / height
        compose()
        store.getState().invalidate()
      }
    })
    observer.observe(host)
  } catch {
    if (!session.signal.aborted) {
      stop()
      report('error')
    }
  }
}
