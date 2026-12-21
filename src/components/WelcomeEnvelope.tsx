import { motion } from 'framer-motion'
import { MailOpen, Sparkles } from 'lucide-react'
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
  onStart: (guestName: string) => void
}

export function WelcomeEnvelope({
  lang,
  hostName,
  welcomeTitle,
  welcomeLetter,
  initialName = '',
  onStart,
}: WelcomeEnvelopeProps) {
  const [name, setName] = useState(initialName)
  const [opened, setOpened] = useState(false)
  const ui = getUiCopy(lang).welcome

  const handleOpenLetter = () => {
    audioManager.unlock()
    audioManager.playEnvelopeOpen()
    setOpened(true)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    onStart(trimmed)
  }

  return (
    <div className="velvet-aurora-backdrop relative z-10 flex min-h-[100dvh] items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[460px]"
      >
        <LuxuryGlassCard
          variant="velvet"
          borderBeam
          spotlight
          roundedClass="rounded-[30px]"
          innerClassName="p-7 text-center sm:p-10"
        >
          {/* 顶部精致金色火漆徽章 */}
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            className="relative mx-auto mb-6 flex h-18 w-18 items-center justify-center"
          >
            <span className="absolute inset-0 rounded-full border border-dashed border-[#e8c872]/45" />
            <span className="absolute inset-1.5 rounded-full border border-[#e8c872]/35 bg-gradient-to-br from-rose-600/40 via-amber-500/25 to-amber-300/20 shadow-[0_0_28px_rgba(232,200,114,0.28),inset_0_1px_1px_rgba(255,255,255,0.35)]" />
            <MailOpen className="relative z-10 h-7 w-7 text-[#ffe5a4] drop-shadow-[0_2px_8px_rgba(232,200,114,0.45)]" />
          </motion.div>

          <p className="font-editorial mb-2.5 text-[11px] font-semibold text-[#ffe5a4]/90 uppercase">
            {ui.eyebrow(hostName)}
          </p>

          <h1 className="font-display mb-4 text-3xl font-semibold leading-snug text-[#e0e2ef] sm:text-[34px]">
            {welcomeTitle}
          </h1>

          {/* 精致渐变金线分隔 */}
          <div className="mx-auto mb-6 flex w-36 items-center justify-center gap-2">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#e8c872]/55" />
            <span className="text-[10px] text-[#e8c872]">✦</span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#e8c872]/55" />
          </div>

          {!opened ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-7">
              <p className="mx-auto max-w-xs text-sm leading-7 text-[#cfc5b3]">
                {ui.teaser(hostName)}
              </p>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleOpenLetter}
                className="inline-flex w-full items-center justify-center gap-2 rounded-[16px] bg-[#e8c872] px-6 py-4 text-base font-bold text-[#3d2f00] shadow-[0_12px_36px_rgba(232,200,114,0.32),inset_0_1px_0_rgba(255,255,255,0.58)] transition hover:bg-[#ffe5a4] cursor-pointer"
              >
                <Sparkles className="h-4.5 w-4.5" />
                {ui.openBtn}
              </motion.button>
            </motion.div>
          ) : (
            <motion.form
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <SpotlightPanel className="rounded-2xl border border-[#e8c872]/20 bg-[#121528]/70 p-5 text-left">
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
                className="inline-flex w-full items-center justify-center gap-2 rounded-[16px] bg-[#e8c872] px-6 py-3.5 text-base font-bold text-[#3d2f00] shadow-[0_10px_32px_rgba(232,200,114,0.3),inset_0_1px_0_rgba(255,255,255,0.58)] transition hover:bg-[#ffe5a4] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
              >
                <Sparkles className="h-4.5 w-4.5" />
                {ui.startBtn}
              </motion.button>
            </motion.form>
          )}
        </LuxuryGlassCard>
      </motion.div>
    </div>
  )
}
