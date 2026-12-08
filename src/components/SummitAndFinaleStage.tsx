import { AnimatePresence, motion } from 'framer-motion'
import { toPng } from 'html-to-image'
import { Check, Copy, Download, Gift, RotateCcw, Sparkles, Stars, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ClimbResult, EasterEgg, GingerbreadAccessory } from '../types/christmas'
import { GingerbreadManSVG } from './GingerbreadManSVG'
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
}

const SCARF_OPTIONS = [
  { label: '圣诞红', color: '#ef4444' },
  { label: '极光蓝', color: '#38bdf8' },
  { label: '松林绿', color: '#10b981' },
  { label: '香芋紫', color: '#a855f7' },
  { label: '暖阳金', color: '#f59e0b' },
]

const ACCESSORY_OPTIONS: Array<{ label: string; value: GingerbreadAccessory }> = [
  { label: '圣诞帽', value: 'santa-hat' },
  { label: '热可可', value: 'cocoa' },
  { label: '小铃铛', value: 'bell' },
  { label: '简洁款', value: 'none' },
]

const QUICK_WISHES = [
  '希望新的一年平安健康，常和重要的人见面！',
  '希望明年暴富暴美，烦恼通通清零！',
  '想去更多没去过的地方，自在又勇敢！',
]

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
}: SummitAndFinaleStageProps) {
  const [phase, setPhase] = useState<'summit' | 'santa-flying' | 'finale'>(
    isSharedView ? 'finale' : 'summit',
  )
  const [guestWish, setGuestWish] = useState(initialGuestWish)
  const [scarfColor, setScarfColor] = useState(result.guestGingerbread.scarfColor)
  const [accessory, setAccessory] = useState<GingerbreadAccessory>('santa-hat')
  const [giftOpen, setGiftOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const cardRef = useRef<HTMLDivElement | null>(null)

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
    if (phase !== 'santa-flying') return
    const t = window.setTimeout(() => {
      onBurstParticle()
      setPhase('finale')
    }, 3600)
    return () => clearTimeout(t)
  }, [phase, onBurstParticle])

  const handleSummonSanta = () => {
    if (!guestWish.trim()) return
    onSummonSantaSound()
    onBurstParticle()
    setPhase('santa-flying')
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
        backgroundColor: '#080e22',
      })
      const link = document.createElement('a')
      link.download = `圣诞树顶之约-${guestName}与${hostName}.png`
      link.href = dataUrl
      link.click()
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="relative z-10 mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-4 py-10">
      <AnimatePresence mode="wait">
        {/* 第一幕结局：树顶汇合与一起许愿 */}
        {phase === 'summit' && (
          <motion.div
            key="summit"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-xl rounded-3xl border border-amber-200/25 bg-slate-900/70 p-6 text-center shadow-[0_24px_80px_rgba(0,0,0,0.7)] backdrop-blur-xl sm:p-8"
          >
            <p className="mb-1 text-xs tracking-[0.25em] text-amber-300/80 uppercase">
              Reached The Tree Top
            </p>
            <h2 className="font-display mb-2 text-2xl font-bold text-amber-50 sm:text-3xl">
              你终于爬到树顶啦！
            </h2>
            <p className="mb-6 text-xs text-slate-300">
              {hostName} 早就变成了姜饼人在树顶星星旁等你。根据你的选择，你的小姜饼人也换上了专属配色~
            </p>

            {/* 树顶双姜饼人并肩同框 */}
            <div className="relative mx-auto mb-6 flex max-w-sm items-end justify-center gap-6 rounded-2xl border border-amber-200/15 bg-slate-950/55 px-4 pt-6 pb-4">
              <div className="absolute top-2.5 left-1/2 -translate-x-1/2">
                <Sparkles className="h-5 w-5 animate-pulse text-amber-300" />
              </div>
              <GingerbreadManSVG style={hostGingerbread} name={hostName} className="h-28 w-24" />
              <div className="mb-12 text-amber-300/80">✦</div>
              <GingerbreadManSVG style={customizedGuestGingerbread} name={guestName} className="h-28 w-24" />
            </div>

            {/* 微调自己姜饼人的围巾和小配饰 */}
            <div className="mb-6 space-y-3 rounded-2xl border border-white/10 bg-slate-950/45 p-4 text-left">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-amber-100/85">换一条你的围巾颜色：</span>
                <div className="flex items-center gap-2">
                  {SCARF_OPTIONS.map((item) => (
                    <button
                      key={item.color}
                      type="button"
                      title={item.label}
                      onClick={() => setScarfColor(item.color)}
                      className={`h-5 w-5 rounded-full border-2 transition cursor-pointer ${
                        scarfColor === item.color ? 'scale-125 border-white' : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: item.color }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-amber-100/85">选一个树顶小配饰：</span>
                <div className="flex flex-wrap gap-1.5">
                  {ACCESSORY_OPTIONS.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setAccessory(item.value)}
                      className={`rounded-full px-2.5 py-1 text-[11px] transition cursor-pointer ${
                        accessory === item.value
                          ? 'bg-amber-400 text-slate-950 font-semibold'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 一起许愿 */}
            <div className="space-y-3 text-left">
              <div className="flex items-center justify-between">
                <label htmlFor="guest-wish" className="text-xs font-medium text-amber-200">
                  {hostName} 已经把愿望藏进了星光里，写下你的圣诞愿望一起揭晓吧：
                </label>
              </div>
              <textarea
                id="guest-wish"
                rows={2}
                maxLength={80}
                value={guestWish}
                onChange={(e) => setGuestWish(e.target.value)}
                placeholder="写下你的新年/圣诞愿望..."
                className="w-full resize-none rounded-2xl border border-amber-200/25 bg-slate-950/70 px-4 py-3 text-sm text-amber-50 placeholder-slate-400 outline-none focus:border-amber-300"
              />
              <div className="flex flex-wrap gap-1.5">
                {QUICK_WISHES.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setGuestWish(w)}
                    className="rounded-full border border-white/10 bg-slate-800/70 px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-amber-300/40 hover:text-amber-100 cursor-pointer"
                  >
                    + {w.slice(0, 11)}...
                  </button>
                ))}
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={!guestWish.trim()}
              onClick={handleSummonSanta}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-rose-300 px-6 py-3.5 text-base font-semibold text-slate-950 shadow-[0_8px_28px_rgba(251,191,36,0.35)] transition disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
            >
              <Stars className="h-5 w-5" />
              挂上心愿，召唤圣诞老人
            </motion.button>
          </motion.div>
        )}

        {/* 第二幕高潮：愿望揭晓 + 圣诞老人驾雪橇飞过采走愿望 */}
        {phase === 'santa-flying' && (
          <motion.div
            key="santa"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative flex w-full max-w-2xl flex-col items-center justify-center py-12 text-center"
          >
            {/* 圣诞老人驯鹿雪橇飞掠动画 */}
            <motion.div
              initial={{ x: '-90%', y: 20, opacity: 0 }}
              animate={{ x: '110%', y: -35, opacity: [0, 1, 1, 0] }}
              transition={{ duration: 3.3, ease: 'easeInOut' }}
              className="pointer-events-none mb-6 w-72 sm:w-96"
            >
              <SantaSleighSVG />
            </motion.div>

            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="w-full max-w-md space-y-3 rounded-3xl border border-amber-300/35 bg-slate-900/75 p-6 backdrop-blur-xl"
            >
              <p className="text-xs tracking-widest text-amber-300 uppercase">
                Wishes Collected By Santa ✨
              </p>
              <div className="rounded-2xl border border-amber-200/15 bg-slate-950/60 p-3.5 text-left text-xs leading-relaxed text-amber-100">
                <span className="font-semibold text-amber-300">{hostName} 的愿望：</span>
                {hostWish}
              </div>
              <div className="rounded-2xl border border-sky-200/15 bg-slate-950/60 p-3.5 text-left text-xs leading-relaxed text-sky-100">
                <span className="font-semibold text-sky-300">{guestName} 的愿望：</span>
                {guestWish}
              </div>
              <p className="pt-1 text-xs text-slate-300">
                圣诞老人已采走你们的两颗愿望星，正在把整棵圣诞树点亮...
              </p>
            </motion.div>
          </motion.div>
        )}

        {/* 第三幕终章：全景拉远 + 性格解读 + 礼物贺卡 + 保存分享 */}
        {phase === 'finale' && (
          <motion.div
            key="finale"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75 }}
            className="w-full max-w-3xl space-y-5"
          >
            <div
              ref={cardRef}
              className="relative overflow-hidden rounded-3xl border border-amber-200/25 bg-gradient-to-b from-slate-900/90 via-[#0a142d]/95 to-slate-950/95 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.75)] sm:p-8"
            >
              <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-full border border-amber-300/35 bg-amber-400/15 px-3 py-1 text-xs font-medium text-amber-200">
                  {result.personalityTitle}
                </span>
                {result.matchedCount > 0 && (
                  <span className="rounded-full border border-sky-300/30 bg-sky-400/15 px-3 py-1 text-xs text-sky-200">
                    与 {hostName} 有 {result.matchedCount} 处同频星光
                  </span>
                )}
                {easterEgg && (
                  <span className="rounded-full border border-rose-300/40 bg-rose-500/20 px-3 py-1 text-xs text-rose-200">
                    ✦ {easterEgg.badge}
                  </span>
                )}
              </div>

              <h2 className="font-display mb-1 text-center text-2xl font-bold text-amber-50 sm:text-3xl">
                {guestName} & {hostName} 的 2026 圣诞树顶之约
              </h2>
              <p className="mx-auto mb-5 max-w-lg text-center text-xs leading-relaxed text-slate-300">
                {result.personalitySummary}
              </p>

              {/* 全景大树 + 树顶双姜饼人 & 愿望展示 */}
              <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                <div className="flex justify-center md:col-span-6">
                  <div className="relative h-[380px] w-full max-w-[320px] overflow-hidden rounded-2xl border border-amber-200/20 shadow-2xl">
                    <ParticleTree3D
                      palette={result.palette}
                      ornaments={result.ornaments}
                      currentLayer={7}
                      fullView
                      meteorSignal={phase === 'finale' ? 1 : 0}
                      meteorToSummit
                    />
                    <span className="pointer-events-none absolute right-2.5 bottom-2.5 rounded-full bg-slate-950/65 px-2.5 py-0.5 text-[10px] text-amber-200/80 backdrop-blur-sm">
                      可拖拽 360° 旋转
                    </span>
                  </div>
                </div>

                <div className="space-y-4 md:col-span-6">
                  {/* 树顶双姜饼人同框徽章 */}
                  <div className="flex items-end justify-center gap-4 rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3">
                    <GingerbreadManSVG style={hostGingerbread} name={hostName} className="h-24 w-20" wave={false} />
                    <span className="mb-10 text-xs text-amber-300">❤</span>
                    <GingerbreadManSVG
                      style={customizedGuestGingerbread}
                      name={guestName}
                      className="h-24 w-20"
                      wave={false}
                    />
                  </div>

                  {/* 双方许下的愿望 */}
                  <div className="space-y-2 rounded-2xl border border-amber-200/15 bg-slate-950/55 p-4 text-left text-xs">
                    <p className="font-semibold text-amber-300">🎅 已被圣诞老人带走的愿望：</p>
                    <p className="leading-relaxed text-amber-100/90">
                      <span className="text-amber-300">{hostName}：</span>
                      {hostWish}
                    </p>
                    {guestWish && (
                      <p className="leading-relaxed text-sky-100/90">
                        <span className="text-sky-300">{guestName}：</span>
                        {guestWish}
                      </p>
                    )}
                  </div>

                  {/* 挂上的 6 枚专属挂件列表 */}
                  <div className="flex flex-wrap gap-1.5">
                    {result.ornaments.map((orn) => (
                      <span
                        key={orn.questionId}
                        className="rounded-full border border-white/10 bg-slate-900/80 px-2.5 py-1 text-[11px] text-slate-200"
                      >
                        L{orn.layerNumber} · {orn.ornamentName}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 底部操作栏 */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => setGiftOpen(true)}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_8px_24px_rgba(244,63,94,0.35)] transition hover:brightness-105 cursor-pointer"
              >
                <Gift className="h-4 w-4" />
                {easterEgg ? `拆开 ${hostName} 给你的秘密礼盒` : `拆开 ${hostName} 送的圣诞礼盒`}
              </button>

              <button
                onClick={handleDownloadPoster}
                disabled={downloading}
                className="inline-flex items-center gap-2 rounded-2xl border border-amber-200/25 bg-slate-900/75 px-4 py-3 text-sm text-amber-100 backdrop-blur-md transition hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                {downloading ? '生成中...' : '保存纪念卡片'}
              </button>

              <button
                onClick={handleCopyLink}
                className="inline-flex items-center gap-2 rounded-2xl border border-amber-200/25 bg-slate-900/75 px-4 py-3 text-sm text-amber-100 backdrop-blur-md transition hover:bg-slate-800 cursor-pointer"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                {copied ? '已复制分享链接' : '复制链接发给朋友'}
              </button>

              <button
                onClick={onReplay}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-slate-300 transition hover:text-amber-100 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                {isSharedView ? '我也来爬一次树' : '再爬一次'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 圣诞礼盒弹窗 */}
      <AnimatePresence>
        {giftOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setGiftOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.88, y: 18, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl border border-amber-300/35 bg-gradient-to-b from-[#171c36] to-[#0c1024] p-7 text-center shadow-2xl"
            >
              <button
                onClick={() => setGiftOpen(false)}
                className="absolute top-4 right-4 rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
                <Gift className="h-7 w-7" />
              </div>

              <p className="mb-1 text-xs tracking-widest text-amber-300/80 uppercase">
                {easterEgg ? 'Special Secret Card' : 'Christmas Blessing'}
              </p>
              <h3 className="font-display mb-4 text-2xl font-bold text-amber-50">
                致 {guestName}
              </h3>

              <div className="rounded-2xl border border-amber-200/15 bg-slate-950/55 p-5 text-left text-sm leading-relaxed text-amber-50/95">
                {easterEgg ? easterEgg.secretMessage : defaultGiftMessage}
              </div>

              <p className="mt-5 text-right text-xs text-amber-200/75">
                —— 在树顶等你的 {hostName} 🎄
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
