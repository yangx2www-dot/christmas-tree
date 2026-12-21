import type { HTMLAttributes, PointerEvent, ReactNode } from 'react'
import { useCallback, useRef } from 'react'

interface LuxuryGlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  /** 是否开启 4 秒旋转一圈的流光边框（Border Beam） */
  borderBeam?: boolean
  /** 是否开启跟随鼠标的内部聚光灯（Spotlight） */
  spotlight?: boolean
  /** 材质色系：velvet(暖冬绯红丝绒) / indigo(午夜靛蓝黑曜石) */
  variant?: 'velvet' | 'indigo'
  /** 圆角类名，默认 rounded-[26px] */
  roundedClass?: string
  /** 内层面板自定义类名 */
  innerClassName?: string
  /** 聚光灯主色，默认暖冬绯红×香槟金 */
  spotlightColor?: string
}

/**
 * ✦ Option C · 暖冬丝绒绘本（Warm Aurora Velvet）奢华玻璃容器
 * - 【03 流光边框 Border Beam】：conic-gradient 绯红→亮香槟金高光沿圆角边框 4s 匀速旋转 + 外层柔光晕，内层纯色深面板遮住仅露 2px 流光细边
 * - 【04 聚光灯 Spotlight】：跟随指针的面板内部径向光晕，中心微亮、边缘柔和衰减，离开淡出
 */
export function LuxuryGlassCard({
  children,
  borderBeam = true,
  spotlight = true,
  variant = 'indigo',
  roundedClass = 'rounded-[26px]',
  className = '',
  innerClassName = '',
  spotlightColor = 'rgba(244, 63, 94, 0.17)',
  ...rest
}: LuxuryGlassCardProps) {
  const spotRef = useRef<HTMLDivElement | null>(null)

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (!spotlight || !spotRef.current) return
      const rect = e.currentTarget.getBoundingClientRect()
      spotRef.current.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
      spotRef.current.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
      spotRef.current.style.opacity = '1'
    },
    [spotlight],
  )

  const handlePointerLeave = useCallback(() => {
    if (!spotRef.current) return
    spotRef.current.style.opacity = '0'
  }, [])

  const surfaceBg =
    variant === 'velvet'
      ? 'bg-gradient-to-b from-[#2c1120] via-[#1f0f1c] to-[#131223]'
      : 'bg-gradient-to-b from-[#171a2b] via-[#121526] to-[#0e111f]'

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`group relative isolate ${roundedClass} ${className}`}
      {...rest}
    >
      {/* 外层柔和流光扩散光晕（明确 z-0，绝不被父级吃掉） */}
      {borderBeam && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-[4px] z-0 overflow-hidden ${roundedClass} opacity-65 blur-[10px]`}
        >
          <div className="border-beam-conic absolute top-1/2 left-1/2 aspect-square w-[260%] -translate-x-1/2 -translate-y-1/2" />
        </div>
      )}

      {/* 精确 2px 流光边框主体层（z-10，旋转流光在 z-0，内层纯色遮罩在 z-10） */}
      <div
        className={`relative z-10 isolate overflow-hidden ${roundedClass} bg-[#e8c872]/18 p-[2px] shadow-[0_24px_72px_rgba(0,0,0,0.72)]`}
      >
        {borderBeam && (
          <div
            aria-hidden="true"
            className="border-beam-conic pointer-events-none absolute top-1/2 left-1/2 z-0 aspect-square w-[260%] -translate-x-1/2 -translate-y-1/2"
          />
        )}

        {/* 内层纯色深丝绒遮罩面板（仅露出外圈 2px 旋转流光边框） */}
        <div
          className={`relative z-10 overflow-hidden rounded-[calc(26px-2px)] ${surfaceBg} shadow-[inset_0_1px_0_rgba(255,229,164,0.18)] ${innerClassName}`}
        >
          {/* 顶部固有暖冬微光雾晕 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              backgroundImage:
                'radial-gradient(280px circle at 50% 0%, rgba(244, 63, 94, 0.14), rgba(232, 200, 114, 0.08) 46%, transparent 74%)',
            }}
          />

          {/* 内部跟随指针的聚光灯层（严格限制在面板内部） */}
          {spotlight && (
            <div
              ref={spotRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 ease-out"
              style={{
                background: `radial-gradient(320px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${spotlightColor}, rgba(232, 200, 114, 0.11) 42%, transparent 72%)`,
              }}
            />
          )}

          {/* 面板实际内容 */}
          <div className="relative z-10">{children}</div>
        </div>
      </div>
    </div>
  )
}

interface SpotlightPanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  spotlightColor?: string
}

/**
 * 轻量内部聚光灯子面板（用于选项按钮、信件纸面容器等）
 */
export function SpotlightPanel({
  children,
  className = '',
  spotlightColor = 'rgba(232, 200, 114, 0.16)',
  ...rest
}: SpotlightPanelProps) {
  const spotRef = useRef<HTMLDivElement | null>(null)

  const handlePointerMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (!spotRef.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    spotRef.current.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    spotRef.current.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
    spotRef.current.style.opacity = '1'
  }, [])

  const handlePointerLeave = useCallback(() => {
    if (!spotRef.current) return
    spotRef.current.style.opacity = '0'
  }, [])

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative overflow-hidden ${className}`}
      {...rest}
    >
      <div
        ref={spotRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 ease-out"
        style={{
          background: `radial-gradient(240px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${spotlightColor}, rgba(244, 63, 94, 0.07) 48%, transparent 74%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
