import { useMemo } from 'react'
import * as THREE from 'three'
import { HOUSES } from '../data/world'
import { Builder } from '../utils/geo'

const ROOF = '#eef4ff', TRIM = '#4a2b1c'

// треугольный фронтон + две ската крыши
function prism(w, h, d) {
  const s = new THREE.Shape()
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false })
  g.translate(0, 0, -d / 2)
  return g
}

function house(solid, light, h, i) {
  const ry = (h.rot * Math.PI) / 2
  solid.at(h.x, 0, h.z, ry); light.at(h.x, 0, h.z, ry)
  const { w, d, wall } = h
  const H = 3.2, rise = 2.2
  solid.box(w + 0.3, 0.35, d + 0.3, '#6b6f7d', [0, 0.17, 0])
  solid.box(w, H, d, wall, [0, H / 2 + 0.3, 0])
  // брёвна
  for (let y = 0.65; y < H; y += 0.55) solid.box(w + 0.08, 0.07, d + 0.08, TRIM, [0, y + 0.2, 0])
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) solid.box(0.28, H, 0.28, TRIM, [(sx * w) / 2, H / 2 + 0.3, (sz * d) / 2])
  // фронтоны и крыша
  solid.add(prism(w, rise, d), wall, [0, H + 0.3, 0])
  const slope = Math.atan2(rise, w / 2), len = Math.hypot(w / 2, rise) + 0.6
  for (const s of [-1, 1]) {
    const cx = (s * w) / 4 + s * 0.25 * Math.cos(slope), cy = H + 0.3 + rise / 2 - 0.25 * Math.sin(slope)
    solid.box(len, 0.18, d + 0.9, TRIM, [cx, cy + 0.1, 0], [0, 0, -s * slope])
    solid.box(len + 0.05, 0.3, d + 1, ROOF, [cx + s * 0.1, cy + 0.34, 0], [0, 0, -s * slope])
    // сосульки
    for (let z = -d / 2; z <= d / 2; z += 0.5) {
      const l = 0.18 + ((Math.abs(z * 13 + i * 7) % 3) * 0.1)
      solid.cone(0.06, l, 4, '#cfe8ff', [s * (w / 2 + 0.5), H + 0.1 - l / 2 + 0.05, z], [Math.PI, 0, 0])
    }
  }
  solid.cyl(0.22, 0.22, d + 1, 6, ROOF, [0, H + rise + 0.55, 0], [Math.PI / 2, 0, 0])
  // труба
  solid.box(0.65, 1.5, 0.65, '#8d3f35', [w / 4, H + rise - 0.2, -d / 5])
  solid.box(0.85, 0.2, 0.85, ROOF, [w / 4, H + rise + 0.6, -d / 5])
  // дверь, крыльцо, венок
  const f = d / 2
  solid.box(1.35, 2.25, 0.12, TRIM, [0, 1.4, f + 0.03])
  solid.box(1.05, 2.05, 0.12, i % 2 ? '#b02a32' : '#1f6b45', [0, 1.32, f + 0.08])
  solid.ball(0.07, '#ffd166', [0.32, 1.3, f + 0.17])
  solid.add(new THREE.TorusGeometry(0.28, 0.1, 5, 10), '#1e7a46', [0, 1.95, f + 0.18])
  solid.box(0.22, 0.14, 0.1, '#e0303a', [0, 1.66, f + 0.28])
  solid.box(1.9, 0.18, 0.9, '#8b8f9c', [0, 0.09, f + 0.5])
  solid.box(2.1, 0.12, 0.9, TRIM, [0, 2.75, f + 0.4], [0.25, 0, 0])
  solid.box(2.2, 0.16, 0.95, ROOF, [0, 2.88, f + 0.4], [0.25, 0, 0])
  // окна
  const warm = ['#ffc457', '#ffd27a', '#ffb347'][i % 3]
  const window_ = (x, y, z, face) => {
    const r = [0, face, 0]
    const nx = Math.sin(face), nz = Math.cos(face)
    const p = (o, dy = 0, side = 0) => [x + nx * o + nz * side, y + dy, z + nz * o - nx * side]
    solid.box(1.3, 1.3, 0.1, TRIM, p(0.02), r)
    light.box(1.02, 1.02, 0.08, warm, p(0.06), r)
    solid.box(0.07, 1.05, 0.06, TRIM, p(0.12), r)
    solid.box(1.05, 0.07, 0.06, TRIM, p(0.12), r)
    solid.box(1.5, 0.14, 0.3, ROOF, p(0.14, -0.7), r)
    for (const s of [-1, 1]) solid.box(0.22, 1.2, 0.08, i % 2 ? '#1f6b45' : '#b02a32', p(0.08, 0, s * 0.78), r)
  }
  for (const s of [-1, 1]) window_(s * (w / 2 - 1.35), 1.9, f, 0)
  window_(0, 1.9, -f, Math.PI)
  window_(w / 2, 1.9, 0, Math.PI / 2)
  window_(-w / 2, 1.9, 0, -Math.PI / 2)
  light.add(new THREE.CircleGeometry(0.42, 10), warm, [0, H + 1.15, f + 0.03])
  solid.add(new THREE.TorusGeometry(0.46, 0.08, 5, 12), TRIM, [0, H + 1.15, f + 0.06])
}

export default function Buildings({ solidMat, lightMat }) {
  const { solid, light } = useMemo(() => {
    const solid = new Builder(), light = new Builder()
    HOUSES.forEach((h, i) => house(solid, light, h, i))
    return { solid: solid.build(), light: light.build() }
  }, [])
  return (
    <group>
      <mesh geometry={solid} material={solidMat} castShadow receiveShadow />
      <mesh geometry={light} material={lightMat} />
    </group>
  )
}
