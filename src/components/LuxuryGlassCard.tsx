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
 * - 【03 流光边框 Border Beam】：绯红→香槟金 conic-gradient 高光沿圆角边框 4s 旋转 + 外层柔光晕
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
  spotlightColor = 'rgba(244, 63, 94, 0.14)',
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
      ? 'bg-gradient-to-b from-[#2f1221]/92 via-[#23101d]/94 to-[#161224]/96'
      : 'bg-gradient-to-b from-[#1a1d2d]/94 via-[#141726]/95 to-[#101321]/97'

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`group relative isolate ${roundedClass} ${className}`}
      {...rest}
    >
      {/* 外层极柔和流光扩散光晕 */}
      {borderBeam && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-[3px] -z-20 overflow-hidden ${roundedClass} opacity-55 blur-md`}
        >
          <div className="border-beam-conic absolute top-1/2 left-1/2 aspect-square w-[240%] -translate-x-1/2 -translate-y-1/2" />
        </div>
      )}

      {/* 精确 1.5px 流光边框主体层（4s 一圈 conic-gradient，padding 防止边距折叠） */}
      <div className={`relative overflow-hidden ${roundedClass} p-[1.5px]`}>
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${roundedClass} bg-[#e8c872]/22`}
        >
          {borderBeam && (
            <div className="border-beam-conic absolute top-1/2 left-1/2 aspect-square w-[240%] -translate-x-1/2 -translate-y-1/2 opacity-100" />
          )}
        </div>

        {/* 内层暖冬丝绒 / 午夜靛蓝遮罩面板 */}
        <div
          className={`relative overflow-hidden ${roundedClass} ${surfaceBg} shadow-[0_24px_72px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,229,164,0.16)] backdrop-blur-xl ${innerClassName}`}
        >
          {/* 顶部固有暖冬微光雾晕 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              backgroundImage:
                'radial-gradient(280px circle at 50% 0%, rgba(244, 63, 94, 0.13), rgba(232, 200, 114, 0.07) 46%, transparent 74%)',
            }}
          />

          {/* 内部跟随指针的聚光灯层（严格限制在面板内部） */}
          {spotlight && (
            <div
              ref={spotRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 ease-out"
              style={{
                background: `radial-gradient(340px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${spotlightColor}, rgba(232, 200, 114, 0.085) 45%, transparent 72%)`,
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
  spotlightColor = 'rgba(232, 200, 114, 0.14)',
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
          background: `radial-gradient(240px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${spotlightColor}, rgba(244, 63, 94, 0.06) 48%, transparent 74%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
