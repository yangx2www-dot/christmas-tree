import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { getUiCopy } from '../i18n/translations'
import type { Language } from '../i18n/translations'
import { audioManager } from '../utils/audioManager'
import { LuxuryGlassCard, SpotlightPanel } from './LuxuryGlassCard'

interface WelcomeEnvelopeProps {
  lang: Language
  hostName: string
  welcomeTitle: string
  welcomeLetter: string
  initialName?: string
  onOpenEnvelope?: () => void
  onStart: (guestName: string) => void
}

const SEAL_BURST_SPARKS = [
  { angle: 0, dist: 96, size: 7, delay: 0 },
  { angle: 26, dist: 118, size: 5, delay: 0.03 },
  { angle: 54, dist: 92, size: 8, delay: 0.02 },
  { angle: 82, dist: 122, size: 5, delay: 0.05 },
  { angle: 112, dist: 100, size: 7, delay: 0.01 },
  { angle: 142, dist: 114, size: 6, delay: 0.04 },
  { angle: 174, dist: 95, size: 8, delay: 0.02 },
  { angle: 204, dist: 120, size: 5, delay: 0.05 },
  { angle: 236, dist: 98, size: 7, delay: 0.01 },
  { angle: 266, dist: 116, size: 6, delay: 0.03 },
  { angle: 298, dist: 102, size: 8, delay: 0.02 },
  { angle: 330, dist: 115, size: 5, delay: 0.04 },
]

