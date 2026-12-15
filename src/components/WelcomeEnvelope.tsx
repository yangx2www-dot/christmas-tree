import { motion } from 'framer-motion'
import { Gift, Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'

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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    onStart(trimmed)
  }

  return (
    <div className="relative z-10 flex min-h-[100dvh] items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="w-full max-w-md rounded-3xl border border-amber-200/20 bg-slate-900/65 p-7 text-center shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-9"
      >
        {/* 顶部悬浮礼盒徽章 */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-300/35 bg-gradient-to-br from-amber-400/25 to-rose-500/20 text-amber-200 shadow-inner"
        >
          <Gift className="h-8 w-8" />
        </motion.div>

        <p className="mb-2 text-xs font-medium tracking-[0.25em] text-amber-300/80 uppercase">
          From {hostName} · Merry Christmas
        </p>
        <h1 className="font-display mb-4 text-3xl font-bold tracking-wide text-amber-50 sm:text-4xl">
          {welcomeTitle}
        </h1>

        {!opened ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <p className="text-sm leading-relaxed text-slate-300/90">
              {hostName} 在雪夜里为你留了一封圣诞来信，点击拆开它，开启属于你们的圣诞树。
            </p>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setOpened(true)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-rose-300 px-6 py-3.5 text-base font-semibold text-slate-950 shadow-[0_8px_30px_rgba(251,191,36,0.35)] transition hover:brightness-105 cursor-pointer"
            >
              <Sparkles className="h-5 w-5" />
              拆开圣诞来信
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
            <div className="rounded-2xl border border-amber-200/15 bg-slate-950/50 p-4 text-left text-sm leading-relaxed text-amber-50/90">
              {welcomeLetter}
            </div>

            <div className="text-left">
              <label htmlFor="guest-name" className="mb-2 block text-xs font-medium tracking-wider text-amber-200/80">
                怎么称呼你？（将刻在你们的圣诞树铭牌上）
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
                className="w-full rounded-xl border border-amber-200/25 bg-slate-950/70 px-4 py-3 text-sm text-amber-50 placeholder-slate-400 outline-none transition focus:border-amber-300 focus:ring-2 focus:ring-amber-300/25"
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={!name.trim()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-300 px-6 py-3.5 text-base font-semibold text-slate-950 shadow-[0_8px_28px_rgba(251,191,36,0.3)] transition disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
            >
              <Sparkles className="h-5 w-5" />
              开始种下我的圣诞树
            </motion.button>
          </motion.form>
        )}
      </motion.div>
    </div>
  )
}
