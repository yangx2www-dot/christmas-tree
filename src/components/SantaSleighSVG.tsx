import { motion } from 'framer-motion'

interface SantaSleighSVGProps {
  className?: string
}

/**
 * 🛷 3D Pixar 电影质感圣诞老人驾雕花红金雪橇 & 双驯鹿凌空飞跃
 * 搭配动态金色星尘拖尾光束与闪烁星芒，彻底告别简单矢量剪影
 */
export function SantaSleighSVG({ className = '' }: SantaSleighSVGProps) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* 雪橇后方流光金色星尘尾迹 */}
      <svg
        viewBox="0 0 360 120"
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -left-[34%] w-[62%] -translate-y-1/2 overflow-visible"
      >
        <defs>
          <linearGradient id="pixarSleighTrail" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0" />
            <stop offset="50%" stopColor="#fbbf24" stopOpacity="0.45" />
            <stop offset="85%" stopColor="#fef3c7" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <path
          d="M 8 76 C 95 96, 195 54, 340 62"
          fill="none"
          stroke="url(#pixarSleighTrail)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 42 58 C 130 78, 225 40, 345 48"
          fill="none"
          stroke="url(#pixarSleighTrail)"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.72"
        />
        {[
          [82, 74, 2.2],
          [148, 62, 3.0],
          [206, 70, 2.4],
          [264, 54, 3.2],
          [312, 66, 2.6],
        ].map(([cx, cy, r], idx) => (
          <circle key={idx} cx={cx} cy={cy} r={r} fill="#fffbeb" opacity={0.6 + idx * 0.08} />
        ))}
      </svg>

      {/* 3D Pixar 圣诞老人与双驯鹿雪橇本体 */}
      <motion.img
        src="./santa-sleigh.webp"
        alt="圣诞老人驾驯鹿雪橇飞掠雪夜"
        animate={{ y: [0, -7, 0], rotate: [-1.2, 1.2, -1.2] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 h-auto w-full select-none object-contain"
        style={{
          filter:
            'drop-shadow(0 16px 32px rgba(0, 0, 0, 0.65)) drop-shadow(0 0 22px rgba(251, 191, 36, 0.35))',
        }}
      />
    </div>
  )
}
