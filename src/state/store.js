import { create } from 'zustand'
import { QUESTS } from '../data/quests'
import { rt, resetRuntime } from './runtime'

const SAVE = 'santa-village-save-v1'
const PREFS = 'santa-village-settings-v1'
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* хранилище недоступно */ } }

const touch = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches
const defaultSettings = { quality: touch ? 'low' : 'medium', music: 0.4, sfx: 0.7, time: 'night', shake: true }

const fresh = () => ({
  quest: 0, active: false, gifts: [], delivered: [], bells: [], rings: 0, switches: [],
  sparks: 0, perks: [], finished: false, playTime: 0,
})
const KEYS = Object.keys(fresh())

let toastId = 0

export const useGame = create((set, get) => ({
  ...fresh(),
  screen: 'menu', // menu | playing | paused | dialog | end
  settings: { ...defaultSettings, ...read(PREFS) },
  hasSave: !!read(SAVE),
  toasts: [], prompt: null, dialog: null, driving: false, flying: false, topView: false, fp: false, flying: false, score: 0, best: read('santa-best-troll') || 0, bursts: [],

  setSettings(patch) { const settings = { ...get().settings, ...patch }; write(PREFS, settings); set({ settings }) },

  save() {
    const s = get()
    if (s.screen === 'menu') return
    const data = Object.fromEntries(KEYS.map((k) => [k, s[k]]))
    data.pos = s.driving ? { x: rt.car.x, z: rt.car.z + 2.4 } : { x: rt.player.x, z: rt.player.z }
    write(SAVE, data)
    set({ hasSave: true })
  },
  newGame() {
    resetRuntime()
    set({ ...fresh(), score: 0, screen: 'playing', driving: false, flying: false, toasts: [], bursts: [], prompt: null, dialog: null })
    get().save()
    get().toast('Добро пожаловать!', 'Эльф Искорка ждёт у главной ёлки', '🎅')
  },
  continueGame() {
    const data = read(SAVE)
    if (!data) return get().newGame()
    resetRuntime(data.pos)
    const clean = Object.fromEntries(KEYS.map((k) => [k, data[k] ?? fresh()[k]]))
    set({ ...clean, score: 0, screen: 'playing', driving: false, flying: false, toasts: [], bursts: [], prompt: null, dialog: null })
    if (clean.finished) rt.finaleAt = -100
  },
  toMenu() { get().save(); set({ screen: 'menu', dialog: null, prompt: null, driving: false, flying: false }) },
  pause() { if (get().screen === 'playing') { get().save(); set({ screen: 'paused' }) } },
  resume() { set({ screen: 'playing', dialog: null }) },

  toggleFp() { set({ fp: !get().fp, topView: false }) },
  toggleFlight() {
    if (get().driving) return
    set({ flying: !get().flying })
  },
  steal() {
    set({ score: Math.max(0, get().score - 200) })
    get().toast('Снежный тролль!', '−200 очков. Попадите в него снежком', '🦹')
  },
  catchThief() {
    const score = get().score + 500, best = Math.max(score, get().best)
    write('santa-best-troll', best)
    set({ score, best })
    get().toast('Тролль пойман!', '+500 очков', '🎯')
  },
  toast(title, text, icon = '✨') {
    const id = ++toastId
    set({ toasts: [...get().toasts.slice(-2), { id, title, text, icon }] })
    setTimeout(() => set({ toasts: get().toasts.filter((t) => t.id !== id) }), 4200)
  },
  burst(x, y, z, color) {
    const id = ++toastId
    set({ bursts: [...get().bursts, { id, x, y, z, color }] })
    setTimeout(() => set({ bursts: get().bursts.filter((b) => b.id !== id) }), 1600)
  },

  // Проверяет, выполнено ли активное задание, и выдаёт награду.
  checkQuest() {
    const s = get()
    const q = QUESTS[s.quest]
    if (!q || !s.active || q.id === 'final' || q.progress(s) < q.goal) return false
    set({ quest: s.quest + 1, active: false, sparks: s.sparks + q.reward.sparks, perks: [...s.perks, q.reward.perk] })
    get().toast('Задание выполнено!', `+${q.reward.sparks} искр · ${q.reward.text}`, '🏆')
    window.dispatchEvent(new CustomEvent('sfx', { detail: 'fanfare' }))
    get().save()
    return true
  },
}))

if (typeof window !== 'undefined') window.addEventListener('beforeunload', () => useGame.getState().save())
