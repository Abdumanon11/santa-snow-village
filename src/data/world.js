// Планировка деревни: дороги, дома, ели, фонари, коллизии и высота земли.
export const BOUND = 62
export const RIVER = { z: 31, half: 3.6 }
export const BRIDGES = [{ x: 0, hw: 3.6 }, { x: 40, hw: 2.4 }]
export const ROADS = [
  { x: 0, z: 0, w: 116, d: 7 },
  { x: 0, z: -30, w: 116, d: 7 },
  { x: -24, z: -13, w: 7, d: 76 },
  { x: 24, z: -13, w: 7, d: 76 },
  { x: 0, z: 17, w: 7, d: 27 },
  { x: 0, z: 46, w: 7, d: 22 },
]
export const CROSSWALKS = [
  { x: -18.5, z: 0, along: 'x' }, { x: 18.5, z: 0, along: 'x' },
  { x: -24, z: -6, along: 'z' }, { x: 24, z: -6, along: 'z' },
  { x: -18.5, z: -30, along: 'x' }, { x: 18.5, z: -30, along: 'x' },
  { x: 0, z: 6, along: 'z' },
]
export const SQUARE = { x: 0, z: -15, r: 10 }
export const BIG_TREE = { x: 0, z: -16 }

const H = (id, x, z, rot, wall, w = 7, d = 6, name) => ({ id, x, z, rot, wall, w, d, name })
const W1 = '#8a5332', W2 = '#a3663c', W3 = '#74452d', W4 = '#96503a', W5 = '#6e4a36'
// rot: 0 — дверь смотрит на +Z, 1 — на +X, 2 — на -Z, 3 — на -X
export const HOUSES = [
  H('h1', -36, -9, 0, W1, 7, 6, 'Дом пекаря'),
  H('h2', -48, -9, 0, W2),
  H('h3', -36, 9, 2, W3),
  H('h4', -48, 9, 2, W4, 8, 6, 'Дом лесника'),
  H('h5', -12, 9, 2, W2, 7, 6, 'Дом учительницы'),
  H('h6', 12, 9, 2, W1),
  H('h7', 36, 9, 2, W5, 8, 6, 'Дом музыканта'),
  H('h8', 49, 9, 2, W2),
  H('h9', 36, -9, 0, W4),
  H('h10', 49, -9, 0, W1, 7, 6, 'Дом близнецов'),
  H('h11', -37, -21, 2, W5),
  H('h12', 37, -21, 2, W3),
  H('h13', -36, -40, 0, W2, 8, 7),
  H('h14', -12, -40, 0, W4),
  H('h15', 0, -42, 0, W1, 10, 7, 'Ратуша'),
  H('h16', 13, -40, 0, W3),
  H('h17', 37, -40, 0, W2, 8, 7),
  H('h18', -34, 22, 1, W1),
  H('h19', 14, 45, 3, W5),
  H('h20', -14, 46, 1, W3),
]
export const DELIVERY = ['h1', 'h4', 'h5', 'h7', 'h10']

export function houseBox(h) {
  const side = h.rot % 2
  return { x: h.x, z: h.z, hw: (side ? h.d : h.w) / 2 + 0.15, hd: (side ? h.w : h.d) / 2 + 0.15, h: 6 }
}
export function doorPos(h, off = 1.3) {
  const dir = [[0, 1], [1, 0], [0, -1], [-1, 0]][h.rot]
  const dist = h.d / 2 + off
  return { x: h.x + dir[0] * dist, z: h.z + dir[1] * dist }
}

// ---------- секретные места ----------
export const IGLOO = { x: -52, z: 50 }
export const GAZEBO = { x: 48, z: 48 }
export const GROVE = { x: -52, z: -50 }
export const SHED = { x: 52, z: -50 }

export const LAMPS = []
for (let x = -52; x <= 52; x += 13) {
  if (Math.abs(Math.abs(x) - 24) > 4) { LAMPS.push([x, 4.4]); LAMPS.push([x + 6, -34.4]) }
  if (Math.abs(x) > 5 && Math.abs(Math.abs(x) - 24) > 4) LAMPS.push([x, -25.6])
}
for (const z of [-43, -17, 13, 22]) { LAMPS.push([-28.4, z]); LAMPS.push([28.4, z]) }
LAMPS.push([4.6, 11], [-4.6, 20], [4.6, 25.6], [-4.6, 36.6], [4.6, 46], [-4.6, 53])
LAMPS.push([-9, -9], [9, -9], [-9, -22], [9, -22])

