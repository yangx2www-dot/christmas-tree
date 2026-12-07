import { useId } from 'react'
import type { OrnamentKind } from '../types/christmas'

interface OrnamentIconSVGProps {
  kind: OrnamentKind
  color?: string
  size?: number
  className?: string
  /** 是否在挂件外圈镀上“与主人心意相通”的金色光环 */
  matchedHost?: boolean
}

/**
 * 🎨 24 种与 6 层心理选项严格一一对应的 2D 精致矢量挂件
 * 既用于选项卡片预览，也直接挂在圣诞树各层枝梢上
 */
export function OrnamentIconSVG({
  kind,
  color = '#fbbf24',
  size = 42,
  className = '',
  matchedHost = false,
}: OrnamentIconSVGProps) {
  const uid = useId().replace(/:/g, '')

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`overflow-visible drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)] ${className}`}
    >
      <defs>
        <radialGradient id={`orb-${uid}`} cx="35%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="28%" stopColor={color} />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.7" />
        </radialGradient>
      </defs>

      {/* 若与主人选择一致，加一层金色共鸣光环 */}
      {matchedHost && (
        <circle
          cx="32"
          cy="34"
          r="25"
          fill="none"
          stroke="#fde047"
          strokeWidth="1.8"
          strokeDasharray="4 3"
          opacity="0.85"
        />
      )}

      {/* 顶部挂环 */}
      <circle cx="32" cy="7" r="3" fill="none" stroke="#fde68a" strokeWidth="1.8" />
      <line x1="32" y1="10" x2="32" y2="15" stroke="#fde68a" strokeWidth="1.6" />

      {kind === 'amber-lantern' && (
        <g>
          <rect x="22" y="15" width="20" height="5" rx="2" fill="#92400e" />
          <rect x="20" y="20" width="24" height="28" rx="5" fill="#fef3c7" stroke="#b45309" strokeWidth="2.5" />
          <ellipse cx="32" cy="34" rx="6" ry="9" fill="#f59e0b" opacity="0.85" />
          <ellipse cx="32" cy="34" rx="2.5" ry="5" fill="#ffffff" />
          <line x1="27" y1="20" x2="27" y2="48" stroke="#92400e" strokeWidth="1.5" />
          <line x1="37" y1="20" x2="37" y2="48" stroke="#92400e" strokeWidth="1.5" />
          <rect x="21" y="48" width="22" height="5" rx="2" fill="#78350f" />
        </g>
      )}

      {kind === 'aurora-crystal' && (
        <g>
          <polygon points="32,14 46,28 32,54 18,28" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.6" />
          <polygon points="32,14 46,28 32,34" fill="#bae6fd" opacity="0.7" />
          <polygon points="32,14 18,28 32,34" fill="#7dd3fc" opacity="0.85" />
          <polygon points="18,28 32,34 32,54" fill="#0284c7" opacity="0.85" />
        </g>
      )}

      {kind === 'pine-bell' && (
        <g>
          <path d="M 32 16 C 21 16 18 28 16 42 L 48 42 C 46 28 43 16 32 16 Z" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1.4" />
          <ellipse cx="32" cy="43" rx="16" ry="4" fill="#d97706" />
          <circle cx="32" cy="48" r="4" fill="#fef08a" />
          <path d="M 25 22 Q 22 30 21 38" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.7" />
          <circle cx="32" cy="17" r="3" fill="#ef4444" />
        </g>
      )}

      {kind === 'frosting-bauble' && (
        <g>
          <rect x="28" y="13" width="8" height="4" rx="1" fill="#fde047" />
          <circle cx="32" cy="34" r="17" fill={`url(#orb-${uid})`} />
          <path d="M 16 30 Q 24 38 32 31 Q 40 24 48 32" stroke="#fdf2f8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <ellipse cx="25" cy="25" rx="4.5" ry="2.4" fill="#ffffff" opacity="0.75" transform="rotate(-30 25 25)" />
        </g>
      )}

      {kind === 'cocoa-mug' && (
        <g>
          <path d="M 18 24 L 42 24 L 40 48 Q 30 52 20 48 Z" fill="#dc2626" stroke="#fecaca" strokeWidth="1.4" />
          <path d="M 42 28 C 50 28 50 42 41 42" fill="none" stroke="#dc2626" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="30" cy="24" rx="12" ry="4" fill="#78350f" />
          <rect x="23" y="19" width="6" height="5" rx="2" fill="#ffffff" />
          <rect x="31" y="20" width="6" height="4.5" rx="2" fill="#fef3c7" />
          <path d="M 26 15 Q 24 11 27 8 M 34 16 Q 36 12 33 9" stroke="#fde68a" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.7" />
        </g>
      )}

      {kind === 'music-box' && (
        <g>
          <rect x="17" y="26" width="30" height="22" rx="4" fill="#92400e" stroke="#fde68a" strokeWidth="1.5" />
          <rect x="21" y="30" width="22" height="14" rx="2" fill="#b45309" />
          <path d="M 47 36 L 54 36 M 54 32 L 54 40" stroke="#fde047" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 29 22 L 29 14 L 37 12 L 37 20" fill="none" stroke="#93c5fd" strokeWidth="2" />
          <circle cx="27" cy="22" r="2.5" fill="#93c5fd" />
          <circle cx="35" cy="20" r="2.5" fill="#93c5fd" />
        </g>
      )}

      {kind === 'carol-wreath' && (
        <g>
          <circle cx="32" cy="34" r="15" fill="none" stroke="#15803d" strokeWidth="8" />
          <circle cx="32" cy="34" r="15" fill="none" stroke="#22c55e" strokeWidth="4" strokeDasharray="6 5" />
          <circle cx="23" cy="24" r="2.5" fill="#ef4444" />
          <circle cx="42" cy="26" r="2.5" fill="#ef4444" />
          <circle cx="24" cy="44" r="2.5" fill="#ef4444" />
          <path d="M 32 48 C 25 43 22 47 26 52 M 32 48 C 39 43 42 47 38 52" fill="#e11d48" />
          <circle cx="32" cy="48" r="3" fill="#fb7185" />
        </g>
      )}

      {kind === 'candy-cane' && (
        <g transform="rotate(15 32 34)">
          <path
            d="M 26 50 L 26 24 A 8 8 0 0 1 42 24"
            fill="none"
            stroke="#ffffff"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d="M 26 50 L 26 24 A 8 8 0 0 1 42 24"
            fill="none"
            stroke="#ef4444"
            strokeWidth="7.5"
            strokeDasharray="5 5"
            strokeLinecap="round"
          />
        </g>
      )}

      {kind === 'knit-stocking' && (
        <g>
          <path
            d="M 24 18 L 38 18 L 38 36 C 38 42 48 42 48 48 C 48 53 38 54 30 50 C 24 47 24 41 24 35 Z"
            fill="#dc2626"
            stroke="#fca5a5"
            strokeWidth="1.2"
          />
          <rect x="22" y="15" width="18" height="7" rx="3" fill="#f8fafc" />
          <path d="M 25 18.5 L 37 18.5" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 2" />
        </g>
      )}

      {kind === 'snow-ticket' && (
        <g transform="rotate(-10 32 34)">
          <rect x="14" y="23" width="36" height="22" rx="3" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.8" />
          <line x1="24" y1="23" x2="24" y2="45" stroke="#0284c7" strokeWidth="1.4" strokeDasharray="2 2" />
          <path d="M 32 29 L 34 33 L 38 33 L 35 36 L 36 40 L 32 37.5 L 28 40 L 29 36 L 26 33 L 30 33 Z" fill="#0369a1" />
        </g>
      )}

      {kind === 'wax-letter' && (
        <g>
          <rect x="14" y="21" width="36" height="25" rx="3" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
          <path d="M 14 21 L 32 35 L 50 21" fill="none" stroke="#d97706" strokeWidth="1.5" />
          <circle cx="32" cy="35" r="5.5" fill="#dc2626" stroke="#fca5a5" strokeWidth="1" />
        </g>
      )}

      {kind === 'mystery-box' && (
        <g>
          <rect x="18" y="24" width="28" height="24" rx="4" fill="#ec4899" />
          <rect x="16" y="20" width="32" height="7" rx="2.5" fill="#f472b6" />
          <rect x="29.5" y="20" width="5" height="28" fill="#fef08a" />
          <path d="M 32 20 C 26 13 21 15 26 20 M 32 20 C 38 13 43 15 38 20" fill="none" stroke="#fef08a" strokeWidth="2.2" />
          <text x="32" y="40" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">?</text>
        </g>
      )}

      {kind === 'hearth-pinecone' && (
        <g>
          <ellipse cx="32" cy="34" rx="12" ry="17" fill="#78350f" />
          <path d="M 22 25 Q 32 30 42 25 M 20 33 Q 32 39 44 33 M 22 41 Q 32 47 42 41" stroke="#fbbf24" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <circle cx="32" cy="34" r="4" fill="#fef08a" opacity="0.7" />
        </g>
      )}

      {kind === 'ice-starlight' && (
        <g>
          <path d="M 32 14 L 35 28 L 49 31 L 35 34 L 32 48 L 29 34 L 15 31 L 29 28 Z" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.5" />
          <circle cx="32" cy="31" r="4" fill="#ffffff" />
        </g>
      )}

      {kind === 'twin-bells' && (
        <g>
          <path d="M 24 20 C 17 20 15 29 14 38 L 31 38 C 30 29 28 20 24 20 Z" fill="#fb7185" />
          <path d="M 40 22 C 33 22 31 31 30 40 L 47 40 C 46 31 44 22 40 22 Z" fill="#fbbf24" />
          <circle cx="22.5" cy="41" r="2.5" fill="#fef08a" />
          <circle cx="38.5" cy="43" r="2.5" fill="#fef08a" />
        </g>
      )}

      {kind === 'secret-prism' && (
        <g>
          <circle cx="32" cy="34" r="16" fill={`url(#orb-${uid})`} />
          <polygon points="32,20 42,34 32,48 22,34" fill="none" stroke="#f5d0fe" strokeWidth="1.6" />
          <circle cx="32" cy="34" r="4" fill="#ffffff" opacity="0.85" />
        </g>
      )}

      {kind === 'party-clink' && (
        <g>
          <path d="M 19 22 L 29 22 L 26 35 L 22 35 Z" fill="#fde68a" stroke="#f59e0b" strokeWidth="1.4" transform="rotate(-14 24 30)" />
          <path d="M 35 22 L 45 22 L 42 35 L 38 35 Z" fill="#fda4af" stroke="#e11d48" strokeWidth="1.4" transform="rotate(14 40 30)" />
          <line x1="23" y1="35" x2="21" y2="46" stroke="#fde68a" strokeWidth="2" />
          <line x1="41" y1="35" x2="43" y2="46" stroke="#fda4af" strokeWidth="2" />
          <circle cx="32" cy="18" r="2" fill="#ffffff" />
        </g>
      )}

      {kind === 'snow-globe' && (
        <g>
          <circle cx="32" cy="30" r="14" fill="#0c4a6e" stroke="#bae6fd" strokeWidth="2" />
          <polygon points="32,21 25,36 39,36" fill="#22c55e" />
          <circle cx="26" cy="25" r="1.4" fill="#ffffff" />
          <circle cx="37" cy="27" r="1.4" fill="#ffffff" />
          <rect x="21" y="43" width="22" height="7" rx="2" fill="#78350f" />
        </g>
      )}

      {kind === 'fireplace-candles' && (
        <g>
          <rect x="20" y="26" width="9" height="22" rx="2" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1" />
          <rect x="35" y="30" width="9" height="18" rx="2" fill="#fde68a" stroke="#f59e0b" strokeWidth="1" />
          <path d="M 24.5 18 Q 28 22 24.5 25 Q 21 22 24.5 18 Z" fill="#fb923c" />
          <path d="M 39.5 22 Q 43 26 39.5 29 Q 36 26 39.5 22 Z" fill="#fb923c" />
        </g>
      )}

      {kind === 'reindeer-antlers' && (
        <g>
          <path d="M 22 44 C 22 30 42 30 42 44" fill="none" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
          <path d="M 24 34 L 16 20 M 20 26 L 14 27 M 22 23 L 24 18" stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
          <path d="M 40 34 L 48 20 M 44 26 L 50 27 M 42 23 L 40 18" stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {kind === 'peace-star' && (
        <g>
          <path
            d="M 32 15 L 37 26 L 49 27 L 40 35 L 42 47 L 32 41 L 22 47 L 24 35 L 15 27 L 27 26 Z"
            fill="#fde68a"
            stroke="#ffffff"
            strokeWidth="1.2"
          />
          <circle cx="32" cy="33" r="4" fill="#ffffff" opacity="0.7" />
        </g>
      )}

      {kind === 'compass-star' && (
        <g>
          <circle cx="32" cy="34" r="15" fill="#064e3b" stroke="#6ee7b7" strokeWidth="2" />
          <polygon points="32,21 36,34 32,47 28,34" fill="#6ee7b7" />
          <polygon points="19,34 32,30 45,34 32,38" fill="#a7f3d0" opacity="0.85" />
          <circle cx="32" cy="34" r="2.5" fill="#ffffff" />
        </g>
      )}

      {kind === 'reunion-bow' && (
        <g>
          <path d="M 32 32 C 18 18 10 26 16 36 C 21 41 29 36 32 32 Z" fill="#e11d48" stroke="#fda4af" strokeWidth="1.2" />
          <path d="M 32 32 C 46 18 54 26 48 36 C 43 41 35 36 32 32 Z" fill="#e11d48" stroke="#fda4af" strokeWidth="1.2" />
          <path d="M 29 35 L 22 50 M 35 35 L 42 50" stroke="#fb7185" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="33" r="4" fill="#fde047" />
        </g>
      )}

      {kind === 'clover-magic-star' && (
        <g>
          <circle cx="32" cy="24" r="7" fill="#e879f9" />
          <circle cx="32" cy="42" r="7" fill="#c084fc" />
          <circle cx="23" cy="33" r="7" fill="#f472b6" />
          <circle cx="41" cy="33" r="7" fill="#a855f7" />
          <circle cx="32" cy="33" r="4" fill="#fef08a" />
        </g>
      )}
    </svg>
  )
}
