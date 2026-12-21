import { motion } from 'framer-motion'
import { MailOpen, Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { audioManager } from '../utils/audioManager'
import { LuxuryGlassCard, SpotlightPanel } from './LuxuryGlassCard'

interface WelcomeEnvelopeProps {
  hostName: string
  welcomeTitle: string
  welcomeLetter: string
  initialName?: string
  onStart: (guestName: string) => void
}

export function WelcomeEnvelope({
  hostName,
  welcomeTitle,
  welcomeLetter,
  initialName = '',
  onStart,
}: WelcomeEnvelopeProps) {
  const [name, setName] = useState(initialName)
  const [opened, setOpened] = useState(false)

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
    <div className="relative z-10 flex min-h-[100dvh] items-center justify-center px-4 py-10">
      {/* 卡片背后极柔和的圣诞金粉氛围光晕 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.14)_0%,rgba(244,114,182,0.08)_42%,transparent_72%)] blur-2xl"
      />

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
            <span className="absolute inset-0 rounded-full border border-dashed border-amber-300/35" />
            <span className="absolute inset-1.5 rounded-full border border-amber-200/30 bg-gradient-to-br from-rose-600/35 via-amber-500/25 to-amber-300/20 shadow-[0_0_28px_rgba(251,191,36,0.28),inset_0_1px_1px_rgba(255,255,255,0.35)]" />
            <MailOpen className="relative z-10 h-7 w-7 text-amber-200 drop-shadow-[0_2px_8px_rgba(251,191,36,0.45)]" />
          </motion.div>

          <p className="font-editorial mb-2.5 text-[11px] font-semibold text-amber-300/85 uppercase">
            From {hostName} · Winter 2026
          </p>

          <h1 className="font-display mb-4 text-3xl font-semibold leading-snug text-amber-50 sm:text-[34px]">
            {welcomeTitle}
          </h1>

          {/* 精致渐变金线分隔 */}
          <div className="mx-auto mb-6 flex w-36 items-center justify-center gap-2">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-amber-300/50" />
            <span className="text-[10px] text-amber-300/80">✦</span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-amber-300/50" />
          </div>

          {!opened ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-7">
              <p className="mx-auto max-w-xs text-sm leading-7 text-slate-300/90">
                {hostName} 在雪夜里为你封存了一封圣诞来信，轻启金色火漆，点亮只属于我们的流光圣诞树。
              </p>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleOpenLetter}
                className="inline-flex w-full items-center justify-center gap-2 rounded-[16px] bg-[#e8c872] px-6 py-4 text-base font-bold text-[#3d2f00] shadow-[0_12px_36px_rgba(232,200,114,0.32),inset_0_1px_0_rgba(255,255,255,0.58)] transition hover:bg-[#ffe5a4] cursor-pointer"
              >
                <Sparkles className="h-4.5 w-4.5" />
                轻启圣诞来信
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
              <SpotlightPanel className="rounded-2xl border border-amber-200/15 bg-slate-950/60 p-5 text-left">
                <p className="text-[13.5px] leading-7 text-amber-50/92">{welcomeLetter}</p>
              </SpotlightPanel>

              <div className="text-left">
                <label
                  htmlFor="guest-name"
                  className="mb-2 block text-xs font-medium tracking-wider text-amber-200/85"
                >
                  怎么称呼你？（将镌刻在你的圣诞树星光铭牌上）
                </label>
                <input
                  id="guest-name"
                  type="text"
                  maxLength={16}
                  required
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="输入你的名字或昵称..."
                  className="w-full rounded-2xl border border-amber-200/20 bg-slate-950/75 px-4 py-3.5 text-sm text-amber-50 placeholder-slate-400/80 shadow-inner outline-none transition focus:border-amber-300/75 focus:ring-2 focus:ring-amber-300/20"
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
                开始点亮我的圣诞树
              </motion.button>
            </motion.form>
          )}
        </LuxuryGlassCard>
      </motion.div>
    </div>
  )
}
