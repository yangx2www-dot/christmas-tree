/**
 * 圣诞氛围音频管理器：
 * 1. 优先播放用户放到 public/music/christmas.mp3 的歌曲
 * 2. 若未提供 MP3，则使用 Web Audio API 演奏温柔的圣诞八音盒旋律
 * 3. 提供答题时的清脆铃铛反馈音效
 */
class ChristmasAudioManager {
  private ctx: AudioContext | null = null
  private audioEl: HTMLAudioElement | null = null
  private musicBoxTimer: number | null = null
  private isPlaying = false
  private usingMp3 = false
  private noteIndex = 0

  // 《We Wish You a Merry Christmas》八音盒音符频率 (Hz)
  private readonly melody: Array<{ freq: number; dur: number }> = [
    { freq: 392.0, dur: 420 }, // G4
    { freq: 523.25, dur: 420 }, // C5
    { freq: 523.25, dur: 210 },
    { freq: 587.33, dur: 210 }, // D5
    { freq: 523.25, dur: 210 },
    { freq: 493.88, dur: 210 }, // B4
    { freq: 440.0, dur: 420 }, // A4
    { freq: 440.0, dur: 420 },
    { freq: 440.0, dur: 420 },
    { freq: 587.33, dur: 420 }, // D5
    { freq: 587.33, dur: 210 },
    { freq: 659.25, dur: 210 }, // E5
    { freq: 587.33, dur: 210 },
    { freq: 523.25, dur: 210 }, // C5
    { freq: 493.88, dur: 420 }, // B4
    { freq: 392.0, dur: 420 }, // G4
    { freq: 392.0, dur: 420 },
    { freq: 659.25, dur: 420 }, // E5
    { freq: 659.25, dur: 210 },
    { freq: 698.46, dur: 210 }, // F5
    { freq: 659.25, dur: 210 },
    { freq: 587.33, dur: 210 }, // D5
    { freq: 523.25, dur: 420 }, // C5
    { freq: 440.0, dur: 420 }, // A4
    { freq: 392.0, dur: 210 }, // G4
    { freq: 392.0, dur: 210 },
    { freq: 440.0, dur: 420 }, // A4
    { freq: 587.33, dur: 420 }, // D5
    { freq: 493.88, dur: 420 }, // B4
    { freq: 523.25, dur: 840 }, // C5
  ]

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
      }
    }
    if (this.ctx?.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  private playTone(freq: number, durationMs: number, volume = 0.045, type: OscillatorType = 'sine') {
    const ctx = this.ensureContext()
    if (!ctx) return

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, ctx.currentTime)

    gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 0.025)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + durationMs / 1000 + 0.05)
  }

  private scheduleNextNote = () => {
    if (!this.isPlaying || this.usingMp3) return
    const note = this.melody[this.noteIndex % this.melody.length]
    this.playTone(note.freq, note.dur * 1.35, 0.032, 'triangle')
    // 叠加八度泛音增加八音盒质感
    this.playTone(note.freq * 2, note.dur * 0.9, 0.01, 'sine')
    this.noteIndex += 1
    this.musicBoxTimer = window.setTimeout(this.scheduleNextNote, note.dur)
  }

  async start(bgmUrl: string): Promise<boolean> {
    if (this.isPlaying) return true
    this.isPlaying = true
    this.ensureContext()

    try {
      const audio = new Audio(bgmUrl)
      audio.loop = true
      audio.volume = 0.38
      await audio.play()
      this.audioEl = audio
      this.usingMp3 = true
      return true
    } catch {
      // 未配置 MP3 文件或加载失败时，自动切换为内置八音盒旋律
      this.usingMp3 = false
      this.scheduleNextNote()
      return true
    }
  }

  stop() {
    this.isPlaying = false
    if (this.musicBoxTimer !== null) {
      clearTimeout(this.musicBoxTimer)
      this.musicBoxTimer = null
    }
    if (this.audioEl) {
      this.audioEl.pause()
      this.audioEl = null
    }
  }

  toggle(bgmUrl: string): Promise<boolean> | boolean {
    if (this.isPlaying) {
      this.stop()
      return false
    }
    return this.start(bgmUrl)
  }

  playBellChime(matched: boolean) {
    if (!this.isPlaying) return
    if (matched) {
      // 共鸣和弦铃声
      this.playTone(783.99, 320, 0.045, 'sine')
      setTimeout(() => this.playTone(1046.5, 450, 0.05, 'sine'), 90)
      setTimeout(() => this.playTone(1318.51, 550, 0.04, 'sine'), 180)
    } else {
      // 轻柔双音叮咚
      this.playTone(659.25, 260, 0.035, 'sine')
      setTimeout(() => this.playTone(880.0, 340, 0.03, 'sine'), 110)
    }
  }
}

export const audioManager = new ChristmasAudioManager()
