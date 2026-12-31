import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { axis, running, input } from '../input/input'
import { rt } from '../state/runtime'
import { useGame } from '../state/store'
import { collide, groundHeight } from '../data/world'
import { NPCS } from '../data/quests'
import { sfx, setEngine } from '../audio/AudioManager'

const NPC_CIRCLES = Object.values(NPCS).map((n) => ({ x: n.x, z: n.z, r: 0.5 }))

// Физика персонажа и машины.
export default function PlayerController() {
  const bump = useRef(0)
  useEffect(() => () => setEngine(false), [])

  useFrame((_, delta) => {
    const s = useGame.getState()
    if (s.screen !== 'playing') { rt.player.speed = 0; setEngine(false); return }
    const dt = Math.min(delta, 0.05)
    const steps = 2
    for (let i = 0; i < steps; i++) (s.driving ? drive : s.flying ? fly : walk)(dt / steps, s, bump)
    setEngine(s.driving, rt.car.v)
    const t = s.driving ? rt.car : rt.player
    rt.shadowTarget.x = t.x; rt.shadowTarget.z = t.z
  })
  return null
}

// полёт на санях: WASD — направление, Space — вверх, Shift — вниз
function fly(dt) {
  const p = rt.player, a = axis()
  const sin = Math.sin(rt.cam.yaw), cos = Math.cos(rt.cam.yaw)
  const dx = -sin * a.y + cos * a.x, dz = -cos * a.y - sin * a.x
  if (Math.hypot(a.x, a.y) > 0.08) p.yaw = Math.atan2(dx, dz)
  p.x = Math.max(-60, Math.min(60, p.x + dx * 14 * dt))
  p.z = Math.max(-60, Math.min(60, p.z + dz * 14 * dt))
  const up = (input.keys.has('Space') ? 1 : 0) - (running() ? 1 : 0)
  p.y = Math.max(10, Math.min(28, p.y + up * 8 * dt + (p.y < 10 ? 10 * dt : 0)))
  p.speed = 0; p.vy = 0; p.grounded = false
  input.jumpQueued = false
}

function walk(dt, s) {
  const p = rt.player, a = axis()
  const amount = Math.hypot(a.x, a.y)
  const max = running() ? (s.perks.includes('boots') ? 9 : 7.2) : 3.9
  const target = amount > 0.08 ? max * Math.min(1, amount) : 0
  p.speed += (target - p.speed) * Math.min(1, dt * 10)
  if (target > 0) {
    const sin = Math.sin(rt.cam.yaw), cos = Math.cos(rt.cam.yaw)
    const dx = -sin * a.y + cos * a.x, dz = -cos * a.y - sin * a.x
    p.yaw = Math.atan2(dx, dz)
  }
  if (p.speed > 0.05) {
    p.x += Math.sin(p.yaw) * p.speed * dt
    p.z += Math.cos(p.yaw) * p.speed * dt
    collide(p, 0.45, [...NPC_CIRCLES, { x: rt.car.x, z: rt.car.z, r: 1.6 }])
  }
  if (!p.grounded) collide(p, 0.45, [])
  const ground = groundHeight(p.x, p.z)
  if (input.jumpQueued) {
    input.jumpQueued = false
    if (p.grounded) { p.vy = s.perks.includes('spring') ? 9 : 7.2; p.grounded = false; sfx('jump') }
  }
  if (p.grounded) p.y = ground
  else {
    p.vy -= 21 * dt
    p.y += p.vy * dt
    if (p.y <= ground) { p.y = ground; p.vy = 0; p.grounded = true; sfx('land') }
  }
}

function drive(dt, s, bump) {
  const c = rt.car, a = axis()
  const turbo = s.perks.includes('turbo') && running()
  const max = turbo ? 19 : 13
  if (a.y > 0.1) c.v += (c.v < 0 ? 22 : turbo ? 14 : 9) * a.y * dt
  else if (a.y < -0.1) c.v += (c.v > 0 ? 22 : 7) * a.y * dt
  else c.v -= c.v * Math.min(1, dt * 1.3)
  if (input.keys.has('Space') || input.jumpQueued) c.v -= c.v * Math.min(1, dt * 5)
  input.jumpQueued = false
  c.v = Math.max(-5, Math.min(max, c.v))
  c.yaw -= a.x * dt * 2.1 * Math.max(-1, Math.min(1, c.v / 6))
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw)
  c.x += fx * c.v * dt; c.z += fz * c.v * dt
  // корпус приближаем двумя кругами: нос и корма
  let hit = false
  for (const off of [1.05, -1.05]) {
    const pt = { x: c.x + fx * off, z: c.z + fz * off }
    const bx = pt.x, bz = pt.z
    if (collide(pt, 1.0, NPC_CIRCLES)) hit = true
    c.x += pt.x - bx; c.z += pt.z - bz
  }
  bump.current -= dt
  if (hit && Math.abs(c.v) > 3) {
    if (bump.current <= 0) { sfx('land'); bump.current = 0.4 }
    c.v *= 1 - Math.min(1, dt * 9)
  }
  rt.player.x = c.x; rt.player.z = c.z; rt.player.y = groundHeight(c.x, c.z)
}
