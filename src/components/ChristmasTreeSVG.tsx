import { motion } from 'framer-motion'
import { useId } from 'react'
import type { LightStyle, OrnamentTheme, TreeAppearance, TreePalette, TreeShape } from '../types/christmas'

interface ChristmasTreeSVGProps {
  tree: TreeAppearance
  className?: string
  label?: string
  /** 是否开启入场逐层生长动画 */
  animateGrowth?: boolean
}

interface PaletteSpec {
  backTop: string
  backBottom: string
  midTop: string
  midBottom: string
  frontTop: string
  frontBottom: string
  snow: string
  ribbonStart: string
  ribbonMid: string
  ribbonEnd: string
  ambientGlow: string
  baubleColors: [string, string, string]
}

const PALETTE_SPECS: Record<TreePalette, PaletteSpec> = {
  'forest-emerald': {
    backTop: '#0d3b26',
    backBottom: '#061c12',
    midTop: '#166534',
    midBottom: '#0b3b24',
    frontTop: '#22c55e',
    frontBottom: '#15803d',
    snow: '#ecfdf5',
    ribbonStart: '#991b1b',
    ribbonMid: '#ef4444',
    ribbonEnd: '#7f1d1d',
    ambientGlow: 'rgba(16, 185, 129, 0.3)',
    baubleColors: ['#dc2626', '#eab308', '#f8fafc'],
  },
  'frost-silver': {
    backTop: '#164e63',
    backBottom: '#082f49',
    midTop: '#0284c7',
    midBottom: '#0c4a6e',
    frontTop: '#bae6fd',
    frontBottom: '#38bdf8',
    snow: '#f8fafc',
    ribbonStart: '#312e81',
    ribbonMid: '#a5b4fc',
    ribbonEnd: '#1e1b4b',
    ambientGlow: 'rgba(125, 211, 252, 0.35)',
    baubleColors: ['#38bdf8', '#e2e8f0', '#c084fc'],
  },
  'caramel-gold': {
    backTop: '#1c3d28',
    backBottom: '#0d1f14',
    midTop: '#2b593a',
    midBottom: '#143320',
    frontTop: '#528f5e',
    frontBottom: '#235334',
    snow: '#fef3c7',
    ribbonStart: '#b45309',
    ribbonMid: '#fde047',
    ribbonEnd: '#92400e',
    ambientGlow: 'rgba(251, 191, 36, 0.32)',
    baubleColors: ['#f59e0b', '#dc2626', '#fef3c7'],
  },
  'aurora-rose': {
    backTop: '#4c1d95',
    backBottom: '#2e1065',
    midTop: '#9d174d',
    midBottom: '#581c87',
    frontTop: '#f9a8d4',
    frontBottom: '#be185d',
    snow: '#fdf2f8',
    ribbonStart: '#be185d',
    ribbonMid: '#fbcfe8',
    ribbonEnd: '#831843',
    ambientGlow: 'rgba(244, 114, 182, 0.34)',
    baubleColors: ['#f472b6', '#fde047', '#e0e7ff'],
  },
}

const LIGHT_COLORS: Record<LightStyle, string[]> = {
  'warm-amber': ['#fef08a', '#fbbf24', '#fffbeb', '#fdba74'],
  multicolor: ['#fb7185', '#fde047', '#34d399', '#60a5fa', '#f472b6'],
  'ice-blue': ['#f0f9ff', '#7dd3fc', '#38bdf8', '#c4b5fd'],
  'rose-gold': ['#fce7f3', '#fda4af', '#fef08a', '#f472b6'],
}

