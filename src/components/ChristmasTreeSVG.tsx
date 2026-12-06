import { motion } from 'framer-motion'
import { useId } from 'react'
import type { LightStyle, TreeAppearance, TreePalette, TreeShape } from '../types/christmas'

interface ChristmasTreeSVGProps {
  tree: TreeAppearance
  className?: string
  label?: string
  /** 是否开启入场生长动画 */
  animateGrowth?: boolean
}

const PALETTE_COLORS: Record<
  TreePalette,
  { top: string; mid: string; bottom: string; frost: string; glow: string }
> = {
  'forest-emerald': {
    top: '#2dd4bf',
    mid: '#15803d',
    bottom: '#064e3b',
    frost: '#d1fae5',
    glow: 'rgba(16, 185, 129, 0.35)',
  },
  'frost-silver': {
    top: '#e0f2fe',
    mid: '#38bdf8',
    bottom: '#0c4a6e',
    frost: '#f8fafc',
    glow: 'rgba(125, 211, 252, 0.38)',
  },
  'caramel-gold': {
    top: '#fde68a',
    mid: '#166534',
    bottom: '#14532d',
    frost: '#fef3c7',
    glow: 'rgba(251, 191, 36, 0.35)',
  },
  'aurora-rose': {
    top: '#fbcfe8',
    mid: '#be185d',
    bottom: '#4c1d95',
    frost: '#fdf2f8',
    glow: 'rgba(244, 114, 182, 0.35)',
  },
}

const LIGHT_COLORS: Record<LightStyle, string[]> = {
  'warm-amber': ['#fde047', '#fbbf24', '#fffbeb', '#fb923c'],
  multicolor: ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#f472b6'],
  'ice-blue': ['#e0f2fe', '#7dd3fc', '#38bdf8', '#c4b5fd'],
  'rose-gold': ['#fbcfe8', '#fda4af', '#fde68a', '#f472b6'],
}

// 预设树上的挂件坐标（覆盖树冠上中下）
const ORNAMENT_POSITIONS = [
  { x: 150, y: 122 },
  { x: 128, y: 156 },
  { x: 172, y: 160 },
  { x: 112, y: 204 },
  { x: 152, y: 212 },
  { x: 188, y: 202 },
  { x: 100, y: 256 },
  { x: 145, y: 262 },
  { x: 196, y: 254 },
]

function renderFoliageLayers(shape: TreeShape, gradId: string, frostColor: string, animateGrowth: boolean) {
  const layerProps = (delay: number) =>
    animateGrowth
      ? {
          initial: { scale: 0.72, opacity: 0 },
          animate: { scale: 1, opacity: 1 },
          transition: { duration: 0.55, delay, ease: 'easeOut' as const },
        }
      : {}

  if (shape === 'slender-fir') {
    return (
      <g>
        <motion.path
          {...layerProps(0.05)}
          d="M150 185 C120 225 90 262 72 288 Q150 302 228 288 C210 262 180 225 150 185 Z"
          fill={`url(#${gradId})`}
        />
        <motion.path
          {...layerProps(0.15)}
          d="M150 132 C126 168 100 198 84 222 Q150 234 216 222 C200 198 174 168 150 132 Z"
          fill={`url(#${gradId})`}
        />
        <motion.path
          {...layerProps(0.25)}
          d="M150 78 C132 112 114 140 100 162 Q150 172 200 162 C186 140 168 112 150 78 Z"
          fill={`url(#${gradId})`}
        />
        <path d="M150 78 C142 98 134 114 128 124 Q150 130 172 124 C166 114 158 98 150 78 Z" fill={frostColor} opacity="0.22" />
      </g>
    )
  }

  if (shape === 'layered-cartoon') {
    return (
      <g>
        <motion.path
          {...layerProps(0.05)}
          d="M150 190 Q95 215 62 275 Q105 292 150 284 Q195 292 238 275 Q205 215 150 190 Z"
          fill={`url(#${gradId})`}
        />
        <motion.path
          {...layerProps(0.15)}
          d="M150 135 Q106 160 78 214 Q115 228 150 220 Q185 228 222 214 Q194 160 150 135 Z"
          fill={`url(#${gradId})`}
        />
        <motion.path
          {...layerProps(0.25)}
          d="M150 76 Q118 106 98 152 Q125 164 150 156 Q175 164 202 152 Q182 106 150 76 Z"
          fill={`url(#${gradId})`}
        />
      </g>
    )
  }

  if (shape === 'fluffy-cedar') {
    return (
      <g>
        <motion.path
          {...layerProps(0.05)}
          d="M150 175 C112 205 74 245 58 280 C76 294 112 292 150 294 C188 292 224 294 242 280 C226 245 188 205 150 175 Z"
          fill={`url(#${gradId})`}
        />
        <motion.path
          {...layerProps(0.15)}
          d="M150 124 C118 152 88 186 72 220 C94 232 122 230 150 232 C178 230 206 232 228 220 C212 186 182 152 150 124 Z"
          fill={`url(#${gradId})`}
        />
        <motion.path
          {...layerProps(0.25)}
          d="M150 74 C126 98 104 128 92 158 C112 168 132 166 150 168 C168 166 188 168 208 158 C196 128 174 98 150 74 Z"
          fill={`url(#${gradId})`}
        />
        <path d="M95 156 Q122 168 150 162 Q178 168 205 156" stroke={frostColor} strokeWidth="3" fill="none" opacity="0.35" strokeLinecap="round" />
      </g>
    )
  }

  // classic-pine
  return (
    <g>
      <motion.path
        {...layerProps(0.05)}
        d="M150 175 L62 284 Q150 302 238 284 Z"
        fill={`url(#${gradId})`}
      />
      <motion.path
        {...layerProps(0.15)}
        d="M150 122 L80 222 Q150 238 220 222 Z"
        fill={`url(#${gradId})`}
      />
      <motion.path
        {...layerProps(0.25)}
        d="M150 72 L100 158 Q150 170 200 158 Z"
        fill={`url(#${gradId})`}
      />
      <path d="M150 72 L126 115 Q150 124 174 115 Z" fill={frostColor} opacity="0.18" />
    </g>
  )
}

