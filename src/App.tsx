import { Volume2, VolumeX } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ClimbStage } from './components/ClimbStage'
import { SnowCanvas } from './components/SnowCanvas'
import { SummitAndFinaleStage } from './components/SummitAndFinaleStage'
import { WelcomeEnvelope } from './components/WelcomeEnvelope'
import { christmasConfig } from './config/christmasConfig'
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
  const [stage, setStage] = useState<Stage>('welcome')
  const [guestName, setGuestName] = useState('')
  const [guestAnswers, setGuestAnswers] = useState<Record<string, string>>({})
  const [sharedWish, setSharedWish] = useState('')
  const [musicOn, setMusicOn] = useState(false)
  const [isSharedView, setIsSharedView] = useState(false)
  const [toParam, setToParam] = useState<string | null>(null)
  const [burstCount, setBurstCount] = useState(0)
  const [summitPhase, setSummitPhase] = useState<'summit' | 'santa-flying' | 'finale'>('summit')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const to = params.get('to')
    if (to) setToParam(to)

    const resToken = params.get('res')
    if (resToken) {
      const decoded = decodeShareState(resToken, christmasConfig.layers)
      if (decoded) {
        setGuestName(decoded.guestName)
        setGuestAnswers(decoded.answers)
        setSharedWish(decoded.guestWish)
        setIsSharedView(true)
        setStage('summit')
      }
    }
  }, [])

  const triggerBurst = useCallback(() => {
    setBurstCount((c) => c + 1)
  }, [])

  const handleToggleMusic = async () => {
    const playing = await audioManager.toggle(christmasConfig.bgmUrl)
    setMusicOn(Boolean(playing))
  }

  const handleStartClimb = async (name: string) => {
    setGuestName(name)
    setGuestAnswers({})
    setSharedWish('')
    setIsSharedView(false)
    setStage('climb')
    if (!musicOn) {
      const playing = await audioManager.start(christmasConfig.bgmUrl)
      setMusicOn(Boolean(playing))
    }
  }

  const handleCompleteClimb = (finalAnswers: Record<string, string>) => {
    setGuestAnswers(finalAnswers)
    setStage('summit')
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
  }

  const climbResult = useMemo(() => {
    if (stage !== 'summit') return null
    return buildClimbResult(
      christmasConfig.hostAnswers,
      guestAnswers,
      christmasConfig.layers,
    )
  }, [stage, guestAnswers])

  const livePalette: TreePalette = useMemo(() => {
    if (stage === 'summit' && climbResult) {
      return climbResult.palette
    }
    const firstChoice = christmasConfig.layers[0]?.options.find(
      (o) => o.id === guestAnswers[christmasConfig.layers[0].id],
    )
    return firstChoice?.paletteOverride ?? 'frost-silver'
  }, [stage, guestAnswers, climbResult])

  const easterEgg = useMemo(
    () => findEasterEgg(guestName, toParam, christmasConfig.easterEggs),
    [guestName, toParam],
  )

  const buildShareUrl = useCallback(
    (wish: string) => {
      if (typeof window === 'undefined' || !guestName) return ''
      const token = encodeShareState(guestName, guestAnswers, christmasConfig.layers, wish)
      const url = new URL(window.location.href)
      url.searchParams.delete('admin')
      url.searchParams.set('res', token)
      return url.toString()
    },
    [guestName, guestAnswers],
  )

  const pauseBgSnow = stage === 'summit' && summitPhase === 'finale'

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden">
      <SnowCanvas palette={livePalette} burstCount={burstCount} paused={pauseBgSnow} />

      {/* 右上角音乐开关 */}
      <button
        onClick={handleToggleMusic}
        aria-label={musicOn ? '关闭圣诞音乐' : '开启圣诞音乐'}
        className="fixed top-4 right-4 z-40 flex items-center gap-1.5 rounded-full border border-amber-200/25 bg-slate-900/70 px-3.5 py-2 text-xs text-amber-100 shadow-lg backdrop-blur-md transition hover:bg-slate-800 cursor-pointer"
      >
        {musicOn ? (
          <>
            <Volume2 className="h-4 w-4 text-amber-300" />
            <span className="hidden sm:inline">圣诞旋律播放中</span>
          </>
        ) : (
          <>
            <VolumeX className="h-4 w-4 text-slate-400" />
            <span className="hidden sm:inline">开启音乐</span>
          </>
        )}
      </button>

      {stage === 'welcome' && (
        <WelcomeEnvelope
          hostName={christmasConfig.hostName}
          welcomeTitle={christmasConfig.welcomeTitle}
          welcomeLetter={christmasConfig.welcomeLetter}
          initialName={easterEgg?.displayName ?? ''}
          onStart={handleStartClimb}
        />
      )}

      {stage === 'climb' && (
        <ClimbStage
          hostName={christmasConfig.hostName}
          guestName={guestName}
          layers={christmasConfig.layers}
          hostAnswers={christmasConfig.hostAnswers}
          onBurstParticle={triggerBurst}
          onAnswerSound={(matched) => audioManager.playBellChime(matched)}
          onComplete={handleCompleteClimb}
        />
      )}

      {stage === 'summit' && climbResult && (
        <SummitAndFinaleStage
          hostName={christmasConfig.hostName}
          guestName={guestName}
          hostWish={christmasConfig.hostWish}
          initialGuestWish={sharedWish}
          result={climbResult}
          defaultGiftMessage={christmasConfig.defaultGiftMessage}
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
