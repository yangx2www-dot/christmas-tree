import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ChevronDown, Eye, Sparkles, ZoomIn } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { getUiCopy } from '../i18n/translations'
import type { Language } from '../i18n/translations'
import type { ClimbLayerQuestion, ClimbOption, TreePalette } from '../types/christmas'
import { buildClimbResult } from '../utils/treeGenerator'
import { LuxuryGlassCard, SpotlightPanel } from './LuxuryGlassCard'
import { OrnamentIconSVG } from './OrnamentIconSVG'
import { ParticleTree3D } from './ParticleTree3D'

interface ClimbStageProps {
  lang: Language
  hostName: string
  guestName: string
  layers: ClimbLayerQuestion[]
  hostAnswers: Record<string, string>
  onBurstParticle: () => void
  onAnswerSound: (matched: boolean) => void
  onComplete: (answers: Record<string, string>) => void
}

interface UnlockedShowcase {
  option: ClimbOption
  layerNumber: number
  matched: boolean
  nextAnswers: Record<string, string>
}

export function ClimbStage({
  lang,
  hostName,
  guestName,
  layers,
  hostAnswers,
  onBurstParticle,
  onAnswerSound,
  onComplete,
}: ClimbStageProps) {
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  // 默认展示整棵高清完整圣诞树，每答一题都能清晰看到整棵树与新挂上的 3D 挂件（也可随时切局部特写）
  const [fullView, setFullView] = useState(true)
  const [localBurst, setLocalBurst] = useState(0)
  const [unlocked, setUnlocked] = useState<UnlockedShowcase | null>(null)
  const questionSectionRef = useRef<HTMLDivElement | null>(null)

  const ui = getUiCopy(lang).climb
  const currentLayer = layers[currentIdx]
  const liveResult = useMemo(
    () => buildClimbResult(hostAnswers, answers, layers, lang),
    [hostAnswers, answers, layers, lang],
  )
  const livePalette: TreePalette = liveResult.palette

  const handleSelectOption = (optionId: string) => {
    if (unlocked) return
    const option = currentLayer.options.find((o) => o.id === optionId)
    if (!option) return

    const nextAnswers = { ...answers, [currentLayer.id]: optionId }
    setAnswers(nextAnswers)

    const matched = hostAnswers[currentLayer.id] === optionId
    onAnswerSound(matched)
    onBurstParticle()
    setLocalBurst((b) => b + 1)

    setUnlocked({
      option,
      layerNumber: currentLayer.layerNumber,
      matched,
      nextAnswers,
    })
  }

  const handleProceedNext = () => {
    if (!unlocked) return
    const finalAnswers = unlocked.nextAnswers
    setUnlocked(null)
    if (currentIdx + 1 < layers.length) {
      setCurrentIdx((prev) => prev + 1)
    } else {
      onComplete(finalAnswers)
    }
  }

  const handleScrollToQuestion = () => {
    questionSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="relative z-10 flex min-h-[100dvh] w-full flex-col sm:h-[100dvh] sm:flex-row sm:overflow-hidden">
      {/* 手机端：60dvh（420~560px）完整高清圣诞树，放行纵向滚动 + 支持左右滑动旋转；电脑端：左侧 54% */}
      <div className="relative h-[60dvh] min-h-[420px] max-h-[560px] w-full shrink-0 overflow-hidden sm:h-[100dvh] sm:max-h-none sm:min-h-0 sm:w-[54%]">
        <ParticleTree3D
          palette={livePalette}
          ornaments={liveResult.ornaments}
          currentLayer={currentLayer.layerNumber}
          fullView={fullView}
          allowPageScroll
          meteorSignal={localBurst}
          lang={lang}
        />

        {/* 电脑端右缘渐隐融合 + 手机端底缘柔和渐隐到答题区 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-24 bg-gradient-to-r from-transparent to-[#0c0f1e]/95 sm:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0c0f1e] via-[#0c0f1e]/55 to-transparent sm:hidden"
        />

        {/* 左上角层数与位置状态（留出右上角语言+音乐按钮空间） */}
        <div className="pointer-events-none absolute top-4 left-4 right-32 z-20 flex flex-col gap-1.5 sm:right-auto">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#e8c872]/35 bg-[#121528]/75 px-3.5 py-1 text-xs font-medium text-[#ffe5a4] shadow-lg backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#e8c872]" />
            {fullView
              ? `${ui.fullViewBadge} · L${currentLayer.layerNumber}/${layers.length}`
              : ui.layerBadge(currentLayer.layerNumber, layers.length)}
          </span>
          <span className="w-fit rounded-full bg-[#121528]/60 px-2.5 py-0.5 text-[11px] text-[#e0e2ef]/90 backdrop-blur-sm sm:hidden">
            {ui.mobileSpinHint}
          </span>
          <span className="hidden w-fit rounded-full bg-[#121528]/60 px-2.5 py-0.5 text-[11px] text-[#e0e2ef]/90 backdrop-blur-sm sm:inline-block">
            {fullView ? ui.fullViewSub : ui.climbingSub(guestName)}
          </span>
        </div>

        {/* 手机端底部可点击快速下滑按钮 */}
        <button
          type="button"
          onClick={handleScrollToQuestion}
          className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1 rounded-full border border-[#e8c872]/30 bg-[#121528]/80 px-3 py-1.5 text-[11px] text-[#ffe5a4] shadow-lg backdrop-blur-md transition active:scale-95 sm:hidden"
        >
          <ChevronDown className="h-3.5 w-3.5 animate-bounce text-[#e8c872]" />
          <span>{ui.scrollHint}</span>
        </button>

        {/* 切换全景/近景视角按钮 */}
        <button
          type="button"
          onClick={() => setFullView((v) => !v)}
          className="absolute right-3 bottom-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#e8c872]/35 bg-[#121528]/80 px-3 py-1.5 text-xs font-medium text-[#ffe5a4] shadow-lg backdrop-blur-md transition hover:bg-[#1d2240] cursor-pointer sm:top-4 sm:right-5 sm:bottom-auto"
        >
          {fullView ? (
            <>
              <ZoomIn className="h-3.5 w-3.5 text-[#e8c872]" />
              {ui.backToClimbBtn}
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5 text-[#e8c872]" />
              {ui.fullTreeBtn}
            </>
          )}
        </button>

        {/* 左侧竖向攀爬高度标尺（树顶 -> 树根） */}
        <div className="pointer-events-none absolute top-1/2 left-4 z-20 hidden -translate-y-1/2 flex-col items-center gap-2 sm:flex">
          <span className="text-[10px] tracking-widest text-[#ffe5a4]/90">{ui.summitLabel}</span>
          {[6, 5, 4, 3, 2, 1].map((lv) => {
            const isActive = currentLayer.layerNumber === lv
            const isDone = lv < currentLayer.layerNumber || Boolean(answers[`l${lv}`])
            return (
              <div key={lv} className="flex items-center gap-1.5">
                <div
                  className={`h-2.5 w-2.5 rounded-full border transition-all duration-500 ${
                    isActive
                      ? 'scale-125 border-white bg-[#ffe5a4] shadow-[0_0_12px_#e8c872]'
                      : isDone
                        ? 'border-[#ffe5a4] bg-[#e8c872]/80'
                        : 'border-white/25 bg-slate-900/60'
                  }`}
                />
                <span
                  className={`text-[10px] ${
                    isActive ? 'font-bold text-[#ffe5a4]' : 'text-slate-400/80'
                  }`}
                >
                  L{lv}
                </span>
              </div>
            )
          })}
          <span className="text-[10px] tracking-widest text-slate-400">{ui.rootLabel}</span>
        </div>
      </div>

      {/* 答题区：手机端自然接在整棵大树下方、页面顺滑滚动；电脑端右侧 */}
      <div
        ref={questionSectionRef}
        className="flex flex-1 flex-col items-center justify-center bg-[#0c0f1e]/94 px-4 pt-3 pb-12 backdrop-blur-xl sm:h-[100dvh] sm:w-[46%] sm:overflow-y-auto sm:px-7 sm:py-6 lg:px-10"
      >
        <LuxuryGlassCard
          variant={unlocked ? 'velvet' : 'indigo'}
          borderBeam
          spotlight
          roundedClass="rounded-[26px]"
          className="w-full max-w-[520px]"
          innerClassName="p-5 sm:p-7"
        >
          {/* 顶部阶梯进度 */}
          <div className="mb-5 flex items-center gap-2">
            <span className="font-editorial text-[10px] text-[#ffe5a4]/90">
              0{currentLayer.layerNumber} / 0{layers.length}
            </span>
            <div className="flex flex-1 items-center gap-1.5">
              {layers.map((layer, idx) => {
                const done = idx < currentIdx || Boolean(answers[layer.id])
                const active = idx === currentIdx
                return (
                  <div
                    key={layer.id}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                      done
                        ? 'bg-gradient-to-r from-[#e8c872] via-[#ffe5a4] to-[#f43f5e] shadow-[0_0_8px_rgba(232,200,114,0.45)]'
                        : active
                          ? 'bg-[#e8c872]/55'
                          : 'bg-slate-800/90'
                    }`}
                  />
                )
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {unlocked ? (
              /* ✨ 升级版选项结果展台：高清 3D 挂件放大展示 + 性格解读 + 已收集挂件陈列 + 自主继续 */
              <motion.div
                key={`unlocked-${unlocked.option.id}`}
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -10 }}
                transition={{ duration: 0.32 }}
                className="flex flex-col items-center text-center"
              >
                <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e8c872]/35 bg-[#121528]/80 px-3 py-1 text-[11px] font-medium text-[#ffe5a4]">
                    <Sparkles className="h-3 w-3 text-[#e8c872]" />
                    {ui.unlockedBadge(unlocked.layerNumber, layers.length)}
                  </span>
                  {unlocked.matched && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-rose-300/40 bg-rose-500/20 px-3 py-1 text-[11px] font-medium text-rose-200">
                      <Sparkles className="h-3 w-3 text-[#ffe5a4]" />
                      {ui.matchedHost(hostName)}
                    </span>
                  )}
                </div>

                {/* 精装 3D 挂件光晕展台 */}
                <div className="relative my-2 flex h-36 w-36 items-center justify-center sm:h-40 sm:w-40">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full blur-2xl opacity-55"
                    style={{
                      background: `radial-gradient(circle, ${unlocked.option.color}aa 0%, rgba(232,200,114,0.28) 48%, transparent 74%)`,
                    }}
                  />
                  <div className="relative flex h-32 w-32 items-center justify-center rounded-full border border-[#e8c872]/45 bg-[#121528]/82 shadow-[inset_0_0_24px_rgba(232,200,114,0.2),0_12px_36px_rgba(0,0,0,0.6)] sm:h-36 sm:w-36">
                    <motion.div
                      initial={{ scale: 0.55, rotate: -14 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 220, damping: 16 }}
                      className="animate-float-slow"
                    >
                      <OrnamentIconSVG
                        kind={unlocked.option.ornamentKind}
                        color={unlocked.option.color}
                        size={104}
                        matchedHost={unlocked.matched}
                      />
                    </motion.div>
                  </div>
                </div>

                <h3 className="font-display mt-2 text-2xl font-semibold text-[#ffe5a4]">
                  {unlocked.option.ornamentName}
                </h3>

                {/* 深度性格解读卡片 */}
                <div className="mt-3.5 w-full rounded-2xl border border-[#e8c872]/25 bg-[#121528]/75 p-4 text-left shadow-inner">
                  <p className="text-sm leading-relaxed text-[#e0e2ef]">
                    {unlocked.option.psychologyHint}
                  </p>
                </div>

                {/* 已收集挂件陈列带 */}
                {liveResult.ornaments.length > 0 && (
                  <div className="mt-4 w-full">
                    <p className="mb-2 text-left text-[11px] text-[#cfc5b3]/80">
                      {ui.collectedLabel(liveResult.ornaments.length, layers.length)}
                    </p>
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {liveResult.ornaments.map((orn) => (
                        <div
                          key={orn.layerNumber}
                          title={orn.ornamentName}
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                            orn.ornamentKind === unlocked.option.ornamentKind
                              ? 'border-[#e8c872] bg-[#e8c872]/20 shadow-[0_0_14px_rgba(232,200,114,0.35)]'
                              : 'border-[#e8c872]/20 bg-[#121528]/70'
                          }`}
                        >
                          <OrnamentIconSVG kind={orn.ornamentKind} size={32} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={handleProceedNext}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#e8c872] via-[#ffe5a4] to-[#e8c872] px-6 py-3.5 text-sm font-semibold text-[#3d2f00] shadow-[0_10px_28px_rgba(232,200,114,0.32)] transition hover:brightness-105 cursor-pointer"
                >
                  <span>
                    {currentIdx + 1 < layers.length
                      ? ui.nextLayerBtn(currentLayer.layerNumber + 1)
                      : ui.toSummitBtn(hostName)}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              </motion.div>
            ) : (
              <motion.div
                key={`${lang}-${currentLayer.id}`}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.3 }}
              >
                <p className="mb-1.5 text-xs font-medium tracking-[0.18em] text-[#ffe5a4]/90 uppercase">
                  {currentLayer.layerTitle}
                </p>
                <h2 className="font-display mb-2 text-xl font-semibold leading-snug text-[#e0e2ef] sm:text-2xl">
                  {currentLayer.question}
                </h2>
                {currentLayer.subtitle && (
                  <p className="mb-5 text-xs leading-relaxed text-[#cfc5b3]/85">
                    {currentLayer.subtitle}
                  </p>
                )}

                <div className="space-y-2.5">
                  {currentLayer.options.map((opt) => {
                    const selected = answers[currentLayer.id] === opt.id
                    return (
                      <SpotlightPanel
                        key={opt.id}
                        spotlightColor="rgba(232, 200, 114, 0.16)"
                        className={`rounded-2xl border transition ${
                          selected
                            ? 'border-[#e8c872] bg-[#e8c872]/18 shadow-[0_0_24px_rgba(232,200,114,0.25)]'
                            : 'border-[#e8c872]/20 bg-[#2b101d]/45 hover:border-[#e8c872]/50 hover:bg-[#2b101d]/75'
                        }`}
                      >
                        <motion.button
                          whileTap={{ scale: 0.985 }}
                          onClick={() => handleSelectOption(opt.id)}
                          className="flex w-full items-center gap-3.5 p-3.5 text-left text-[#e0e2ef] cursor-pointer"
                        >
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#e8c872]/25 bg-[#121528]/90 p-1 shadow-inner">
                            <OrnamentIconSVG kind={opt.ornamentKind} color={opt.color} size={46} />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm leading-relaxed text-[#e0e2ef]">{opt.text}</p>
                            <p className="mt-1 text-[11px] font-medium text-[#ffe5a4]/85">
                              {ui.optionOrnamentPrefix}
                              {opt.ornamentName}
                            </p>
                          </div>
                        </motion.button>
                      </SpotlightPanel>
                    )
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </LuxuryGlassCard>
      </div>
    </div>
  )
}