export const BENCHES = [
  [-7.5, -15, 1], [7.5, -15, 3], [-4, -7, 2], [4, -7, 2],
  [-18, 25, 0], [18, 25, 0], [44, 48, 1], [-30, -34, 0], [30, 4.8, 2],
]

// Заборы: [x1, z1, x2, z2]
export const FENCES = [
  [-55, -15, -41, -15], [-31, -15, -28.5, -15], [28.5, -15, 31, -15], [43, -15, 56, -15],
  [-55, 15, -30, 15], [30, 15, 56, 15], [-19, 15, -5, 15], [5, 15, 19, 15],
  [-55, -48, -30, -48], [-18, -48, 18, -48], [30, -48, 46, -48],
  [-42, 26, -8, 26], [8, 26, 36, 26], [44, 26, 56, 26],
  [8, 36.5, 36, 36.5], [-42, 36.5, -8, 36.5],
]

// ---------- ели ----------
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647 }
export const rand = rng(20261231)

const reserved = [
  ...HOUSES.map((h) => ({ ...houseBox(h), pad: 2.6 })),
  ...HOUSES.map((h) => ({ ...doorPos(h, 2.5), hw: 1.5, hd: 1.5, pad: 1.5 })),
  ...ROADS.map((r) => ({ x: r.x, z: r.z, hw: r.w / 2, hd: r.d / 2, pad: 2.2 })),
  { x: 0, z: RIVER.z, hw: 70, hd: RIVER.half, pad: 2 },
  { x: 40, z: 31, hw: 3, hd: 9, pad: 1 },
  { x: SQUARE.x, z: SQUARE.z, hw: 11, hd: 11, pad: 1 },
  ...[IGLOO, GAZEBO, SHED].map((p) => ({ x: p.x, z: p.z, hw: 5, hd: 5, pad: 1 })),
  { x: GROVE.x, z: GROVE.z, hw: 6, hd: 6, pad: 0.5 },
]
const isFree = (x, z) => reserved.every((r) => Math.abs(x - r.x) > r.hw + r.pad || Math.abs(z - r.z) > r.hd + r.pad)

export const TREES = []
// лес по краю карты
for (let t = -60; t <= 60; t += 3.6) {
  for (const [x, z] of [[t, -58], [t, 59], [-59, t], [59, t]]) {
    const px = x + (rand() - 0.5) * 2, pz = z + (rand() - 0.5) * 2
    if (Math.abs(pz - RIVER.z) > 6 && !(Math.abs(pz) < 6 && Math.abs(px) > 55) && !(Math.abs(pz + 30) < 6 && Math.abs(px) > 55))
      TREES.push([px, pz, 1 + rand() * 0.8])
  }
}
// деревья внутри деревни
for (let i = 0; i < 900 && TREES.length < 300; i++) {
  const x = (rand() - 0.5) * 112, z = (rand() - 0.5) * 112
  if (isFree(x, z) && TREES.every((t) => Math.hypot(t[0] - x, t[1] - z) > 3.2)) TREES.push([x, z, 0.65 + rand() * 0.65])
}
// секретная роща: кольцо из плотных елей с одним проходом
for (let a = 0; a < Math.PI * 2; a += 0.36) {
  if (a > 0.35 && a < 1.2) continue
  TREES.push([GROVE.x + Math.cos(a) * 5, GROVE.z + Math.sin(a) * 5, 1.15])
}
export const DECOR_TREES = [ // наряженные ёлки
  [-18, -8, 1], [18, -8, 1], [-18, 8, 0.9], [18, 8, 0.9], [-9, -36, 0.8], [9, -36, 0.8], [-6, 40, 1], [48, 1 * 20, 1.2], [-48, 20, 1.2],
]

