import { motion } from 'framer-motion'

interface SantaSleighSVGProps {
  className?: string
}

/**
 * 🛷 圣诞老人驾驯鹿雪橇飞过夜空
 */
export function SantaSleighSVG({ className = '' }: SantaSleighSVGProps) {
  return (
    <motion.svg
      viewBox="0 0 360 110"
      className={`overflow-visible drop-shadow-[0_0_18px_rgba(253,224,71,0.55)] ${className}`}
    >
      <defs>
        <linearGradient id="trailGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0" />
          <stop offset="65%" stopColor="#fde047" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#fef9c3" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* 金色星尘尾迹 */}
      <path
        d="M 10 78 Q 90 92 175 72"
        stroke="url(#trailGrad)"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="48" cy="74" r="2" fill="#fef08a" opacity="0.7" />
      <circle cx="88" cy="85" r="2.5" fill="#fde047" opacity="0.8" />
      <circle cx="132" cy="70" r="1.8" fill="#ffffff" opacity="0.9" />

      {/* 雪橇与圣诞老人 */}
      <g transform="translate(155, 36)">
        {/* 雪橇滑板 */}
        <path d="M 8 48 L 68 48 Q 80 48 84 36" fill="none" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="20" y1="38" x2="20" y2="48" stroke="#fde047" strokeWidth="2.5" />
        <line x1="56" y1="38" x2="56" y2="48" stroke="#fde047" strokeWidth="2.5" />
        {/* 雪橇车身 */}
        <path d="M 10 22 Q 12 40 32 40 L 64 40 Q 74 30 68 18 L 52 24 L 24 24 Z" fill="#dc2626" stroke="#fde047" strokeWidth="1.5" />
        {/* 礼物袋 */}
        <circle cx="26" cy="18" r="10" fill="#b45309" />
        <circle cx="22" cy="12" r="4" fill="#fbbf24" />
        {/* 圣诞老人 */}
        <circle cx="48" cy="16" r="8" fill="#dc2626" />
        <circle cx="49" cy="8" r="5" fill="#fde68a" />
        <path d="M 44 6 L 50 -2 L 56 6 Z" fill="#dc2626" />
        <circle cx="50" cy="-3" r="2.5" fill="#ffffff" />
        <path d="M 45 10 Q 49 16 54 10" fill="#ffffff" />
      </g>

      {/* 缰绳 */}
      <path d="M 224 58 Q 252 64 274 54" stroke="#fde68a" strokeWidth="1.2" fill="none" opacity="0.85" />

      {/* 领头驯鹿（红鼻子鲁道夫） */}
      <g transform="translate(268, 34)">
        {/* 鹿身与四肢 */}
        <ellipse cx="22" cy="24" rx="14" ry="7" fill="#92400e" />
        <path d="M 14 28 L 8 42 M 18 29 L 16 43 M 28 28 L 36 40 M 32 27 L 42 36" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
        {/* 脖子和头 */}
        <path d="M 30 20 L 38 8 L 46 10 L 42 18 L 32 24 Z" fill="#92400e" />
        {/* 鹿角 */}
        <path d="M 38 8 L 35 -2 M 37 3 L 31 1 M 41 8 L 44 -1 M 42 3 L 48 2" stroke="#fde68a" strokeWidth="1.8" strokeLinecap="round" />
        {/* 发光红鼻子 */}
        <circle cx="47" cy="11" r="2.6" fill="#ef4444" />
      </g>
    </motion.svg>
  )
}
