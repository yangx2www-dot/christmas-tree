import { AnimatePresence, motion } from 'framer-motion'
import { Eye, Sparkles, ZoomIn } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ClimbLayerQuestion, TreePalette } from '../types/christmas'
import { buildClimbResult } from '../utils/treeGenerator'
import { ClimbableTreeSVG } from './ClimbableTreeSVG'
import { OrnamentIconSVG } from './OrnamentIconSVG'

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
    <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center gap-6 px-4 py-8 lg:flex-row lg:gap-10">
      {/* 左侧：第一视角爬树特写画布 + 切换整棵树视图 */}
      <div className="flex w-full max-w-sm flex-col items-center lg:w-5/12">
        <div className="relative flex h-[430px] w-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-amber-200/20 bg-slate-900/50 p-4 shadow-2xl backdrop-blur-md sm:h-[470px]">
          {/* 顶部层数徽章 & 切换整体视图按钮 */}
          <div className="absolute top-3.5 right-3.5 left-3.5 z-30 flex items-center justify-between">
            <span className="rounded-full border border-amber-200/25 bg-slate-950/70 px-3 py-1 text-xs font-medium text-amber-200 backdrop-blur-md">
              {fullView ? '整棵树全景' : `第 ${currentLayer.layerNumber} / ${layers.length} 层特写`}
            </span>

            <button
              type="button"
              onClick={() => setFullView((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/30 bg-slate-950/75 px-3 py-1 text-xs text-amber-100 transition hover:bg-slate-800 cursor-pointer"
            >
              {fullView ? (
                <>
                  <ZoomIn className="h-3.5 w-3.5 text-amber-300" />
                  回到当前层
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5 text-amber-300" />
                  查看整棵树视图
                </>
              )}
            </button>
          </div>

          <ClimbableTreeSVG
            palette={livePalette}
            ornaments={liveResult.ornaments}
            focusLayer={currentLayer.layerNumber}
            fullView={fullView}
            className="h-full w-full"
          />

          {/* 挂件落树与性格解读浮层 */}
          <AnimatePresence>
            {feedback && (
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute right-3 bottom-3 left-3 z-30 rounded-2xl border border-amber-300/40 bg-slate-950/88 p-3.5 text-left shadow-xl backdrop-blur-xl"
              >
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-300">
                    ✦ 已挂上「{feedback.ornamentName}」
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

        <p className="mt-2.5 text-center text-xs text-slate-400">
          {guestName} 正在向上攀爬 · {hostName} 在树顶星星旁等你
        </p>
      </div>

      {/* 右侧：当前层圣诞直觉选择 */}
      <div className="w-full max-w-xl lg:w-7/12">
        <div className="rounded-3xl border border-amber-200/20 bg-slate-900/65 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          {/* 6 层阶梯指示条 */}
          <div className="mb-5 flex items-center justify-between gap-1.5">
            {layers.map((layer, idx) => {
              const done = idx < currentIdx || Boolean(answers[layer.id])
              const active = idx === currentIdx
              return (
                <div key={layer.id} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className={`h-1.5 w-full rounded-full transition-all duration-500 ${
                      done
                        ? 'bg-gradient-to-r from-amber-400 to-rose-300'
                        : active
                          ? 'bg-amber-300/60'
                          : 'bg-slate-800'
                    }`}
                  />
                </div>
              )
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentLayer.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.35 }}
            >
              <p className="mb-1.5 text-xs font-medium tracking-widest text-amber-300/85 uppercase">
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
                          : 'border-white/10 bg-slate-950/55 text-slate-200 hover:border-amber-200/40 hover:bg-slate-800/65'
                      }`}
                    >
                      {/* 选项左侧直接预览对应的精致 2D 挂件 */}
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-slate-900/80">
                        <OrnamentIconSVG kind={opt.ornamentKind} color={opt.color} size={38} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm leading-relaxed">{opt.text}</p>
                        <p className="mt-1 text-[11px] text-amber-200/70">
                          解锁挂件：{opt.ornamentName}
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
