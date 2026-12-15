/**
 * 圣诞氛围音频管理器：
 * 1. 优先播放用户放到 public/music/christmas.mp3 的歌曲
 * 2. 若未提供 MP3，则使用 Web Audio API 演奏温柔的圣诞八音盒旋律
 * 3. 提供答题铃铛、指尖拨动星尘音符、星云炸裂琶音、暴雪摇一摇铃声反馈
 */
class ChristmasAudioManager {
  private ctx: AudioContext | null = null
  private audioEl: HTMLAudioElement | null = null
  private musicBoxTimer: number | null = null
  private isPlaying = false
  private usingMp3 = false
  private noteIndex = 0
  private lastTouchNoteAt = 0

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

  // 梦幻圣诞五声音阶（无论怎么随手滑动都和谐悦耳）
  private readonly celestaScale: number[] = [
    523.25, // C5
    587.33, // D5
    659.25, // E5
    783.99, // G5
    880.0, // A5
    1046.5, // C6
    1174.66, // D6
    1318.51, // E6
    1567.98, // G6
  ]

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
      }
    }
    if (this.ctx?.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  /** 在微信 / iOS 首次用户手势中安全解锁音频上下文 */
  unlock() {
    this.ensureContext()
  }

  private playTone(
    freq: number,
    durationMs: number,
    volume = 0.045,
    type: OscillatorType = 'sine',
    delaySec = 0,
  ) {
    const ctx = this.ensureContext()
    if (!ctx) return

    const startTime = ctx.currentTime + delaySec
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, startTime)

    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.018)
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationMs / 1000)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(startTime)
    osc.stop(startTime + durationMs / 1000 + 0.06)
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
      this.playTone(783.99, 320, 0.045, 'sine', 0)
      this.playTone(1046.5, 450, 0.05, 'sine', 0.09)
      this.playTone(1318.51, 550, 0.04, 'sine', 0.18)
    } else {
      this.playTone(659.25, 260, 0.035, 'sine', 0)
      this.playTone(880.0, 340, 0.03, 'sine', 0.11)
    }
  }

  /**
   * 指尖触碰/滑过圣诞树时演奏晶莹的八音盒钢片琴音符
   * @param normalizedHeight 0(树底) ~ 1(树顶)
   * @param isTap 是否为主动点击（点击声音略响且带和弦）
   */
  playTouchNote(normalizedHeight: number, isTap = false) {
    const now = performance.now()
    if (!isTap && now - this.lastTouchNoteAt < 125) return
    this.lastTouchNoteAt = now

    const clamped = Math.max(0, Math.min(0.999, normalizedHeight))
    const idx = Math.floor(clamped * this.celestaScale.length)
    const freq = this.celestaScale[idx] ?? 783.99

    this.playTone(freq, isTap ? 520 : 320, isTap ? 0.048 : 0.026, 'sine', 0)
    this.playTone(freq * 2, isTap ? 300 : 180, isTap ? 0.015 : 0.008, 'triangle', 0.01)
    if (isTap) {
      const harmony = this.celestaScale[Math.min(this.celestaScale.length - 1, idx + 2)]
      this.playTone(harmony, 460, 0.024, 'sine', 0.055)
    }
  }

  /** 星云炸裂 / 聚拢成树时的流光琶音 */
  playNebulaSweep(exploding: boolean) {
    const notes = exploding
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]
      : [1567.98, 1318.51, 1046.5, 783.99, 659.25, 523.25]
    notes.forEach((f, i) => {
      this.playTone(f, 460, 0.032, 'sine', i * 0.055)
      this.playTone(f * 1.5, 280, 0.01, 'triangle', i * 0.055 + 0.02)
    })
  }

  /** 摇一摇 / 暴雪烟花彩蛋时的清脆圣诞铃铛雨 */
  playCelebrationChime() {
    const chord = [783.99, 987.77, 1174.66, 1567.98, 1318.51, 1760.0]
    chord.forEach((f, i) => {
      this.playTone(f, 520, 0.036, 'sine', i * 0.06)
      this.playTone(f * 2, 240, 0.012, 'triangle', i * 0.06 + 0.02)
    })
  }

  /** 点击点亮好友愿望星的暖心和弦 */
  playStarLightUp() {
    this.playTone(880.0, 280, 0.04, 'sine', 0)
    this.playTone(1108.73, 360, 0.038, 'sine', 0.07)
    this.playTone(1318.51, 520, 0.042, 'sine', 0.14)
  }
}

export const audioManager = new ChristmasAudioManager()
