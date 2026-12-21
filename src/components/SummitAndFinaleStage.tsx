import { AnimatePresence, motion } from 'framer-motion'
import { toPng } from 'html-to-image'
import {
  Check,
  CloudSnow,
  Copy,
  Download,
  Flame,
  Gift,
  Heart,
  Image as ImageIcon,
  RotateCcw,
  Sliders,
  Smartphone,
  Sparkles,
  Star,
  Stars,
  Trash2,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type {
  ClimbResult,
  EasterEgg,
  GingerbreadAccessory,
  SharedWish,
  SnowIntensity,
  StarStyle,
  TreePalette,
  WishDisplayStyle,
} from '../types/christmas'
import { audioManager } from '../utils/audioManager'
import {
  deleteSharedWish,
  fetchSharedWishes,
  formatRelativeTime,
  getAdminSecretFromUrl,
  getLikedWishIds,
  likeSharedWish,
  submitSharedWish,
} from '../utils/wishService'
import { GingerbreadManSVG } from './GingerbreadManSVG'
import { LuxuryGlassCard } from './LuxuryGlassCard'
import { OrnamentIconSVG } from './OrnamentIconSVG'
import { ParticleTree3D } from './ParticleTree3D'
import { SantaSleighSVG } from './SantaSleighSVG'

interface SummitAndFinaleStageProps {
  hostName: string
  guestName: string
  hostWish: string
  initialGuestWish?: string
  result: ClimbResult
  defaultGiftMessage: string
  easterEgg: EasterEgg | null
  buildShareUrl: (wish: string) => string
  isSharedView?: boolean
  onBurstParticle: () => void
  onSummonSantaSound: () => void
  onReplay: () => void
  onPhaseChange?: (phase: 'summit' | 'santa-flying' | 'finale') => void
}

const SCARF_OPTIONS = [
  { label: '圣诞红', color: '#ef4444' },
  { label: '极光蓝', color: '#38bdf8' },
  { label: '松林绿', color: '#10b981' },
  { label: '香芋紫', color: '#a855f7' },
  { label: '暖阳金', color: '#f59e0b' },
]

const ACCESSORY_OPTIONS: Array<{ label: string; badgeText: string; value: GingerbreadAccessory }> = [
  { label: '圣诞帽', badgeText: '红绒圣诞帽', value: 'santa-hat' },
  { label: '热可可', badgeText: '棉花糖可可', value: 'cocoa' },
  { label: '小铃铛', badgeText: '金色小铃铛', value: 'bell' },
  { label: '简洁款', badgeText: '暖绒蝴蝶结', value: 'none' },
]

const PALETTE_OPTIONS: Array<{ value: TreePalette; label: string; dot: string }> = [
  { value: 'aurora-rose', label: '赛博霓虹', dot: '#ff2a85' },
  { value: 'frost-silver', label: '极光冰蓝', dot: '#22d3ee' },
  { value: 'caramel-gold', label: '黑金流光', dot: '#fbbf24' },
  { value: 'forest-emerald', label: '幻彩圣诞', dot: '#10b981' },
]

const QUICK_WISHES = [
  '希望新的一年平安健康，常和重要的人见面！',
  '希望明年暴富暴美，烦恼通通清零！',
  '想去更多没去过的地方，自在又勇敢！',
]

type MotionEventWithPermission = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>
}

