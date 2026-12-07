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
 * 🍪 可换色的精致 2D 圣诞姜饼人
 * 根据主倾向自动更换饼干烘焙色、糖霜勾边和冬日小围巾颜色
 */
export function GingerbreadManSVG({
  style,
  name,
  className = 'w-24 h-28',
  wave = true,
}: GingerbreadManSVGProps) {
  const uid = useId().replace(/:/g, '')
  const gradId = `gb-body-${uid}`

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <motion.svg
        viewBox="0 0 120 140"
        className="h-full w-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]"
        animate={wave ? { rotate: [-2.5, 2.5, -2.5], y: [0, -3, 0] } : undefined}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <defs>
          <radialGradient id={gradId} cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor={style.bodyColor} />
            <stop offset="100%" stopColor="#6b3e1b" />
          </radialGradient>
        </defs>

        {/* 左手 */}
        <path
          d="M 42 64 C 24 58 14 66 18 76 C 22 84 34 80 44 76 Z"
          fill={`url(#${gradId})`}
          stroke={style.icingColor}
          strokeWidth="2"
        />
        {/* 右手（挥手姿态） */}
        <path
          d="M 78 64 C 94 50 106 54 102 66 C 98 76 86 76 76 74 Z"
          fill={`url(#${gradId})`}
          stroke={style.icingColor}
          strokeWidth="2"
        />

        {/* 双腿 */}
        <path
          d="M 44 92 L 36 124 C 35 131 48 134 52 126 L 58 102 Z"
          fill={`url(#${gradId})`}
          stroke={style.icingColor}
          strokeWidth="2"
        />
        <path
          d="M 76 92 L 84 124 C 85 131 72 134 68 126 L 62 102 Z"
          fill={`url(#${gradId})`}
          stroke={style.icingColor}
          strokeWidth="2"
        />

        {/* 身体主干 */}
        <rect
          x="40"
          y="56"
          width="40"
          height="48"
          rx="18"
          fill={`url(#${gradId})`}
          stroke={style.icingColor}
          strokeWidth="2"
        />

        {/* 圆圆的脑袋 */}
        <circle
          cx="60"
          cy="36"
          r="24"
          fill={`url(#${gradId})`}
          stroke={style.icingColor}
          strokeWidth="2.2"
        />

        {/* 手腕脚踝波浪糖霜花边 */}
        <path d="M 22 67 Q 26 73 24 78" stroke={style.icingColor} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M 96 57 Q 93 64 96 70" stroke={style.icingColor} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M 38 116 Q 45 119 52 115" stroke={style.icingColor} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M 68 115 Q 75 119 82 116" stroke={style.icingColor} strokeWidth="2.4" fill="none" strokeLinecap="round" />

        {/* 糖霜眼睛与高光 */}
        <circle cx="51" cy="33" r="3.2" fill="#1e293b" />
        <circle cx="50" cy="31.8" r="1.1" fill="#ffffff" />
        <circle cx="69" cy="33" r="3.2" fill="#1e293b" />
        <circle cx="68" cy="31.8" r="1.1" fill="#ffffff" />

        {/* 害羞腮红 */}
        <ellipse cx="44" cy="40" rx="4.2" ry="2.5" fill={style.cheekColor} opacity="0.65" />
        <ellipse cx="76" cy="40" rx="4.2" ry="2.5" fill={style.cheekColor} opacity="0.65" />

        {/* 甜美微笑 */}
        <path
          d="M 52 43 Q 60 50 68 43"
          stroke={style.icingColor}
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />

        {/* 冬日小围巾（可换色） */}
        <path
          d="M 41 55 Q 60 63 79 55 Q 81 61 77 63 Q 60 70 43 63 Q 39 61 41 55 Z"
          fill={style.scarfColor}
        />
        <path d="M 68 61 L 73 79 L 65 80 L 63 63 Z" fill={style.scarfColor} />

        {/* 糖霜纽扣 */}
        <circle cx="60" cy="76" r="3.5" fill={style.icingColor} />
        <circle cx="60" cy="89" r="3.5" fill={style.scarfColor} stroke={style.icingColor} strokeWidth="1" />

        {/* 可选小配饰 */}
        {style.accessory === 'santa-hat' && (
          <g transform="translate(0, -6)">
            <path d="M 38 24 C 42 4 68 2 84 18 L 78 26 Z" fill="#dc2626" />
            <circle cx="84" cy="18" r="5" fill="#ffffff" />
            <rect x="36" y="20" width="46" height="8" rx="4" fill="#ffffff" />
          </g>
        )}

        {style.accessory === 'cocoa' && (
          <g transform="translate(8, 58)">
            <rect x="0" y="0" width="16" height="16" rx="3" fill="#dc2626" stroke="#fecaca" strokeWidth="1" />
            <path d="M 16 4 C 21 4 21 12 16 12" fill="none" stroke="#dc2626" strokeWidth="2.2" />
            <ellipse cx="8" cy="1" rx="7" ry="2.2" fill="#78350f" />
            <circle cx="6" cy="0" r="2" fill="#ffffff" />
            <circle cx="10" cy="0" r="1.8" fill="#fef3c7" />
          </g>
        )}

        {style.accessory === 'bell' && (
          <g transform="translate(88, 42)">
            <path d="M 10 0 C 4 0 2 8 1 14 L 19 14 C 18 8 16 0 10 0 Z" fill="#fbbf24" />
            <circle cx="10" cy="16" r="2.2" fill="#fef08a" />
          </g>
        )}
      </motion.svg>

      {name && (
        <span className="mt-1 rounded-full border border-amber-200/25 bg-slate-900/75 px-2.5 py-0.5 text-[11px] font-medium text-amber-100 backdrop-blur-md">
          {name}
        </span>
      )}
    </div>
  )
}
