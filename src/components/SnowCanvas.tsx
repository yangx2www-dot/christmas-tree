import { useEffect, useRef } from 'react'
import type { SkyTheme } from '../types/christmas'

interface Snowflake {
  x: number
  y: number
  radius: number
  speedY: number
  speedX: number
  opacity: number
  twinkleOffset: number
}

interface SnowCanvasProps {
  skyTheme?: SkyTheme
}

const SKY_GRADIENTS: Record<SkyTheme, string> = {
  'aurora-night': 'from-[#061326] via-[#0c263b] to-[#081524]',
  'cabin-warmth': 'from-[#160e18] via-[#26171d] to-[#0f1322]',
  'silent-midnight': 'from-[#050816] via-[#0d1734] to-[#081024]',
  'pink-twilight': 'from-[#1a1026] via-[#2b1733] to-[#121226]',
}

export function SnowCanvas({ skyTheme = 'silent-midnight' }: SnowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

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

    const count = Math.min(110, Math.floor((width * height) / 11000))
    const flakes: Snowflake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.4 + 0.8,
      speedY: Math.random() * 0.8 + 0.35,
      speedX: (Math.random() - 0.5) * 0.45,
      opacity: Math.random() * 0.65 + 0.25,
      twinkleOffset: Math.random() * Math.PI * 2,
    }))

    let tick = 0
    const render = () => {
      tick += 0.015
      ctx.clearRect(0, 0, width, height)

      for (const flake of flakes) {
        flake.y += flake.speedY
        flake.x += flake.speedX + Math.sin(tick + flake.twinkleOffset) * 0.22

        if (flake.y > height + 8) {
          flake.y = -8
          flake.x = Math.random() * width
        }
        if (flake.x > width + 8) flake.x = -8
        if (flake.x < -8) flake.x = width + 8

        const alpha = flake.opacity * (0.75 + 0.25 * Math.sin(tick * 1.8 + flake.twinkleOffset))
        ctx.beginPath()
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 252, 245, ${alpha})`
        ctx.fill()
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
    <div className={`pointer-events-none fixed inset-0 z-0 bg-gradient-to-b transition-colors duration-1000 ${SKY_GRADIENTS[skyTheme]}`}>
      {skyTheme === 'aurora-night' && (
        <div
          className="absolute inset-x-0 top-0 h-80 opacity-35 blur-3xl transition-opacity duration-1000"
          style={{
            background:
              'radial-gradient(ellipse at 30% 20%, rgba(52, 211, 153, 0.45), transparent 60%), radial-gradient(ellipse at 72% 15%, rgba(167, 139, 250, 0.4), transparent 55%)',
          }}
        />
      )}
      {skyTheme === 'cabin-warmth' && (
        <div
          className="absolute inset-x-0 bottom-0 h-96 opacity-30 blur-3xl transition-opacity duration-1000"
          style={{
            background: 'radial-gradient(ellipse at 50% 90%, rgba(251, 146, 60, 0.38), transparent 65%)',
          }}
        />
      )}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  )
}
