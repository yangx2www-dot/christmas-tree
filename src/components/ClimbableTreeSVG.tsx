import { motion } from 'framer-motion'
import { useId } from 'react'
import type { PlacedOrnament, TreePalette } from '../types/christmas'
import { OrnamentIconSVG } from './OrnamentIconSVG'

interface ClimbableTreeSVGProps {
  palette: TreePalette
  ornaments: PlacedOrnament[]
  /** 当前正在攀爬的层数 (1~6)；在全景或结局模式下可传 undefined */
  focusLayer?: number
  /** 是否强制查看整棵树全景 */
  fullView?: boolean
  /** 树顶是否点亮 */
  summitLit?: boolean
  className?: string
}

const PALETTE_SPECS: Record<
  TreePalette,
  {
    backTop: string
    backBottom: string
    midTop: string
    midBottom: string
    frontTop: string
    frontBottom: string
    snow: string
    glow: string
    lights: string[]
  }
> = {
  'caramel-gold': {
    backTop: '#1c3d28',
    backBottom: '#0d1f14',
    midTop: '#2b593a',
    midBottom: '#143320',
    frontTop: '#528f5e',
    frontBottom: '#235334',
    snow: '#fef3c7',
    glow: 'rgba(251, 191, 36, 0.34)',
    lights: ['#fef08a', '#fbbf24', '#fffbeb', '#fdba74'],
  },
  'frost-silver': {
    backTop: '#164e63',
    backBottom: '#082f49',
    midTop: '#0284c7',
    midBottom: '#0c4a6e',
    frontTop: '#bae6fd',
    frontBottom: '#38bdf8',
    snow: '#f8fafc',
    glow: 'rgba(125, 211, 252, 0.38)',
    lights: ['#f0f9ff', '#7dd3fc', '#38bdf8', '#c4b5fd'],
  },
  'forest-emerald': {
    backTop: '#0d3b26',
    backBottom: '#061c12',
    midTop: '#166534',
    midBottom: '#0b3b24',
    frontTop: '#22c55e',
    frontBottom: '#15803d',
    snow: '#ecfdf5',
    glow: 'rgba(16, 185, 129, 0.32)',
    lights: ['#fb7185', '#fde047', '#34d399', '#60a5fa'],
  },
  'aurora-rose': {
    backTop: '#4c1d95',
    backBottom: '#2e1065',
    midTop: '#9d174d',
    midBottom: '#581c87',
    frontTop: '#f9a8d4',
    frontBottom: '#be185d',
    snow: '#fdf2f8',
    glow: 'rgba(244, 114, 182, 0.35)',
    lights: ['#fce7f3', '#fda4af', '#fef08a', '#f472b6'],
  },
}

// 6 层松枝几何坐标（第 1 层在最底部，第 6 层在最顶端）
const LAYER_SPECS = [
  { layer: 1, yTop: 438, yBot: 526, halfW: 162, scallop: 13, orbX: 268, orbY: 486 },
  { layer: 2, yTop: 368, yBot: 454, halfW: 138, scallop: 12, orbX: 152, orbY: 416 },
  { layer: 3, yTop: 300, yBot: 382, halfW: 116, scallop: 10, orbX: 256, orbY: 344 },
  { layer: 4, yTop: 234, yBot: 312, halfW: 94, scallop: 9, orbX: 164, orbY: 278 },
  { layer: 5, yTop: 170, yBot: 244, halfW: 72, scallop: 8, orbX: 240, orbY: 210 },
  { layer: 6, yTop: 108, yBot: 178, halfW: 50, scallop: 6, orbX: 200, orbY: 146 },
]

