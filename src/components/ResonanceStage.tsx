import { AnimatePresence, motion } from 'framer-motion'
import { toPng } from 'html-to-image'
import { ArrowLeftRight, Check, Copy, Download, Gift, RotateCcw, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { EasterEgg, ResonanceResult } from '../types/christmas'
import { ChristmasTreeSVG } from './ChristmasTreeSVG'

interface ResonanceStageProps {
  hostName: string
  guestName: string
  result: ResonanceResult
  defaultGiftMessage: string
  easterEgg: EasterEgg | null
  shareUrl: string
  isSharedView?: boolean
  onReplay: () => void
}

export function ResonanceStage({
  hostName,
  guestName,
  result,
  defaultGiftMessage,
  easterEgg,
  shareUrl,
  isSharedView = false,
  onReplay,
}: ResonanceStageProps) {
  const [phase, setPhase] = useState<'comparing' | 'merged'>(isSharedView ? 'merged' : 'comparing')
  const [viewMode, setViewMode] = useState<'merged' | 'compare'>('merged')
  const [giftOpen, setGiftOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const cardRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (phase !== 'comparing') return
    const timer = window.setTimeout(() => {
      setPhase('merged')
    }, 2600)
    return () => clearTimeout(timer)
  }, [phase])

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      // 某些移动端环境不支持 clipboard API 时的降级
      window.prompt('复制下面链接发给朋友：', shareUrl)
    }
  }

  const handleDownloadPoster = async () => {
    if (!cardRef.current || downloading) return
    setDownloading(true)
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#090f24',
      })
      const link = document.createElement('a')
      link.download = `圣诞树-${guestName}与${hostName}.png`
      link.href = dataUrl
      link.click()
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="relative z-10 mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-4 py-10">
      <AnimatePresence mode="wait">
        {phase === 'comparing' ? (
          <motion.div
            key="comparing"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.6 }}
            className="flex w-full flex-col items-center text-center"
          >
            <p className="mb-2 text-xs tracking-[0.25em] text-amber-300/80 uppercase">
              Two Trees Meeting In The Snow
            </p>
            <h2 className="font-display mb-6 text-2xl font-bold text-amber-50 sm:text-3xl">
              当 {guestName} 的树遇见 {hostName} 的树...
            </h2>

            <div className="relative flex w-full max-w-2xl items-end justify-center gap-3 sm:gap-10">
              <motion.div
                initial={{ x: -30, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.7 }}
                className="w-40 sm:w-56"
              >
                <ChristmasTreeSVG tree={result.hostTree} label={`${hostName} 的树`} />
              </motion.div>

              {/* 中间星光连线 */}
              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="mb-28 hidden flex-col items-center sm:flex"
              >
                <div className="h-[2px] w-24 bg-gradient-to-r from-amber-300 via-white to-amber-300 shadow-[0_0_14px_#fde047]" />
                <span className="mt-2 text-xs font-medium text-amber-200">
                  共鸣度 {result.similarityPercent}%
                </span>
              </motion.div>

              <motion.div
                initial={{ x: 30, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.7 }}
                className="w-40 sm:w-56"
              >
                <ChristmasTreeSVG tree={result.guestTree} label={`${guestName} 的树`} />
              </motion.div>
            </div>

            <button
              onClick={() => setPhase('merged')}
              className="mt-8 inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-400/15 px-5 py-2 text-xs text-amber-100 transition hover:bg-amber-400/25 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              正在融合成共同圣诞树...（点击立即查看）
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="merged"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="w-full max-w-2xl space-y-5"
          >
            {/* 可导出为高清纪念海报的卡片容器 */}
            <div
              ref={cardRef}
              className="relative overflow-hidden rounded-3xl border border-amber-200/25 bg-gradient-to-b from-slate-900/90 via-[#0c1631]/95 to-slate-950/95 p-6 text-center shadow-[0_24px_80px_rgba(0,0,0,0.7)] sm:p-8"
            >
              {/* 顶部标签 */}
              <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-full border border-amber-300/35 bg-amber-400/15 px-3 py-1 text-xs font-medium text-amber-200">
                  圣诞默契度 {result.similarityPercent}% · {result.matchedCount}/{result.totalCount} 项同频
                </span>
                {easterEgg && (
                  <span className="rounded-full border border-rose-300/40 bg-rose-500/20 px-3 py-1 text-xs font-medium text-rose-200">
                    ✦ {easterEgg.badge}
                  </span>
                )}
              </div>

              <h2 className="font-display mb-1 text-2xl font-bold text-amber-50 sm:text-3xl">
                {guestName} & {hostName} 的共同圣诞树
              </h2>
              <p className="mb-4 text-sm font-medium text-amber-300/90">{result.title}</p>

              {/* 树展示区：支持共同树与双树对比切换 */}
              {viewMode === 'merged' ? (
                <div className="mx-auto flex max-w-[270px] flex-col items-center">
                  <ChristmasTreeSVG tree={result.mergedTree} />
                </div>
              ) : (
                <div className="mx-auto grid max-w-lg grid-cols-2 items-end gap-3 py-2">
                  <ChristmasTreeSVG tree={result.hostTree} label={`${hostName} 的树`} animateGrowth={false} />
                  <ChristmasTreeSVG tree={result.guestTree} label={`${guestName} 的树`} animateGrowth={false} />
                </div>
              )}

              <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-slate-300">
                {result.description}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-[11px] text-slate-400">
                <span>金色星芒挂件代表你们心有灵犀的选择</span>
                <span>Merry Christmas · 2026</span>
              </div>
            </div>

            {/* 底部操作栏（不纳入海报截图） */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => setGiftOpen(true)}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_8px_24px_rgba(244,63,94,0.35)] transition hover:brightness-105 cursor-pointer"
              >
                <Gift className="h-4 w-4" />
                {easterEgg ? `拆开 ${hostName} 给你的秘密礼盒` : `拆开 ${hostName} 送的圣诞礼盒`}
              </button>

              <button
                onClick={() => setViewMode((m) => (m === 'merged' ? 'compare' : 'merged'))}
                className="inline-flex items-center gap-2 rounded-2xl border border-amber-200/25 bg-slate-900/70 px-4 py-3 text-sm text-amber-100 backdrop-blur-md transition hover:bg-slate-800 cursor-pointer"
              >
                <ArrowLeftRight className="h-4 w-4" />
                {viewMode === 'merged' ? '对比原本的两棵树' : '看融合后的共同树'}
              </button>

              <button
                onClick={handleDownloadPoster}
                disabled={downloading}
                className="inline-flex items-center gap-2 rounded-2xl border border-amber-200/25 bg-slate-900/70 px-4 py-3 text-sm text-amber-100 backdrop-blur-md transition hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                {downloading ? '生成中...' : '保存纪念卡片'}
              </button>

              <button
                onClick={handleCopyLink}
                className="inline-flex items-center gap-2 rounded-2xl border border-amber-200/25 bg-slate-900/70 px-4 py-3 text-sm text-amber-100 backdrop-blur-md transition hover:bg-slate-800 cursor-pointer"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                {copied ? '已复制专属链接' : '复制链接发给朋友'}
              </button>

              <button
                onClick={onReplay}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-slate-300 transition hover:text-amber-100 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                {isSharedView ? '我也来种一棵' : '再测一次'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 拆礼盒专属贺卡弹窗 */}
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
                —— 永远惦记你的 {hostName} 🎄
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
