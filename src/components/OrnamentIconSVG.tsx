import type { OrnamentKind } from '../types/christmas'

interface OrnamentIconSVGProps {
  kind: OrnamentKind
  color?: string
  size?: number
  className?: string
  matchedHost?: boolean
}

/**
 * 🎁 使用 GitHub 开源 Microsoft Fluent Emoji 3D 高清渲染 PNG 道具图片
 * 与 3D 圣诞树上挂出的精灵图 100% 一一对应
 */
export function OrnamentIconSVG({
  kind,
  size = 42,
  className = '',
  matchedHost = false,
}: OrnamentIconSVGProps) {
  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {matchedHost && (
        <span className="pointer-events-none absolute -inset-1 rounded-full border border-dashed border-amber-300/80 shadow-[0_0_12px_rgba(253,224,71,0.45)]" />
      )}
      <img
        src={`./ornaments/${kind}.webp`}
        alt={kind}
        width={size}
        height={size}
        decoding="async"
        loading="lazy"
        className="h-full w-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
      />
    </div>
  )
}
