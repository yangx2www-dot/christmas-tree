import { motion } from 'framer-motion'
import type { GingerbreadAccessory, GingerbreadStyle } from '../types/christmas'

interface GingerbreadManSVGProps {
  style: GingerbreadStyle
  name?: string
  className?: string
  wave?: boolean
}

const ACCESSORY_IMG: Record<GingerbreadAccessory, string> = {
  'santa-hat': './gingerbread/santa-hat.webp',
  cocoa: './gingerbread/cocoa.webp',
  bell: './gingerbread/bell.webp',
  none: './gingerbread/none.webp',
}

/**
 * 🍪 3D Pixar 立体粘土烘焙质感姜饼人
 * 使用透明高清 3D 渲染素材，搭配动态星光光环底晕与配色铭牌，彻底告别简陋 2D 矢量小人
 */
export function GingerbreadManSVG({
  style,
  name,
  className = 'w-28 h-32',
  wave = true,
}: GingerbreadManSVGProps) {
  const acc: GingerbreadAccessory = style.accessory ?? 'none'
  const imgSrc = ACCESSORY_IMG[acc] ?? ACCESSORY_IMG.none
  const haloColor = style.scarfColor || '#fbbf24'

  return (
    <div className={`relative flex flex-col items-center justify-end ${className}`}>
      {/* 角色背后的专属柔光星环氛围晕 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[78%] w-[78%] -translate-x-1/2 -translate-y-[56%] rounded-full opacity-40 blur-xl transition-colors duration-500"
        style={{
          background: `radial-gradient(circle, ${haloColor} 0%, transparent 72%)`,
        }}
      />

      {/* 角色本体（轻柔呼吸微晃） */}
      <motion.div
        animate={wave ? { rotate: [-2.2, 2.2, -2.2], y: [0, -4, 0] } : undefined}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 flex w-full flex-1 items-center justify-center"
      >
        <img
          src={imgSrc}
          alt={name ? `${name} 的圣诞姜饼人` : '圣诞姜饼人'}
          className="max-h-full max-w-full object-contain select-none"
          style={{
            filter: `drop-shadow(0 10px 18px rgba(0, 0, 0, 0.55)) drop-shadow(0 0 12px ${haloColor}55)`,
          }}
        />
      </motion.div>

      {/* 精致流光配色铭牌 */}
      {name && (
        <span
          className="relative z-10 mt-1.5 inline-flex items-center gap-1.5 rounded-full border bg-slate-950/85 px-3 py-0.5 text-[11px] font-medium text-amber-50 shadow-md backdrop-blur-md transition-colors duration-300"
          style={{
            borderColor: `${haloColor}88`,
            boxShadow: `0 0 14px ${haloColor}33`,
          }}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: haloColor, boxShadow: `0 0 6px ${haloColor}` }}
          />
          {name}
        </span>
      )}
    </div>
  )
}
