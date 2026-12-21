/**
 * 🎵 圣诞氛围立体声多声部音频引擎（Warm Celesta + Music Box + Cathedral Reverb）：
 * 1. 优先播放 public/music/christmas.mp3（如有）
 * 2. 内置双曲目循环演奏：《We Wish You a Merry Christmas》+《Silent Night 平安夜》
 *    采用「晶莹钢片琴旋律 + 温暖低音和弦铺底 + 立体声教堂混响 + 柔和低通滤波」，彻底告别单薄电子单音
 * 3. 提供拆信封竖琴滑音、答题铃铛、指尖拨动音符、星座星穹琶音、摇一摇庆典铃雨等细腻微音效
 */

interface PolyNote {
  /** 旋律主音 (Hz) */
  melody: number
  /** 时值 (ms) */
  dur: number
  /** 可选低音和弦根音/五音 (Hz) */
  harmony?: number[]
}

class ChristmasAudioManager {
  private ctx: AudioContext | null = null
  private dryBus: GainNode | null = null
  private reverbBus: ConvolverNode | null = null
  private audioEl: HTMLAudioElement | null = null
  private musicBoxTimer: number | null = null
  private isPlaying = false
  private usingMp3 = false
  private noteIndex = 0
  private lastTouchNoteAt = 0

  // 经典双曲目多声部圣诞编曲（C 大调，旋律 + 温暖钢琴和声织体）
  private readonly score: PolyNote[] = [
    // === 《We Wish You a Merry Christmas》温暖八音盒编曲 ===
    { melody: 392.0, dur: 440, harmony: [196.0] }, // G4
    { melody: 523.25, dur: 440, harmony: [130.81, 261.63, 329.63] }, // C5 (C major)
    { melody: 523.25, dur: 220 },
    { melody: 587.33, dur: 220 }, // D5
    { melody: 523.25, dur: 220 },
    { melody: 493.88, dur: 220 }, // B4
    { melody: 440.0, dur: 440, harmony: [174.61, 261.63, 349.23] }, // A4 (F major)
    { melody: 440.0, dur: 440 },
    { melody: 440.0, dur: 440, harmony: [146.83, 293.66] }, // D minor
    { melody: 587.33, dur: 440, harmony: [196.0, 293.66, 392.0] }, // D5 (G major)
    { melody: 587.33, dur: 220 },
    { melody: 659.25, dur: 220 }, // E5
    { melody: 587.33, dur: 220 },
    { melody: 523.25, dur: 220 }, // C5
    { melody: 493.88, dur: 440, harmony: [164.81, 246.94, 329.63] }, // B4 (Em)
    { melody: 392.0, dur: 440 },
    { melody: 392.0, dur: 440, harmony: [196.0, 293.66] },
    { melody: 659.25, dur: 440, harmony: [130.81, 261.63, 329.63] }, // E5 (C)
    { melody: 659.25, dur: 220 },
    { melody: 698.46, dur: 220 }, // F5
    { melody: 659.25, dur: 220 },
    { melody: 587.33, dur: 220 }, // D5
    { melody: 523.25, dur: 440, harmony: [174.61, 261.63, 349.23] }, // C5 (F)
    { melody: 440.0, dur: 440 },
    { melody: 392.0, dur: 220, harmony: [196.0] },
    { melody: 392.0, dur: 220 },
    { melody: 440.0, dur: 440, harmony: [174.61, 261.63] }, // F
    { melody: 587.33, dur: 440, harmony: [196.0, 293.66] }, // G
    { melody: 493.88, dur: 440, harmony: [196.0, 246.94] }, // G
    { melody: 523.25, dur: 960, harmony: [130.81, 261.63, 329.63, 392.0] }, // C5 完满收束

    // === 《Silent Night 平安夜》温柔圆舞曲间奏 ===
    { melody: 392.0, dur: 660, harmony: [130.81, 196.0, 329.63] }, // G4
    { melody: 440.0, dur: 220 }, // A4
    { melody: 392.0, dur: 440 }, // G4
    { melody: 329.63, dur: 1050, harmony: [130.81, 261.63] }, // E4
    { melody: 392.0, dur: 660, harmony: [130.81, 196.0, 329.63] }, // G4
    { melody: 440.0, dur: 220 }, // A4
    { melody: 392.0, dur: 440 }, // G4
    { melody: 329.63, dur: 1050, harmony: [130.81, 261.63] }, // E4
    { melody: 587.33, dur: 760, harmony: [196.0, 293.66, 392.0] }, // D5 (G7)
    { melody: 587.33, dur: 380 }, // D5
    { melody: 493.88, dur: 1050, harmony: [196.0, 293.66, 349.23] }, // B4
    { melody: 523.25, dur: 760, harmony: [130.81, 261.63, 329.63] }, // C5 (C)
    { melody: 523.25, dur: 380 }, // C5
    { melody: 392.0, dur: 1120, harmony: [130.81, 196.0, 261.63] }, // G4
  ]