export function WelcomeEnvelope({
  lang,
  hostName,
  welcomeTitle,
  welcomeLetter,
  initialName = '',
  onOpenEnvelope,
  onStart,
}: WelcomeEnvelopeProps) {
  const [name, setName] = useState(initialName)
  const [opening, setOpening] = useState(false)
  const [opened, setOpened] = useState(false)
  const ui = getUiCopy(lang).welcome

  const handleOpenLetter = () => {
    if (opening || opened) return
    audioManager.unlock()
    audioManager.playEnvelopeOpen()
    onOpenEnvelope?.()
    setOpening(true)
    window.setTimeout(() => {
      setOpened(true)
      setOpening(false)
    }, 520)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    onStart(trimmed)
  }

  return (
    <div className="velvet-aurora-backdrop relative z-10 flex min-h-[100dvh] items-center justify-center overflow-hidden px-4 py-12">
      {/* 极光星光圣诞树暗夜氛围剪影（首屏 0.1s 即营造电影级圣诞氛围） */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <img
          src="./og-cover.jpg"
          alt=""
          className="h-full w-full scale-105 object-cover object-center opacity-[0.22] blur-[1.5px] saturate-110"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#090b12]/78 via-[#121528]/62 to-[#090b12]/90" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[468px]"
      >
        <LuxuryGlassCard
          variant="velvet"
          borderBeam
          spotlight
          roundedClass="rounded-[30px]"
          innerClassName="p-6 text-center sm:p-9"
        >
          <p className="font-editorial mb-2 text-[11px] font-semibold text-[#ffe5a4]/90 uppercase">
            {ui.eyebrow(hostName)}
          </p>

          <h1 className="font-display mb-3.5 text-[28px] font-semibold leading-snug text-[#e0e2ef] sm:text-[34px]">
            {welcomeTitle}
          </h1>

          {/* 精致渐变金线分隔 */}
          <div className="mx-auto mb-5 flex w-36 items-center justify-center gap-2">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#e8c872]/55" />
            <span className="text-[10px] text-[#e8c872]">✦</span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#e8c872]/55" />
          </div>

          <AnimatePresence mode="wait">
            {!opened ? (
              <motion.div
                key="sealed-envelope"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -14 }}
                transition={{ duration: 0.36 }}
                className="space-y-5"
              >
                {/* 3D 绯红丝绒烫金立体圣诞信封 + 可轻触启封的雪花火漆印 */}
                <div className="relative mx-auto flex flex-col items-center justify-center py-1">
                  {/* 背后暖冬烛光光晕 */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-1/2 h-44 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-65 blur-3xl"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(244,63,94,0.34) 0%, rgba(232,200,114,0.24) 48%, transparent 74%)',
                    }}
                  />

                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative mx-auto w-[248px] sm:w-[276px]"
                  >
                    <motion.button
                      type="button"
                      onClick={handleOpenLetter}
                      aria-label={ui.openBtn}
                      animate={
                        opening
                          ? { scale: 1.05, rotate: -1.5, opacity: 0.35 }
                          : { scale: 1, rotate: 0, opacity: 1 }
                      }
                      transition={{ duration: 0.45, ease: 'easeInOut' }}
                      whileHover={{ scale: 1.03, rotate: -0.8 }}
                      whileTap={{ scale: 0.97 }}
                      className="group relative block w-full cursor-pointer focus:outline-none"
                    >
                      <img
                        src="./envelope-hero.webp"
                        alt={ui.openBtn}
                        width={560}
                        height={407}
                        fetchPriority="high"
                        decoding="async"
                        className="relative z-10 h-auto w-full select-none drop-shadow-[0_18px_36px_rgba(0,0,0,0.68)]"
                      />

                      {/* 火漆印位置呼吸光环（引导用户直接点击火漆拆信） */}
                      {!opening && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-[54%] left-[51%] z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                        >
                          <span className="absolute inset-0 animate-ping rounded-full border border-[#ffe5a4]/55 opacity-45" />
                          <span className="h-10 w-10 rounded-full border border-[#ffe5a4]/45 shadow-[0_0_22px_rgba(255,229,164,0.5)] transition group-hover:scale-110" />
                        </span>
                      )}

                      {/* 点击启封瞬间迸发的金色星尘碎光 */}
                      {opening && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-[54%] left-[51%] z-30"
                        >
                          {SEAL_BURST_SPARKS.map((sp, i) => {
                            const rad = (sp.angle * Math.PI) / 180
                            return (
                              <motion.span
                                key={i}
                                initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                                animate={{
                                  x: Math.cos(rad) * sp.dist,
                                  y: Math.sin(rad) * sp.dist,
                                  scale: [0.5, 1.25, 0],
                                  opacity: [1, 1, 0],
                                }}
                                transition={{
                                  duration: 0.52,
                                  delay: sp.delay,
                                  ease: [0.16, 1, 0.3, 1],
                                }}
                                style={{ width: sp.size, height: sp.size }}
                                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ffe5a4] shadow-[0_0_12px_#e8c872]"
                              />
                            )
                          })}
                        </span>
                      )}
                    </motion.button>
                  </motion.div>

                  <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#e8c872]/25 bg-[#121528]/65 px-3 py-0.5 text-[11px] text-[#ffe5a4]/90 backdrop-blur-sm">
                    {ui.tapSealHint}
                  </span>
                </div>

                <p className="mx-auto max-w-xs text-[13.5px] leading-7 text-[#cfc5b3]">
                  {ui.teaser(hostName)}
                </p>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleOpenLetter}
                  disabled={opening}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[16px] bg-gradient-to-r from-[#e8c872] via-[#ffe5a4] to-[#e8c872] px-6 py-4 text-base font-bold text-[#3d2f00] shadow-[0_12px_36px_rgba(232,200,114,0.34),inset_0_1px_0_rgba(255,255,255,0.62)] transition hover:brightness-105 cursor-pointer"
                >
                  <Sparkles className="h-4.5 w-4.5" />
                  {ui.openBtn}
                </motion.button>
              </motion.div>
            ) : (
              <motion.form
                key="opened-letter"
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                {/* 顶部精致微缩丝绒信封徽章 */}
                <div className="flex items-center justify-center gap-2.5">
                  <img
                    src="./envelope-hero.webp"
                    alt=""
                    width={56}
                    height={40}
                    decoding="async"
                    className="h-10 w-auto drop-shadow-[0_6px_14px_rgba(0,0,0,0.5)]"
                  />
                  <span className="rounded-full border border-[#e8c872]/35 bg-[#121528]/75 px-3 py-1 text-[11px] font-medium text-[#ffe5a4]">
                    ✦ {ui.letterOpenedBadge}
                  </span>
                </div>

                <SpotlightPanel className="rounded-2xl border border-[#e8c872]/25 bg-[#121528]/78 p-5 text-left shadow-inner">
                  <p className="text-[13.5px] leading-7 text-[#e0e2ef]/95">{welcomeLetter}</p>
                </SpotlightPanel>

                <div className="text-left">
                  <label
                    htmlFor="guest-name"
                    className="mb-2 block text-xs font-medium tracking-wider text-[#ffe5a4]/90"
                  >
                    {ui.nameLabel}
                  </label>
                  <input
                    id="guest-name"
                    type="text"
                    maxLength={16}
                    required
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={ui.namePlaceholder}
                    className="w-full rounded-[14px] border border-[#e8c872]/30 bg-[#121528]/90 px-4 py-3.5 text-sm text-[#e0e2ef] placeholder-[#cfc5b3]/60 shadow-inner outline-none transition focus:border-[#e8c872] focus:ring-1 focus:ring-[#e8c872]"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={!name.trim()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[16px] bg-gradient-to-r from-[#e8c872] via-[#ffe5a4] to-[#e8c872] px-6 py-3.5 text-base font-bold text-[#3d2f00] shadow-[0_10px_32px_rgba(232,200,114,0.32),inset_0_1px_0_rgba(255,255,255,0.6)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                >
                  <Sparkles className="h-4.5 w-4.5" />
                  {ui.startBtn}
                </motion.button>
              </motion.form>
            )}
          </AnimatePresence>
        </LuxuryGlassCard>
      </motion.div>
    </div>
  )
}
