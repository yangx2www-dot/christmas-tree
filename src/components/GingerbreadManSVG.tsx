import { motion } from 'framer-motion'
import { useId } from 'react'
import type { GingerbreadStyle } from '../types/christmas'

interface GingerbreadManSVGProps {
  style: GingerbreadStyle
  name?: string
  className?: string
  wave?: boolean
}

/**
 * 🍪 精修立体烘焙质感姜饼人
 * 带有焦糖立体光影、糖霜裱花波浪边、高光豆豆眼、针织纹理围巾与精致配饰
 */
export function GingerbreadManSVG({
  style,
  name,
  className = 'w-24 h-28',
  wave = true,
}: GingerbreadManSVGProps) {
  const uid = useId().replace(/:/g, '')
  const bodyGradId = `gb-body-${uid}`
  const rimGradId = `gb-rim-${uid}`
  const cheekGradId = `gb-cheek-${uid}`
  const hatGradId = `gb-hat-${uid}`

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <motion.svg
        viewBox="0 0 130 148"
        className="h-full w-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]"
        animate={wave ? { rotate: [-2.2, 2.2, -2.2], y: [0, -3.5, 0] } : undefined}
        transition={{ duration: 3.0, repeat: Infinity, ease: 'easeInOut' }}
      >
        <defs>
          {/* 烘焙立体质感主渐变 */}
          <radialGradient id={bodyGradId} cx="38%" cy="30%" r="72%">
            <stop offset="0%" stopColor={style.bodyColor} />
            <stop offset="68%" stopColor={style.bodyColor} stopOpacity="0.92" />
            <stop offset="100%" stopColor="#5c3114" />
          </radialGradient>

          {/* 暖金边缘高光 */}
          <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff7ed" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#fff7ed" stopOpacity="0" />
            <stop offset="100%" stopColor="#3b1d0a" stopOpacity="0.35" />
          </linearGradient>

          {/* 柔雾腮红 */}
          <radialGradient id={cheekGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={style.cheekColor} stopOpacity="0.72" />
            <stop offset="100%" stopColor={style.cheekColor} stopOpacity="0" />
          </radialGradient>

          {/* 圣诞帽丝绒渐变 */}
          <linearGradient id={hatGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f43f5e" />
            <stop offset="100%" stopColor="#9f1239" />
          </linearGradient>
        </defs>

        {/* 左臂 */}
        <path
          d="M 46 68 C 26 62, 14 70, 19 81 C 23 89, 36 86, 48 80 Z"
          fill={`url(#${bodyGradId})`}
          stroke={style.icingColor}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* 左袖口糖霜波浪 */}
        <path
          d="M 27 68 Q 25 74 29 79"
          fill="none"
          stroke={style.icingColor}
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* 右臂（招手） */}
        <path
          d="M 84 68 C 102 52, 114 57, 109 69 C 105 79, 92 80, 82 77 Z"
          fill={`url(#${bodyGradId})`}
          stroke={style.icingColor}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* 右袖口糖霜波浪 */}
        <path
          d="M 97 60 Q 102 64 100 71"
          fill="none"
          stroke={style.icingColor}
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* 双腿 */}
        <path
          d="M 48 96 L 40 128 C 39 136, 53 139, 57 130 L 63 105 Z"
          fill={`url(#${bodyGradId})`}
          stroke={style.icingColor}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M 82 96 L 90 128 C 91 136, 77 139, 73 130 L 67 105 Z"
          fill={`url(#${bodyGradId})`}
          stroke={style.icingColor}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* 脚踝糖霜 */}
        <path
          d="M 42 121 Q 49 124 56 122"
          fill="none"
          stroke={style.icingColor}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M 74 122 Q 81 124 88 121"
          fill="none"
          stroke={style.icingColor}
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* 圆润饼干躯干 */}
        <rect
          x="43"
          y="58"
          width="44"
          height="50"
          rx="21"
          fill={`url(#${bodyGradId})`}
          stroke={style.icingColor}
          strokeWidth="2.2"
        />
        <rect x="43" y="58" width="44" height="50" rx="21" fill={`url(#${rimGradId})`} />

        {/* 圆润饼干头部 */}
        <circle
          cx="65"
          cy="40"
          r="24"
          fill={`url(#${bodyGradId})`}
          stroke={style.icingColor}
          strokeWidth="2.2"
        />
        <circle cx="65" cy="40" r="24" fill={`url(#${rimGradId})`} />

        {/* 糖霜小额头高光 & 细腻肉桂点 */}
        <ellipse cx="56" cy="27" rx="7" ry="3.2" fill="#fffbeb" opacity="0.22" transform="rotate(-18 56 27)" />
        <circle cx="51" cy="86" r="1" fill="#5c3114" opacity="0.35" />
        <circle cx="79" cy="83" r="1.1" fill="#5c3114" opacity="0.35" />

        {/* 精致高光豆豆眼 */}
        <circle cx="56.5" cy="38" r="3.4" fill="#1e130c" />
        <circle cx="55.3" cy="36.8" r="1.25" fill="#ffffff" />
        <circle cx="57.7" cy="39.1" r="0.6" fill="#ffffff" opacity="0.7" />

        <circle cx="73.5" cy="38" r="3.4" fill="#1e130c" />
        <circle cx="72.3" cy="36.8" r="1.25" fill="#ffffff" />
        <circle cx="74.7" cy="39.1" r="0.6" fill="#ffffff" opacity="0.7" />

        {/* 柔雾小腮红 */}
        <ellipse cx="49" cy="44" rx="5.5" ry="3.5" fill={`url(#${cheekGradId})`} />
        <ellipse cx="81" cy="44" rx="5.5" ry="3.5" fill={`url(#${cheekGradId})`} />

        {/* 甜美糖霜微笑 */}
        <path
          d="M 57 46.5 Q 65 53.5 73 46.5"
          fill="none"
          stroke={style.icingColor}
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* 针织围巾（带织纹与流苏垂尾） */}
        <g>
          {/* 垂下的围巾尾 */}
          <path
            d="M 73 62 L 82 86 L 72 88 L 66 64 Z"
            fill={style.scarfColor}
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1"
          />
          <line x1="73" y1="87" x2="72" y2="92" stroke={style.scarfColor} strokeWidth="2" strokeLinecap="round" />
          <line x1="77" y1="87" x2="77" y2="92" stroke={style.scarfColor} strokeWidth="2" strokeLinecap="round" />
          <line x1="81" y1="86" x2="82" y2="91" stroke={style.scarfColor} strokeWidth="2" strokeLinecap="round" />

          {/* 绕脖主围巾 */}
          <rect
            x="43"
            y="57"
            width="44"
            height="11.5"
            rx="5.8"
            fill={style.scarfColor}
            stroke="rgba(255,255,255,0.32)"
            strokeWidth="1"
          />
          {/* 围巾高光条纹 */}
          <path
            d="M 52 58 L 50 68 M 62 58 L 60 68 M 72 58 L 70 68"
            stroke="rgba(255,255,255,0.25)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>

        {/* 两颗糖果纽扣（带立体高光） */}
        <circle cx="65" cy="79" r="3.6" fill="#fef3c7" stroke={style.scarfColor} strokeWidth="1.4" />
        <circle cx="63.8" cy="77.8" r="1.1" fill="#ffffff" />
        <circle cx="65" cy="92" r="3.6" fill="#fef3c7" stroke={style.scarfColor} strokeWidth="1.4" />
        <circle cx="63.8" cy="90.8" r="1.1" fill="#ffffff" />

        {/* 配饰 1：毛绒丝绒圣诞帽 */}
        {style.accessory === 'santa-hat' && (
          <g transform="translate(4, -5)">
            <path
              d="M 39 27 C 43 5, 72 1, 90 19 L 82 28 Z"
              fill={`url(#${hatGradId})`}
              stroke="rgba(255,255,255,0.25)"
              strokeWidth="1"
            />
            <circle cx="91" cy="20" r="6" fill="#fffbeb" />
            <circle cx="89" cy="18" r="2.2" fill="#ffffff" />
            <rect x="36" y="21" width="50" height="9.5" rx="4.8" fill="#fffbeb" />
            <rect x="40" y="23" width="38" height="3" rx="1.5" fill="#ffffff" opacity="0.7" />
          </g>
        )}

        {/* 配饰 2：热腾腾棉花糖可可杯 */}
        {style.accessory === 'cocoa' && (
          <g transform="translate(8, 60)">
            {/* 袅袅热气 */}
            <path
              d="M 7 -3 Q 5 -8 8 -12 M 13 -4 Q 15 -9 12 -13"
              fill="none"
              stroke="#fef3c7"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.7"
            />
            <rect x="1" y="0" width="18" height="18" rx="4" fill="#e11d48" stroke="#fecdd3" strokeWidth="1.1" />
            <path d="M 19 4 C 25 4, 25 13, 19 13" fill="none" stroke="#e11d48" strokeWidth="2.4" />
            <ellipse cx="10" cy="1.5" rx="7.8" ry="2.4" fill="#78350f" />
            <circle cx="7" cy="0.5" r="2.3" fill="#ffffff" />
            <circle cx="12.5" cy="0.5" r="2.1" fill="#fef3c7" />
          </g>
        )}

        {/* 配饰 3：鎏金小铃铛 */}
        {style.accessory === 'bell' && (
          <g transform="translate(94, 42)">
            <path
              d="M 11 1 C 4.5 1, 2 9, 1 16 L 21 16 C 20 9, 17.5 1, 11 1 Z"
              fill="#fbbf24"
              stroke="#fef3c7"
              strokeWidth="1.1"
            />
            <path d="M 7 5 C 6 8, 5.5 11, 5.5 13" stroke="#fffbeb" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
            <circle cx="11" cy="18.2" r="2.5" fill="#fef08a" />
          </g>
        )}
      </motion.svg>

      {name && (
        <span className="mt-1 rounded-full border border-amber-200/25 bg-slate-900/75 px-3 py-0.5 text-[11px] font-medium text-amber-100 shadow-sm backdrop-blur-md">
          {name}
        </span>
      )}
    </div>
  )
}
