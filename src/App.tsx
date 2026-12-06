import { Volume2, VolumeX } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { QuizStage } from './components/QuizStage'
import { ResonanceStage } from './components/ResonanceStage'
import { SnowCanvas } from './components/SnowCanvas'
import { WelcomeEnvelope } from './components/WelcomeEnvelope'
import { christmasConfig } from './config/christmasConfig'
import type { SkyTheme } from './types/christmas'
import { audioManager } from './utils/audioManager'
import {
  buildResonanceResult,
  decodeShareState,
  encodeShareState,
  findEasterEgg,
  generateTreeAppearance,
} from './utils/treeGenerator'

type Stage = 'welcome' | 'quiz' | 'result'

export function App() {
  const [stage, setStage] = useState<Stage>('welcome')
  const [guestName, setGuestName] = useState('')
  const [guestAnswers, setGuestAnswers] = useState<Record<string, string>>({})
  const [musicOn, setMusicOn] = useState(false)
  const [isSharedView, setIsSharedView] = useState(false)
  const [toParam, setToParam] = useState<string | null>(null)

  // 解析 URL 参数：?res= 还原共同树；?to= 触发特定亲友彩蛋
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const to = params.get('to')
    if (to) setToParam(to)

    const resToken = params.get('res')
    if (resToken) {
      const decoded = decodeShareState(resToken, christmasConfig.questions)
      if (decoded) {
        setGuestName(decoded.guestName)
        setGuestAnswers(decoded.answers)
        setIsSharedView(true)
        setStage('result')
      }
    }
  }, [])

  const handleToggleMusic = async () => {
    const playing = await audioManager.toggle(christmasConfig.bgmUrl)
    setMusicOn(Boolean(playing))
  }

  const handleStartQuiz = async (name: string) => {
    setGuestName(name)
    setGuestAnswers({})
    setIsSharedView(false)
    setStage('quiz')
    // 用户首次点击交互时自动轻柔开启圣诞音乐
    if (!musicOn) {
      const playing = await audioManager.start(christmasConfig.bgmUrl)
      setMusicOn(Boolean(playing))
    }
  }

  const handleCompleteQuiz = (finalAnswers: Record<string, string>) => {
    setGuestAnswers(finalAnswers)
    setStage('result')
  }

  const handleReplay = () => {
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname)
    }
    setGuestAnswers({})
    setIsSharedView(false)
    setStage('welcome')
  }

  const resonanceResult = useMemo(() => {
    if (stage !== 'result') return null
    return buildResonanceResult(
      christmasConfig.hostName,
      guestName || '朋友',
      christmasConfig.hostAnswers,
      guestAnswers,
      christmasConfig.questions,
    )
  }, [stage, guestName, guestAnswers])

  const skyTheme: SkyTheme = useMemo(() => {
    if (stage === 'result' && resonanceResult) {
      return resonanceResult.mergedTree.skyTheme
    }
    if (stage === 'quiz' && Object.keys(guestAnswers).length > 0) {
      return generateTreeAppearance(guestAnswers, christmasConfig.questions).skyTheme
    }
    return 'silent-midnight'
  }, [stage, guestAnswers, resonanceResult])

  const easterEgg = useMemo(
    () => findEasterEgg(guestName, toParam, christmasConfig.easterEggs),
    [guestName, toParam],
  )

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined' || !guestName) return ''
    const token = encodeShareState(guestName, guestAnswers, christmasConfig.questions)
    const url = new URL(window.location.href)
    url.searchParams.set('res', token)
    return url.toString()
  }, [guestName, guestAnswers])

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <SnowCanvas skyTheme={skyTheme} />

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
          onStart={handleStartQuiz}
        />
      )}

      {stage === 'quiz' && (
        <QuizStage
          hostName={christmasConfig.hostName}
          guestName={guestName}
          questions={christmasConfig.questions}
          hostAnswers={christmasConfig.hostAnswers}
          onAnswerSound={(matched) => audioManager.playBellChime(matched)}
          onComplete={handleCompleteQuiz}
        />
      )}

      {stage === 'result' && resonanceResult && (
        <ResonanceStage
          hostName={christmasConfig.hostName}
          guestName={guestName}
          result={resonanceResult}
          defaultGiftMessage={christmasConfig.defaultGiftMessage}
          easterEgg={easterEgg}
          shareUrl={shareUrl}
          isSharedView={isSharedView}
          onReplay={handleReplay}
        />
      )}
    </div>
  )
}

export default App
