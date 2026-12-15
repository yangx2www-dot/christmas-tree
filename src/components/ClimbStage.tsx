import { AnimatePresence, motion } from 'framer-motion'
import { Eye, Sparkles, ZoomIn } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ClimbLayerQuestion, TreePalette } from '../types/christmas'
import { buildClimbResult } from '../utils/treeGenerator'
import { OrnamentIconSVG } from './OrnamentIconSVG'
import { ParticleTree3D } from './ParticleTree3D'

interface ClimbStageProps {
  hostName: string
  guestName: string
  layers: ClimbLayerQuestion[]
  hostAnswers: Record<string, string>
  onBurstParticle: () => void
  onAnswerSound: (matched: boolean) => void
  onComplete: (answers: Record<string, string>) => void
}

export function ClimbStage({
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
  const [fullView, setFullView] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [localBurst, setLocalBurst] = useState(0)
  const [feedback, setFeedback] = useState<{
    ornamentName: string
    hint: string
    matched: boolean
  } | null>(null)

  const currentLayer = layers[currentIdx]
  const liveResult = useMemo(
    () => buildClimbResult(hostAnswers, answers, layers),
    [hostAnswers, answers, layers],
  )
  const livePalette: TreePalette = liveResult.palette

  const handleSelectOption = (optionId: string) => {
    if (isTransitioning) return
    const option = currentLayer.options.find((o) => o.id === optionId)
    if (!option) return

    setIsTransitioning(true)
    setFullView(false)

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
    }, 1750)
  }

  return (
    <div className="relative z-10 flex min-h-[100dvh] w-full flex-col sm:h-[100dvh] sm:flex-row sm:overflow-hidden">
      {/* 左侧（主导视觉）：Three.js 发光粒子螺旋爬树视窗（电脑端左右分屏，手机端防重叠） */}
      <div className="relative h-[44dvh] w-full shrink-0 overflow-hidden border-b border-amber-200/15 sm:h-[100dvh] sm:w-[56%] sm:border-r sm:border-b-0">
        <ParticleTree3D
          palette={livePalette}
          ornaments={liveResult.ornaments}
          currentLayer={currentLayer.layerNumber}
          fullView={fullView}
          meteorSignal={localBurst}
        />

        {/* 左上角层数与位置状态 */}
        <div className="pointer-events-none absolute top-4 left-4 z-20 flex flex-col gap-1.5">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-200/30 bg-slate-950/65 px-3.5 py-1 text-xs font-medium text-amber-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            {fullView
              ? '整棵圣诞树全景'
              : `穿梭攀升中 · 第 ${currentLayer.layerNumber} / ${layers.length} 层`}
          </span>
          <span className="w-fit rounded-full bg-slate-950/55 px-2.5 py-0.5 text-[11px] text-amber-50/90 backdrop-blur-sm">
            {fullView
              ? '拖动画面可 360° 自由旋转欣赏整棵星光树'
              : `${guestName} 正绕树盘旋攀登，每答一题点亮流苏与专属装饰`}
          </span>
        </div>

        {/* 切换“查看整棵树全景”按钮（手机端放在左下/右下避让顶部音乐按钮） */}
        <button
          type="button"
          onClick={() => setFullView((v) => !v)}
          className="absolute right-3 bottom-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-amber-200/35 bg-slate-950/75 px-3.5 py-1.5 text-xs font-medium text-amber-100 shadow-lg backdrop-blur-md transition hover:bg-slate-800 cursor-pointer sm:top-4 sm:right-5 sm:bottom-auto"
        >
          {fullView ? (
            <>
              <ZoomIn className="h-3.5 w-3.5 text-amber-300" />
              回到穿梭视角
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5 text-amber-300" />
              查看整棵树视图
            </>
          )}
        </button>

        {/* 左侧竖向攀爬高度标尺（树顶 -> 树根） */}
        <div className="pointer-events-none absolute top-1/2 left-4 z-20 hidden -translate-y-1/2 flex-col items-center gap-2 sm:flex">
          <span className="text-[10px] tracking-widest text-amber-300/90">树顶 ★</span>
          {[6, 5, 4, 3, 2, 1].map((lv) => {
            const isActive = currentLayer.layerNumber === lv
            const isDone = lv < currentLayer.layerNumber || Boolean(answers[`l${lv}`])
            return (
              <div key={lv} className="flex items-center gap-1.5">
                <div
                  className={`h-2.5 w-2.5 rounded-full border transition-all duration-500 ${
                    isActive
                      ? 'scale-125 border-white bg-amber-300 shadow-[0_0_12px_#fde047]'
                      : isDone
                        ? 'border-amber-200 bg-amber-400/80'
                        : 'border-white/25 bg-slate-900/60'
                  }`}
                />
                <span className={`text-[10px] ${isActive ? 'font-bold text-amber-200' : 'text-slate-400/80'}`}>
                  L{lv}
                </span>
              </div>
            )
          })}
          <span className="text-[10px] tracking-widest text-slate-400">树根</span>
        </div>

        {/* 挂上挂件后的底部性格解读浮层 */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute right-4 bottom-4 left-4 z-30 mx-auto max-w-md rounded-2xl border border-amber-300/45 bg-slate-950/85 p-4 text-left shadow-2xl backdrop-blur-xl"
            >
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-300">
                  ✦ 已在枝梢挂上「{feedback.ornamentName}」
                </span>
                {feedback.matched && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] text-amber-200">
                    <Sparkles className="h-2.5 w-2.5" />
                    与 {hostName} 同频
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed text-slate-200">{feedback.hint}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 右侧：干净精致的圣诞题目与 24 个严格对应的挂件选项 */}
      <div className="flex flex-1 items-center justify-center bg-slate-950/75 px-5 py-6 backdrop-blur-xl sm:h-[100dvh] sm:w-[44%] sm:overflow-y-auto sm:px-7 lg:px-10">
        <div className="w-full max-w-lg">
          {/* 顶部阶梯进度 */}
          <div className="mb-6 flex items-center gap-1.5">
            {layers.map((layer, idx) => {
              const done = idx < currentIdx || Boolean(answers[layer.id])
              const active = idx === currentIdx
              return (
                <div
                  key={layer.id}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                    done
                      ? 'bg-gradient-to-r from-amber-400 to-rose-300'
                      : active
                        ? 'bg-amber-300/60'
                        : 'bg-slate-800'
                  }`}
                />
              )
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentLayer.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.35 }}
            >
              <p className="mb-1.5 text-xs font-medium tracking-[0.2em] text-amber-300/85 uppercase">
                {currentLayer.layerTitle}
              </p>
              <h2 className="mb-2 text-xl font-semibold leading-snug text-amber-50 sm:text-2xl">
                {currentLayer.question}
              </h2>
              {currentLayer.subtitle && (
                <p className="mb-5 text-xs text-slate-400">{currentLayer.subtitle}</p>
              )}

              <div className="space-y-3">
                {currentLayer.options.map((opt) => {
                  const selected = answers[currentLayer.id] === opt.id
                  return (
                    <motion.button
                      key={opt.id}
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.985 }}
                      disabled={isTransitioning}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`flex w-full items-center gap-3.5 rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                        selected
                          ? 'border-amber-300 bg-amber-400/20 text-amber-50 shadow-[0_0_24px_rgba(251,191,36,0.25)]'
                          : 'border-white/10 bg-slate-900/65 text-slate-200 hover:border-amber-200/40 hover:bg-slate-800/75'
                      }`}
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-slate-950/80">
                        <OrnamentIconSVG kind={opt.ornamentKind} color={opt.color} size={38} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm leading-relaxed">{opt.text}</p>
                        <p className="mt-1 text-[11px] text-amber-200/75">
                          挂上专属挂件：{opt.ornamentName}
                        </p>
                      </div>
                    </motion.button>
                  )
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