export function SummitAndFinaleStage({
  hostName,
  guestName,
  hostWish,
  initialGuestWish = '',
  result,
  defaultGiftMessage,
  easterEgg,
  buildShareUrl,
  isSharedView = false,
  onBurstParticle,
  onSummonSantaSound,
  onReplay,
  onPhaseChange,
}: SummitAndFinaleStageProps) {
  const [phase, setPhase] = useState<'summit' | 'santa-flying' | 'finale'>(
    isSharedView ? 'finale' : 'summit',
  )
  const [guestWish, setGuestWish] = useState(initialGuestWish)
  const [shareToPublicTree, setShareToPublicTree] = useState(true)
  const [scarfColor, setScarfColor] = useState(result.guestGingerbread.scarfColor)
  const [accessory, setAccessory] = useState<GingerbreadAccessory>('santa-hat')

  // 全屏 3D 舞台交互状态
  const [activePalette, setActivePalette] = useState<TreePalette>(result.palette)
  const [starStyle, setStarStyle] = useState<StarStyle>('classic-5pt')
  const [exploded, setExploded] = useState(false)
  const [snowIntensity, setSnowIntensity] = useState<SnowIntensity>('gentle')
  const [celebrateSignal, setCelebrateSignal] = useState(0)
  const [atmosphereOpen, setAtmosphereOpen] = useState(false)
  const [hintBanner, setHintBanner] = useState<string | null>(
    '指尖滑过树身唤醒流光 · 点击激起霓虹光浪 · 点树周星星看好友愿望',
  )

  // 多人共创共享愿望星状态
  const [sharedWishes, setSharedWishes] = useState<SharedWish[]>([])
  const [showSharedWishes, setShowSharedWishes] = useState(true)
  const [wishDisplayStyle, setWishDisplayStyle] = useState<WishDisplayStyle>('medallion')
  const [showBaubles, setShowBaubles] = useState(true)
  const [selectedWish, setSelectedWish] = useState<SharedWish | null>(null)
  const [likedIds, setLikedIds] = useState<Set<string>>(() => getLikedWishIds())
  const [adminSecret] = useState<string | null>(() => getAdminSecretFromUrl())

  // 弹窗与海报状态
  const [giftOpen, setGiftOpen] = useState(false)
  const [posterOpen, setPosterOpen] = useState(false)
  const [treeSnapshotUrl, setTreeSnapshotUrl] = useState<string>('')
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [shakeEnabled, setShakeEnabled] = useState(false)
  const [needsIosMotionPerm, setNeedsIosMotionPerm] = useState(() => {
    if (typeof window === 'undefined') return false
    const DM = window.DeviceMotionEvent as MotionEventWithPermission | undefined
    return Boolean(DM && typeof DM.requestPermission === 'function')
  })

  const cardRef = useRef<HTMLDivElement | null>(null)
  const captureTreeRef = useRef<(() => string) | null>(null)
  const lastShakeAtRef = useRef(0)

  const customizedGuestGingerbread = {
    ...result.guestGingerbread,
    scarfColor,
    accessory,
  }

  const hostGingerbread = {
    ...result.hostGingerbread,
    accessory: 'bell' as GingerbreadAccessory,
  }

  useEffect(() => {
    onPhaseChange?.(phase)
  }, [phase, onPhaseChange])

  // 加载多人共享愿望星
  useEffect(() => {
    let active = true
    void fetchSharedWishes().then(({ wishes }) => {
      if (active) setSharedWishes(wishes)
    })
    return () => {
      active = false
    }
  }, [])

  // 提示语自动淡出
  useEffect(() => {
    if (phase !== 'finale' || !hintBanner) return
    const timer = window.setTimeout(() => setHintBanner(null), 6500)
    return () => window.clearTimeout(timer)
  }, [phase, hintBanner])

  // 雪橇飞掠 3.5 秒后进入全屏 3D 主舞台
  useEffect(() => {
    if (phase !== 'santa-flying') return
    const t = window.setTimeout(() => {
      onBurstParticle()
      setPhase('finale')
    }, 3500)
    return () => clearTimeout(t)
  }, [phase, onBurstParticle])

  const triggerShakeCelebration = useCallback(() => {
    audioManager.unlock()
    audioManager.playCelebrationChime()
    setCelebrateSignal((c) => c + 1)
    setSnowIntensity('blizzard')
    setHintBanner('✨ 极光流光浪潮与浪漫飞雪已点亮！')
    window.setTimeout(() => {
      setSnowIntensity('gentle')
    }, 6500)
  }, [])

  // 检测手机摇一摇彩蛋（安卓直接监听，iOS 13+ 提供一键授权按钮）
  useEffect(() => {
    if (phase !== 'finale' || typeof window === 'undefined') return
    const DM = window.DeviceMotionEvent as MotionEventWithPermission | undefined
    if (!DM) return

    if (typeof DM.requestPermission === 'function' && !shakeEnabled) {
      return
    }

    const onMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity
      if (!acc) return
      const magnitude = Math.hypot(acc.x ?? 0, acc.y ?? 0, acc.z ?? 0)
      const now = Date.now()
      if (magnitude > 24 && now - lastShakeAtRef.current > 2400) {
        lastShakeAtRef.current = now
        triggerShakeCelebration()
      }
    }

    window.addEventListener('devicemotion', onMotion)
    return () => window.removeEventListener('devicemotion', onMotion)
  }, [phase, shakeEnabled, triggerShakeCelebration])

  const handleEnableIosShake = async () => {
    const DM = window.DeviceMotionEvent as MotionEventWithPermission | undefined
    if (!DM || typeof DM.requestPermission !== 'function') return
    try {
      const res = await DM.requestPermission()
      if (res === 'granted') {
        setShakeEnabled(true)
        setNeedsIosMotionPerm(false)
        setHintBanner('✨ 摇一摇彩蛋已开启，摇晃手机召唤暴雪与烟花！')
      }
    } catch {
      // 用户取消授权，静默忽略
    }
  }

  const handleSummonSanta = async () => {
    const trimmed = guestWish.trim()
    if (!trimmed) return
    audioManager.unlock()
    onSummonSantaSound()
    onBurstParticle()
    setPhase('santa-flying')

    // 若勾选公开，异步把愿望化作一颗星星挂到共享圣诞树上
    if (shareToPublicTree) {
      const topOrn = result.ornaments[result.ornaments.length - 1] ?? result.ornaments[0]
      const { wish: saved } = await submitSharedWish({
        guestName,
        wish: trimmed,
        palette: result.palette,
        ornamentKind: topOrn?.ornamentKind ?? 'peace-star',
        ornamentName: topOrn?.ornamentName ?? '圣诞愿望星',
        color: topOrn?.color ?? '#fde68a',
      })
      setSharedWishes((prev) => [saved, ...prev.filter((w) => w.id !== saved.id)].slice(0, 48))
    }
  }

  const handleToggleExplode = () => {
    audioManager.unlock()
    const next = !exploded
    setExploded(next)
    setSelectedWish(null)
    setAtmosphereOpen(false)
    audioManager.playNebulaSweep(next)
    setHintBanner(
      next
        ? '♈ 粒子已化作 360° 十二星座星穹，拖动旋转寻找你的星座'
        : '🎄 十二星座星光已重新聚拢为你的圣诞树',
    )
  }

  const handleSelectWish = useCallback((wish: SharedWish) => {
    audioManager.unlock()
    audioManager.playTouchNote(0.75, true)
    setAtmosphereOpen(false)
    setSelectedWish(wish)
  }, [])

  const handleRandomSpotlightWish = () => {
    if (sharedWishes.length === 0) return
    audioManager.unlock()
    setShowSharedWishes(true)
    if (exploded) setExploded(false)
    const candidates = sharedWishes.filter((w) => w.id !== selectedWish?.id)
    const pick =
      candidates[Math.floor(Math.random() * candidates.length)] ?? sharedWishes[0]
    if (pick) handleSelectWish(pick)
  }

  const handleLikeWish = async (wish: SharedWish) => {
    audioManager.unlock()
    if (likedIds.has(wish.id)) return
    audioManager.playStarLightUp()

    const optimisticLikes = wish.likes + 1
    setLikedIds((prev) => new Set(prev).add(wish.id))
    setSharedWishes((prev) =>
      prev.map((item) => (item.id === wish.id ? { ...item, likes: optimisticLikes } : item)),
    )
    setSelectedWish((prev) =>
      prev && prev.id === wish.id ? { ...prev, likes: optimisticLikes } : prev,
    )

    const { likes } = await likeSharedWish(wish.id)
    if (typeof likes === 'number') {
      setSharedWishes((prev) =>
        prev.map((item) => (item.id === wish.id ? { ...item, likes } : item)),
      )
      setSelectedWish((prev) => (prev && prev.id === wish.id ? { ...prev, likes } : prev))
    }
  }

  const handleAdminDeleteWish = async (wish: SharedWish) => {
    if (!adminSecret) return
    const ok = await deleteSharedWish(wish.id, adminSecret)
    if (ok) {
      setSharedWishes((prev) => prev.filter((item) => item.id !== wish.id))
      setSelectedWish(null)
      setHintBanner('已从共享星空隐藏该愿望')
    }
  }

  const handleOpenPoster = () => {
    setAtmosphereOpen(false)
    setSelectedWish(null)
    if (captureTreeRef.current) {
      try {
        const dataUrl = captureTreeRef.current()
        setTreeSnapshotUrl(dataUrl)
      } catch {
        setTreeSnapshotUrl('')
      }
    }
    setPosterOpen(true)
  }

  const handleCopyLink = async () => {
    const url = buildShareUrl(guestWish)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.prompt('复制下面链接发给朋友：', url)
    }
  }

  const handleDownloadPoster = async () => {
    if (!cardRef.current || downloading) return
    setDownloading(true)
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#070d1f',
      })
      const link = document.createElement('a')
      link.download = `圣诞星光之约-${guestName}与${hostName}.png`
      link.href = dataUrl
      link.click()
    } finally {
      setDownloading(false)
    }
  }

  const handleTouchNote = useCallback((normH: number, isTap: boolean) => {
    audioManager.unlock()
    audioManager.playTouchNote(normH, isTap)
  }, [])

  return (
    <div className="relative z-10 min-h-[100dvh] w-full">
      <AnimatePresence mode="wait">
        {/* ============================================================ */}
        {/* 第一幕：Option C · 暖冬丝绒绘本（Stitch 设计系统精准落地） */}
        {/* ============================================================ */}
        {phase === 'summit' && (
          <motion.div
            key="summit"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.5 }}
            className="velvet-aurora-backdrop mx-auto flex min-h-[100dvh] w-full max-w-[460px] flex-col justify-center gap-4 px-5 pt-14 pb-8 sm:max-w-[500px] sm:pt-10"
          >
            {/* 1. 诗意绘本 Hero 标题区（直接悬浮于暖冬丝绒星夜之上，告别笨重单一大盒子） */}
            <section className="flex flex-col items-center gap-1.5 text-center">
              <p className="font-editorial text-[11px] font-semibold text-[#ffe5a4] uppercase">
                REACHED THE TREE TOP · 2026
              </p>
              <h2 className="font-display text-3xl font-bold text-[#e0e2ef] sm:text-[34px]">
                你终于爬到树顶啦！
              </h2>
              <p className="max-w-xs text-[13px] leading-relaxed text-[#cfc5b3] sm:max-w-sm">
                {hostName} 早就化作圣诞姜饼人在树顶星冠旁等你。挑一个喜欢的配饰与专属星光，把你的心愿挂上漫天星空吧。
              </p>
            </section>

            {/* 2. 暖冬绯红丝绒 · 双 3D 姜饼人故事画框（Border Beam + Spotlight） */}
            <LuxuryGlassCard
              variant="velvet"
              borderBeam
              spotlight
              roundedClass="rounded-[24px]"
              innerClassName="flex flex-col gap-3 p-3.5 sm:p-4"
            >
              <div className="flex items-center justify-between px-1">
                <span className="text-sm font-semibold tracking-wide text-[#ffe5a4]">树顶之约</span>
                <span className="text-xs font-medium text-[#ffe0e2]">
                  {hostName} &amp; {guestName}
                </span>
              </div>

              {/* 暖冬烛光雪地实景绘本画框 + 两个实时换装的 3D Pixar 姜饼人站在雪堆上 */}
              <div className="relative overflow-hidden rounded-[18px] border border-[#e8c872]/35 bg-[#121528] shadow-[inset_0_0_24px_rgba(0,0,0,0.55)]">
                {/* 实景暖冬木灯笼烛光雪地背景 */}
                <img
                  src="./gingerbread/storybook-stage.jpg"
                  alt="暖冬烛光雪地圣诞绘本舞台"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center brightness-95"
                />
                {/* 柔化顶部与底部暗角，让双姜饼人和底部徽章融合得天衣无缝 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#121528]/35 via-transparent to-[#121528]/92"
                />

                {/* 双 3D 姜饼人稳稳立于雪堆中央 */}
                <div className="relative z-10 flex items-end justify-center gap-3 px-6 pt-6 pb-11 sm:gap-6">
                  <div className="relative flex flex-col items-center">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-1 h-4 w-20 rounded-full bg-black/45 blur-md"
                    />
                    <GingerbreadManSVG
                      style={hostGingerbread}
                      className="h-32 w-28 sm:h-36 sm:w-32"
                    />
                  </div>
                  <div className="relative flex flex-col items-center">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-1 h-4 w-20 rounded-full bg-black/45 blur-md"
                    />
                    <GingerbreadManSVG
                      style={customizedGuestGingerbread}
                      className="h-32 w-28 sm:h-36 sm:w-32"
                    />
                  </div>
                </div>

                {/* 底部双角色精致徽章条 */}
                <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-around gap-2 bg-gradient-to-t from-[#121528] via-[#121528]/88 to-transparent px-2.5 pt-5 pb-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e8c872]/40 bg-[#121528]/90 px-3 py-1 text-[11px] font-medium text-[#e0e2ef] shadow-md backdrop-blur-md">
                    <span className="h-2 w-2 rounded-full bg-[#e8c872] shadow-[0_0_8px_#e8c872]" />
                    {hostName} · 金色小铃铛
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border bg-[#121528]/90 px-3 py-1 text-[11px] font-medium text-[#e0e2ef] shadow-md backdrop-blur-md transition-colors duration-300"
                    style={{ borderColor: `${scarfColor}85` }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: scarfColor, boxShadow: `0 0 8px ${scarfColor}` }}
                    />
                    {guestName} ·{' '}
                    {ACCESSORY_OPTIONS.find((a) => a.value === accessory)?.badgeText ?? '红绒圣诞帽'}
                  </span>
                </div>
              </div>
            </LuxuryGlassCard>

            {/* 3. 宝石触感控件 & 丝绒许愿卡片（Border Beam + Spotlight） */}
            <LuxuryGlassCard
              variant="indigo"
              borderBeam
              spotlight
              roundedClass="rounded-[24px]"
              innerClassName="flex flex-col gap-3.5 p-4 sm:p-5 text-left"
            >
              {/* 宝石星光色 */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#e0e2ef]">专属星光色</span>
                <div className="flex items-center gap-3" role="radiogroup" aria-label="专属星光色">
                  {SCARF_OPTIONS.map((item) => {
                    const active = scarfColor === item.color
                    return (
                      <button
                        key={item.color}
                        type="button"
                        title={item.label}
                        aria-label={item.label}
                        aria-pressed={active}
                        onClick={() => setScarfColor(item.color)}
                        className={`h-6 w-6 rounded-full transition-transform duration-150 cursor-pointer ${
                          active
                            ? 'scale-110 ring-2 ring-[#e8c872] ring-offset-2 ring-offset-[#121528]'
                            : 'ring-2 ring-transparent ring-offset-2 ring-offset-[#121528] opacity-85 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: item.color }}
                      />
                    )
                  })}
                </div>
              </div>

              {/* 4 列丝绒姜饼人造型胶囊 */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-[#e0e2ef]">姜饼人造型</span>
                <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="姜饼人造型">
                  {ACCESSORY_OPTIONS.map((item) => {
                    const active = accessory === item.value
                    return (
                      <button
                        key={item.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setAccessory(item.value)}
                        className={`rounded-full px-2 py-2 text-center text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                          active
                            ? 'bg-[#e8c872] text-[#3d2f00] shadow-[0_4px_16px_rgba(232,200,114,0.35)]'
                            : 'border border-[#e8c872]/25 bg-[#2b101d]/75 text-[#e0e2ef] hover:border-[#e8c872]/50 hover:bg-[#381526]/85'
                        }`}
                      >
                        {item.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* 许愿输入区 + 丝绒快捷心愿胶囊 */}
              <div className="flex flex-col gap-2">
                <label htmlFor="guest-wish" className="text-xs font-semibold text-[#e0e2ef]">
                  写下你的圣诞愿望，星光雪橇将带它点亮整棵树：
                </label>
                <textarea
                  id="guest-wish"
                  rows={2}
                  maxLength={80}
                  value={guestWish}
                  onChange={(e) => setGuestWish(e.target.value)}
                  placeholder="写下你的新年/圣诞愿望（80 字以内）..."
                  className="w-full resize-none rounded-[14px] border border-[#e8c872]/30 bg-[#121528]/90 px-3.5 py-2.5 text-sm text-[#e0e2ef] placeholder-[#cfc5b3]/65 outline-none transition focus:border-[#e8c872] focus:ring-1 focus:ring-[#e8c872]"
                />
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_WISHES.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setGuestWish(w)}
                      className="rounded-full border border-[#e8c872]/25 bg-[#2b101d]/65 px-3 py-1 text-[11px] text-[#cfc5b3] transition-colors duration-150 hover:border-[#e8c872]/55 hover:text-[#ffe5a4] cursor-pointer"
                    >
                      + {w.slice(0, 11)}…
                    </button>
                  ))}
                </div>
              </div>

              {/* 共享星空勾选 */}
              <label className="flex cursor-pointer items-start gap-2 select-none">
                <input
                  type="checkbox"
                  checked={shareToPublicTree}
                  onChange={(e) => setShareToPublicTree(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#f43f5e]"
                />
                <span className="text-xs leading-relaxed text-[#cfc5b3]">
                  把我的愿望化作一颗星星，挂到大家的共享圣诞树上
                  <span className="block text-[10px] text-[#cfc5b3]/65">
                    取消勾选则仅自己可见，不会公开展示
                  </span>
                </span>
              </label>

              {/* 香槟金奢华主按钮 */}
              <motion.button
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                disabled={!guestWish.trim()}
                onClick={handleSummonSanta}
                className="inline-flex w-full items-center justify-center gap-2 rounded-[16px] bg-[#e8c872] px-6 py-3.5 text-sm font-bold text-[#3d2f00] shadow-[0_10px_30px_rgba(232,200,114,0.32),inset_0_1px_0_rgba(255,255,255,0.55)] transition hover:bg-[#ffe5a4] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
              >
                <Stars className="h-4.5 w-4.5" />
                挂上心愿，召唤星光雪橇
              </motion.button>
            </LuxuryGlassCard>
          </motion.div>
        )}

        {/* ============================================================ */}
        {/* 第二幕：香槟金星光驯鹿雪橇优雅划过夜空 */}
        {/* ============================================================ */}
        {phase === 'santa-flying' && (
          <motion.div
            key="santa"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-4 py-12 text-center"
          >
            {/* 优雅金色星光驯鹿雪橇弧线飞掠 */}
            <motion.div
              initial={{ x: '-72vw', y: 42, scale: 0.88, opacity: 0 }}
              animate={{
                x: '72vw',
                y: -48,
                scale: 1.04,
                opacity: [0, 1, 1, 0],
              }}
              transition={{ duration: 3.3, ease: [0.22, 0.61, 0.36, 1] }}
              className="pointer-events-none mb-8 w-[340px] sm:w-[560px]"
            >
              <SantaSleighSVG className="w-full" />
            </motion.div>

            <motion.div
              initial={{ scale: 0.92, y: 14, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.6 }}
              className="w-full max-w-md"
            >
              <LuxuryGlassCard borderBeam spotlight roundedClass="rounded-[28px]" innerClassName="space-y-3 p-6">
                <p className="font-editorial text-[11px] font-semibold text-amber-300/90 uppercase">
                  Starlight Wishes Collected ✦
                </p>
                <div className="rounded-2xl border border-amber-200/15 bg-slate-950/65 p-3.5 text-left text-xs leading-relaxed text-amber-100">
                  <span className="font-semibold text-amber-300">{hostName} 的愿望：</span>
                  {hostWish}
                </div>
                <div className="rounded-2xl border border-sky-200/15 bg-slate-950/65 p-3.5 text-left text-xs leading-relaxed text-sky-100">
                  <span className="font-semibold text-sky-300">{guestName} 的愿望：</span>
                  {guestWish}
                </div>
                <p className="pt-1 text-xs text-slate-300/90">
                  星光雪橇已载着心愿飞向树顶星冠，正在为你点亮整片夜空…
                </p>
              </LuxuryGlassCard>
            </motion.div>
          </motion.div>
        )}

        {/* ============================================================ */}
        {/* 第三幕：100% 全屏沉浸 3D 圣诞树交互主舞台 */}
        {/* ============================================================ */}
        {phase === 'finale' && (
          <motion.div
            key="finale"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7 }}
            className="fixed inset-0 z-10 h-[100dvh] w-full overflow-hidden"
          >
            {/* 全屏 3D 交互圣诞树 */}
            <ParticleTree3D
              palette={activePalette}
              ornaments={result.ornaments}
              currentLayer={7}
              fullView
              interactive
              starStyle={starStyle}
              exploded={exploded}
              snowIntensity={snowIntensity}
              celebrateSignal={celebrateSignal}
              meteorSignal={1}
              meteorToSummit
              sharedWishes={sharedWishes}
              showSharedWishes={showSharedWishes}
              wishDisplayStyle={wishDisplayStyle}
              showBaubles={showBaubles}
              selectedWishId={selectedWish?.id ?? null}
              onSelectWish={handleSelectWish}
              onTouchNote={handleTouchNote}
              onRegisterCapture={(fn) => {
                captureTreeRef.current = fn
              }}
              className="h-full w-full"
            />

            {/* 顶部极简呼吸感悬浮信息条（避让右上角固定音乐按钮） */}
            <div className="pointer-events-none fixed top-4 left-4 right-20 z-20 flex flex-col items-start gap-2 sm:right-40">
              <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-full border border-amber-200/20 bg-slate-950/55 px-3.5 py-1.5 shadow-lg backdrop-blur-xl">
                <span className="font-display text-sm font-semibold tracking-wide text-amber-50 sm:text-base">
                  {guestName} 的星光圣诞树
                </span>
                <span className="hidden h-3 w-px bg-amber-200/25 sm:inline-block" />
                <span className="hidden text-[11px] text-amber-200/85 sm:inline">
                  {result.personalityTitle}
                </span>
              </div>

              {/* 共享愿望星数量胶囊：点击可随机聚焦一颗好友愿望星 */}
              {sharedWishes.length > 0 && !exploded && (
                <button
                  type="button"
                  onClick={handleRandomSpotlightWish}
                  className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-slate-950/60 px-3 py-1 text-[11px] text-amber-100/95 shadow-md backdrop-blur-md transition hover:border-amber-300/60 hover:bg-slate-900/80 cursor-pointer"
                >
                  <Sparkles className="h-3 w-3 text-amber-300" />
                  <span>树周悬浮着 {sharedWishes.length} 颗共享愿望星 · 点我偷看一颗</span>
                </button>
              )}
            </div>

            {/* 轻柔悬浮操作提示胶囊 */}
            <AnimatePresence>
              {hintBanner && !selectedWish && !atmosphereOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="pointer-events-none fixed inset-x-4 bottom-24 z-20 flex justify-center sm:bottom-24"
                >
                  <div className="rounded-full border border-white/10 bg-slate-950/65 px-4 py-1.5 text-center text-[11px] text-slate-200/95 shadow-xl backdrop-blur-md">
                    {hintBanner}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 点击树上愿望星后弹出的悬浮精致卡片 */}
            <AnimatePresence>
              {selectedWish && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 14, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="fixed inset-x-4 bottom-24 z-30 mx-auto max-w-sm rounded-3xl border border-amber-200/30 bg-slate-950/82 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.75)] backdrop-blur-xl"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-slate-900/80">
                      <OrnamentIconSVG kind={selectedWish.ornamentKind} size={36} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 truncate">
                          <span className="truncate text-sm font-semibold text-amber-50">
                            {selectedWish.guestName}
                          </span>
                          {selectedWish.isOwn && (
                            <span className="rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[10px] text-amber-200">
                              我的星
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedWish(null)}
                          className="rounded-full p-1 text-slate-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {selectedWish.ornamentName} · {formatRelativeTime(selectedWish.createdAt)}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-amber-50/95">
                        “{selectedWish.wish}”
                      </p>
                    </div>
                  </div>

                  <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                    <button
                      type="button"
                      onClick={() => handleLikeWish(selectedWish)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                        likedIds.has(selectedWish.id)
                          ? 'bg-amber-400/25 text-amber-200'
                          : 'bg-amber-400 text-slate-950 hover:brightness-105'
                      }`}
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          likedIds.has(selectedWish.id) ? 'fill-amber-300 text-amber-300' : ''
                        }`}
                      />
                      <span>
                        {likedIds.has(selectedWish.id) ? '已送星光' : '送他星光'} ·{' '}
                        {selectedWish.likes}
                      </span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      {adminSecret && (
                        <button
                          type="button"
                          onClick={() => handleAdminDeleteWish(selectedWish)}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-400/35 bg-rose-500/15 px-2.5 py-1.5 text-[11px] text-rose-200 hover:bg-rose-500/25 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          隐藏
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleRandomSpotlightWish}
                        className="rounded-full border border-white/15 bg-slate-900/75 px-3 py-1.5 text-[11px] text-slate-200 transition hover:bg-slate-800 cursor-pointer"
                      >
                        换一颗看看
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 氛围控制台弹出面板 */}
            <AnimatePresence>
              {atmosphereOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 14, scale: 0.96 }}
                  transition={{ duration: 0.22 }}
                  className="fixed inset-x-4 bottom-24 z-30 mx-auto max-w-md space-y-3.5 rounded-3xl border border-amber-200/25 bg-slate-950/85 p-4 shadow-[0_24px_70px_rgba(0,0,0,0.8)] backdrop-blur-xl"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wider text-amber-200">
                      ✦ 雪夜氛围控制台
                    </span>
                    <button
                      type="button"
                      onClick={() => setAtmosphereOpen(false)}
                      className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* 4 套主题配色 */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] text-slate-400">树身星光配色</span>
                    <div className="grid grid-cols-4 gap-2">
                      {PALETTE_OPTIONS.map((p) => (
                        <button
                          key={p.value}
                          type="button"
                          onClick={() => setActivePalette(p.value)}
                          className={`flex flex-col items-center gap-1 rounded-xl border py-2 text-[11px] transition cursor-pointer ${
                            activePalette === p.value
                              ? 'border-amber-300/70 bg-amber-400/15 text-amber-100'
                              : 'border-white/10 bg-slate-900/60 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full shadow-inner"
                            style={{ backgroundColor: p.dot }}
                          />
                          <span>{p.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 树顶星冠造型 + 雪景强度 */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1.5">
                      <span className="text-[11px] text-slate-400">树顶星冠</span>
                      <div className="flex rounded-xl border border-white/10 bg-slate-900/70 p-1">
                        <button
                          type="button"
                          onClick={() => setStarStyle('classic-5pt')}
                          className={`flex-1 rounded-lg py-1.5 text-[11px] transition cursor-pointer ${
                            starStyle === 'classic-5pt'
                              ? 'bg-amber-400 font-semibold text-slate-950'
                              : 'text-slate-300'
                          }`}
                        >
                          ★ 五角星
                        </button>
                        <button
                          type="button"
                          onClick={() => setStarStyle('bethlehem-8pt')}
                          className={`flex-1 rounded-lg py-1.5 text-[11px] transition cursor-pointer ${
                            starStyle === 'bethlehem-8pt'
                              ? 'bg-amber-400 font-semibold text-slate-950'
                              : 'text-slate-300'
                          }`}
                        >
                          ✦ 八芒星
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[11px] text-slate-400">雪夜风雪</span>
                      <div className="flex rounded-xl border border-white/10 bg-slate-900/70 p-1">
                        <button
                          type="button"
                          onClick={() => setSnowIntensity('gentle')}
                          className={`flex-1 rounded-lg py-1.5 text-[11px] transition cursor-pointer ${
                            snowIntensity === 'gentle'
                              ? 'bg-sky-300 font-semibold text-slate-950'
                              : 'text-slate-300'
                          }`}
                        >
                          温柔雪
                        </button>
                        <button
                          type="button"
                          onClick={() => setSnowIntensity('blizzard')}
                          className={`flex-1 rounded-lg py-1.5 text-[11px] transition cursor-pointer ${
                            snowIntensity === 'blizzard'
                              ? 'bg-sky-300 font-semibold text-slate-950'
                              : 'text-slate-300'
                          }`}
                        >
                          暴雪夜
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 愿望星外观（完整水晶挂牌 / 极简光球）+ 树身 3D 彩球开关 */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1.5">
                      <span className="text-[11px] text-slate-400">愿望星样式</span>
                      <div className="flex rounded-xl border border-white/10 bg-slate-900/70 p-1">
                        <button
                          type="button"
                          onClick={() => {
                            setShowSharedWishes(true)
                            setWishDisplayStyle('medallion')
                          }}
                          className={`flex-1 rounded-lg py-1.5 text-[11px] transition cursor-pointer ${
                            wishDisplayStyle === 'medallion'
                              ? 'bg-amber-400 font-semibold text-slate-950'
                              : 'text-slate-300'
                          }`}
                        >
                          水晶挂牌
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowSharedWishes(true)
                            setWishDisplayStyle('orb')
                          }}
                          className={`flex-1 rounded-lg py-1.5 text-[11px] transition cursor-pointer ${
                            wishDisplayStyle === 'orb'
                              ? 'bg-amber-400 font-semibold text-slate-950'
                              : 'text-slate-300'
                          }`}
                        >
                          极简小球
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[11px] text-slate-400">树身彩球</span>
                      <div className="flex rounded-xl border border-white/10 bg-slate-900/70 p-1">
                        <button
                          type="button"
                          onClick={() => setShowBaubles(true)}
                          className={`flex-1 rounded-lg py-1.5 text-[11px] transition cursor-pointer ${
                            showBaubles
                              ? 'bg-rose-300 font-semibold text-slate-950'
                              : 'text-slate-300'
                          }`}
                        >
                          显示
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowBaubles(false)}
                          className={`flex-1 rounded-lg py-1.5 text-[11px] transition cursor-pointer ${
                            !showBaubles
                              ? 'bg-rose-300 font-semibold text-slate-950'
                              : 'text-slate-300'
                          }`}
                        >
                          隐藏
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 庆典流光浪潮 & 手机摇一摇授权 */}
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        triggerShakeCelebration()
                        setAtmosphereOpen(false)
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-rose-300 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-md transition hover:brightness-105 cursor-pointer"
                    >
                      <Flame className="h-3.5 w-3.5" />
                      触发极光流光浪潮
                    </button>

                    {needsIosMotionPerm && (
                      <button
                        type="button"
                        onClick={handleEnableIosShake}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200/30 bg-slate-900 px-3 py-2 text-xs text-amber-100 hover:bg-slate-800 cursor-pointer"
                      >
                        <Smartphone className="h-3.5 w-3.5 text-amber-300" />
                        开启摇一摇
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 底部轻悬浮磨砂玻璃控制栏（手机单手友好） */}
            <div className="fixed inset-x-0 bottom-4 z-30 flex justify-center px-3 pb-[env(safe-area-inset-bottom)]">
              <div className="flex items-center gap-1 rounded-full border border-amber-200/25 bg-slate-950/75 p-1.5 shadow-[0_14px_45px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:gap-1.5 sm:px-2">
                {/* 1. 十二星座星穹 ⇄ 聚拢成树 */}
                <button
                  type="button"
                  onClick={handleToggleExplode}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition cursor-pointer sm:px-3.5 ${
                    exploded
                      ? 'bg-gradient-to-r from-violet-400 to-amber-300 text-slate-950 shadow-[0_0_18px_rgba(167,139,250,0.45)]'
                      : 'text-amber-100 hover:bg-white/10'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{exploded ? '聚拢成树' : '十二星座'}</span>
                </button>

                {/* 2. 氛围控制台 */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedWish(null)
                    setAtmosphereOpen((v) => !v)
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition cursor-pointer sm:px-3.5 ${
                    atmosphereOpen
                      ? 'bg-amber-400/25 text-amber-200'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <Sliders className="h-3.5 w-3.5" />
                  <span>氛围</span>
                </button>

                {/* 3. 全员共享星空 / 只看我的树 */}
                <button
                  type="button"
                  onClick={() => {
                    const next = !showSharedWishes
                    setShowSharedWishes(next)
                    if (!next) setSelectedWish(null)
                    setHintBanner(
                      next
                        ? `✨ 已开启共享星空（共 ${sharedWishes.length} 颗愿望星，点击可查看）`
                        : '🎄 已切换为静谧独享模式（只看你的树）',
                    )
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition cursor-pointer sm:px-3.5 ${
                    showSharedWishes
                      ? 'bg-sky-400/20 text-sky-200'
                      : 'text-slate-400 hover:bg-white/10 hover:text-slate-200'
                  }`}
                >
                  <Star className={`h-3.5 w-3.5 ${showSharedWishes ? 'fill-sky-300/60' : ''}`} />
                  <span className="hidden xs:inline sm:inline">
                    {showSharedWishes ? '共享星' : '独享'}
                  </span>
                </button>

                {/* 4. 拆礼盒 */}
                <button
                  type="button"
                  onClick={() => {
                    setAtmosphereOpen(false)
                    setGiftOpen(true)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-rose-200 transition hover:bg-rose-500/15 cursor-pointer sm:px-3.5"
                >
                  <Gift className="h-3.5 w-3.5" />
                  <span>礼盒</span>
                </button>

                {/* 5. 高颜值纪念海报弹窗 */}
                <button
                  type="button"
                  onClick={handleOpenPoster}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-rose-300 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-md transition hover:brightness-105 cursor-pointer sm:px-4"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>纪念卡</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ============================================================ */}
      {/* 独立高颜值竖版圣诞纪念海报弹窗（适合手机长按保存 / 发朋友圈） */}
      {/* ============================================================ */}
      <AnimatePresence>
        {posterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPosterOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 px-4 py-6 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.92, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative my-auto w-full max-w-[390px] space-y-4"
            >
              <button
                type="button"
                onClick={() => setPosterOpen(false)}
                className="absolute -top-2 -right-2 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-slate-900/90 text-slate-300 shadow-lg hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              {/* 导出海报主体区域 */}
              <div
                ref={cardRef}
                className="overflow-hidden rounded-[26px] border border-amber-200/30 bg-gradient-to-b from-[#0b132b] via-[#090f22] to-[#050814] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
              >
                <div className="mb-3 flex items-center justify-between text-[10px] text-amber-300/85 uppercase">
                  <span className="font-editorial">Christmas Resonance · 2026</span>
                  {result.matchedCount > 0 && (
                    <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[10px] tracking-normal text-amber-200">
                      同频星光 {result.matchedCount}/6
                    </span>
                  )}
                </div>

                {/* 实时截取的 3D 圣诞树画幅 */}
                <div className="relative mb-4 aspect-[4/3.6] w-full overflow-hidden rounded-2xl border border-amber-200/20 bg-[#040814]">
                  {treeSnapshotUrl ? (
                    <img
                      src={treeSnapshotUrl}
                      alt="我的 3D 圣诞树"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-slate-400">
                      <CloudSnow className="mr-1.5 h-4 w-4" />
                      星光圣诞树已点亮
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#060b1a] via-[#060b1a]/60 to-transparent px-3.5 pt-8 pb-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full border border-amber-300/40 bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-medium text-amber-100">
                        {result.personalityTitle}
                      </span>
                      {easterEgg && (
                        <span className="rounded-full border border-rose-300/40 bg-rose-500/25 px-2.5 py-0.5 text-[10px] text-rose-100">
                          ✦ {easterEgg.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display mt-1.5 text-lg font-bold text-amber-50">
                      {guestName} & {hostName} 的树顶之约
                    </h3>
                  </div>
                </div>

                {/* 3D Pixar 双姜饼人 + 性格寄语 */}
                <div className="mb-3.5 flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-2.5">
                  <div className="flex shrink-0 items-end gap-1.5">
                    <GingerbreadManSVG style={hostGingerbread} className="h-20 w-16" wave={false} />
                    <GingerbreadManSVG
                      style={customizedGuestGingerbread}
                      className="h-20 w-16"
                      wave={false}
                    />
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-300">
                    {result.personalitySummary}
                  </p>
                </div>

                {/* 双方愿望 */}
                <div className="mb-3.5 space-y-1.5 rounded-2xl border border-amber-200/15 bg-slate-950/55 p-3 text-[11px]">
                  <p className="leading-relaxed text-amber-100/95">
                    <span className="font-semibold text-amber-300">{hostName}：</span>
                    {hostWish}
                  </p>
                  {guestWish && (
                    <p className="leading-relaxed text-sky-100/95">
                      <span className="font-semibold text-sky-300">{guestName}：</span>
                      {guestWish}
                    </p>
                  )}
                </div>

                {/* 6 枚 3D 挂件精致图鉴条 */}
                <div className="grid grid-cols-6 gap-1.5">
                  {result.ornaments.map((orn) => (
                    <div
                      key={orn.questionId}
                      className="flex flex-col items-center rounded-xl border border-white/10 bg-slate-900/75 px-1 py-1.5"
                      title={orn.ornamentName}
                    >
                      <OrnamentIconSVG kind={orn.ornamentKind} size={26} />
                      <span className="mt-1 w-full truncate text-center text-[9px] text-slate-300">
                        {orn.ornamentName.slice(0, 4)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 海报下方分享操作栏 */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadPoster}
                  disabled={downloading}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-amber-400 to-rose-300 px-4 py-3 text-xs font-semibold text-slate-950 shadow-lg transition hover:brightness-105 disabled:opacity-50 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  {downloading ? '生成中…' : '保存纪念海报'}
                </button>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-amber-200/25 bg-slate-900/85 px-4 py-3 text-xs font-medium text-amber-100 backdrop-blur-md transition hover:bg-slate-800 cursor-pointer"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {copied ? '已复制链接' : '复制分享链接'}
                </button>
              </div>

              <button
                type="button"
                onClick={onReplay}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-slate-950/75 py-2.5 text-xs text-slate-300 transition hover:text-amber-100 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {isSharedView ? '我也来爬一次这棵圣诞树' : '重新再爬一次树'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ============================================================ */}
      {/* 圣诞礼盒祝福弹窗 */}
      {/* ============================================================ */}
      <AnimatePresence>
        {giftOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setGiftOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 18, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md"
            >
              {/* 圣诞礼盒弹窗（流光边框 + 聚光灯） */}
              <LuxuryGlassCard
                borderBeam
                spotlight
                roundedClass="rounded-[30px]"
                className="w-full max-w-md"
                innerClassName="relative p-7 text-center sm:p-8"
              >
                <button
                  type="button"
                  onClick={() => setGiftOpen(false)}
                  className="absolute top-4 right-4 rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>

                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/30 bg-amber-400/15 text-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.22)]">
                  <Gift className="h-7 w-7" />
                </div>

                <p className="font-editorial mb-1 text-[11px] text-amber-300/85 uppercase">
                  {easterEgg ? 'Special Secret Card' : 'Christmas Blessing'}
                </p>
                <h3 className="font-display mb-4 text-2xl font-semibold text-amber-50">
                  致 {guestName}
                </h3>

                <div className="rounded-2xl border border-amber-200/15 bg-slate-950/60 p-5 text-left text-sm leading-7 text-amber-50/95">
                  {easterEgg ? easterEgg.secretMessage : defaultGiftMessage}
                </div>

                <p className="mt-5 text-right text-xs text-amber-200/75">
                  —— 在树顶等你的 {hostName} 🎄
                </p>
              </LuxuryGlassCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
