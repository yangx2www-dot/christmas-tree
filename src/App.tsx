import { Globe, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SnowCanvas } from './components/SnowCanvas'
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

// 按需代码拆分：首屏欢迎信封完全不下载 Three.js (~650KB)，秒级首屏呈现；拆信时后台静默预加载 3D 引擎！
const loadClimbStage = () =>
  import('./components/ClimbStage').then((m) => ({ default: m.ClimbStage }))
const loadSummitStage = () =>
  import('./components/SummitAndFinaleStage').then((m) => ({ default: m.SummitAndFinaleStage }))

const ClimbStage = lazy(loadClimbStage)
const SummitAndFinaleStage = lazy(loadSummitStage)

type Stage = 'welcome' | 'climb' | 'summit'

const LAYER1_ORNAMENT_PREFETCH = [
  './ornaments/amber-lantern.webp',
  './ornaments/aurora-crystal.webp',
  './ornaments/pine-bell.webp',
  './ornaments/frosting-bauble.webp',
]

function StageLoadingFallback({ lang }: { lang: Language }) {
  return (
    <div className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center gap-3 px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#e8c872]/40 bg-[#121528]/80 shadow-[0_0_24px_rgba(232,200,114,0.3)]">
        <Sparkles className="h-5 w-5 animate-pulse text-[#ffe5a4]" />
      </div>
      <p className="text-xs tracking-[0.18em] text-[#ffe5a4]/90">
        {lang === 'en' ? 'ILLUMINATING 3D STARLIGHT TREE…' : '正在为你点亮 3D 星光圣诞树…'}
      </p>
    </div>
  )
}

export function App() {
  const [lang, setLang] = useState<Language>(() => getInitialLanguage())
  const siteConfig = useMemo(() => getLocalizedConfig(lang), [lang])
  const ui = useMemo(() => getUiCopy(lang), [lang])

  // 首次加载时同步解析分享参数（无额外 useEffect 重渲染，且消除 lint 警告）
  const initialShared = useMemo(() => {
    if (typeof window === 'undefined') {
      return { to: null as string | null, decoded: null }
    }
    const params = new URLSearchParams(window.location.search)
    const to = params.get('to')
    const resToken = params.get('res')
    const decoded = resToken ? decodeShareState(resToken, getLocalizedConfig(getInitialLanguage()).layers) : null
    return { to, decoded }
  }, [])

  const [stage, setStage] = useState<Stage>(() => (initialShared.decoded ? 'summit' : 'welcome'))
  const [guestName, setGuestName] = useState(() => initialShared.decoded?.guestName ?? '')
  const [guestAnswers, setGuestAnswers] = useState<Record<string, string>>(
    () => initialShared.decoded?.answers ?? {},
  )
  const [sharedWish, setSharedWish] = useState(() => initialShared.decoded?.guestWish ?? '')
  const [musicOn, setMusicOn] = useState(false)
  const [isSharedView, setIsSharedView] = useState(() => Boolean(initialShared.decoded))
  const [toParam] = useState<string | null>(() => initialShared.to)
  const [burstCount, setBurstCount] = useState(0)
  const [summitPhase, setSummitPhase] = useState<'summit' | 'santa-flying' | 'finale'>('summit')
  const prefetchedClimbRef = useRef(false)
  const prefetchedSummitRef = useRef(false)

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN'
    document.title =
      lang === 'en'
        ? 'Our Starlight Christmas Tree · Christmas Resonance'
        : '属于我们的星光圣诞树 · Christmas Resonance'
  }, [lang])

  // 首屏呈现后空闲时 / 拆信瞬间静默预热 3D 爬树引擎与第 1 层挂件，进入爬树阶段几乎零等待
  const prefetchClimbAssets = useCallback(() => {
    if (prefetchedClimbRef.current) return
    prefetchedClimbRef.current = true
    void loadClimbStage()
    LAYER1_ORNAMENT_PREFETCH.forEach((src) => {
      const img = new Image()
      img.decoding = 'async'
      img.src = src
    })
  }, [])

  const prefetchSummitAssets = useCallback(() => {
    if (prefetchedSummitRef.current) return
    prefetchedSummitRef.current = true
    void loadSummitStage()
  }, [])

  useEffect(() => {
    if (stage !== 'welcome') return
    const timer = window.setTimeout(prefetchClimbAssets, 1600)
    return () => window.clearTimeout(timer)
  }, [stage, prefetchClimbAssets])

  useEffect(() => {
    if (stage !== 'climb') return
    const timer = window.setTimeout(prefetchSummitAssets, 2000)
    return () => window.clearTimeout(timer)
  }, [stage, prefetchSummitAssets])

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
    prefetchClimbAssets()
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
          onOpenEnvelope={prefetchClimbAssets}
          onStart={handleStartClimb}
        />
      )}

      {stage === 'climb' && (
        <Suspense fallback={<StageLoadingFallback lang={lang} />}>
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
        </Suspense>
      )}

      {stage === 'summit' && climbResult && (
        <Suspense fallback={<StageLoadingFallback lang={lang} />}>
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
        </Suspense>
      )}
    </div>
  )
}

export default App
