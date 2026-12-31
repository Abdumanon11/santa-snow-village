// Все звуки синтезируются Web Audio API: внешние файлы не нужны.
let ctx, master, sfxBus, musicBus, noise, windGain, engine, engineGain
let musicTimer, ambientTimer, nextNote = 0, step = 0
let vol = { music: 0.4, sfx: 0.7 }

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return }
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  ctx = new AC()
  master = ctx.createGain(); master.connect(ctx.destination)
  sfxBus = ctx.createGain(); sfxBus.connect(master)
  musicBus = ctx.createGain(); musicBus.connect(master)
  noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
  const d = noise.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  // ветер
  const wind = ctx.createBufferSource(); wind.buffer = noise; wind.loop = true
  const lp = ctx.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = 380; lp.Q.value = 0.7
  windGain = ctx.createGain(); windGain.gain.value = 0.09
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.11
  const lfoAmp = ctx.createGain(); lfoAmp.gain.value = 180
  lfo.connect(lfoAmp).connect(lp.frequency)
  wind.connect(lp).connect(windGain).connect(sfxBus)
  wind.start(); lfo.start()
  // двигатель машины
  engine = ctx.createOscillator(); engine.type = 'sawtooth'; engine.frequency.value = 50
  const ef = ctx.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 320
  engineGain = ctx.createGain(); engineGain.gain.value = 0
  engine.connect(ef).connect(engineGain).connect(sfxBus); engine.start()
  setVolumes(vol)
  nextNote = ctx.currentTime + 0.2
  musicTimer = setInterval(scheduleMusic, 100)
  ambientTimer = setInterval(() => { if (Math.random() < 0.35) sleighBells(0.035) }, 3500)
}
export function setVolumes(v) {
  vol = v
  if (!ctx) return
  sfxBus.gain.value = v.sfx
  musicBus.gain.value = v.music
}
export function suspendAudio(hidden) { if (ctx) hidden ? ctx.suspend() : ctx.resume() }

function tone(freq, at, dur, gain, type = 'sine', bus = sfxBus) {
  const o = ctx.createOscillator(), g = ctx.createGain()
  o.type = type; o.frequency.value = freq
  g.gain.setValueAtTime(0, at)
  g.gain.linearRampToValueAtTime(gain, at + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  o.connect(g).connect(bus); o.start(at); o.stop(at + dur + 0.05)
}
function hiss(at, dur, freq, gain, type = 'bandpass') {
  const s = ctx.createBufferSource(); s.buffer = noise
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq
  const g = ctx.createGain()
  g.gain.setValueAtTime(gain, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  s.connect(f).connect(g).connect(sfxBus); s.start(at, Math.random() * 2, dur + 0.05)
}
function sleighBells(g = 0.09) {
  if (!ctx) return
  const t = ctx.currentTime
  for (let i = 0; i < 5; i++) { tone(2350 + Math.random() * 250, t + i * 0.09, 0.14, g); tone(3720, t + i * 0.09, 0.08, g * 0.5) }
}

// собственная праздничная мелодия (пентатоника) + мягкий бас
const MELODY = [76, 0, 79, 81, 79, 0, 76, 74, 72, 0, 74, 76, 74, 0, 0, 0, 76, 0, 79, 81, 84, 0, 81, 79, 81, 79, 76, 74, 72, 0, 0, 0]
const BASS = [48, 45, 41, 43, 48, 45, 41, 43]
const hz = (m) => 440 * 2 ** ((m - 69) / 12)
function scheduleMusic() {
  if (!ctx || ctx.state !== 'running') return
  if (nextNote < ctx.currentTime) nextNote = ctx.currentTime + 0.05
  while (nextNote < ctx.currentTime + 0.35) {
    const n = MELODY[step % MELODY.length]
    if (n) { tone(hz(n), nextNote, 1.1, 0.1, 'sine', musicBus); tone(hz(n + 12), nextNote, 0.5, 0.03, 'triangle', musicBus) }
    if (step % 4 === 0) {
      const b = BASS[(step / 4) % BASS.length]
      tone(hz(b), nextNote, 1.3, 0.13, 'triangle', musicBus)
      tone(hz(b + 16), nextNote + 0.3, 0.9, 0.035, 'sine', musicBus)
    }
    nextNote += 0.3; step++
  }
}

export function setEngine(on, speed = 0) {
  if (!ctx) return
  engineGain.gain.setTargetAtTime(on ? 0.05 + Math.abs(speed) * 0.003 : 0, ctx.currentTime, 0.1)
  engine.frequency.setTargetAtTime(45 + Math.abs(speed) * 6, ctx.currentTime, 0.08)
}

export function sfx(name) {
  if (!ctx) return
  const t = ctx.currentTime
  const seq = (notes, gap, dur, g, type) => notes.forEach((n, i) => tone(hz(n), t + i * gap, dur, g, type))
  if (name === 'step') { hiss(t, 0.11, 900 + Math.random() * 500, 0.22); hiss(t + 0.02, 0.07, 3200, 0.06, 'highpass') }
  else if (name === 'road') hiss(t, 0.06, 500, 0.2)
  else if (name === 'jump') { tone(260, t, 0.18, 0.1, 'triangle'); tone(390, t + 0.05, 0.15, 0.08, 'triangle') }
  else if (name === 'land') hiss(t, 0.18, 400, 0.35, 'lowpass')
  else if (name === 'pickup') { seq([76, 81, 88], 0.07, 0.5, 0.16); sleighBells(0.05) }
  else if (name === 'secret') seq([69, 73, 76, 81, 85, 88], 0.09, 0.9, 0.14, 'triangle')
  else if (name === 'deliver') seq([72, 76, 79], 0.1, 0.6, 0.18, 'triangle')
  else if (name === 'ring') seq([84, 91], 0.06, 0.4, 0.16)
  else if (name === 'switch') { hiss(t, 0.05, 2000, 0.3); seq([60, 67, 72], 0.08, 0.5, 0.14, 'triangle') }
  else if (name === 'fanfare') { seq([72, 76, 79, 84, 79, 84], 0.13, 0.7, 0.17, 'triangle'); sleighBells() }
  else if (name === 'talk') seq([67, 71, 69], 0.07, 0.12, 0.08, 'square')
  else if (name === 'ui') tone(660, t, 0.1, 0.08, 'triangle')
  else if (name === 'chime') { tone(523, t, 1.6, 0.18); tone(1046, t, 1.1, 0.07); tone(1568, t, 0.6, 0.03) }
  else if (name === 'boom') { hiss(t, 0.9, 260, 0.6, 'lowpass'); hiss(t + 0.15, 0.6, 5000, 0.07, 'highpass') }
}
if (typeof window !== 'undefined') {
  window.addEventListener('sfx', (e) => sfx(e.detail))
  document.addEventListener('visibilitychange', () => suspendAudio(document.hidden))
}