function buildBranchPath(yTop: number, yBot: number, halfW: number, scallop: number, inset = 0): string {
  const cx = 210
  const w = Math.max(16, halfW - inset)
  const leftX = cx - w
  const midY = (yTop + yBot) / 2
  const segs = 5
  const segW = (w * 2) / segs

  let d = `M ${cx} ${yTop} Q ${cx - w * 0.48} ${midY + 4} ${leftX} ${yBot - scallop * 0.4}`
  for (let i = 0; i < segs; i++) {
    const x1 = leftX + segW * i
    const x2 = leftX + segW * (i + 1)
    const xm = (x1 + x2) / 2
    const dip = i === 2 ? scallop * 1.15 : scallop * 0.85
    d += ` Q ${xm} ${yBot + dip} ${x2} ${yBot - scallop * 0.25}`
  }
  d += ` Q ${cx + w * 0.48} ${midY + 4} ${cx} ${yTop} Z`
  return d
}

export function ClimbableTreeSVG({
  palette,
  ornaments,
  focusLayer,
  fullView = false,
  summitLit = false,
  className = '',
}: ClimbableTreeSVGProps) {
  const uid = useId().replace(/:/g, '')
  const spec = PALETTE_SPECS[palette]

  const isZoomed = Boolean(focusLayer && !fullView)
  // 根据当前所在层数计算第一视角仰望缩放与垂直位移（从树根一路攀升到树梢）
  const activeSpec = LAYER_SPECS.find((l) => l.layer === focusLayer)
  const zoomScale = isZoomed ? 1.85 : 1
  // viewBox 高度 620，中心 310；把当前层中心对准视口中心
  const layerMidY = activeSpec ? (activeSpec.yTop + activeSpec.yBot) / 2 : 310
  const translateYPercent = isZoomed ? ((310 - layerMidY) / 620) * 100 : 0

  return (
    <div className={`relative flex items-center justify-center overflow-hidden ${className}`}>
      {/* 背景氛围光晕 */}
      <div
        className="pointer-events-none absolute h-72 w-72 rounded-full blur-3xl transition-colors duration-700"
        style={{ background: spec.glow }}
      />

      <motion.div
        className="relative z-10 flex h-full w-full items-center justify-center"
        animate={{
          scale: zoomScale,
          y: `${translateYPercent * zoomScale}%`,
        }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
        <svg viewBox="0 0 420 620" className="h-full w-full max-w-[380px] select-none overflow-visible">
          <defs>
            <linearGradient id={`back-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={spec.backTop} />
              <stop offset="100%" stopColor={spec.backBottom} />
            </linearGradient>
            <linearGradient id={`mid-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor={spec.midTop} />
              <stop offset="100%" stopColor={spec.midBottom} />
            </linearGradient>
            <linearGradient id={`front-${uid}`} x1="20%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor={spec.frontTop} />
              <stop offset="100%" stopColor={spec.frontBottom} />
            </linearGradient>
            <linearGradient id={`trunk-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3e2412" />
              <stop offset="45%" stopColor="#7c4d2b" />
              <stop offset="100%" stopColor="#2e180a" />
            </linearGradient>
            <filter id={`glow-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id={`shadow-${uid}`} x="-15%" y="-15%" width="130%" height="135%">
              <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#020617" floodOpacity="0.5" />
            </filter>
          </defs>

          {/* 树干与底座雪堆（仅在第 1 层附近或全景时清晰，爬高后虚化） */}
          <g
            style={{
              opacity: isZoomed && focusLayer !== 1 ? 0.22 : 1,
              filter: isZoomed && focusLayer !== 1 ? 'blur(2px)' : 'none',
              transition: 'opacity 0.5s ease, filter 0.5s ease',
            }}
          >
            <ellipse cx="210" cy="576" rx="145" ry="20" fill="rgba(226, 232, 240, 0.14)" />
            <path d="M188 510 L232 510 L238 568 Q210 578 182 568 Z" fill={`url(#trunk-${uid})`} />
            <path d="M128 572 Q170 548 210 554 Q250 548 292 572 Q252 586 210 584 Q168 586 128 572 Z" fill="#cbd5e1" />
            <path d="M140 568 Q176 554 210 558 Q244 554 280 568 Q244 579 210 577 Q176 579 140 568 Z" fill="#f8fafc" />
          </g>

          {/* 6 层松枝：当前层高清特写，其他层半透明虚影 */}
          {LAYER_SPECS.map((tier) => {
            const isFocused = !isZoomed || focusLayer === tier.layer
            const placed = ornaments.find((o) => o.layerNumber === tier.layer)
            const layerOpacity = isFocused ? 1 : 0.28

            return (
              <g
                key={tier.layer}
                style={{
                  opacity: layerOpacity,
                  filter: isFocused ? `url(#shadow-${uid})` : 'blur(1.8px)',
                  transition: 'opacity 0.55s ease, filter 0.55s ease',
                }}
              >
                {/* 后层暗部 */}
                <path
                  d={buildBranchPath(tier.yTop - 4, tier.yBot + 5, tier.halfW + 6, tier.scallop + 2, 0)}
                  fill={`url(#back-${uid})`}
                />
                {/* 中层主体 */}
                <path
                  d={buildBranchPath(tier.yTop, tier.yBot, tier.halfW, tier.scallop, 0)}
                  fill={`url(#mid-${uid})`}
                />
                {/* 前景受光枝叶 */}
                <path
                  d={buildBranchPath(tier.yTop + 4, tier.yBot - 6, tier.halfW, tier.scallop * 0.75, 16)}
                  fill={`url(#front-${uid})`}
                  opacity="0.72"
                />
                {/* 枝梢落雪高光 */}
                <path
                  d={`M ${210 - tier.halfW * 0.7} ${tier.yBot - tier.scallop * 0.5} Q 210 ${tier.yBot + tier.scallop * 0.45} ${210 + tier.halfW * 0.7} ${tier.yBot - tier.scallop * 0.5}`}
                  stroke={spec.snow}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.36"
                />

                {/* 该层的仙女灯珠（已挂挂件或当前聚焦层时点亮） */}
                {(isFocused || placed) && (
                  <g filter={`url(#glow-${uid})`}>
                    {[-0.55, 0, 0.55].map((ratio, idx) => {
                      const lx = 210 + tier.halfW * ratio
                      const ly = tier.yBot - 16 - (ratio === 0 ? -6 : 4)
                      return (
                        <circle
                          key={idx}
                          cx={lx}
                          cy={ly}
                          r={isFocused ? 3.2 : 2.4}
                          fill={spec.lights[(tier.layer + idx) % spec.lights.length]}
                          className="animate-twinkle"
                          style={{ animationDelay: `${(tier.layer * 0.2 + idx * 0.3).toFixed(2)}s` }}
                        />
                      )
                    })}
                  </g>
                )}

                {/* 挂在该层的专属精致挂件 */}
                {placed && (
                  <foreignObject
                    x={tier.orbX - 24}
                    y={tier.orbY - 24}
                    width="48"
                    height="48"
                    className="overflow-visible"
                  >
                    <motion.div
                      initial={{ scale: 0, y: -16, rotate: -14 }}
                      animate={{ scale: 1, y: 0, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 250, damping: 14 }}
                      className="flex h-full w-full items-center justify-center"
                    >
                      <OrnamentIconSVG
                        kind={placed.ornamentKind}
                        color={placed.color}
                        size={42}
                        matchedHost={placed.matchedHost}
                      />
                    </motion.div>
                  </foreignObject>
                )}
              </g>
            )
          })}

          {/* 树顶大星星（爬树时隐约在上方发光指引，登顶/全景时璀璨点亮） */}
          <g
            filter={`url(#glow-${uid})`}
            style={{
              opacity: isZoomed && focusLayer !== 6 ? 0.35 : 1,
              transition: 'opacity 0.6s ease',
            }}
          >
            <circle
              cx="210"
              cy="76"
              r={summitLit ? 32 : 20}
              fill={summitLit ? 'rgba(253, 224, 71, 0.34)' : 'rgba(253, 224, 71, 0.14)'}
            />
            <path
              d="M210 44 L217 65 L239 65 L221 78 L228 99 L210 86 L192 99 L199 78 L181 65 L203 65 Z"
              fill={summitLit ? '#fef08a' : '#fcd34d'}
              stroke="#ffffff"
              strokeWidth="1.2"
            />
          </g>
        </svg>
      </motion.div>
    </div>
  )
}
