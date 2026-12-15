import { motion } from 'framer-motion'
import { useId } from 'react'

interface SantaSleighSVGProps {
  className?: string
}

/**
 * ✦ 唯美香槟金星光剪影：双驯鹿凌空拉着雕花雪橇，拖曳金色星尘尾迹划过夜空
 * 与 3D 发光粒子圣诞树保持高度统一的浪漫童话美学，彻底告别简笔画线条感
 */
export function SantaSleighSVG({ className = '' }: SantaSleighSVGProps) {
  const uid = useId().replace(/:/g, '')
  const goldGrad = `sleigh-gold-${uid}`
  const trailGrad = `sleigh-trail-${uid}`
  const softGlow = `sleigh-glow-${uid}`

  return (
    <motion.svg
      viewBox="0 0 640 200"
      className={`overflow-visible ${className}`}
      aria-label="金色星光驯鹿雪橇"
    >
      <defs>
        <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="30%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="45%" stopColor="#fde68a" />
          <stop offset="85%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>

        <linearGradient id={trailGrad} x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0" />
          <stop offset="40%" stopColor="#fbbf24" stopOpacity="0.28" />
          <stop offset="80%" stopColor="#fef3c7" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
        </linearGradient>

        <filter id={softGlow} x="-25%" y="-35%" width="150%" height="170%">
          <feGaussianBlur stdDeviation="4.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* 1. 华丽双股星尘流星尾迹 */}
      <g opacity="0.95">
        <path
          d="M 10 152 C 88 172, 160 132, 246 140 C 282 143, 306 135, 326 126"
          fill="none"
          stroke={`url(#${trailGrad})`}
          strokeWidth="6.5"
          strokeLinecap="round"
          filter={`url(#${softGlow})`}
        />
        <path
          d="M 38 134 C 118 152, 195 112, 286 124 C 314 128, 336 120, 355 112"
          fill="none"
          stroke={`url(#${trailGrad})`}
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.75"
        />

        {/* 四芒星闪烁微粒 */}
        {[
          { x: 58, y: 145, s: 1.0, o: 0.7 },
          { x: 108, y: 158, s: 0.75, o: 0.55 },
          { x: 148, y: 129, s: 1.2, o: 0.9 },
          { x: 192, y: 149, s: 0.8, o: 0.65 },
          { x: 224, y: 118, s: 1.1, o: 0.85 },
          { x: 268, y: 150, s: 0.7, o: 0.6 },
          { x: 318, y: 104, s: 0.9, o: 0.8 },
          { x: 432, y: 66, s: 1.0, o: 0.75 },
          { x: 586, y: 74, s: 1.35, o: 0.95 },
        ].map((st, idx) => (
          <g key={idx} transform={`translate(${st.x}, ${st.y}) scale(${st.s})`} opacity={st.o}>
            <path
              d="M 0 -7 Q 0.8 -0.8 7 0 Q 0.8 0.8 0 7 Q -0.8 0.8 -7 0 Q -0.8 -0.8 0 -7 Z"
              fill="#fffbeb"
            />
          </g>
        ))}

        {/* 细碎金色星尘 */}
        {[
          [78, 138, 1.8],
          [128, 146, 2.2],
          [172, 136, 1.5],
          [208, 131, 2.1],
          [248, 130, 1.6],
          [292, 142, 1.9],
          [356, 134, 1.5],
          [408, 118, 1.8],
          [522, 68, 1.6],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="#fef08a" opacity={0.45 + (i % 3) * 0.18} />
        ))}
      </g>

      {/* 2. 主体金色星光剪影（雕花雪橇 + 优雅圣诞老人剪影 + 双腾跃驯鹿） */}
      <g filter={`url(#${softGlow})`} fill={`url(#${goldGrad})`}>
        {/* 雕花复古雪橇与圣诞老人剪影 */}
        <g transform="translate(216, 48)">
          {/* 优雅卷曲雪橇滑板 */}
          <path
            d="M 12 88 L 122 88 C 142 88, 154 78, 156 64 C 157 57, 151 54, 147 58 C 144 62, 148 67, 144 74 C 140 80, 132 82, 120 82 L 16 82 C 8 82, 6 75, 11 72 C 5 72, 2 81, 7 86 Z"
          />
          {/* 滑板支架 */}
          <path d="M 38 71 L 43 84 L 49 84 L 45 71 Z" />
          <path d="M 102 71 L 107 84 L 113 84 L 109 71 Z" />

          {/* 雕花雪橇车身剪影 */}
          <path
            d="M 22 30 C 14 34, 16 47, 25 56 C 32 64, 42 73, 60 73 L 116 73 C 128 73, 138 63, 140 48 C 141 42, 134 38, 128 42 C 122 46, 116 52, 102 52 L 66 52 C 52 52, 46 39, 36 31 C 31 27, 26 27, 22 30 Z"
          />

          {/* 车后堆叠的星光礼物袋剪影 */}
          <path d="M 35 35 C 32 22, 42 12, 54 14 C 60 15, 65 21, 66 29 C 72 28, 76 34, 75 43 L 40 45 Z" />
          <circle cx="48" cy="12" r="4" />

          {/* 优雅圣诞老人剪影（披风随风舒展 + 经典弯帽剪影，无突兀五官） */}
          <path
            d="M 76 50 C 74 37, 81 26, 92 25 C 98 24, 104 28, 107 34 C 112 37, 117 36, 122 33 C 124 32, 126 35, 123 37 C 116 42, 109 43, 103 42 L 103 52 Z"
          />
          {/* 随风扬起的柔软圣诞帽剪影 */}
          <path d="M 88 26 C 89 17, 96 14, 101 18 C 103 20, 102 24, 99 26 Z" />
          <path d="M 92 16 C 85 11, 76 12, 70 17 C 76 17, 83 18, 88 21 Z" />
          <circle cx="68" cy="18" r="2.8" />
        </g>

        {/* 流光金色缰绳 */}
        <path
          d="M 340 84 C 378 96, 412 88, 444 76 M 340 84 C 402 100, 474 92, 536 73"
          fill="none"
          stroke="#fef08a"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.82"
        />

        {/* 3. 后排腾跃驯鹿剪影 */}
        <g transform="translate(394, 52) scale(0.92)" opacity="0.88">
          {/* 优雅流线鹿身 */}
          <path
            d="M 22 44 C 24 35, 36 30, 56 32 C 70 33, 82 26, 89 15 C 93 9, 98 8, 104 11 C 108 13, 113 15, 114 18 C 114 21, 109 23, 103 22 C 98 22, 95 27, 91 34 C 86 43, 76 48, 60 48 C 46 48, 34 49, 25 51 C 21 51, 20 47, 22 44 Z"
          />
          {/* 翘起的小鹿尾 */}
          <path d="M 23 42 C 16 39, 13 34, 16 32 C 19 31, 23 36, 26 40 Z" />
          {/* 舒展后蹬的后腿 */}
          <path d="M 32 47 C 24 56, 15 65, 6 70 C 4 71, 6 74, 10 73 C 20 69, 30 60, 39 48 Z" />
          <path d="M 41 47 C 37 57, 30 66, 23 73 C 22 75, 25 77, 28 75 C 36 68, 44 58, 48 48 Z" />
          {/* 凌空跃起的前蹄 */}
          <path d="M 74 44 C 82 50, 91 52, 99 47 C 101 46, 103 48, 100 51 C 92 57, 81 56, 70 47 Z" />
          <path d="M 80 41 C 89 48, 97 56, 103 64 C 105 66, 108 64, 106 61 C 100 52, 92 43, 84 38 Z" />
          {/* 舒展华丽鹿角 */}
          <path
            d="M 96 11 C 94 2, 87 -5, 79 -8 M 92 3 C 86 2, 82 0, 78 -2 M 94 6 C 98 1, 102 -3, 104 -7 M 99 10 C 104 3, 111 -2, 118 -4 M 106 3 C 109 1, 113 1, 116 2"
            fill="none"
            stroke={`url(#${goldGrad})`}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </g>

        {/* 4. 领头腾跃驯鹿（鲁道夫星光领航） */}
        <g transform="translate(486, 42) scale(1.02)">
          <path
            d="M 22 44 C 24 35, 36 30, 56 32 C 70 33, 82 26, 89 15 C 93 9, 98 8, 104 11 C 108 13, 113 15, 114 18 C 114 21, 109 23, 103 22 C 98 22, 95 27, 91 34 C 86 43, 76 48, 60 48 C 46 48, 34 49, 25 51 C 21 51, 20 47, 22 44 Z"
          />
          <path d="M 23 42 C 16 39, 13 34, 16 32 C 19 31, 23 36, 26 40 Z" />
          <path d="M 32 47 C 24 56, 15 65, 6 70 C 4 71, 6 74, 10 73 C 20 69, 30 60, 39 48 Z" />
          <path d="M 41 47 C 37 57, 30 66, 23 73 C 22 75, 25 77, 28 75 C 36 68, 44 58, 48 48 Z" />
          <path d="M 74 44 C 82 50, 91 52, 99 47 C 101 46, 103 48, 100 51 C 92 57, 81 56, 70 47 Z" />
          <path d="M 80 41 C 89 48, 97 56, 103 64 C 105 66, 108 64, 106 61 C 100 52, 92 43, 84 38 Z" />
          <path
            d="M 96 11 C 94 2, 87 -5, 79 -8 M 92 3 C 86 2, 82 0, 78 -2 M 94 6 C 98 1, 102 -3, 104 -7 M 99 10 C 104 3, 111 -2, 118 -4 M 106 3 C 109 1, 113 1, 116 2"
            fill="none"
            stroke={`url(#${goldGrad})`}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* 鲁道夫鼻尖温暖星芒 */}
          <circle cx="115" cy="17.5" r="3.2" fill="#fda4af" />
          <circle cx="115" cy="17.5" r="1.4" fill="#fff1f2" />
        </g>
      </g>
    </motion.svg>
  )
}
