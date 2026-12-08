// Engine musik & atmosfer bawah laut prosedural terinspirasi dari soundtrack Subnautica
// Memadukan stereo reverb algoritmik, stereo ping-pong delay, pad analog detuned dengan LFO,
// arpeggio kristal lembut, sub-bass, serta transisi bioma berdasarkan jarak/kedalaman.

const SHALLOW_CHORDS = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [146.83, 220.0, 261.63, 329.63], // Dm9
  [116.54, 174.61, 220.0, 293.66], // Bbmaj7
  [130.81, 196.0, 246.94, 293.66], // C6/9
]

const DEEP_CHORDS = [
  [130.81, 155.56, 196.0, 293.66], // Cm9
  [103.83, 155.56, 196.0, 246.94], // Abmaj7
  [87.31, 130.81, 174.61, 207.65], // Fm7
  [98.0, 146.83, 174.61, 233.08], // Gm7
]

function buildReverbImpulse(ctx, seconds = 3.4, decay = 2.6) {
  const rate = ctx.sampleRate
  const length = Math.floor(rate * seconds)
  const impulse = ctx.createBuffer(2, length, rate)
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch)
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay)
      data[i] = (Math.random() * 2 - 1) * env
    }
  }
  return impulse
}

class OceanAudio {
  constructor() {
    this.ctx = null
    this.master = null
    this.biomeFilter = null
    this.reverb = null
    this.delayL = null
    this.delayR = null
    this.padVoices = []
    this.subOsc = null
    this.running = false
    this.depth = 0
    this.step = 0
    this.arpTimer = null
    this.chordTimer = null
  }

  init() {
    if (this.ctx) return
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()
    this.ctx = ctx

    this.master = ctx.createGain()
    this.master.gain.value = 0.0001
    this.master.connect(ctx.destination)

    // Filter utama yang meredam suara seiring kedalaman
    this.biomeFilter = ctx.createBiquadFilter()
    this.biomeFilter.type = 'lowpass'
    this.biomeFilter.frequency.value = 1400
    this.biomeFilter.Q.value = 0.65

    // Reverb bawah laut panjang ala Subnautica
    this.reverb = ctx.createConvolver()
    this.reverb.buffer = buildReverbImpulse(ctx, 3.6, 2.5)
    const wetGain = ctx.createGain()
    wetGain.gain.value = 0.48
    const dryGain = ctx.createGain()
    dryGain.gain.value = 0.72

    this.biomeFilter.connect(dryGain)
    this.biomeFilter.connect(this.reverb)
    this.reverb.connect(wetGain)
    dryGain.connect(this.master)
    wetGain.connect(this.master)

    // Stereo ping-pong delay untuk arpeggio kristal
    this.delayL = ctx.createDelay(1.0)
    this.delayR = ctx.createDelay(1.0)
    this.delayL.delayTime.value = 0.375
    this.delayR.delayTime.value = 0.5
    const fbL = ctx.createGain()
    const fbR = ctx.createGain()
    fbL.gain.value = 0.36
    fbR.gain.value = 0.34
    const delayOut = ctx.createGain()
    delayOut.gain.value = 0.42

    this.delayL.connect(fbL)
    fbL.connect(this.delayR)
    this.delayR.connect(fbR)
    fbR.connect(this.delayL)
    this.delayL.connect(delayOut)
    this.delayR.connect(delayOut)
    delayOut.connect(this.reverb)
    delayOut.connect(dryGain)

    // 1. Lush Pad Synthesizer (4 suara x 2 oscillator detuned + LFO filter sweep)
    const padFilter = ctx.createBiquadFilter()
    padFilter.type = 'lowpass'
    padFilter.frequency.value = 540
    padFilter.Q.value = 1.4
    const padGain = ctx.createGain()
    padGain.gain.value = 0.16
    padFilter.connect(padGain)
    padGain.connect(this.biomeFilter)

    const lfo = ctx.createOscillator()
    const lfoGain = ctx.createGain()
    lfo.frequency.value = 0.08
    lfoGain.gain.value = 260
    lfo.connect(lfoGain)
    lfoGain.connect(padFilter.frequency)
    lfo.start()

    SHALLOW_CHORDS[0].forEach((freq) => {
      const oscA = ctx.createOscillator()
      const oscB = ctx.createOscillator()
      oscA.type = 'sawtooth'
      oscB.type = 'triangle'
      oscA.frequency.value = freq
      oscB.frequency.value = freq
      oscA.detune.value = -7
      oscB.detune.value = 7

      const vGain = ctx.createGain()
      vGain.gain.value = 0.18
      oscA.connect(vGain)
      oscB.connect(vGain)
      vGain.connect(padFilter)
      oscA.start()
      oscB.start()
      this.padVoices.push({ oscA, oscB })
    })

    // 2. Sub-bass hangat
    this.subOsc = ctx.createOscillator()
    this.subOsc.type = 'sine'
    this.subOsc.frequency.value = 43.65 // F1
    const subGain = ctx.createGain()
    subGain.gain.value = 0.18
    this.subOsc.connect(subGain)
    subGain.connect(this.master)
    this.subOsc.start()

    // 3. Desir arus air laut lembut
    const len = ctx.sampleRate * 3
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const ch = buf.getChannelData(0)
    let last = 0
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1
      ch[i] = (last + 0.018 * w) / 1.018
      last = ch[i]
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buf
    noise.loop = true
    const nFilter = ctx.createBiquadFilter()
    nFilter.type = 'bandpass'
    nFilter.frequency.value = 280
    nFilter.Q.value = 0.75
    const nGain = ctx.createGain()
    nGain.gain.value = 0.11
    noise.connect(nFilter)
    nFilter.connect(nGain)
    nGain.connect(this.biomeFilter)
    noise.start()
  }

