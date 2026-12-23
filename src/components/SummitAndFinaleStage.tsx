import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  Check,
  CloudSnow,
  Compass,
  Copy,
  Download,
  EyeOff,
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
import { formatRelativeTimeLocalized, getUiCopy } from '../i18n/translations'
import type { Language } from '../i18n/translations'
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
  lang: Language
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

const SCARF_COLORS = ['#ef4444', '#38bdf8', '#10b981', '#a855f7', '#f59e0b']

const ACCESSORY_VALUES: GingerbreadAccessory[] = ['santa-hat', 'cocoa', 'bell', 'none']

const PALETTE_ITEMS: Array<{ value: TreePalette; dot: string }> = [
  { value: 'aurora-rose', dot: '#ff2a85' },
  { value: 'frost-silver', dot: '#22d3ee' },
  { value: 'caramel-gold', dot: '#fbbf24' },
  { value: 'forest-emerald', dot: '#10b981' },
]

type MotionEventWithPermission = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>
}

export function SummitAndFinaleStage({
  lang,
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
  const ui = getUiCopy(lang)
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
  const [hintBanner, setHintBanner] = useState<string | null>(() => getUiCopy(lang).finale.defaultHint)

  // 多人共创共享愿望星状态（默认隐藏，保持圣诞树纯粹唯美；可随时一键开启小光球或精致挂牌）
  const [sharedWishes, setSharedWishes] = useState<SharedWish[]>([])
  const [showSharedWishes, setShowSharedWishes] = useState(false)
  const [wishDisplayStyle, setWishDisplayStyle] = useState<WishDisplayStyle>('orb')
  const [showBaubles, setShowBaubles] = useState(true)
  const [selectedWish, setSelectedWish] = useState<SharedWish | null>(null)
  const [likedIds, setLikedIds] = useState<Set<string>>(() => getLikedWishIds())
  const [adminSecret] = useState<string | null>(() => getAdminSecretFromUrl())
  const [resetViewSignal, setResetViewSignal] = useState(0)
  const [isViewOffset, setIsViewOffset] = useState(false)

  // 弹窗与海报状态
  const [giftOpen, setGiftOpen] = useState(false)
  const [posterOpen, setPosterOpen] = useState(false)
  const [treeSnapshotUrl, setTreeSnapshotUrl] = useState<string>('')
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('')
  const [generatedPosterUrl, setGeneratedPosterUrl] = useState<string | null>(null)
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
    setHintBanner(getUiCopy(lang).finale.celebrationHint)
    window.setTimeout(() => {
      setSnowIntensity('gentle')
    }, 6500)
  }, [lang])

  // 检测手机摇一摇彩蛋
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
        setHintBanner(ui.finale.shakeEnabledHint)
      }
    } catch {
      // ignore
    }
  }

  const handleSummonSanta = async () => {
    const trimmed = guestWish.trim()
    if (!trimmed) return
    audioManager.unlock()
    onSummonSantaSound()
    onBurstParticle()
    setPhase('santa-flying')

    if (shareToPublicTree) {
      const topOrn = result.ornaments[result.ornaments.length - 1] ?? result.ornaments[0]
      const { wish: saved } = await submitSharedWish({
        guestName,
        wish: trimmed,
        palette: result.palette,
        ornamentKind: topOrn?.ornamentKind ?? 'peace-star',
        ornamentName: topOrn?.ornamentName ?? (lang === 'en' ? 'Wish Star' : '圣诞愿望星'),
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
    setHintBanner(next ? ui.finale.zodiacOnHint : ui.finale.zodiacOffHint)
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
      setHintBanner(ui.finale.deletedHint)
    }
  }

  const handleResetView = useCallback(() => {
    audioManager.unlock()
    setSelectedWish(null)
    setResetViewSignal((s) => s + 1)
    setIsViewOffset(false)
    setHintBanner(getUiCopy(lang).finale.resetViewHint)
  }, [lang])

  const handleOpenPoster = () => {
    setAtmosphereOpen(false)
    setSelectedWish(null)
    setGeneratedPosterUrl(null)
    if (captureTreeRef.current) {
      try {
        const dataUrl = captureTreeRef.current()
        setTreeSnapshotUrl(dataUrl)
      } catch {
        setTreeSnapshotUrl('')
      }
    }
    // 二维码默认指向永久不失效入口（若当前为腾讯云 3 小时带 token 临时域名则回退永久 GitHub Pages，避免朋友隔天扫码 401）
    const isTempEdgeOne =
      typeof window !== 'undefined' && /\.edgeone\.(run|dev)$/i.test(window.location.hostname)
    const baseEntry =
      typeof window !== 'undefined' && /^https?:/i.test(window.location.origin) && !isTempEdgeOne
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://yangx2www-dot.github.io/christmas-tree/'
    const qrTarget = lang === 'en' ? `${baseEntry}?lang=en` : baseEntry
    void import('qrcode')
      .then(({ default: QRCode }) =>
        QRCode.toDataURL(qrTarget, {
          width: 180,
          margin: 1,
          errorCorrectionLevel: 'M',
          color: {
            dark: '#121528',
            light: '#fff9eb',
          },
        }),
      )
      .then((url) => setQrCodeDataUrl(url))
      .catch(() => setQrCodeDataUrl(''))
    setPosterOpen(true)
  }

  const handleCopyLink = async () => {
    const url = buildShareUrl(guestWish)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.prompt(ui.poster.copyPrompt, url)
    }
  }

  const triggerDirectDownload = (dataUrl: string) => {
    const link = document.createElement('a')
    link.download =
      lang === 'en'
        ? `Christmas-Tree-${guestName}-${hostName}.png`
        : `圣诞星光之约-${guestName}与${hostName}.png`
    link.href = dataUrl
    link.click()
  }

  const handleDownloadPoster = async () => {
    if (!cardRef.current || downloading) return
    setDownloading(true)
    try {
      const { toPng } = await import('html-to-image')
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#090b14',
        // 跳过跨域外部字体表抓取，生成速度从 10s+ 降至 <0.6s 且零跨域报错（浏览器已加载的系统/本地字体正常绘制）
        skipFonts: true,
      })
      // 生成高清成图后直接呈现给用户长按保存（完美兼容微信内置浏览器与 iOS 相册），同时桌面端顺带触发原图下载
      setGeneratedPosterUrl(dataUrl)
      const isWeChatOrMobile =
        /MicroMessenger|iPhone|iPad|iPod|Android|Mobi/i.test(navigator.userAgent)
      if (!isWeChatOrMobile) {
        triggerDirectDownload(dataUrl)
      }
    } finally {
      setDownloading(false)
    }
  }

  const handleTouchNote = useCallback((normH: number, isTap: boolean) => {
    audioManager.unlock()
    audioManager.playTouchNote(normH, isTap)
  }, [])

  return (
    <div className="relative min-h-[100dvh] w-full">
      <AnimatePresence mode="wait">
        {/* ============================================================ */}
        {/* 第一幕：Option C · 暖冬丝绒绘本（实景烛光雪地 + 双语支持） */}
        {/* ============================================================ */}
        {phase === 'summit' && (
          <motion.div
            key="summit"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.5 }}
            className="velvet-aurora-backdrop mx-auto flex min-h-[100dvh] w-full max-w-[460px] flex-col justify-center gap-4 px-5 pt-16 pb-8 sm:max-w-[500px] sm:pt-12"
          >
            {/* 1. 诗意绘本 Hero 标题区 */}
            <section className="flex flex-col items-center gap-1.5 text-center">
              <p className="font-editorial text-[11px] font-semibold text-[#ffe5a4] uppercase">
                {ui.summit.eyebrow}
              </p>
              <h2 className="font-display text-3xl font-bold text-[#e0e2ef] sm:text-[34px]">
                {ui.summit.title}
              </h2>
              <p className="max-w-xs text-[13px] leading-relaxed text-[#cfc5b3] sm:max-w-sm">
                {ui.summit.subtitle(hostName)}
              </p>
            </section>

            {/* 2. 暖冬绯红丝绒 · 实景烛光雪地双 3D 姜饼人故事画框 */}
            <LuxuryGlassCard
              variant="velvet"
              borderBeam
              spotlight
              roundedClass="rounded-[24px]"
              innerClassName="flex flex-col gap-3 p-3.5 sm:p-4"
            >
              <div className="flex items-center justify-between px-1">
                <span className="text-sm font-semibold tracking-wide text-[#ffe5a4]">
                  {ui.summit.stageTitle}
                </span>
                <span className="text-xs font-medium text-[#ffe0e2]">
                  {hostName} &amp; {guestName}
                </span>
              </div>

              <div className="relative overflow-hidden rounded-[18px] border border-[#e8c872]/35 bg-[#121528] shadow-[inset_0_0_24px_rgba(0,0,0,0.55)]">
                <img
                  src="./gingerbread/storybook-stage.webp"
                  alt={ui.summit.stageTitle}
                  decoding="async"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center brightness-95"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#121528]/35 via-transparent to-[#121528]/92"
                />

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

                <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-around gap-2 bg-gradient-to-t from-[#121528] via-[#121528]/88 to-transparent px-2.5 pt-5 pb-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e8c872]/40 bg-[#121528]/90 px-3 py-1 text-[11px] font-medium text-[#e0e2ef] shadow-md backdrop-blur-md">
                    <span className="h-2 w-2 rounded-full bg-[#e8c872] shadow-[0_0_8px_#e8c872]" />
                    {ui.summit.hostBellBadge(hostName)}
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border bg-[#121528]/90 px-3 py-1 text-[11px] font-medium text-[#e0e2ef] shadow-md backdrop-blur-md transition-colors duration-300"
                    style={{ borderColor: `${scarfColor}85` }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: scarfColor, boxShadow: `0 0 8px ${scarfColor}` }}
                    />
                    {guestName} · {ui.summit.accessories[accessory].badgeText}
                  </span>
                </div>
              </div>
            </LuxuryGlassCard>

            {/* 3. 宝石触感控件 & 丝绒许愿卡片 */}
            <LuxuryGlassCard
              variant="indigo"
              borderBeam
              spotlight
              roundedClass="rounded-[24px]"
              innerClassName="flex flex-col gap-3.5 p-4 sm:p-5 text-left"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#e0e2ef]">{ui.summit.colorLabel}</span>
                <div
                  className="flex items-center gap-3"
                  role="radiogroup"
                  aria-label={ui.summit.colorLabel}
                >
                  {SCARF_COLORS.map((color) => {
                    const active = scarfColor === color
                    const colorLabel = ui.summit.scarfNames[color] ?? color
                    return (
                      <button
                        key={color}
                        type="button"
                        title={colorLabel}
                        aria-label={colorLabel}
                        aria-pressed={active}
                        onClick={() => setScarfColor(color)}
                        className={`h-6 w-6 rounded-full transition-transform duration-150 cursor-pointer ${
                          active
                            ? 'scale-110 ring-2 ring-[#e8c872] ring-offset-2 ring-offset-[#121528]'
                            : 'ring-2 ring-transparent ring-offset-2 ring-offset-[#121528] opacity-85 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    )
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-[#e0e2ef]">
                  {ui.summit.accessoryLabel}
                </span>
                <div
                  className="grid grid-cols-4 gap-2"
                  role="radiogroup"
                  aria-label={ui.summit.accessoryLabel}
                >
                  {ACCESSORY_VALUES.map((val) => {
                    const active = accessory === val
                    return (
                      <button
                        key={val}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setAccessory(val)}
                        className={`rounded-full px-2 py-2 text-center text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                          active
                            ? 'bg-[#e8c872] text-[#3d2f00] shadow-[0_4px_16px_rgba(232,200,114,0.35)]'
                            : 'border border-[#e8c872]/25 bg-[#2b101d]/75 text-[#e0e2ef] hover:border-[#e8c872]/50 hover:bg-[#381526]/85'
                        }`}
                      >
                        {ui.summit.accessories[val].label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="guest-wish" className="text-xs font-semibold text-[#e0e2ef]">
                  {ui.summit.wishLabel}
                </label>
                <textarea
                  id="guest-wish"
                  rows={2}
                  maxLength={80}
                  value={guestWish}
                  onChange={(e) => setGuestWish(e.target.value)}
                  placeholder={ui.summit.wishPlaceholder}
                  className="w-full resize-none rounded-[14px] border border-[#e8c872]/30 bg-[#121528]/90 px-3.5 py-2.5 text-sm text-[#e0e2ef] placeholder-[#cfc5b3]/65 outline-none transition focus:border-[#e8c872] focus:ring-1 focus:ring-[#e8c872]"
                />
                <div className="flex flex-wrap gap-1.5">
                  {ui.summit.quickWishes.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setGuestWish(w)}
                      className="rounded-full border border-[#e8c872]/25 bg-[#2b101d]/65 px-3 py-1 text-[11px] text-[#cfc5b3] transition-colors duration-150 hover:border-[#e8c872]/55 hover:text-[#ffe5a4] cursor-pointer"
                    >
                      + {w.slice(0, lang === 'en' ? 24 : 11)}…
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2 select-none">
                <input
                  type="checkbox"
                  checked={shareToPublicTree}
                  onChange={(e) => setShareToPublicTree(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#f43f5e]"
                />
                <span className="text-xs leading-relaxed text-[#cfc5b3]">
                  {ui.summit.shareLabel}
                  <span className="block text-[10px] text-[#cfc5b3]/65">{ui.summit.shareSub}</span>
                </span>
              </label>

              <motion.button
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                disabled={!guestWish.trim()}
                onClick={handleSummonSanta}
                className="inline-flex w-full items-center justify-center gap-2 rounded-[16px] bg-[#e8c872] px-6 py-3.5 text-sm font-bold text-[#3d2f00] shadow-[0_10px_30px_rgba(232,200,114,0.32),inset_0_1px_0_rgba(255,255,255,0.55)] transition hover:bg-[#ffe5a4] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
              >
                <Stars className="h-4.5 w-4.5" />
                {ui.summit.summonBtn}
              </motion.button>
            </LuxuryGlassCard>
          </motion.div>
        )}

        {/* ============================================================ */}
        {/* 第二幕：3D Pixar 圣诞老人与双驯鹿雕花雪橇飞掠夜空 */}
        {/* ============================================================ */}
        {phase === 'santa-flying' && (
          <motion.div
            key="santa"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-4 py-12 text-center"
          >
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
              <LuxuryGlassCard
                variant="velvet"
                borderBeam
                spotlight
                roundedClass="rounded-[28px]"
                innerClassName="space-y-3 p-6"
              >
                <p className="font-editorial text-[11px] font-semibold text-[#ffe5a4] uppercase">
                  {ui.sleigh.eyebrow}
                </p>
                <div className="rounded-2xl border border-[#e8c872]/20 bg-[#121528]/75 p-3.5 text-left text-xs leading-relaxed text-[#ffe5a4]">
                  <span className="font-semibold text-[#e8c872]">
                    {ui.sleigh.hostWishPrefix(hostName)}
                  </span>
                  {hostWish}
                </div>
                <div className="rounded-2xl border border-sky-200/15 bg-[#121528]/75 p-3.5 text-left text-xs leading-relaxed text-sky-100">
                  <span className="font-semibold text-sky-300">
                    {ui.sleigh.guestWishPrefix(guestName)}
                  </span>
                  {guestWish}
                </div>
                <p className="pt-1 text-xs text-[#cfc5b3]">{ui.sleigh.flyingNote}</p>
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
              lang={lang}
              resetViewSignal={resetViewSignal}
              onViewOffsetChange={setIsViewOffset}
              selectedWishId={selectedWish?.id ?? null}
              onSelectWish={handleSelectWish}
              onTouchNote={handleTouchNote}
              onRegisterCapture={(fn) => {
                captureTreeRef.current = fn
              }}
              className="h-full w-full"
            />

            {/* 顶部极简呼吸感悬浮信息条（避让右上角语言+音乐按钮） */}
            <div className="pointer-events-none fixed top-4 left-4 right-36 z-20 flex flex-col items-start gap-2 sm:right-52">
              <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-full border border-[#e8c872]/25 bg-[#121528]/65 px-3.5 py-1.5 shadow-lg backdrop-blur-xl">
                <span className="font-display text-sm font-semibold tracking-wide text-[#e0e2ef] sm:text-base">
                  {ui.finale.treeTitle(guestName)}
                </span>
                <span className="hidden h-3 w-px bg-[#e8c872]/30 sm:inline-block" />
                <span className="hidden text-[11px] text-[#ffe5a4]/90 sm:inline">
                  {result.personalityTitle}
                </span>
              </div>

              {sharedWishes.length > 0 && !exploded && (
                <button
                  type="button"
                  onClick={handleRandomSpotlightWish}
                  className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-[#e8c872]/35 bg-[#121528]/65 px-3 py-1 text-[11px] text-[#ffe5a4] shadow-md backdrop-blur-md transition hover:border-[#e8c872]/65 hover:bg-[#1a1f3a]/85 cursor-pointer"
                >
                  <Sparkles className="h-3 w-3 text-[#e8c872]" />
                  <span>
                    {showSharedWishes
                      ? ui.finale.sharedCountPill(sharedWishes.length)
                      : ui.finale.sharedHiddenPill(sharedWishes.length)}
                  </span>
                </button>
              )}
            </div>

            {/* 拖动或缩放导致圣诞树偏歪时，自动浮现「回正视角」悬浮按钮 */}
            <AnimatePresence>
              {isViewOffset && !atmosphereOpen && !selectedWish && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.92 }}
                  transition={{ duration: 0.22 }}
                  className="fixed right-4 bottom-24 z-30 sm:right-6"
                >
                  <button
                    type="button"
                    onClick={handleResetView}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#e8c872]/55 bg-[#121528]/88 px-3.5 py-2 text-xs font-semibold text-[#ffe5a4] shadow-[0_10px_30px_rgba(0,0,0,0.65)] backdrop-blur-xl transition hover:border-[#ffe5a4] hover:bg-[#1d2240] active:scale-95 cursor-pointer"
                  >
                    <Compass className="h-3.5 w-3.5 text-[#e8c872]" />
                    <span>{ui.finale.resetViewBtn}</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 轻柔悬浮操作提示胶囊 */}
            <AnimatePresence>
              {hintBanner && !selectedWish && !atmosphereOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="pointer-events-none fixed inset-x-4 bottom-24 z-20 flex justify-center"
                >
                  <div className="rounded-full border border-white/10 bg-[#121528]/72 px-4 py-1.5 text-center text-[11px] text-[#e0e2ef]/95 shadow-xl backdrop-blur-md">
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
                  className="fixed inset-x-4 bottom-24 z-30 mx-auto max-w-sm rounded-3xl border border-[#e8c872]/35 bg-[#121528]/88 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.75)] backdrop-blur-xl"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-slate-900/80">
                      <OrnamentIconSVG kind={selectedWish.ornamentKind} size={36} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 truncate">
                          <span className="truncate text-sm font-semibold text-[#e0e2ef]">
                            {selectedWish.guestName}
                          </span>
                          {selectedWish.isOwn && (
                            <span className="rounded-full bg-[#e8c872]/20 px-1.5 py-0.5 text-[10px] text-[#ffe5a4]">
                              {ui.finale.myStarBadge}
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
                      <p className="text-[11px] text-[#cfc5b3]/80">
                        {selectedWish.ornamentName} ·{' '}
                        {formatRelativeTimeLocalized(selectedWish.createdAt, lang)}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#e0e2ef]">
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
                          ? 'bg-[#e8c872]/25 text-[#ffe5a4]'
                          : 'bg-[#e8c872] text-[#3d2f00] hover:bg-[#ffe5a4]'
                      }`}
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          likedIds.has(selectedWish.id) ? 'fill-[#ffe5a4] text-[#ffe5a4]' : ''
                        }`}
                      />
                      <span>
                        {likedIds.has(selectedWish.id) ? ui.finale.likedBtn : ui.finale.likeBtn} ·{' '}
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
                          {ui.finale.hideAdminBtn}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleRandomSpotlightWish}
                        className="rounded-full border border-[#e8c872]/25 bg-[#2b101d]/75 px-3 py-1.5 text-[11px] text-[#e0e2ef] transition hover:bg-[#381526] cursor-pointer"
                      >
                        {ui.finale.nextStarBtn}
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
                  className="fixed inset-x-4 bottom-24 z-30 mx-auto max-w-md space-y-3.5 rounded-3xl border border-[#e8c872]/30 bg-[#121528]/90 p-4 shadow-[0_24px_70px_rgba(0,0,0,0.8)] backdrop-blur-xl"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wider text-[#ffe5a4]">
                      {ui.finale.atmosphereTitle}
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
                    <span className="text-[11px] text-[#cfc5b3]">{ui.finale.paletteLabel}</span>
                    <div className="grid grid-cols-4 gap-2">
                      {PALETTE_ITEMS.map((p) => (
                        <button
                          key={p.value}
                          type="button"
                          onClick={() => setActivePalette(p.value)}
                          className={`flex flex-col items-center gap-1 rounded-xl border py-2 text-[11px] transition cursor-pointer ${
                            activePalette === p.value
                              ? 'border-[#e8c872] bg-[#e8c872]/18 text-[#ffe5a4]'
                              : 'border-white/10 bg-[#2b101d]/55 text-slate-300 hover:bg-[#2b101d]/85'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full shadow-inner"
                            style={{ backgroundColor: p.dot }}
                          />
                          <span>{ui.finale.palettes[p.value]}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 树顶星冠造型 + 雪景强度 */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1.5">
                      <span className="text-[11px] text-[#cfc5b3]">
                        {ui.finale.starCrownLabel}
                      </span>
                      <div className="flex rounded-xl border border-white/10 bg-slate-900/70 p-1">
                        <button
                          type="button"
                          onClick={() => setStarStyle('classic-5pt')}
                          className={`flex-1 rounded-lg py-1.5 text-[11px] transition cursor-pointer ${
                            starStyle === 'classic-5pt'
                              ? 'bg-[#e8c872] font-semibold text-[#3d2f00]'
                              : 'text-slate-300'
                          }`}
                        >
                          {ui.finale.star5pt}
                        </button>
                        <button
                          type="button"
                          onClick={() => setStarStyle('bethlehem-8pt')}
                          className={`flex-1 rounded-lg py-1.5 text-[11px] transition cursor-pointer ${
                            starStyle === 'bethlehem-8pt'
                              ? 'bg-[#e8c872] font-semibold text-[#3d2f00]'
                              : 'text-slate-300'
                          }`}
                        >
                          {ui.finale.star8pt}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[11px] text-[#cfc5b3]">{ui.finale.snowLabel}</span>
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
                          {ui.finale.snowGentle}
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
                          {ui.finale.snowBlizzard}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 好友愿望星显示模式（支持彻底隐藏 / 极简小光球 / 精致水晶挂牌）+ 树身彩球开关 */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <span className="text-[11px] text-[#cfc5b3]">
                        {ui.finale.wishStyleLabel}
                      </span>
                      <div className="flex rounded-xl border border-white/10 bg-slate-900/70 p-1">
                        <button
                          type="button"
                          onClick={() => {
                            setShowSharedWishes(false)
                            setSelectedWish(null)
                          }}
                          className={`flex-1 rounded-lg py-1.5 text-[11px] transition cursor-pointer ${
                            !showSharedWishes
                              ? 'bg-[#e8c872] font-semibold text-[#3d2f00]'
                              : 'text-slate-300'
                          }`}
                        >
                          {ui.finale.wishHidden}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowSharedWishes(true)
                            setWishDisplayStyle('orb')
                          }}
                          className={`flex-1 rounded-lg py-1.5 text-[11px] transition cursor-pointer ${
                            showSharedWishes && wishDisplayStyle === 'orb'
                              ? 'bg-[#e8c872] font-semibold text-[#3d2f00]'
                              : 'text-slate-300'
                          }`}
                        >
                          {ui.finale.wishOrb}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowSharedWishes(true)
                            setWishDisplayStyle('medallion')
                          }}
                          className={`flex-1 rounded-lg py-1.5 text-[11px] transition cursor-pointer ${
                            showSharedWishes && wishDisplayStyle === 'medallion'
                              ? 'bg-[#e8c872] font-semibold text-[#3d2f00]'
                              : 'text-slate-300'
                          }`}
                        >
                          {ui.finale.wishMedallion}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[11px] text-[#cfc5b3]">{ui.finale.baublesLabel}</span>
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
                          {ui.finale.showText}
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
                          {ui.finale.hideText}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 庆典流光浪潮 + 一键回正视角 + 手机摇一摇授权 */}
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        triggerShakeCelebration()
                        setAtmosphereOpen(false)
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#e8c872] px-3.5 py-2 text-xs font-bold text-[#3d2f00] shadow-md transition hover:bg-[#ffe5a4] cursor-pointer"
                    >
                      <Flame className="h-3.5 w-3.5" />
                      {ui.finale.celebrateBtn}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        handleResetView()
                        setAtmosphereOpen(false)
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#e8c872]/35 bg-[#1d2240]/85 px-3 py-2 text-xs font-medium text-[#ffe5a4] transition hover:bg-[#272e54] cursor-pointer"
                    >
                      <Compass className="h-3.5 w-3.5 text-[#e8c872]" />
                      {ui.finale.resetViewBtn}
                    </button>

                    {needsIosMotionPerm && (
                      <button
                        type="button"
                        onClick={handleEnableIosShake}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#e8c872]/35 bg-[#2b101d]/80 px-3 py-2 text-xs text-[#ffe5a4] hover:bg-[#381526] cursor-pointer"
                      >
                        <Smartphone className="h-3.5 w-3.5 text-[#e8c872]" />
                        {ui.finale.enableShakeBtn}
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 底部轻悬浮磨砂玻璃控制栏 */}
            <div className="fixed inset-x-0 bottom-4 z-30 flex justify-center px-3 pb-[env(safe-area-inset-bottom)]">
              <div className="flex items-center gap-1 rounded-full border border-[#e8c872]/30 bg-[#121528]/80 p-1.5 shadow-[0_14px_45px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:gap-1.5 sm:px-2">
                <button
                  type="button"
                  onClick={handleToggleExplode}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition cursor-pointer sm:px-3.5 ${
                    exploded
                      ? 'bg-gradient-to-r from-violet-400 to-[#e8c872] text-slate-950 shadow-[0_0_18px_rgba(167,139,250,0.45)]'
                      : 'text-[#ffe5a4] hover:bg-white/10'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{exploded ? ui.finale.dockTree : ui.finale.dockZodiac}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedWish(null)
                    setAtmosphereOpen((v) => !v)
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition cursor-pointer sm:px-3.5 ${
                    atmosphereOpen
                      ? 'bg-[#e8c872]/25 text-[#ffe5a4]'
                      : 'text-[#e0e2ef] hover:bg-white/10'
                  }`}
                >
                  <Sliders className="h-3.5 w-3.5" />
                  <span>{ui.finale.dockAtmosphere}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = !showSharedWishes
                    setShowSharedWishes(next)
                    if (!next) setSelectedWish(null)
                    setHintBanner(
                      next
                        ? ui.finale.sharedOnHint(sharedWishes.length)
                        : ui.finale.sharedOffHint,
                    )
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition cursor-pointer sm:px-3.5 ${
                    showSharedWishes
                      ? 'bg-sky-400/20 text-sky-200'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {showSharedWishes ? (
                    <EyeOff className="h-3.5 w-3.5 text-sky-300" />
                  ) : (
                    <Star className="h-3.5 w-3.5 text-[#e8c872]" />
                  )}
                  <span>{showSharedWishes ? ui.finale.dockShared : ui.finale.dockSolo}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAtmosphereOpen(false)
                    setGiftOpen(true)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-rose-200 transition hover:bg-rose-500/15 cursor-pointer sm:px-3.5"
                >
                  <Gift className="h-3.5 w-3.5" />
                  <span>{ui.finale.dockGift}</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenPoster}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#e8c872] px-3.5 py-2 text-xs font-bold text-[#3d2f00] shadow-md transition hover:bg-[#ffe5a4] cursor-pointer sm:px-4"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>{ui.finale.dockPoster}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ============================================================ */}
      {/* 独立高颜值竖版圣诞纪念海报弹窗（含专属二维码 + 微信长按保存成图模式） */}
      {/* ============================================================ */}
      <AnimatePresence>
        {posterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setGeneratedPosterUrl(null)
              setPosterOpen(false)
            }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/82 px-4 py-6 backdrop-blur-md"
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
                onClick={() => {
                  setGeneratedPosterUrl(null)
                  setPosterOpen(false)
                }}
                className="absolute -top-2 -right-2 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-slate-900/90 text-slate-300 shadow-lg hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              {generatedPosterUrl ? (
                <div className="space-y-3.5 text-center">
                  <div className="overflow-hidden rounded-[26px] border border-[#e8c872]/50 bg-[#090b14] shadow-[0_24px_80px_rgba(0,0,0,0.9)]">
                    <img
                      src={generatedPosterUrl}
                      alt={ui.poster.cardTitle(guestName, hostName)}
                      className="block w-full select-auto"
                    />
                  </div>
                  <div className="rounded-2xl border border-[#e8c872]/35 bg-[#121528]/90 px-4 py-2.5 shadow-lg">
                    <p className="text-xs font-semibold text-[#ffe5a4]">
                      {ui.poster.longPressHint}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#cfc5b3]/85">
                      {ui.poster.longPressSub}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setGeneratedPosterUrl(null)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#e8c872]/30 bg-[#121528]/90 px-4 py-3 text-xs font-medium text-[#ffe5a4] transition hover:bg-[#1d2240] cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      {ui.poster.backToCardBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerDirectDownload(generatedPosterUrl)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#e8c872] px-4 py-3 text-xs font-bold text-[#3d2f00] shadow-lg transition hover:bg-[#ffe5a4] cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                      {ui.poster.directDownloadBtn}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div
                    ref={cardRef}
                    className="overflow-hidden rounded-[26px] border border-[#e8c872]/35 bg-gradient-to-b from-[#1a1426] via-[#121528] to-[#090b14] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
                  >
                    <div className="mb-3 flex items-center justify-between text-[10px] text-[#ffe5a4]/90 uppercase">
                      <span className="font-editorial">Christmas Resonance · 2026</span>
                      {result.matchedCount > 0 && (
                        <span className="rounded-full bg-[#e8c872]/18 px-2.5 py-0.5 text-[10px] tracking-normal text-[#ffe5a4]">
                          {ui.poster.matchedBadge(result.matchedCount, result.totalCount)}
                        </span>
                      )}
                    </div>

                    <div className="relative mb-4 aspect-[4/3.5] w-full overflow-hidden rounded-2xl border border-[#e8c872]/25 bg-[#040814]">
                      {treeSnapshotUrl ? (
                        <img
                          src={treeSnapshotUrl}
                          alt={ui.finale.treeTitle(guestName)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-slate-400">
                          <CloudSnow className="mr-1.5 h-4 w-4" />
                          {ui.poster.fallbackTree}
                        </div>
                      )}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#090b14] via-[#090b14]/65 to-transparent px-3.5 pt-8 pb-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full border border-[#e8c872]/40 bg-[#e8c872]/20 px-2.5 py-0.5 text-[10px] font-medium text-[#ffe5a4]">
                            {result.personalityTitle}
                          </span>
                          {easterEgg && (
                            <span className="rounded-full border border-rose-300/40 bg-rose-500/25 px-2.5 py-0.5 text-[10px] text-rose-100">
                              ✦ {easterEgg.badge}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display mt-1.5 text-lg font-bold text-[#e0e2ef]">
                          {ui.poster.cardTitle(guestName, hostName)}
                        </h3>
                      </div>
                    </div>

                    <div className="mb-3 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#121528]/75 px-3 py-2.5">
                      <div className="flex shrink-0 items-end gap-1.5">
                        <GingerbreadManSVG
                          style={hostGingerbread}
                          className="h-20 w-16"
                          wave={false}
                        />
                        <GingerbreadManSVG
                          style={customizedGuestGingerbread}
                          className="h-20 w-16"
                          wave={false}
                        />
                      </div>
                      <p className="text-[11px] leading-relaxed text-[#cfc5b3]">
                        {result.personalitySummary}
                      </p>
                    </div>

                    <div className="mb-3 space-y-1.5 rounded-2xl border border-[#e8c872]/20 bg-[#121528]/70 p-3 text-[11px]">
                      <p className="leading-relaxed text-[#ffe5a4]/95">
                        <span className="font-semibold text-[#e8c872]">{hostName}: </span>
                        {hostWish}
                      </p>
                      {guestWish && (
                        <p className="leading-relaxed text-sky-100/95">
                          <span className="font-semibold text-sky-300">{guestName}: </span>
                          {guestWish}
                        </p>
                      )}
                    </div>

                    <div className="mb-3.5 grid grid-cols-6 gap-1.5">
                      {result.ornaments.map((orn) => (
                        <div
                          key={orn.questionId}
                          className="flex flex-col items-center rounded-xl border border-white/10 bg-[#2b101d]/55 px-1 py-1.5"
                          title={orn.ornamentName}
                        >
                          <OrnamentIconSVG kind={orn.ornamentKind} size={26} />
                          <span className="mt-1 w-full truncate text-center text-[9px] text-[#cfc5b3]">
                            {orn.ornamentName.slice(0, lang === 'en' ? 7 : 4)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* 底部专属分享二维码条（离线生成 dataURL，朋友圈扫码即玩） */}
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#e8c872]/25 bg-gradient-to-r from-[#2b101d]/65 via-[#18162b]/85 to-[#121528]/90 px-3.5 py-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#ffe5a4]">
                          ✦ {ui.poster.qrTitle}
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#cfc5b3]/85">{ui.poster.qrSub}</p>
                        <p className="font-editorial mt-1 truncate text-[9px] text-[#e8c872]/70">
                          CHRISTMAS RESONANCE · 2026
                        </p>
                      </div>
                      {qrCodeDataUrl && (
                        <div className="shrink-0 rounded-xl border border-[#e8c872]/55 bg-[#fff9eb] p-1 shadow-[0_0_16px_rgba(232,200,114,0.28)]">
                          <img
                            src={qrCodeDataUrl}
                            alt="QR Code"
                            className="h-14 w-14 rounded-lg"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleDownloadPoster}
                      disabled={downloading}
                      className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#e8c872] px-4 py-3 text-xs font-bold text-[#3d2f00] shadow-lg transition hover:bg-[#ffe5a4] disabled:opacity-50 cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                      {downloading ? ui.poster.savingBtn : ui.poster.saveBtn}
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#e8c872]/30 bg-[#121528]/90 px-4 py-3 text-xs font-medium text-[#ffe5a4] backdrop-blur-md transition hover:bg-[#1d2240] cursor-pointer"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                      {copied ? ui.poster.copiedBtn : ui.poster.copyBtn}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={onReplay}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-[#121528]/80 py-2.5 text-xs text-[#cfc5b3] transition hover:text-[#ffe5a4] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {isSharedView ? ui.poster.replayShared : ui.poster.replayOwn}
                  </button>
                </>
              )}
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
              <LuxuryGlassCard
                variant="velvet"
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

                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#e8c872]/35 bg-[#e8c872]/15 text-[#ffe5a4] shadow-[0_0_24px_rgba(232,200,114,0.22)]">
                  <Gift className="h-7 w-7" />
                </div>

                <p className="font-editorial mb-1 text-[11px] text-[#ffe5a4]/85 uppercase">
                  {easterEgg ? ui.gift.eyebrowSecret : ui.gift.eyebrowDefault}
                </p>
                <h3 className="font-display mb-4 text-2xl font-semibold text-[#e0e2ef]">
                  {ui.gift.toGuest(guestName)}
                </h3>

                <div className="rounded-2xl border border-[#e8c872]/20 bg-[#121528]/70 p-5 text-left text-sm leading-7 text-[#e0e2ef]/95">
                  {easterEgg ? easterEgg.secretMessage : defaultGiftMessage}
                </div>

                <p className="mt-5 text-right text-xs text-[#ffe5a4]/80">
                  {ui.gift.signOff(hostName)}
                </p>
              </LuxuryGlassCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
