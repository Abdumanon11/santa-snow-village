import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { GIFTS, BELLS, RINGS, SWITCHES, NPCS, QUESTS } from '../data/quests'
import { HOUSES, DELIVERY, doorPos, BIG_TREE, collide } from '../data/world'
import { useGame } from '../state/store'
import { rt } from '../state/runtime'
import { input } from '../input/input'
import { sfx } from '../audio/AudioManager'

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const GIFT_COLORS = ['#e63946', '#ffd166']

// Что можно сделать по кнопке E прямо сейчас.
function findAction(s) {
  if (s.driving) return { text: 'Выйти из машины', run: exitCar }
  const p = rt.player
  for (const [id, n] of Object.entries(NPCS)) if (dist(p, n) < 2.6) return { text: `Поговорить: ${n.name}`, run: () => talk(id) }
  const q = s.active ? QUESTS[s.quest] : null
  if (q?.id === 'deliver') for (const h of HOUSES) {
    if (DELIVERY.includes(h.id) && !s.delivered.includes(h.id) && dist(p, doorPos(h)) < 2.2) return { text: `Оставить подарок: ${h.name}`, run: () => deliver(h) }
  }
  for (const w of SWITCHES) if (dist(p, w) < 2 && !s.switches.includes(w.id)) {
    return q?.id === 'lights' ? { text: 'Включить гирлянду', run: () => flip(w) } : { text: 'Рубильник гирлянды (пока заперт)', run: () => s.toast('Заперто', 'Ключ есть у Снеговика Пломбира', '🔒') }
  }
  if (q?.id === 'final' && dist(p, BIG_TREE) < 6.5) return { text: 'Зажечь главную ёлку', run: finale }
  if (dist(p, rt.car) < 3.4) return { text: 'Сесть в машину', run: enterCar }
  for (const h of HOUSES) if (dist(p, doorPos(h)) < 1.8) return { text: `Постучать: ${h.name || 'дом'}`, run: () => knock(h) }
  return null
}

function talk(id) {
  const s = useGame.getState(), q = QUESTS[s.quest], n = NPCS[id]
  sfx('talk')
  let lines, accept = false
  if (s.finished) lines = ['С Новым годом, Санта! Деревня сияет благодаря тебе.']
  else if (q.npc === id && !s.active) { lines = q.offer; accept = true }
  else if (q.npc === id) lines = [`Как успехи? ${q.task}: ${q.progress(s)} из ${q.goal}.`]
  else lines = [`Сейчас твоя помощь нужнее в другом месте. Загляни: ${NPCS[q.npc].name}.`]
  useGame.setState({ screen: 'dialog', dialog: { name: n.name, lines, accept, index: 0 }, prompt: null })
}
export function advanceDialog() {
  const s = useGame.getState(), d = s.dialog
  if (!d) return
  sfx('ui')
  if (d.index < d.lines.length - 1) return useGame.setState({ dialog: { ...d, index: d.index + 1 } })
  useGame.setState({ screen: 'playing', dialog: null, active: s.active || d.accept })
  if (d.accept) {
    const q = QUESTS[s.quest]
    s.toast('Новое задание', q.title, '📜')
    useGame.getState().checkQuest() // часть подарков могла быть собрана заранее
    useGame.getState().save()
  }
}
function deliver(h) {
  const s = useGame.getState()
  useGame.setState({ delivered: [...s.delivered, h.id] })
  sfx('deliver')
  const d = doorPos(h, 0.6)
  s.burst(d.x, 0.2, d.z, GIFT_COLORS)
  s.toast(h.name, 'Подарок доставлен. Из-за двери слышно: «Ура!»', '🎁')
  if (!useGame.getState().checkQuest()) useGame.getState().save()
}
function flip(w) {
  const s = useGame.getState()
  useGame.setState({ switches: [...s.switches, w.id] })
  sfx('switch')
  s.toast('Гирлянда зажглась!', `${s.switches.length + 1} из ${SWITCHES.length}`, '💡')
  if (!useGame.getState().checkQuest()) useGame.getState().save()
}
const KNOCKS = ['«С наступающим!» — отвечают из-за двери.', 'Пахнет мандаринами и пирогами.', '«Санта, мы тебя ждём!»', 'За окном кто-то наряжает ёлку.']
function knock(h) { sfx('road'); setTimeout(() => sfx('road'), 180); useGame.getState().toast(h.name || 'Уютный домик', KNOCKS[Number(h.id.slice(1)) % KNOCKS.length], '🏠') }
function enterCar() {
  sfx('switch')
  useGame.setState({ driving: true })
  rt.cam.lastDrag = -10
}
function exitCar() {
  const c = rt.car
  // ищем свободное место сбоку, сзади или спереди
  const side = [Math.cos(c.yaw), -Math.sin(c.yaw)], fwd = [Math.sin(c.yaw), Math.cos(c.yaw)]
  const options = [[side, 2.3], [side, -2.3], [fwd, -3.2], [fwd, 3.2]]
  let spot
  for (const [[x, z], k] of options) {
    const pt = { x: c.x + x * k, z: c.z + z * k }
    if (!collide({ ...pt }, 0.5)) { spot = pt; break }
  }
  spot ||= { x: c.x, z: c.z }
  Object.assign(rt.player, { x: spot.x, z: spot.z, speed: 0, vy: 0, grounded: true, yaw: c.yaw })
  c.v = 0
  useGame.setState({ driving: false })
  useGame.getState().save()
}
function finale() {
  const s = useGame.getState(), q = QUESTS[s.quest]
  rt.finaleAt = rt.time
  useGame.setState({ finished: true, active: false, sparks: s.sparks + q.reward.sparks, prompt: null })
  useGame.getState().save()
  sfx('fanfare')
  s.toast('Главная ёлка сияет!', 'Часы бьют двенадцать…', '🎄')
}