// 5 层精致树冠的尺寸定义（从底到顶），4 种树形呈现不同的宽度比例和边缘起伏
function getTierGeometry(shape: TreeShape) {
  switch (shape) {
    case 'slender-fir':
      return [
        { yTop: 295, yBot: 368, halfW: 112, scallop: 8 },
        { yTop: 235, yBot: 308, halfW: 96, scallop: 7 },
        { yTop: 180, yBot: 250, halfW: 78, scallop: 6 },
        { yTop: 130, yBot: 196, halfW: 60, scallop: 5 },
        { yTop: 84, yBot: 146, halfW: 40, scallop: 4 },
      ]
    case 'layered-cartoon':
      return [
        { yTop: 288, yBot: 366, halfW: 138, scallop: 16 },
        { yTop: 230, yBot: 302, halfW: 116, scallop: 14 },
        { yTop: 176, yBot: 244, halfW: 94, scallop: 12 },
        { yTop: 128, yBot: 192, halfW: 70, scallop: 10 },
        { yTop: 84, yBot: 142, halfW: 46, scallop: 8 },
      ]
    case 'fluffy-cedar':
      return [
        { yTop: 280, yBot: 368, halfW: 146, scallop: 12 },
        { yTop: 224, yBot: 302, halfW: 124, scallop: 11 },
        { yTop: 172, yBot: 244, halfW: 100, scallop: 10 },
        { yTop: 124, yBot: 190, halfW: 74, scallop: 8 },
        { yTop: 82, yBot: 140, halfW: 48, scallop: 6 },
      ]
    case 'classic-pine':
    default:
      return [
        { yTop: 286, yBot: 366, halfW: 136, scallop: 10 },
        { yTop: 228, yBot: 304, halfW: 114, scallop: 9 },
        { yTop: 174, yBot: 246, halfW: 90, scallop: 8 },
        { yTop: 126, yBot: 192, halfW: 66, scallop: 7 },
        { yTop: 82, yBot: 142, halfW: 42, scallop: 5 },
      ]
  }
}

/**
 * 构建带有自然松枝锯齿下摆与垂坠弧线的树冠路径（中心 x=200）
 */
function buildBranchPath(yTop: number, yBot: number, halfW: number, scallop: number, inset = 0): string {
  const cx = 200
  const w = Math.max(16, halfW - inset)
  const leftX = cx - w
  const rightX = cx + w
  const midY = (yTop + yBot) / 2
  const segs = 5
  const segW = (w * 2) / segs

  // 左侧斜边带自然松枝微弧
  let d = `M ${cx} ${yTop} Q ${cx - w * 0.48} ${midY + 4} ${leftX} ${yBot - scallop * 0.4}`

  // 底部自然锯齿/蓬松枝簇下摆
  for (let i = 0; i < segs; i++) {
    const x1 = leftX + segW * i
    const x2 = leftX + segW * (i + 1)
    const xm = (x1 + x2) / 2
    const dip = i === 2 ? scallop * 1.15 : scallop * 0.85
    d += ` Q ${xm} ${yBot + dip} ${x2} ${yBot - scallop * 0.25}`
  }

  // 右侧斜边回顶
  d += ` Q ${cx + w * 0.48} ${midY + 4} ${cx} ${yTop} Z`
  return d
}

// 挂件位置（适配 400x480 viewBox，覆盖整棵树）
const BAUBLE_SLOTS = [
  { x: 186, y: 156, r: 9 },
  { x: 222, y: 174, r: 8.5 },
  { x: 162, y: 212, r: 10 },
  { x: 205, y: 226, r: 10.5 },
  { x: 244, y: 216, r: 9 },
  { x: 142, y: 274, r: 11 },
  { x: 188, y: 286, r: 10 },
  { x: 236, y: 278, r: 11 },
  { x: 266, y: 294, r: 9 },
  { x: 126, y: 336, r: 11.5 },
  { x: 176, y: 344, r: 10.5 },
  { x: 228, y: 340, r: 11 },
  { x: 274, y: 338, r: 10 },
]

// 答题光球/共鸣挂件核心槽位（醒目位置）
const ORB_SLOTS = [
  { x: 200, y: 148 },
  { x: 172, y: 196 },
  { x: 230, y: 202 },
  { x: 152, y: 256 },
  { x: 206, y: 264 },
  { x: 252, y: 260 },
  { x: 144, y: 320 },
  { x: 204, y: 326 },
  { x: 258, y: 322 },
]

// 螺旋灯串发光点位
const FAIRY_LIGHTS = [
  { x: 176, y: 138 },
  { x: 200, y: 146 },
  { x: 224, y: 140 },
  { x: 154, y: 192 },
  { x: 184, y: 204 },
  { x: 218, y: 202 },
  { x: 246, y: 192 },
  { x: 132, y: 252 },
  { x: 168, y: 268 },
  { x: 206, y: 272 },
  { x: 242, y: 264 },
  { x: 270, y: 252 },
  { x: 112, y: 318 },
  { x: 150, y: 334 },
  { x: 194, y: 342 },
  { x: 238, y: 336 },
  { x: 282, y: 322 },
]