export function ChristmasTreeSVG({ tree, className = '', label, animateGrowth = true }: ChristmasTreeSVGProps) {
  const rawId = useId()
  const uid = rawId.replace(/:/g, '')
  const palette = PALETTE_COLORS[tree.palette]
  const lightPalette = LIGHT_COLORS[tree.lights]
  const gradId = `tree-grad-${uid}`
  const starGradId = `star-grad-${uid}`

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      {/* 背后柔和光晕 */}
      <div
        className="pointer-events-none absolute top-10 h-56 w-56 rounded-full blur-3xl transition-colors duration-700"
        style={{ background: palette.glow }}
      />

      <svg
        viewBox="0 0 300 360"
        className="relative z-10 h-full w-full max-w-[300px] drop-shadow-[0_14px_26px_rgba(0,0,0,0.45)]"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={palette.top} />
            <stop offset="48%" stopColor={palette.mid} />
            <stop offset="100%" stopColor={palette.bottom} />
          </linearGradient>
          <radialGradient id={starGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="55%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#d97706" />
          </radialGradient>
        </defs>

        {/* 雪地倒影 */}
        <ellipse cx="150" cy="332" rx="92" ry="14" fill="rgba(226, 232, 240, 0.14)" />

        {/* 树干 */}
        <rect x="136" y="276" width="28" height="44" rx="4" fill="#5c3a21" />
        <rect x="140" y="276" width="8" height="44" rx="2" fill="#7c4f2b" opacity="0.6" />

        {/* 底座装饰 */}
        {tree.base === 'cozy-pot' && (
          <g>
            <path d="M118 296 L182 296 L172 332 L128 332 Z" fill="#991b1b" />
            <rect x="114" y="290" width="72" height="10" rx="4" fill="#dc2626" />
            <path d="M123 312 L177 312" stroke="#fde047" strokeWidth="3" strokeDasharray="6 4" />
          </g>
        )}
        {tree.base === 'gift-pile' && (
          <g>
            <rect x="92" y="302" width="32" height="28" rx="4" fill="#e11d48" />
            <rect x="105" y="302" width="6" height="28" fill="#fde047" />
            <rect x="176" y="306" width="30" height="24" rx="4" fill="#0284c7" />
            <rect x="188" y="306" width="6" height="24" fill="#f8fafc" />
            <rect x="130" y="309" width="40" height="22" rx="4" fill="#d97706" />
            <rect x="147" y="309" width="6" height="22" fill="#fef3c7" />
          </g>
        )}
        {tree.base === 'snow-mound' && (
          <g>
            <path d="M90 326 Q150 302 210 326 Q180 338 150 336 Q120 338 90 326 Z" fill="#e2e8f0" />
            <path d="M104 324 Q150 310 196 324" stroke="#ffffff" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        )}
        {tree.base === 'wood-stump' && (
          <g>
            <ellipse cx="150" cy="322" rx="34" ry="8" fill="#451a03" />
            <ellipse cx="150" cy="319" rx="28" ry="6" fill="#92400e" />
          </g>
        )}

        {/* 树本体枝叶 */}
        {renderFoliageLayers(tree.shape, gradId, palette.frost, animateGrowth)}

        {/* 暖光螺旋灯带 */}
        <path
          d="M112 145 Q152 162 192 148 M92 204 Q150 228 210 206 M74 266 Q150 294 226 266"
          stroke="rgba(254, 243, 199, 0.36)"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />

        {/* 呼吸灯珠 */}
        {[
          { x: 118, y: 147 },
          { x: 150, y: 155 },
          { x: 182, y: 150 },
          { x: 98, y: 207 },
          { x: 136, y: 218 },
          { x: 174, y: 217 },
          { x: 204, y: 208 },
          { x: 82, y: 268 },
          { x: 120, y: 280 },
          { x: 162, y: 282 },
          { x: 202, y: 274 },
        ].map((pt, idx) => (
          <circle
            key={idx}
            cx={pt.x}
            cy={pt.y}
            r="3.4"
            fill={lightPalette[idx % lightPalette.length]}
            className="animate-twinkle"
            style={{ animationDelay: `${(idx * 0.27).toFixed(2)}s` }}
          />
        ))}

        {/* 答题产生的挂件 / 双色共鸣光球 */}
        {(tree.answerOrbs ?? []).map((orb, idx) => {
          const pos = ORNAMENT_POSITIONS[idx % ORNAMENT_POSITIONS.length]
          if (tree.isMerged && orb.matched) {
            // 共鸣一致：绽放的金色核心星芒挂件
            return (
              <motion.g
                key={orb.questionId}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 + idx * 0.08, type: 'spring' }}
              >
                <circle cx={pos.x} cy={pos.y} r="10" fill="rgba(251, 191, 36, 0.25)" />
                <circle cx={pos.x} cy={pos.y} r="6.5" fill="#fbbf24" stroke="#fef9c3" strokeWidth="1.5" />
                <path
                  d={`M${pos.x} ${pos.y - 9} L${pos.x} ${pos.y + 9} M${pos.x - 9} ${pos.y} L${pos.x + 9} ${pos.y}`}
                  stroke="#fef9c3"
                  strokeWidth="1.2"
                  opacity="0.85"
                />
              </motion.g>
            )
          }

          if (tree.isMerged && !orb.matched) {
            // 互补双色小灯
            return (
              <motion.g
                key={orb.questionId}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 + idx * 0.08 }}
              >
                <circle cx={pos.x - 3.5} cy={pos.y} r="4.5" fill={orb.guestColor} stroke="#fff" strokeWidth="0.8" />
                <circle cx={pos.x + 3.5} cy={pos.y + 2} r="4.5" fill={orb.hostColor} stroke="#fff" strokeWidth="0.8" />
              </motion.g>
            )
          }

          return (
            <motion.g
              key={orb.questionId}
              initial={{ scale: 0, y: -18, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16 }}
            >
              <circle cx={pos.x} cy={pos.y} r="6.2" fill={orb.guestColor} stroke="#fefce8" strokeWidth="1.2" />
              <circle cx={pos.x - 1.8} cy={pos.y - 1.8} r="1.6" fill="#ffffff" opacity="0.75" />
            </motion.g>
          )
        })}

        {/* 树顶装饰 */}
        {tree.topper === 'star' && (
          <g className="animate-float-slow">
            <circle cx="150" cy="56" r="22" fill="rgba(251, 191, 36, 0.24)" />
            <path
              d="M150 36 L155 49 L169 49 L158 58 L162 71 L150 63 L138 71 L142 58 L131 49 L145 49 Z"
              fill={`url(#${starGradId})`}
              stroke="#fef9c3"
              strokeWidth="1"
            />
          </g>
        )}
        {tree.topper === 'moon' && (
          <g className="animate-float-slow">
            <circle cx="150" cy="55" r="20" fill="rgba(186, 230, 253, 0.22)" />
            <path
              d="M156 41 A14 14 0 1 0 160 67 A11 11 0 1 1 156 41 Z"
              fill="#fef08a"
              stroke="#fef9c3"
              strokeWidth="1"
            />
          </g>
        )}
        {tree.topper === 'bow' && (
          <g className="animate-float-slow">
            <path d="M150 58 C134 44 122 50 128 62 C134 68 145 63 150 58 Z" fill="#e11d48" stroke="#fda4af" strokeWidth="1" />
            <path d="M150 58 C166 44 178 50 172 62 C166 68 155 63 150 58 Z" fill="#e11d48" stroke="#fda4af" strokeWidth="1" />
            <path d="M147 60 L138 76 M153 60 L162 76" stroke="#fb7185" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="150" cy="59" r="4.5" fill="#fb7185" />
          </g>
        )}
        {tree.topper === 'angel' && (
          <g className="animate-float-slow">
            <circle cx="150" cy="55" r="20" fill="rgba(253, 224, 71, 0.2)" />
            <ellipse cx="150" cy="40" rx="7" ry="2.2" stroke="#fde047" strokeWidth="1.5" fill="none" />
            <circle cx="150" cy="48" r="5" fill="#fef3c7" />
            <path d="M142 54 Q130 50 132 62 Q142 64 147 58" fill="#f8fafc" opacity="0.9" />
            <path d="M158 54 Q170 50 168 62 Q158 64 153 58" fill="#f8fafc" opacity="0.9" />
            <path d="M150 53 L141 72 L159 72 Z" fill="#fde68a" />
          </g>
        )}
      </svg>

      {label && (
        <span className="mt-2 rounded-full border border-amber-200/20 bg-slate-900/60 px-3.5 py-1 text-xs tracking-wider text-amber-100/90 backdrop-blur-md">
          {label}
        </span>
      )}
    </div>
  )
}
