import { useEffect, useRef } from 'react'

/**
 * Fondo animado de la portada: una galaxia espiral que gira muy despacio.
 * Se dibuja en canvas (pesa 0 KB frente a un video), se pausa fuera de pantalla
 * o con la pestaña oculta, y queda quieta con "reducir movimiento".
 * Si la tienda tiene un video propio (ajuste `hero_video`), se muestra el video en su lugar.
 */
export function GalaxyBackground({ video }: { video?: string }) {
  if (video) {
    return (
      <div className="absolute inset-0 overflow-hidden" aria-hidden>
        <video
          src={video}
          className="h-full w-full object-cover opacity-70"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-space-950 via-space-950/70 to-transparent" />
      </div>
    )
  }
  return <GalaxyCanvas />
}

type Particle = { r: number; a: number; size: number; color: string; alpha: number; speed: number; drift: number }

const CORE = ['#eaf8ff', '#a8e0ff', '#5cc0ff']
const ARMS = ['#ffffff', '#cfe6ff', '#4fb4ff', '#1e9bff', '#b48cff']

function makeParticles(count: number): Particle[] {
  const arms = 3
  const list: Particle[] = []
  for (let i = 0; i < count; i++) {
    // Distribución exponencial: más densidad cerca del núcleo.
    const r = Math.min(1, -Math.log(1 - Math.random() * 0.985) / 3.2)
    const arm = (i % arms) * ((Math.PI * 2) / arms)
    const twist = r * 5.2
    const scatter = (Math.random() - 0.5) * (0.55 - r * 0.25)
    const inCore = r < 0.16
    list.push({
      r,
      a: arm + twist + scatter,
      size: inCore ? 0.8 + Math.random() * 1.1 : 0.7 + Math.random() * 1.4,
      color: inCore ? CORE[i % CORE.length] : ARMS[i % ARMS.length],
      alpha: inCore ? 0.6 + Math.random() * 0.4 : 0.35 + Math.random() * 0.65,
      // Rotación diferencial: el centro gira más rápido que los bordes.
      speed: 0.018 / (0.25 + r),
      drift: (Math.random() - 0.5) * 0.04,
    })
  }
  return list
}

function GalaxyCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let dpr = 1
    let particles: Particle[] = []
    let frame = 0
    let visible = true
    let last = performance.now()
    let t = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      particles = makeParticles(width < 640 ? 1400 : 3200)
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      const mobile = width < 768
      // En el celular la galaxia queda detrás del logo, para que no tape el título.
      const phone = width < 640
      const cx = phone ? width - 64 : mobile ? width * 0.55 : width * 0.7
      const cy = phone ? 96 : mobile ? Math.min(height * 0.17, 175) : height * 0.5
      const radius = mobile ? width * 0.62 : Math.min(width * 0.42, height * 0.95)
      const tilt = 0.38
      const rot = -0.35
      const cos = Math.cos(rot)
      const sin = Math.sin(rot)

      // Halo del núcleo
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.45)
      glow.addColorStop(0, 'rgba(150, 215, 255, 0.45)')
      glow.addColorStop(0.3, 'rgba(30, 155, 255, 0.14)')
      glow.addColorStop(1, 'rgba(30, 155, 255, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, width, height)

      ctx.globalCompositeOperation = 'lighter'
      for (const p of particles) {
        const angle = p.a + t * p.speed
        const d = p.r * radius
        const x = Math.cos(angle) * d
        const y = Math.sin(angle) * d * tilt + p.drift * radius * (1 - p.r)
        const px = cx + x * cos - y * sin
        const py = cy + x * sin + y * cos
        if (px < -4 || py < -4 || px > width + 4 || py > height + 4) continue
        ctx.globalAlpha = p.alpha
        ctx.fillStyle = p.color
        ctx.fillRect(px, py, p.size, p.size)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }

    const loop = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000
      last = now
      t += dt
      draw()
      frame = visible ? requestAnimationFrame(loop) : 0
    }

    const start = () => {
      if (reduce || frame || !visible || document.hidden) return
      last = performance.now()
      frame = requestAnimationFrame(loop)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }

    resize()
    draw()
    start()

    const ro = new ResizeObserver(() => {
      resize()
      draw()
    })
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    io.observe(canvas)
    const onVisibility = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />
}