function renderThemeAccent(theme: OrnamentTheme, x: number, y: number, idx: number) {
  if (theme === 'gingerbread-cocoa' && idx % 3 === 0) {
    // 迷你红白拐杖糖
    return (
      <g key={`accent-${idx}`} transform={`translate(${x}, ${y}) rotate(${idx % 2 === 0 ? -15 : 15})`}>
        <path
          d="M -3 8 L -3 -3 A 4 4 0 0 1 5 -3"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M -3 8 L -3 -3 A 4 4 0 0 1 5 -3"
          fill="none"
          stroke="#ef4444"
          strokeWidth="3.2"
          strokeDasharray="2.5 3"
          strokeLinecap="round"
        />
      </g>
    )
  }

  if (theme === 'celestial-stars' && idx % 3 === 0) {
    // 迷你四角水晶星
    return (
      <path
        key={`accent-${idx}`}
        d={`M ${x} ${y - 8} Q ${x} ${y} ${x + 7} ${y} Q ${x} ${y} ${x} ${y + 8} Q ${x} ${y} ${x - 7} ${y} Q ${x} ${y} ${x} ${y - 8} Z`}
        fill="#fef9c3"
        opacity="0.92"
      />
    )
  }

  return null
}

export function ChristmasTreeSVG({
  tree,
  className = '',
  label,
  animateGrowth = true,
}: ChristmasTreeSVGProps) {
  const rawId = useId()
  const uid = rawId.replace(/:/g, '')
  const spec = PALETTE_SPECS[tree.palette]
  const lights = LIGHT_COLORS[tree.lights]
  const tiers = getTierGeometry(tree.shape)

  const backGradId = `back-${uid}`
  const midGradId = `mid-${uid}`
  const frontGradId = `front-${uid}`
  const trunkGradId = `trunk-${uid}`
  const ribbonGradId = `ribbon-${uid}`
  const starGradId = `star-${uid}`
  const glowFilterId = `glow-${uid}`
  const softShadowId = `shadow-${uid}`

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      {/* 背后柔和圣诞氛围光晕 */}
      <div
        className="pointer-events-none absolute top-12 h-64 w-64 rounded-full blur-3xl transition-colors duration-700"
        style={{ background: spec.ambientGlow }}
      />

      <svg
        viewBox="0 0 400 480"
        className="relative z-10 h-full w-full max-w-[340px] select-none"
      >
        <defs>
          {/* 三重深度枝叶渐变 */}
          <linearGradient id={backGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={spec.backTop} />
            <stop offset="100%" stopColor={spec.backBottom} />
          </linearGradient>
          <linearGradient id={midGradId} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor={spec.midTop} />
            <stop offset="100%" stopColor={spec.midBottom} />
          </linearGradient>
          <linearGradient id={frontGradId} x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor={spec.frontTop} />
            <stop offset="100%" stopColor={spec.frontBottom} />
          </linearGradient>

          {/* 树干木纹立体渐变 */}
          <linearGradient id={trunkGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3e2412" />
            <stop offset="38%" stopColor="#7c4d2b" />
            <stop offset="68%" stopColor="#5c361b" />
            <stop offset="100%" stopColor="#2e180a" />
          </linearGradient>

          {/* 丝带渐变 */}
          <linearGradient id={ribbonGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={spec.ribbonStart} />
            <stop offset="50%" stopColor={spec.ribbonMid} />
            <stop offset="100%" stopColor={spec.ribbonEnd} />
          </linearGradient>

          {/* 顶部金色光泽渐变 */}
          <radialGradient id={starGradId} cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#fef08a" />
            <stop offset="75%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </radialGradient>

          {/* 高光玻璃球径向渐变 */}
          {spec.baubleColors.map((color, idx) => (
            <radialGradient key={idx} id={`bauble-${idx}-${uid}`} cx="32%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="22%" stopColor={color} />
              <stop offset="85%" stopColor={color} stopOpacity="0.88" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.7" />
            </radialGradient>
          ))}

          {/* 仙女灯与树顶发光滤镜 */}
          <filter id={glowFilterId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* 层间投影 */}
          <filter id={softShadowId} x="-15%" y="-15%" width="130%" height="135%">
            <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#020617" floodOpacity="0.48" />
          </filter>
        </defs>

        {/* 地面柔和雪影与暖光反射 */}
        <ellipse cx="200" cy="434" rx="132" ry="20" fill="rgba(226, 232, 240, 0.13)" />
        <ellipse cx="200" cy="432" rx="88" ry="12" fill="rgba(251, 191, 36, 0.08)" />

        {/* 树干 */}
        <path d="M180 356 L220 356 L226 424 Q200 432 174 424 Z" fill={`url(#${trunkGradId})`} />

        {/* 精致底座（4 种不同风格） */}
        {tree.base === 'cozy-pot' && (
          <g filter={`url(#${softShadowId})`}>
            <path d="M154 388 L246 388 L234 434 Q200 442 166 434 Z" fill="#991b1b" />
            <path d="M162 388 L200 388 L194 436 Q178 436 166 434 Z" fill="#b91c1c" opacity="0.55" />
            <rect x="148" y="378" width="104" height="14" rx="6" fill="#dc2626" />
            <path d="M160 408 Q200 416 240 408" stroke="#fde047" strokeWidth="2.5" strokeDasharray="7 5" fill="none" />
          </g>
        )}

        {tree.base === 'gift-pile' && (
          <g filter={`url(#${softShadowId})`}>
            {/* 左侧大红礼盒 */}
            <rect x="108" y="392" width="46" height="40" rx="5" fill="#be123c" />
            <rect x="105" y="388" width="52" height="10" rx="3" fill="#e11d48" />
            <rect x="127" y="388" width="8" height="44" fill="#fde047" />
            <path d="M131 388 C122 376 114 380 124 388 M131 388 C140 376 148 380 138 388" stroke="#fde047" strokeWidth="2.5" fill="none" />

            {/* 右侧冰蓝礼盒 */}
            <rect x="246" y="396" width="44" height="36" rx="5" fill="#0369a1" />
            <rect x="243" y="392" width="50" height="9" rx="3" fill="#0284c7" />
            <rect x="264" y="392" width="7" height="40" fill="#f8fafc" />

            {/* 前排暖金礼盒 */}
            <rect x="166" y="402" width="68" height="34" rx="5" fill="#d97706" />
            <rect x="162" y="397" width="76" height="10" rx="3" fill="#f59e0b" />
            <rect x="196" y="397" width="8" height="39" fill="#fef3c7" />
            <path d="M200 397 C190 385 182 390 193 397 M200 397 C210 385 218 390 207 397" stroke="#fef3c7" strokeWidth="2.5" fill="none" />
          </g>
        )}

        {tree.base === 'snow-mound' && (
          <g>
            <path d="M106 428 Q154 398 200 404 Q246 398 294 428 Q248 444 200 442 Q152 444 106 428 Z" fill="#cbd5e1" />
            <path d="M118 424 Q162 404 200 409 Q238 404 282 424 Q242 436 200 434 Q158 436 118 424 Z" fill="#f8fafc" />
          </g>
        )}

        {tree.base === 'wood-stump' && (
          <g filter={`url(#${softShadowId})`}>
            <ellipse cx="200" cy="426" rx="46" ry="11" fill="#3e2412" />
            <ellipse cx="200" cy="422" rx="38" ry="8" fill="#7c4d2b" />
            <ellipse cx="200" cy="422" rx="24" ry="4.5" fill="none" stroke="#9a643d" strokeWidth="1.2" opacity="0.7" />
          </g>
        )}

        {/* 5 层多维度立体枝叶（由底到顶叠加，每层含深色底影 + 主枝叶 + 前景高光 + 轻雪） */}
        {tiers.map((tier, idx) => {
          const delay = animateGrowth ? idx * 0.08 : 0
          return (
            <motion.g
              key={idx}
              initial={animateGrowth ? { scale: 0.78, opacity: 0, y: 14 } : false}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay, ease: 'easeOut' }}
              style={{ transformOrigin: `200px ${tier.yBot}px` }}
              filter={`url(#${softShadowId})`}
            >
              {/* 后层暗部枝叶（增加厚度与轮廓） */}
              <path
                d={buildBranchPath(tier.yTop - 4, tier.yBot + 5, tier.halfW + 7, tier.scallop + 2, 0)}
                fill={`url(#${backGradId})`}
              />
              {/* 中层主体松枝 */}
              <path
                d={buildBranchPath(tier.yTop, tier.yBot, tier.halfW, tier.scallop, 0)}
                fill={`url(#${midGradId})`}
              />
              {/* 前景受光面枝簇 */}
              <path
                d={buildBranchPath(tier.yTop + 4, tier.yBot - 6, tier.halfW, tier.scallop * 0.75, 16)}
                fill={`url(#${frontGradId})`}
                opacity="0.72"
              />
              {/* 枝梢积雪柔光高光 */}
              <path
                d={`M ${200 - tier.halfW * 0.72} ${tier.yBot - tier.scallop * 0.5} Q 200 ${tier.yBot + tier.scallop * 0.45} ${200 + tier.halfW * 0.72} ${tier.yBot - tier.scallop * 0.5}`}
                stroke={spec.snow}
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
                opacity="0.32"
              />
            </motion.g>
          )
        })}

        {/* 缠绕树身的立体绸带花环（Garland Ribbon） */}
        <g opacity="0.88" filter={`url(#${softShadowId})`}>
          <path
            d="M 152 152 Q 204 176 248 156"
            stroke={`url(#${ribbonGradId})`}
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 124 218 Q 200 250 276 220"
            stroke={`url(#${ribbonGradId})`}
            strokeWidth="8.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 96 290 Q 200 328 304 290"
            stroke={`url(#${ribbonGradId})`}
            strokeWidth="9.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* 绸带边缘金线高光 */}
          <path
            d="M 124 216 Q 200 248 276 218 M 96 288 Q 200 326 304 288"
            stroke="#fef3c7"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
            opacity="0.55"
          />
        </g>

        {/* 细电线灯串弧线 */}
        <path
          d="M 164 138 Q 200 156 236 140 M 142 192 Q 200 218 258 192 M 118 252 Q 200 286 282 252 M 96 318 Q 200 356 304 320"
          stroke="rgba(255, 251, 235, 0.25)"
          strokeWidth="1.3"
          fill="none"
        />

        {/* 高质感 3D 玻璃彩球挂件（含金属挂帽与玻璃高光） */}
        <g>
          {BAUBLE_SLOTS.map((b, idx) => {
            const accent = renderThemeAccent(tree.ornamentTheme, b.x, b.y, idx)
            if (accent) return accent

            const gradIdx = idx % 3
            return (
              <g key={idx} transform={`translate(${b.x}, ${b.y})`} filter={`url(#${softShadowId})`}>
                {/* 金属挂环与小帽 */}
                <path d={`M 0 ${-b.r - 4} L 0 ${-b.r}`} stroke="#fde047" strokeWidth="1.2" />
                <rect x="-2.5" y={-b.r - 1.5} width="5" height="3" rx="0.8" fill="#eab308" />
                {/* 3D 球面渐变 */}
                <circle cx="0" cy="0" r={b.r} fill={`url(#bauble-${gradIdx}-${uid})`} />
                {/* 玻璃弧面高光 */}
                <ellipse
                  cx={-b.r * 0.32}
                  cy={-b.r * 0.32}
                  rx={b.r * 0.28}
                  ry={b.r * 0.14}
                  fill="#ffffff"
                  opacity="0.72"
                  transform={`rotate(-32 ${-b.r * 0.32} ${-b.r * 0.32})`}
                />
              </g>
            )
          })}
        </g>

        {/* 发光仙女灯串（SVG Glow Filter + 交错闪烁） */}
        <g filter={`url(#${glowFilterId})`}>
          {FAIRY_LIGHTS.map((pt, idx) => (
            <g
              key={idx}
              className="animate-twinkle"
              style={{
                animationDelay: `${(idx * 0.23).toFixed(2)}s`,
                transformOrigin: `${pt.x}px ${pt.y}px`,
              }}
            >
              <circle cx={pt.x} cy={pt.y} r="5.5" fill={lights[idx % lights.length]} opacity="0.42" />
              <circle cx={pt.x} cy={pt.y} r="2.7" fill="#ffffff" />
            </g>
          ))}
        </g>

        {/* 答题生成的专属光球 / 双人共鸣金色星芒挂件 */}
        {(tree.answerOrbs ?? []).map((orb, idx) => {
          const pos = ORB_SLOTS[idx % ORB_SLOTS.length]
          if (tree.isMerged && orb.matched) {
            return (
              <motion.g
                key={orb.questionId}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.15 + idx * 0.08, type: 'spring' }}
                filter={`url(#${glowFilterId})`}
              >
                <circle cx={pos.x} cy={pos.y} r="13" fill="rgba(253, 224, 71, 0.28)" />
                <path
                  d={`M ${pos.x} ${pos.y - 12} Q ${pos.x + 2} ${pos.y - 2} ${pos.x + 12} ${pos.y} Q ${pos.x + 2} ${pos.y + 2} ${pos.x} ${pos.y + 12} Q ${pos.x - 2} ${pos.y + 2} ${pos.x - 12} ${pos.y} Q ${pos.x - 2} ${pos.y - 2} ${pos.x} ${pos.y - 12} Z`}
                  fill="#fef08a"
                  stroke="#ffffff"
                  strokeWidth="0.9"
                />
              </motion.g>
            )
          }

          if (tree.isMerged && !orb.matched) {
            return (
              <motion.g
                key={orb.questionId}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.15 + idx * 0.08 }}
                filter={`url(#${glowFilterId})`}
              >
                <circle cx={pos.x - 4.5} cy={pos.y} r="5.2" fill={orb.guestColor} stroke="#fff" strokeWidth="1" />
                <circle cx={pos.x + 4.5} cy={pos.y + 2.5} r="5.2" fill={orb.hostColor} stroke="#fff" strokeWidth="1" />
              </motion.g>
            )
          }

          return (
            <motion.g
              key={orb.questionId}
              initial={{ scale: 0, y: -22, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 240, damping: 16 }}
              filter={`url(#${glowFilterId})`}
            >
              <circle cx={pos.x} cy={pos.y} r="8.5" fill={orb.guestColor} opacity="0.32" />
              <circle cx={pos.x} cy={pos.y} r="5.6" fill={orb.guestColor} stroke="#ffffff" strokeWidth="1.2" />
            </motion.g>
          )
        })}

        {/* 树顶装饰（带 SVG 柔光） */}
        {tree.topper === 'star' && (
          <g className="animate-float-slow" filter={`url(#${glowFilterId})`}>
            <circle cx="200" cy="62" r="28" fill="rgba(253, 224, 71, 0.22)" />
            <path
              d="M200 32 L207 52 L228 52 L211 64 L217 85 L200 72 L183 85 L189 64 L172 52 L193 52 Z"
              fill={`url(#${starGradId})`}
              stroke="#fefce8"
              strokeWidth="1.2"
            />
            <circle cx="200" cy="60" r="4" fill="#ffffff" opacity="0.85" />
          </g>
        )}

        {tree.topper === 'moon' && (
          <g className="animate-float-slow" filter={`url(#${glowFilterId})`}>
            <circle cx="200" cy="60" r="26" fill="rgba(186, 230, 253, 0.22)" />
            <path
              d="M208 40 A19 19 0 1 0 214 76 A15 15 0 1 1 208 40 Z"
              fill={`url(#${starGradId})`}
              stroke="#fef9c3"
              strokeWidth="1"
            />
            <circle cx="216" cy="52" r="2.6" fill="#ffffff" />
          </g>
        )}

        {tree.topper === 'bow' && (
          <g className="animate-float-slow" filter={`url(#${softShadowId})`}>
            <path d="M200 66 C174 44 156 54 166 72 C175 82 192 74 200 66 Z" fill="#e11d48" stroke="#fda4af" strokeWidth="1.2" />
            <path d="M200 66 C226 44 244 54 234 72 C225 82 208 74 200 66 Z" fill="#e11d48" stroke="#fda4af" strokeWidth="1.2" />
            <path d="M195 70 L180 96 L189 92 L196 74 Z" fill="#be123c" />
            <path d="M205 70 L220 96 L211 92 L204 74 Z" fill="#be123c" />
            <circle cx="200" cy="67" r="6.5" fill="#fb7185" stroke="#fecdd3" strokeWidth="1" />
          </g>
        )}

        {tree.topper === 'angel' && (
          <g className="animate-float-slow" filter={`url(#${glowFilterId})`}>
            <ellipse cx="200" cy="38" rx="9" ry="2.8" stroke="#fde047" strokeWidth="1.8" fill="none" />
            <circle cx="200" cy="49" r="6.5" fill="#fef3c7" />
            <path d="M190 56 Q172 50 174 68 Q188 70 196 62" fill="#f8fafc" opacity="0.92" />
            <path d="M210 56 Q228 50 226 68 Q212 70 204 62" fill="#f8fafc" opacity="0.92" />
            <path d="M200 55 L186 84 Q200 88 214 84 Z" fill={`url(#${starGradId})`} />
          </g>
        )}
      </svg>

      {label && (
        <span className="mt-2 rounded-full border border-amber-200/20 bg-slate-900/65 px-3.5 py-1 text-xs tracking-wider text-amber-100/90 backdrop-blur-md">
          {label}
        </span>
      )}
    </div>
  )
}