  // 梦幻圣诞五声音阶（钢片琴交互音色）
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

  /** 生成柔和温暖的立体声雪夜大厅混响脉冲响应 */
  private createReverbImpulse(ctx: AudioContext, duration = 2.3, decay = 2.8): AudioBuffer {
    const sampleRate = ctx.sampleRate
    const length = Math.floor(sampleRate * duration)
    const impulse = ctx.createBuffer(2, length, sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch)
      for (let i = 0; i < length; i++) {
        const t = i / length
        const env = Math.pow(1 - t, decay)
        // 平滑衰减白噪，模拟温暖木质音乐厅空气感
        data[i] = (Math.random() * 2 - 1) * env * 0.55
      }
    }
    return impulse
  }

  private ensureAudioGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return null
      const ctx = new AudioCtx()
      this.ctx = ctx

      // 主总线 + 柔和温暖低通滤波（去除刺耳高频毛刺）
      const master = ctx.createGain()
      master.gain.value = 0.85

      const warmFilter = ctx.createBiquadFilter()
      warmFilter.type = 'lowpass'
      warmFilter.frequency.value = 3600
      warmFilter.Q.value = 0.65

      master.connect(warmFilter)
      warmFilter.connect(ctx.destination)

      // 干声通道
      const dry = ctx.createGain()
      dry.gain.value = 0.72
      dry.connect(master)
      this.dryBus = dry

      // 湿声教堂混响通道
      const convolver = ctx.createConvolver()
      convolver.buffer = this.createReverbImpulse(ctx, 2.2, 2.9)
      const wet = ctx.createGain()
      wet.gain.value = 0.36
      convolver.connect(wet)
      wet.connect(master)
      this.reverbBus = convolver
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  /** 在微信 / iOS 首次用户手势中安全解锁音频上下文 */
  unlock() {
    this.ensureAudioGraph()
  }

  /**
   * 演奏一颗温暖晶莹的钢片琴 / 音乐盒音符（含柔和击弦泛音 + 立体声混响）
   */
  private playCelestaVoice(
    freq: number,
    durationMs: number,
    volume = 0.055,
    delaySec = 0,
    isPad = false,
  ) {
    const ctx = this.ensureAudioGraph()
    if (!ctx || !this.dryBus || !this.reverbBus) return

    const startTime = ctx.currentTime + delaySec
    const durSec = Math.max(0.18, durationMs / 1000)

    const voiceGain = ctx.createGain()
    voiceGain.gain.setValueAtTime(0.0001, startTime)
    voiceGain.gain.linearRampToValueAtTime(volume, startTime + (isPad ? 0.14 : 0.016))
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec)

    voiceGain.connect(this.dryBus)
    voiceGain.connect(this.reverbBus)

    // 基频：纯净温暖正弦波
    const osc1 = ctx.createOscillator()
    osc1.type = 'sine'
    osc1.frequency.setValueAtTime(freq, startTime)
    osc1.connect(voiceGain)
    osc1.start(startTime)
    osc1.stop(startTime + durSec + 0.05)

    if (!isPad) {
      // 八度晶莹泛音（模拟音乐盒金属音片与钢片琴钟声光泽）
      const osc2 = ctx.createOscillator()
      const overtoneGain = ctx.createGain()
      osc2.type = 'triangle'
      osc2.frequency.setValueAtTime(freq * 2, startTime)
      overtoneGain.gain.setValueAtTime(0.0001, startTime)
      overtoneGain.gain.linearRampToValueAtTime(volume * 0.24, startTime + 0.01)
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec * 0.55)
      osc2.connect(overtoneGain)
      overtoneGain.connect(this.dryBus)
      overtoneGain.connect(this.reverbBus)
      osc2.start(startTime)
      osc2.stop(startTime + durSec * 0.6)

      // 极轻高八度亮晶瞬态（模拟轻敲水晶的质感）
      const osc3 = ctx.createOscillator()
      const pingGain = ctx.createGain()
      osc3.type = 'sine'
      osc3.frequency.setValueAtTime(freq * 3, startTime)
      pingGain.gain.setValueAtTime(0.0001, startTime)
      pingGain.gain.linearRampToValueAtTime(volume * 0.07, startTime + 0.006)
      pingGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.14)
      osc3.connect(pingGain)
      pingGain.connect(this.reverbBus)
      osc3.start(startTime)
      osc3.stop(startTime + 0.16)
    } else {
      // 温暖柔焦双音微失谐铺底（像轻柔弦乐垫音）
      const oscPad = ctx.createOscillator()
      oscPad.type = 'triangle'
      oscPad.frequency.setValueAtTime(freq * 1.0025, startTime)
      const padSubGain = ctx.createGain()
      padSubGain.gain.value = 0.28
      oscPad.connect(padSubGain)
      padSubGain.connect(voiceGain)
      oscPad.start(startTime)
      oscPad.stop(startTime + durSec + 0.05)
    }
  }

  private scheduleNextNote = () => {
    if (!this.isPlaying || this.usingMp3) return
    const step = this.score[this.noteIndex % this.score.length]

    // 主旋律：清透温润钢片琴
    this.playCelestaVoice(step.melody, step.dur * 1.9, 0.052, 0, false)

    // 低音温暖和弦垫音（错峰柔和铺入，丰富空间立体感）
    if (step.harmony && step.harmony.length > 0) {
      step.harmony.forEach((hf, idx) => {
        this.playCelestaVoice(hf, step.dur * 3.1, 0.022, idx * 0.032, true)
      })
    }

    this.noteIndex += 1
    this.musicBoxTimer = window.setTimeout(this.scheduleNextNote, step.dur)
  }

  async start(bgmUrl: string): Promise<boolean> {
    if (this.isPlaying) return true
    this.isPlaying = true
    this.ensureAudioGraph()

    try {
      const audio = new Audio(bgmUrl)
      audio.loop = true
      audio.volume = 0.38
      await audio.play()
      this.audioEl = audio
      this.usingMp3 = true
      return true
    } catch {
      // 未配置 MP3 文件或加载失败时，使用温暖多声部钢片琴圣诞混响乐章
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

  /** 拆开火漆圣诞信封时的温柔竖琴滑音 */
  playEnvelopeOpen() {
    const harp = [392.0, 493.88, 587.33, 783.99, 987.77]
    harp.forEach((f, i) => {
      this.playCelestaVoice(f, 750, 0.038, i * 0.055, false)
    })
  }

  playBellChime(matched: boolean) {
    if (!this.isPlaying) return
    if (matched) {
      this.playCelestaVoice(783.99, 620, 0.05, 0, false)
      this.playCelestaVoice(987.77, 680, 0.048, 0.08, false)
      this.playCelestaVoice(1318.51, 880, 0.052, 0.16, false)
    } else {
      this.playCelestaVoice(659.25, 480, 0.042, 0, false)
      this.playCelestaVoice(880.0, 580, 0.038, 0.1, false)
    }
  }

  /** 指尖触碰/滑过圣诞树时演奏晶莹的钢片琴音符 */
  playTouchNote(normalizedHeight: number, isTap = false) {
    const now = performance.now()
    if (!isTap && now - this.lastTouchNoteAt < 130) return
    this.lastTouchNoteAt = now

    const clamped = Math.max(0, Math.min(0.999, normalizedHeight))
    const idx = Math.floor(clamped * this.celestaScale.length)
    const freq = this.celestaScale[idx] ?? 783.99

    this.playCelestaVoice(freq, isTap ? 820 : 480, isTap ? 0.055 : 0.028, 0, false)
    if (isTap) {
      const harmony = this.celestaScale[Math.min(this.celestaScale.length - 1, idx + 2)]
      this.playCelestaVoice(harmony, 740, 0.032, 0.06, false)
    }
  }

  /** 十二星座展开 / 聚拢成树时的星河流光琶音 */
  playNebulaSweep(exploding: boolean) {
    const notes = exploding
      ? [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]
      : [1567.98, 1318.51, 1046.5, 783.99, 659.25, 523.25, 392.0]
    notes.forEach((f, i) => {
      this.playCelestaVoice(f, 820, 0.04, i * 0.06, false)
    })
  }

  /** 摇一摇 / 极光浪潮庆典时的梦幻铃铛雨 */
  playCelebrationChime() {
    const chord = [523.25, 783.99, 987.77, 1174.66, 1567.98, 1318.51, 1760.0]
    chord.forEach((f, i) => {
      this.playCelestaVoice(f, 920, 0.044, i * 0.065, false)
    })
  }

  /** 点击点亮好友愿望星的暖心和弦 */
  playStarLightUp() {
    this.playCelestaVoice(880.0, 560, 0.045, 0, false)
    this.playCelestaVoice(1108.73, 680, 0.042, 0.075, false)
    this.playCelestaVoice(1318.51, 860, 0.048, 0.15, false)
  }
}

export const audioManager = new ChristmasAudioManager()