export default function Missions() {
  const action = useRef(null), chimes = useRef(0), saveTimer = useRef(8), playAcc = useRef(0), beacon = useRef()

  useEffect(() => { chimes.current = rt.finaleAt > 0 ? 12 : 0 }, [])

  useFrame((_, delta) => {
    const s = useGame.getState()
    const dt = Math.min(delta, 0.05)
    if (s.screen !== 'paused') rt.time += dt
    const q = s.active && !s.finished ? QUESTS[s.quest] : null

    // световой маяк над ближайшей целью (или над NPC с новым заданием)
    let targets = []
    if (q) targets = q.targets(s)
    else if (!s.finished) targets = [NPCS[QUESTS[s.quest].npc]]
    if (s.flying) { input.actionQueued = false; if (s.prompt) useGame.setState({ prompt: null }); return }
    const p = s.driving ? rt.car : rt.player
    let best = null
    for (const t of targets) if (!best || dist(p, t) < dist(p, best)) best = t
    rt.target = best
    beacon.current.visible = !!best && s.screen === 'playing' && dist(p, best) > 7
    if (best) beacon.current.position.set(best.x, 12, best.z)

    // финал: 12 ударов часов и конец игры
    if (rt.finaleAt > 0) {
      const t = rt.time - rt.finaleAt
      if (chimes.current < 12 && t > 1 + chimes.current * 0.75) { chimes.current++; sfx('chime') }
      if (t > 14 && s.screen === 'playing') { rt.finaleAt = -100; chimes.current = 0; useGame.setState({ screen: 'end' }) }
    } else chimes.current = 0

    if (s.screen !== 'playing') { input.actionQueued = false; return }
    playAcc.current += dt
    if (playAcc.current >= 1) { playAcc.current -= 1; useGame.setState({ playTime: s.playTime + 1 }) }
    if ((saveTimer.current -= dt) < 0) { saveTimer.current = 8; s.save() }

    // сбор подарков касанием
    const reach = (s.driving ? 2.4 : 1.2) + (s.perks.includes('magnet') ? 1.6 : 0)
    for (const g of GIFTS) {
      if (s.gifts.includes(g.id) || dist(p, g) > reach) continue
      useGame.setState({ gifts: [...useGame.getState().gifts, g.id], sparks: useGame.getState().sparks + (g.secret ? 100 : 10) })
      sfx(g.secret ? 'secret' : 'pickup')
      s.burst(g.x, rt.player.y + 0.2, g.z, g.secret ? ['#e8b020', '#d12b34'] : GIFT_COLORS)
      if (g.secret) s.toast('Секрет найден!', `${g.place}: золотой подарок, +100 искр`, '⭐')
      else s.toast('Подарок найден', '+10 искр', '🎁')
      if (!useGame.getState().checkQuest()) useGame.getState().save()
    }
    if (q?.id === 'bells') for (const b of BELLS) {
      if (s.bells.includes(b.id) || dist(p, b) > (s.driving ? 2.4 : 1.4)) continue
      useGame.setState({ bells: [...useGame.getState().bells, b.id] })
      sfx('pickup'); s.burst(b.x, rt.player.y + 0.5, b.z, ['#ffc83d', '#d12b34'])
      s.toast('Бубенец найден', `${s.bells.length + 1} из ${BELLS.length}`, '🔔')
      if (!useGame.getState().checkQuest()) useGame.getState().save()
    }
    if (q?.id === 'drive' && s.driving && s.rings < RINGS.length && dist(rt.car, RINGS[s.rings]) < 3) {
      useGame.setState({ rings: s.rings + 1 }); sfx('ring')
      if (!useGame.getState().checkQuest()) useGame.getState().save()
    }

    if (rt.finaleAt > 0) { input.actionQueued = false; if (s.prompt) useGame.setState({ prompt: null }); return }
    action.current = findAction(useGame.getState())
    const text = action.current?.text ?? null
    if (useGame.getState().prompt !== text) useGame.setState({ prompt: text })
    if (input.actionQueued) { input.actionQueued = false; action.current?.run() }
  })

  return (
    <mesh ref={beacon} visible={false}>
      <cylinderGeometry args={[0.35, 0.35, 22, 10, 1, true]} />
      <meshBasicMaterial color="#7dffcf" transparent opacity={0.2} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} />
    </mesh>
  )
}
