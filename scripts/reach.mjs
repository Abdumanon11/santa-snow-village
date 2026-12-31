// Проверка достижимости: заливка карты от старта с учётом коллизий.
import { collide } from '../src/data/world.js'
import { GIFTS, BELLS, SWITCHES, RINGS, NPCS } from '../src/data/quests.js'
import { HOUSES, DELIVERY, doorPos, BIG_TREE } from '../src/data/world.js'
const step = 0.4, N = Math.ceil(124 / step)
const free = (x, z) => { const p = { x, z }; collide(p, 0.45, Object.values(NPCS).map((n) => ({ x: n.x, z: n.z, r: 0.5 }))); return Math.hypot(p.x - x, p.z - z) < 0.01 }
const seen = new Set(), pts = [], key = (i, j) => i * 1000 + j
const start = [Math.round((0 + 62) / step), Math.round((7 + 62) / step)], q = [start]
seen.add(key(...start))
while (q.length) {
  const [i, j] = q.pop(); pts.push([i * step - 62, j * step - 62])
  for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
    if (a < 0 || b < 0 || a > N || b > N || seen.has(key(a, b)) || !free(a * step - 62, b * step - 62)) continue
    seen.add(key(a, b)); q.push([a, b])
  }
}
const check = (list, r, label) => list.forEach((t) => {
  const d = Math.min(...pts.map(([x, z]) => Math.hypot(x - t.x, z - t.z)))
  if (d > r) console.log('НЕДОСТИЖИМО', label, t.id || '', t.x, t.z, d.toFixed(2))
})
check(GIFTS, 1.1, 'gift'); check(BELLS, 1.3, 'bell'); check(SWITCHES, 1.8, 'switch'); check(RINGS, 1, 'ring')
check(Object.values(NPCS), 2.4, 'npc'); check(HOUSES.filter((h) => DELIVERY.includes(h.id)).map((h) => doorPos(h)), 2, 'door')
check([BIG_TREE], 6, 'tree')
console.log('клеток доступно:', pts.length)
