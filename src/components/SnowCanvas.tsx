import { useEffect, useRef } from 'react'
import type { TreePalette } from '../types/christmas'

interface SnowCanvasProps {
  palette?: TreePalette
  /** 每次数值变化时在屏幕中央上方触发一次金色星尘粒子爆发 */
  burstCount?: number
  /** 当全屏 3D 场景接管画布时暂停 2D 飘雪以节省手机/微信端 GPU 开销 */
  paused?: boolean
}

interface Snowflake {
  x: number
  y: number
  radius: number
  speedY: number
  speedX: number
  opacity: number
  phase: number
}

interface Firefly {
  x: number
  y: number
  radius: number
  vx: number
  vy: number
  hue: string
  alpha: number
  phase: number
}

interface BurstParticle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  life: number
  maxLife: number
  color: string
}

const SKY_GRADIENTS: Record<TreePalette, string> = {
  'caramel-gold': 'from-[#160d14] via-[#26161b] to-[#0b0e1c]',
  'frost-silver': 'from-[#041022] via-[#0a233d] to-[#071222]',
  'forest-emerald': 'from-[#041210] via-[#0b261e] to-[#060d18]',
  'aurora-rose': 'from-[#170c24] via-[#2a1336] to-[#0e0f24]',
}

export function SnowCanvas({
  palette = 'frost-silver',
  burstCount = 0,
  paused = false,
}: SnowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const burstsRef = useRef<BurstParticle[]>([])
  const pausedRef = useRef(paused)
  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    if (burstCount <= 0) return
    const width = window.innerWidth
    const height = window.innerHeight
    const cx = width * 0.5
    const cy = height * 0.36
    const colors = ['#fef08a', '#fbbf24', '#7dd3fc', '#f9a8d4', '#ffffff']
    for (let i = 0; i < 36; i++) {
      const angle = (Math.PI * 2 * i) / 36 + Math.random() * 0.25
      const speed = Math.random() * 4.2 + 1.6
      burstsRef.current.push({
        x: cx + (Math.random() - 0.5) * 40,
        y: cy + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        radius: Math.random() * 2.8 + 1.4,
        life: 0,
        maxLife: 45 + Math.random() * 25,
        color: colors[i % colors.length],
      })
    }
  }, [burstCount])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId = 0
    let width = window.innerWidth
    let height = window.innerHeight

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const snowCount = Math.min(130, Math.floor((width * height) / 9500))
    const flakes: Snowflake[] = Array.from({ length: snowCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.5 + 0.8,
      speedY: Math.random() * 0.85 + 0.35,
      speedX: (Math.random() - 0.5) * 0.45,
      opacity: Math.random() * 0.65 + 0.25,
      phase: Math.random() * Math.PI * 2,
    }))

    const fireflyCount = 28
    const fireflies: Firefly[] = Array.from({ length: fireflyCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.2 + 1.2,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -Math.random() * 0.4 - 0.15,
      hue: idx % 3 === 0 ? '253, 224, 71' : idx % 3 === 1 ? '125, 211, 252' : '249, 168, 212',
      alpha: Math.random() * 0.5 + 0.3,
      phase: Math.random() * Math.PI * 2,
    }))

    let tick = 0
    const render = () => {
      if (pausedRef.current) {
        ctx.clearRect(0, 0, width, height)
        animationFrameId = requestAnimationFrame(render)
        return
      }
      tick += 0.018
      ctx.clearRect(0, 0, width, height)

      // 1. 漫天飘雪
      for (const flake of flakes) {
        flake.y += flake.speedY
        flake.x += flake.speedX + Math.sin(tick + flake.phase) * 0.25

        if (flake.y > height + 8) {
          flake.y = -8
          flake.x = Math.random() * width
        }
        if (flake.x > width + 8) flake.x = -8
        if (flake.x < -8) flake.x = width + 8

        const alpha = flake.opacity * (0.72 + 0.28 * Math.sin(tick * 1.7 + flake.phase))
        ctx.beginPath()
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 252, 245, ${alpha})`
        ctx.fill()
      }

      // 2. 上升的魔法萤火虫星尘
      for (const f of fireflies) {
        f.x += f.vx + Math.sin(tick * 0.9 + f.phase) * 0.3
        f.y += f.vy
        if (f.y < -12) {
          f.y = height + 12
          f.x = Math.random() * width
        }
        const glowAlpha = f.alpha * (0.5 + 0.5 * Math.sin(tick * 2.3 + f.phase))
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * 4.5)
        grad.addColorStop(0, `rgba(${f.hue}, ${glowAlpha})`)
        grad.addColorStop(1, `rgba(${f.hue}, 0)`)
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.radius * 4.5, 0, Math.PI * 2)
        ctx.fillStyle = grad
        ctx.fill()
      }

      // 3. 交互星尘爆发粒子
      if (burstsRef.current.length > 0) {
        const nextBursts: BurstParticle[] = []
        for (const p of burstsRef.current) {
          p.life += 1
          if (p.life >= p.maxLife) continue
          p.x += p.vx
          p.y += p.vy
          p.vy += 0.045 // 轻微重力下落
          p.vx *= 0.985

          const progress = p.life / p.maxLife
          const alpha = 1 - progress
          ctx.save()
          ctx.globalAlpha = alpha
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.radius * (1 - progress * 0.4), 0, Math.PI * 2)
          ctx.fillStyle = p.color
          ctx.shadowBlur = 10
          ctx.shadowColor = p.color
          ctx.fill()
          ctx.restore()
          nextBursts.push(p)
        }
        burstsRef.current = nextBursts
      }

      animationFrameId = requestAnimationFrame(render)
    }

    animationFrameId = requestAnimationFrame(render)

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-0 bg-gradient-to-b transition-colors duration-1000 ${SKY_GRADIENTS[palette]}`}
    >
      <div
        className="absolute inset-x-0 top-0 h-96 opacity-35 blur-3xl transition-opacity duration-1000"
        style={{
          background:
            palette === 'frost-silver'
              ? 'radial-gradient(ellipse at 30% 20%, rgba(56, 189, 248, 0.4), transparent 60%), radial-gradient(ellipse at 72% 15%, rgba(167, 139, 250, 0.35), transparent 55%)'
              : palette === 'aurora-rose'
                ? 'radial-gradient(ellipse at 35% 18%, rgba(244, 114, 182, 0.4), transparent 60%), radial-gradient(ellipse at 70% 25%, rgba(192, 132, 252, 0.35), transparent 55%)'
                : 'radial-gradient(ellipse at 50% 22%, rgba(251, 191, 36, 0.3), transparent 65%)',
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  )
}
