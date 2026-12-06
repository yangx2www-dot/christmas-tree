import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { QuizQuestion } from '../types/christmas'
import { generateTreeAppearance } from '../utils/treeGenerator'
import { ChristmasTreeSVG } from './ChristmasTreeSVG'

interface QuizStageProps {
  hostName: string
  guestName: string
  questions: QuizQuestion[]
  hostAnswers: Record<string, string>
  onAnswerSound: (matched: boolean) => void
  onComplete: (answers: Record<string, string>) => void
}

export function QuizStage({
  hostName,
  guestName,
  questions,
  hostAnswers,
  onAnswerSound,
  onComplete,
}: QuizStageProps) {
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [feedback, setFeedback] = useState<{ matched: boolean; text: string } | null>(null)
  const [isTransitioning, setIsTransitioning] = useState(false)

  const currentQuestion = questions[currentIdx]
  const liveTree = useMemo(
    () => generateTreeAppearance(answers, questions, hostAnswers),
    [answers, questions, hostAnswers],
  )

  const handleSelectOption = (optionId: string) => {
    if (isTransitioning) return
    setIsTransitioning(true)

    const nextAnswers = { ...answers, [currentQuestion.id]: optionId }
    setAnswers(nextAnswers)

    const matched = hostAnswers[currentQuestion.id] === optionId
    onAnswerSound(matched)
    setFeedback({
      matched,
      text: matched
        ? `心有灵犀！你和 ${hostName} 选了一样的冬日偏好 ✨`
        : `你的选择化作星光，让圣诞树变得更独特了`,
    })

    window.setTimeout(() => {
      setFeedback(null)
      if (currentIdx + 1 < questions.length) {
        setCurrentIdx((prev) => prev + 1)
        setIsTransitioning(false)
      } else {
        onComplete(nextAnswers)
      }
    }, 950)
  }

  const progress = ((currentIdx + (isTransitioning ? 1 : 0)) / questions.length) * 100

  return (
    <div className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center gap-6 px-4 py-8 lg:flex-row lg:gap-10">
      {/* 实时生长的圣诞树画布 */}
      <div className="flex w-full max-w-xs flex-col items-center lg:w-5/12">
        <div className="relative flex w-full flex-col items-center rounded-3xl border border-amber-200/15 bg-slate-900/45 p-5 backdrop-blur-md">
          <ChristmasTreeSVG
            tree={liveTree}
            animateGrowth={currentIdx === 0 && Object.keys(answers).length === 0}
            label={`${guestName} 的圣诞树 · 生长中`}
          />

          <AnimatePresence>
            {feedback && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                className={`mt-3 flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium shadow-lg ${
                  feedback.matched
                    ? 'border border-amber-300/50 bg-amber-400/20 text-amber-100'
                    : 'border border-sky-300/30 bg-sky-400/15 text-sky-100'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>{feedback.text}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 心理测试题目卡片 */}
      <div className="w-full max-w-lg lg:w-7/12">
        <div className="rounded-3xl border border-amber-200/20 bg-slate-900/65 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          {/* 进度条 */}
          <div className="mb-6">
            <div className="mb-2 flex items-center justify-between text-xs text-amber-200/75">
              <span>
                第 {currentIdx + 1} / {questions.length} 题
              </span>
              <span>每道选择都会改变树的气质</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-300"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="mb-2 text-xl font-semibold leading-snug text-amber-50 sm:text-2xl">
                {currentQuestion.question}
              </h2>
              {currentQuestion.subtitle && (
                <p className="mb-5 text-xs text-slate-400">{currentQuestion.subtitle}</p>
              )}

              <div className="mt-5 space-y-3">
                {currentQuestion.options.map((opt, index) => {
                  const selected = answers[currentQuestion.id] === opt.id
                  return (
                    <motion.button
                      key={opt.id}
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.985 }}
                      disabled={isTransitioning}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`flex w-full items-center gap-3.5 rounded-2xl border p-4 text-left text-sm transition cursor-pointer ${
                        selected
                          ? 'border-amber-300 bg-amber-400/20 text-amber-50 shadow-[0_0_24px_rgba(251,191,36,0.22)]'
                          : 'border-white/10 bg-slate-950/50 text-slate-200 hover:border-amber-200/40 hover:bg-slate-800/60'
                      }`}
                    >
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 text-xs font-semibold"
                        style={{ backgroundColor: `${opt.orbColor}28`, color: opt.orbColor }}
                      >
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="leading-relaxed">{opt.text}</span>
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