  start() {
    if (this.running) return
    this.init()
    if (!this.ctx) return
    if (this.ctx.state === 'suspended') {
      this.ctx.resume()
    }

    const now = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setTargetAtTime(0.45, now, 1.1)
    this.running = true

    // Progresi akor pelan tiap 6.4 detik
    let chordIdx = 0
    this.chordTimer = window.setInterval(() => {
      if (!this.running || !this.ctx) return
      chordIdx = (chordIdx + 1) % SHALLOW_CHORDS.length
      const bank = this.depth > 0.45 ? DEEP_CHORDS : SHALLOW_CHORDS
      const chord = bank[chordIdx]
      const t = this.ctx.currentTime
      this.padVoices.forEach((v, i) => {
        const target = chord[i] || chord[0]
        v.oscA.frequency.setTargetAtTime(target, t, 1.4)
        v.oscB.frequency.setTargetAtTime(target, t, 1.4)
      })
      if (this.subOsc) {
        this.subOsc.frequency.setTargetAtTime(chord[0] * 0.25, t, 1.6)
      }
    }, 6400)

    // Arpeggio kristal lembut ala Subnautica (tiap 750ms)
    this.arpTimer = window.setInterval(() => {
      if (!this.running) return
      this.triggerPluck(chordIdx)
    }, 750)
  }

  triggerPluck(chordIdx) {
    if (!this.ctx || !this.delayL) return
    // Di zona dalam, nada lebih jarang dan sunyi
    if (this.depth > 0.55 && Math.random() > 0.55) return
    if (this.step % 4 === 3 && Math.random() > 0.5) {
      this.step++
      return
    }

    const bank = this.depth > 0.45 ? DEEP_CHORDS : SHALLOW_CHORDS
    const chord = bank[chordIdx % bank.length]
    const note = chord[this.step % chord.length] * (this.depth > 0.5 ? 1 : 2)
    this.step++

    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const sub = this.ctx.createOscillator()
    const g = this.ctx.createGain()

    osc.type = 'sine'
    sub.type = 'triangle'
    osc.frequency.setValueAtTime(note, now)
    sub.frequency.setValueAtTime(note * 2, now)

    const peak = this.depth > 0.55 ? 0.045 : 0.075
    g.gain.setValueAtTime(0.0001, now)
    g.gain.linearRampToValueAtTime(peak, now + 0.025)
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.8)

    const subMix = this.ctx.createGain()
    subMix.gain.value = 0.22

    osc.connect(g)
    sub.connect(subMix)
    subMix.connect(g)
    g.connect(this.step % 2 === 0 ? this.delayL : this.delayR)

    osc.start(now)
    sub.start(now)
    osc.stop(now + 1.9)
    sub.stop(now + 1.9)
  }

  stop() {
    if (!this.running || !this.ctx || !this.master) return
    const now = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setTargetAtTime(0.0001, now, 0.5)
    this.running = false
    if (this.arpTimer) {
      clearInterval(this.arpTimer)
      this.arpTimer = null
    }
    if (this.chordTimer) {
      clearInterval(this.chordTimer)
      this.chordTimer = null
    }
  }

  toggle() {
    if (this.running) {
      this.stop()
      return false
    }
    this.start()
    return true
  }

  setDepth(progress) {
    this.depth = progress
    if (!this.running || !this.biomeFilter || !this.ctx) return
    const freq = 1550 - progress * 1150
    this.biomeFilter.frequency.setTargetAtTime(Math.max(360, freq), this.ctx.currentTime, 0.3)
  }
}

export const oceanAudio = new OceanAudio()
