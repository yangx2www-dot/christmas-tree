import { Globe, Volume2, VolumeX } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ClimbStage } from './components/ClimbStage'
import { SnowCanvas } from './components/SnowCanvas'
import { SummitAndFinaleStage } from './components/SummitAndFinaleStage'
import { WelcomeEnvelope } from './components/WelcomeEnvelope'
import {
  getInitialLanguage,
  getLocalizedConfig,
  getUiCopy,
  saveLanguage,
} from './i18n/translations'
import type { Language } from './i18n/translations'
import type { TreePalette } from './types/christmas'
import { audioManager } from './utils/audioManager'
import {
  buildClimbResult,
  decodeShareState,
  encodeShareState,
  findEasterEgg,
} from './utils/treeGenerator'

type Stage = 'welcome' | 'climb' | 'summit'

export function App() {
  const [lang, setLang] = useState<Language>(() => getInitialLanguage())
  const [stage, setStage] = useState<Stage>('welcome')
  const [guestName, setGuestName] = useState('')
  const [guestAnswers, setGuestAnswers] = useState<Record<string, string>>({})
  const [sharedWish, setSharedWish] = useState('')
  const [musicOn, setMusicOn] = useState(false)
  const [isSharedView, setIsSharedView] = useState(false)
  const [toParam, setToParam] = useState<string | null>(null)
  const [burstCount, setBurstCount] = useState(0)
  const [summitPhase, setSummitPhase] = useState<'summit' | 'santa-flying' | 'finale'>('summit')

  const siteConfig = useMemo(() => getLocalizedConfig(lang), [lang])
  const ui = useMemo(() => getUiCopy(lang), [lang])

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN'
    document.title =
      lang === 'en'
        ? 'Our Starlight Christmas Tree · Christmas Resonance'
        : '属于我们的星光圣诞树 · Christmas Resonance'
  }, [lang])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const to = params.get('to')
    if (to) setToParam(to)

    const resToken = params.get('res')
    if (resToken) {
      const decoded = decodeShareState(resToken, siteConfig.layers)
      if (decoded) {
        setGuestName(decoded.guestName)
        setGuestAnswers(decoded.answers)
        setSharedWish(decoded.guestWish)
        setIsSharedView(true)
        setStage('summit')
      }
    }
    // 仅在首次进入页面时解析分享链接参数
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleToggleLang = () => {
    const next: Language = lang === 'zh' ? 'en' : 'zh'
    setLang(next)
    saveLanguage(next)
  }

  const triggerBurst = useCallback(() => {
    setBurstCount((c) => c + 1)
  }, [])

  const handleToggleMusic = async () => {
    const playing = await audioManager.toggle(siteConfig.bgmUrl)
    setMusicOn(Boolean(playing))
  }

  const handleStartClimb = async (name: string) => {
    setGuestName(name)
    setGuestAnswers({})
    setSharedWish('')
    setIsSharedView(false)
    setStage('climb')
    if (!musicOn) {
      const playing = await audioManager.start(siteConfig.bgmUrl)
      setMusicOn(Boolean(playing))
    }
  }

  const handleCompleteClimb = (finalAnswers: Record<string, string>) => {
    setGuestAnswers(finalAnswers)
    setStage('summit')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleReplay = () => {
    if (window.location.search) {
      const params = new URLSearchParams(window.location.search)
      params.delete('res')
      const nextSearch = params.toString()
      window.history.replaceState(
        {},
        '',
        nextSearch ? `${window.location.pathname}?${nextSearch}` : window.location.pathname,
      )
    }
    setGuestAnswers({})
    setSharedWish('')
    setIsSharedView(false)
    setSummitPhase('summit')
    setStage('welcome')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const climbResult = useMemo(() => {
    if (stage !== 'summit') return null
    return buildClimbResult(siteConfig.hostAnswers, guestAnswers, siteConfig.layers, lang)
  }, [stage, guestAnswers, siteConfig, lang])

  const livePalette: TreePalette = useMemo(() => {
    if (stage === 'summit' && climbResult) {
      return climbResult.palette
    }
    const firstChoice = siteConfig.layers[0]?.options.find(
      (o) => o.id === guestAnswers[siteConfig.layers[0].id],
    )
    return firstChoice?.paletteOverride ?? 'frost-silver'
  }, [stage, guestAnswers, climbResult, siteConfig])

  const easterEgg = useMemo(
    () => findEasterEgg(guestName, toParam, siteConfig.easterEggs),
    [guestName, toParam, siteConfig.easterEggs],
  )

  const buildShareUrl = useCallback(
    (wish: string) => {
      if (typeof window === 'undefined' || !guestName) return ''
      const token = encodeShareState(guestName, guestAnswers, siteConfig.layers, wish)
      const url = new URL(window.location.href)
      url.searchParams.delete('admin')
      url.searchParams.set('res', token)
      if (lang === 'en') {
        url.searchParams.set('lang', 'en')
      } else {
        url.searchParams.delete('lang')
      }
      return url.toString()
    },
    [guestName, guestAnswers, siteConfig.layers, lang],
  )

  const pauseBgSnow = stage === 'summit' && summitPhase === 'finale'

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden">
      <SnowCanvas palette={livePalette} burstCount={burstCount} paused={pauseBgSnow} />

      {/* 右上角悬浮控制组：中英文切换 + 圣诞音乐开关 */}
      <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
        <button
          type="button"
          onClick={handleToggleLang}
          aria-label={lang === 'zh' ? 'Switch to English' : '切换为中文'}
          className="flex items-center gap-1.5 rounded-full border border-[#e8c872]/30 bg-[#121528]/80 px-3 py-2 text-xs font-medium text-[#ffe5a4] shadow-lg backdrop-blur-md transition hover:border-[#e8c872]/60 hover:bg-[#1c2038] cursor-pointer"
        >
          <Globe className="h-3.5 w-3.5 text-[#e8c872]" />
          <span>{lang === 'zh' ? 'EN' : '中文'}</span>
        </button>

        <button
          type="button"
          onClick={handleToggleMusic}
          aria-label={musicOn ? ui.musicAriaOn : ui.musicAriaOff}
          className="flex items-center gap-1.5 rounded-full border border-[#e8c872]/30 bg-[#121528]/80 px-3.5 py-2 text-xs text-[#ffe5a4] shadow-lg backdrop-blur-md transition hover:border-[#e8c872]/60 hover:bg-[#1c2038] cursor-pointer"
        >
          {musicOn ? (
            <>
              <Volume2 className="h-4 w-4 text-[#e8c872]" />
              <span className="hidden sm:inline">{ui.musicOnLabel}</span>
            </>
          ) : (
            <>
              <VolumeX className="h-4 w-4 text-slate-400" />
              <span className="hidden sm:inline">{ui.musicOffLabel}</span>
            </>
          )}
        </button>
      </div>

      {stage === 'welcome' && (
        <WelcomeEnvelope
          lang={lang}
          hostName={siteConfig.hostName}
          welcomeTitle={siteConfig.welcomeTitle}
          welcomeLetter={siteConfig.welcomeLetter}
          initialName={easterEgg?.displayName ?? ''}
          onStart={handleStartClimb}
        />
      )}

      {stage === 'climb' && (
        <ClimbStage
          lang={lang}
          hostName={siteConfig.hostName}
          guestName={guestName}
          layers={siteConfig.layers}
          hostAnswers={siteConfig.hostAnswers}
          onBurstParticle={triggerBurst}
          onAnswerSound={(matched) => audioManager.playBellChime(matched)}
          onComplete={handleCompleteClimb}
        />
      )}

      {stage === 'summit' && climbResult && (
        <SummitAndFinaleStage
          lang={lang}
          hostName={siteConfig.hostName}
          guestName={guestName}
          hostWish={siteConfig.hostWish}
          initialGuestWish={sharedWish}
          result={climbResult}
          defaultGiftMessage={siteConfig.defaultGiftMessage}
          easterEgg={easterEgg}
          buildShareUrl={buildShareUrl}
          isSharedView={isSharedView}
          onBurstParticle={triggerBurst}
          onSummonSantaSound={() => audioManager.playBellChime(true)}
          onReplay={handleReplay}
          onPhaseChange={setSummitPhase}
        />
      )}
    </div>
  )
}

export default App