// ---------- коллизии ----------
export const BOXES = [
  ...HOUSES.map(houseBox),
  { x: SHED.x, z: SHED.z - 2.2, hw: 2.6, hd: 0.3, h: 3 },
  { x: SHED.x - 2.4, z: SHED.z, hw: 0.3, hd: 2.4, h: 3 },
  { x: SHED.x + 2.4, z: SHED.z, hw: 0.3, hd: 2.4, h: 3 },
  ...FENCES.map(([x1, z1, x2, z2]) => ({ x: (x1 + x2) / 2, z: (z1 + z2) / 2, hw: Math.abs(x2 - x1) / 2 + 0.1, hd: Math.abs(z2 - z1) / 2 + 0.15, h: 1 })),
  ...BENCHES.map(([x, z, r]) => ({ x, z, hw: r % 2 ? 0.45 : 1.1, hd: r % 2 ? 1.1 : 0.45, h: 1 })),
]
export const CIRCLES = [
  ...TREES.map(([x, z, s]) => ({ x, z, r: 0.55 * s })),
  ...DECOR_TREES.map(([x, z, s]) => ({ x, z, r: 0.9 * s })),
  ...LAMPS.map(([x, z]) => ({ x, z, r: 0.22 })),
  { x: BIG_TREE.x, z: BIG_TREE.z, r: 3.1 },
]
// стены иглу (проход смотрит на +X)
for (let a = 0.6; a < Math.PI * 2 - 0.5; a += 0.3) CIRCLES.push({ x: IGLOO.x + Math.cos(a) * 3, z: IGLOO.z + Math.sin(a) * 3, r: 0.55 })
// столбы беседки
for (let i = 0; i < 6; i++) CIRCLES.push({ x: GAZEBO.x + Math.cos((i * Math.PI) / 3) * 2.8, z: GAZEBO.z + Math.sin((i * Math.PI) / 3) * 2.8, r: 0.2 })

const onBridge = (x, r = 0) => BRIDGES.find((b) => Math.abs(x - b.x) < b.hw - r)

export function groundHeight(x, z) {
  const dz = z - RIVER.z
  const span = RIVER.half + 2
  if (Math.abs(dz) < span && onBridge(x)) return Math.cos((dz / span) * (Math.PI / 2)) * 1.1
  return 0
}

// Выталкивает круг радиуса r из препятствий. Возвращает true, если было столкновение.
export function collide(p, r, extra) {
  let hit = false
  for (const b of BOXES) {
    const cx = Math.max(b.x - b.hw, Math.min(p.x, b.x + b.hw))
    const cz = Math.max(b.z - b.hd, Math.min(p.z, b.z + b.hd))
    const dx = p.x - cx, dz = p.z - cz
    const d2 = dx * dx + dz * dz
    if (d2 >= r * r) continue
    hit = true
    if (d2 > 1e-8) {
      const d = Math.sqrt(d2); p.x = cx + (dx / d) * r; p.z = cz + (dz / d) * r
    } else {
      const ox = b.hw + r - Math.abs(p.x - b.x), oz = b.hd + r - Math.abs(p.z - b.z)
      if (ox < oz) p.x += Math.sign(p.x - b.x || 1) * ox; else p.z += Math.sign(p.z - b.z || 1) * oz
    }
  }
  const circle = (c) => {
    const dx = p.x - c.x, dz = p.z - c.z, min = r + c.r
    const d2 = dx * dx + dz * dz
    if (d2 < min * min && d2 > 1e-8) { const d = Math.sqrt(d2); p.x = c.x + (dx / d) * min; p.z = c.z + (dz / d) * min; hit = true }
  }
  for (const c of CIRCLES) circle(c)
  if (extra) for (const c of extra) circle(c)
  // река: перейти можно только по мостам
  const dz = p.z - RIVER.z, lim = RIVER.half + r
  if (Math.abs(dz) < RIVER.half + 2) {
    const b = BRIDGES.find((b) => Math.abs(p.x - b.x) < b.hw)
    if (b) p.x = Math.max(b.x - b.hw + r, Math.min(b.x + b.hw - r, p.x))
    else if (Math.abs(dz) < lim) { p.z = RIVER.z + Math.sign(dz || -1) * lim; hit = true }
  }
  p.x = Math.max(-BOUND, Math.min(BOUND, p.x))
  p.z = Math.max(-BOUND, Math.min(BOUND, p.z))
  return hit
}
export const onRoad = (x, z) => ROADS.some((r) => Math.abs(x - r.x) < r.w / 2 && Math.abs(z - r.z) < r.d / 2)
