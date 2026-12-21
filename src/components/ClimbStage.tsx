import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Eye, Sparkles, ZoomIn } from 'lucide-react'
import { useMemo, useState } from 'react'
import { getUiCopy } from '../i18n/translations'
import type { Language } from '../i18n/translations'
import type { ClimbLayerQuestion, TreePalette } from '../types/christmas'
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
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [localBurst, setLocalBurst] = useState(0)
  const [feedback, setFeedback] = useState<{
    ornamentName: string
    hint: string
    matched: boolean
  } | null>(null)

  const ui = getUiCopy(lang).climb
  const currentLayer = layers[currentIdx]
  const liveResult = useMemo(
    () => buildClimbResult(hostAnswers, answers, layers, lang),
    [hostAnswers, answers, layers, lang],
  )
  const livePalette: TreePalette = liveResult.palette

  const handleSelectOption = (optionId: string) => {
    if (isTransitioning) return
    const option = currentLayer.options.find((o) => o.id === optionId)
    if (!option) return

    setIsTransitioning(true)
    const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 640
    if (isMobileViewport) {
      // 手机端选完后平滑回到树顶完整画幅，清晰欣赏新挂上的 3D 挂件！
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const nextAnswers = { ...answers, [currentLayer.id]: optionId }
    setAnswers(nextAnswers)

    const matched = hostAnswers[currentLayer.id] === optionId
    onAnswerSound(matched)
    onBurstParticle()
    setLocalBurst((b) => b + 1)

    setFeedback({
      ornamentName: option.ornamentName,
      hint: option.psychologyHint,
      matched,
    })

    window.setTimeout(() => {
      setFeedback(null)
      if (currentIdx + 1 < layers.length) {
        setCurrentIdx((prev) => prev + 1)
        setIsTransitioning(false)
      } else {
        onComplete(nextAnswers)
      }
    }, 1800)
  }

  return (
    <div className="relative z-10 flex min-h-[100dvh] w-full flex-col sm:h-[100dvh] sm:flex-row sm:overflow-hidden">
      {/* 手机端：超大 74dvh（至少 520px）完整高清圣诞树主画幅，可自然向下滚动答题；电脑端：左侧 54% */}
      <div className="relative h-[74dvh] min-h-[520px] w-full shrink-0 overflow-hidden sm:h-[100dvh] sm:min-h-0 sm:w-[54%]">
        <ParticleTree3D
          palette={livePalette}
          ornaments={liveResult.ornaments}
          currentLayer={currentLayer.layerNumber}
          fullView={fullView}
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
          <span className="w-fit rounded-full bg-[#121528]/60 px-2.5 py-0.5 text-[11px] text-[#e0e2ef]/90 backdrop-blur-sm">
            {fullView ? ui.fullViewSub : ui.climbingSub(guestName)}
          </span>
        </div>

        {/* 手机端底部轻提示（引导向下滑看本层题目） */}
        <div className="pointer-events-none absolute bottom-3 left-4 z-20 flex items-center gap-1 text-[11px] text-[#ffe5a4]/85 sm:hidden">
          <ChevronDown className="h-3.5 w-3.5 animate-bounce text-[#e8c872]" />
          <span>{ui.scrollHint}</span>
        </div>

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

        {/* 挂上挂件后的底部性格解读浮层 */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute right-4 bottom-12 left-4 z-30 mx-auto max-w-md rounded-2xl border border-[#e8c872]/50 bg-[#121528]/92 p-4 text-left shadow-2xl backdrop-blur-xl sm:bottom-5"
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#ffe5a4]">
                  {ui.placedOrnament(feedback.ornamentName)}
                </span>
                {feedback.matched && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e8c872]/20 px-2 py-0.5 text-[10px] text-[#ffe5a4]">
                    <Sparkles className="h-2.5 w-2.5" />
                    {ui.matchedHost(hostName)}
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed text-[#e0e2ef]">{feedback.hint}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 答题区：手机端自然接在整棵大树下方、页面舒展可长滚动；电脑端右侧 */}
      <div className="flex flex-1 items-center justify-center bg-[#0c0f1e]/92 px-4 pt-3 pb-10 backdrop-blur-xl sm:h-[100dvh] sm:w-[46%] sm:overflow-y-auto sm:px-7 sm:py-6 lg:px-10">
        <LuxuryGlassCard
          variant="indigo"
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
                        disabled={isTransitioning}
                        onClick={() => handleSelectOption(opt.id)}
                        className="flex w-full items-center gap-3.5 p-3.5 text-left text-[#e0e2ef] cursor-pointer"
                      >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#e8c872]/20 bg-[#121528]/90 shadow-inner">
                          <OrnamentIconSVG kind={opt.ornamentKind} color={opt.color} size={38} />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm leading-relaxed text-[#e0e2ef]">{opt.text}</p>
                          <p className="mt-1 text-[11px] text-[#ffe5a4]/80">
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
          </AnimatePresence>
        </LuxuryGlassCard>
      </div>
    </div>
  )
}
