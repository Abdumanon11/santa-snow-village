import { useMemo, useRef, useLayoutEffect } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { ROADS, CROSSWALKS, RIVER, BRIDGES, SQUARE, LAMPS, BENCHES, FENCES, IGLOO, GAZEBO, SHED, BIG_TREE, groundHeight, rand } from '../data/world'
import { SWITCHES } from '../data/quests'
import { Builder, glowTexture } from '../utils/geo'
import { useGame } from '../state/store'
import { rt } from '../state/runtime'
import Buildings from './Buildings'
import Trees from './Trees'

const SNOW = '#dce7fa'

function buildGround() {
  const b = new Builder()
  // снежное поле двумя частями, между ними русло реки
  const north = RIVER.z - RIVER.half, south = RIVER.z + RIVER.half
  b.box(240, 1, north + 120, SNOW, [0, -0.5, (north - 120) / 2])
  b.box(240, 1, 120 - south, SNOW, [0, -0.5, (south + 120) / 2])
  b.box(240, 0.2, RIVER.half * 2, '#20345f', [0, -1, RIVER.z])
  for (const r of ROADS) {
    b.box(r.w, 0.06, r.d, '#2c3146', [r.x, r.w > r.d ? 0.012 : 0.006, r.z])
    const horiz = r.w > r.d, len = horiz ? r.w : r.d
    for (let t = -len / 2 + 1.5; t < len / 2 - 1; t += 3.4) {
      const x = r.x + (horiz ? t : 0), z = r.z + (horiz ? 0 : t)
      const crossing = ROADS.some((o) => o !== r && Math.abs(x - o.x) < o.w / 2 + 1 && Math.abs(z - o.z) < o.d / 2 + 1)
      if (!crossing) b.box(horiz ? 1.6 : 0.2, 0.02, horiz ? 0.2 : 1.6, '#f4b92e', [x, 0.052, z])
    }
  }
  // бордюры-тротуары, прерываются на перекрёстках
  for (const r of ROADS) {
    const horiz = r.w > r.d, len = horiz ? r.w : r.d, half = (horiz ? r.d : r.w) / 2
    for (let t = -len / 2 + 0.75; t < len / 2; t += 1.5) for (const s of [-1, 1]) {
      const x = r.x + (horiz ? t : s * (half + 0.55)), z = r.z + (horiz ? s * (half + 0.55) : t)
      const blocked = ROADS.some((o) => o !== r && Math.abs(x - o.x) < o.w / 2 + 0.6 && Math.abs(z - o.z) < o.d / 2 + 0.6)
      if (!blocked && Math.abs(z - RIVER.z) > 6) b.box(horiz ? 1.42 : 1, 0.09, horiz ? 1 : 1.42, '#aab6d2', [x, 0.02, z])
    }
  }
  for (const c of CROSSWALKS) for (let i = -2.6; i <= 2.6; i += 1.05) {
    if (c.along === 'x') b.box(2.6, 0.02, 0.55, '#e9eefb', [c.x, 0.058, c.z + i])
    else b.box(0.55, 0.02, 2.6, '#e9eefb', [c.x + i, 0.058, c.z])
  }
  b.cyl(SQUARE.r, SQUARE.r, 0.1, 40, '#b7a9b4', [SQUARE.x, 0.0, SQUARE.z])
  b.add(new THREE.TorusGeometry(SQUARE.r - 0.6, 0.18, 4, 48), '#a0555c', [SQUARE.x, 0.04, SQUARE.z], [Math.PI / 2, 0, 0])
  // сугробы
  for (let i = 0; i < 420; i++) {
    const x = (rand() - 0.5) * 122, z = (rand() - 0.5) * 122, s = 0.25 + rand() * 0.7
    if (ROADS.some((r) => Math.abs(x - r.x) < r.w / 2 + 1.8 && Math.abs(z - r.z) < r.d / 2 + 1.8)) continue
    if (Math.abs(z - RIVER.z) < 5.5 || Math.hypot(x - SQUARE.x, z - SQUARE.z) < 11) continue
    b.ball(s, i % 3 ? SNOW : '#ccd9f4', [x, -s * 0.12, z], [1.6, 0.35, 1.2], 0)
  }
  return b.build()
}

function buildProps() {
  const b = new Builder(), light = new Builder()
  const wood = '#7a4a2c', dark = '#4a2b1c'
  // фонари
  for (const [x, z] of LAMPS) {
    b.at(x, 0, z); light.at(x, 0, z)
    b.cyl(0.2, 0.26, 0.3, 8, '#222a40', [0, 0.15, 0])
    b.cyl(0.07, 0.1, 3.3, 6, '#2b344f', [0, 1.8, 0])
    b.cone(0.38, 0.32, 6, '#222a40', [0, 3.98, 0])
    b.ball(0.2, SNOW, [0, 4.13, 0], [1.2, 0.5, 1.2], 0)
    light.cyl(0.25, 0.16, 0.42, 6, '#ffcf6b', [0, 3.6, 0])
    b.add(new THREE.TorusGeometry(0.16, 0.05, 4, 8), '#c8323c', [0, 2.6, 0.1])
  }
  for (const [x, z, r] of BENCHES) {
    b.at(x, 0, z, (r * Math.PI) / 2)
    for (const dz of [-0.2, 0.05, 0.3]) b.box(2.1, 0.09, 0.2, wood, [0, 0.55, dz])
    for (const y of [0.85, 1.12]) b.box(2.1, 0.18, 0.08, wood, [0, y, -0.38])
    for (const s of [-0.9, 0.9]) { b.box(0.12, 0.55, 0.65, '#222a40', [s, 0.27, 0]); b.box(0.1, 0.75, 0.1, '#222a40', [s, 0.9, -0.38]) }
    b.box(2.15, 0.07, 0.14, SNOW, [0, 1.25, -0.38])
  }
  b.reset()
  for (const [x1, z1, x2, z2] of FENCES) {
    const len = Math.hypot(x2 - x1, z2 - z1), a = Math.atan2(-(z2 - z1), x2 - x1)
    b.at((x1 + x2) / 2, 0, (z1 + z2) / 2, a)
    for (const y of [0.4, 0.75]) b.box(len, 0.11, 0.07, dark, [0, y, 0])
    for (let t = -len / 2; t <= len / 2; t += 0.9) {
      b.box(0.17, 0.95, 0.14, wood, [t, 0.47, 0])
      b.box(0.23, 0.09, 0.2, SNOW, [t, 0.98, 0])
    }
  }
  // мосты
  for (const br of BRIDGES) {
    b.reset(); light.reset()
    const span = RIVER.half + 2
    for (let i = 0; i < 18; i++) {
      const z = RIVER.z - span + ((i + 0.5) / 18) * span * 2
      const y = groundHeight(br.x, z), y2 = groundHeight(br.x, z + 0.1)
      const tilt = -Math.atan2(y2 - y, 0.1)
      b.box(br.hw * 2, 0.18, (span * 2) / 18 + 0.04, i % 2 ? wood : '#8a5836', [br.x, y - 0.07, z], [tilt, 0, 0])
      for (const s of [-1, 1]) {
        b.box(0.2, 0.14, 0.72, dark, [br.x + s * br.hw, y + 0.95, z], [tilt, 0, 0])
        b.box(0.24, 0.08, 0.72, SNOW, [br.x + s * br.hw, y + 1.05, z], [tilt, 0, 0])
        if (i % 3 === 1) b.box(0.18, 1, 0.18, dark, [br.x + s * br.hw, y + 0.45, z])
        if (i % 2 === 0) light.ball(0.07, ['#ff5964', '#ffd32a', '#4ade80'][(i / 2) % 3], [br.x + s * br.hw, y + 1.16, z], [1, 1, 1], 0)
      }
    }
  }
  // камни и льдины у реки
  b.reset()
  for (let x = -62; x < 62; x += 2.3) for (const s of [-1, 1]) {
    if (BRIDGES.some((br) => Math.abs(x - br.x) < br.hw + 0.8)) continue
    b.ball(0.45 + rand() * 0.3, rand() > 0.5 ? '#8c98b5' : SNOW, [x + rand(), -0.15, RIVER.z + s * (RIVER.half + 0.15)], [1.4, 0.7, 1], 0)
  }
  // иглу
  b.at(IGLOO.x, 0, IGLOO.z)
  for (let row = 0; row < 4; row++) {
    const rr = [3, 2.75, 2.25, 1.45][row], n = [20, 18, 15, 10][row]
    for (let i = 0; i < n; i++) {
      const a = ((i + row * 0.5) / n) * Math.PI * 2
      if (row < 3 && Math.cos(a) > 0.82) continue
      b.box(0.55, 0.72, (rr * 6.28) / n - 0.05, (i + row) % 2 ? '#d6e6ff' : '#c3d8fa', [Math.cos(a) * rr, 0.36 + row * 0.7, Math.sin(a) * rr], [0, -a, 0])
    }
  }
  // беседка
  b.at(GAZEBO.x, 0, GAZEBO.z); light.at(GAZEBO.x, 0, GAZEBO.z)
  b.cyl(3.2, 3.3, 0.12, 6, '#9aa4bd', [0, 0.02, 0])
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    b.cyl(0.12, 0.14, 3, 6, '#e8e2d5', [Math.cos(a) * 2.8, 1.5, Math.sin(a) * 2.8])
    for (let k = 1; k < 5; k++) {
      const t = k / 5, a2 = a + Math.PI / 3
      light.ball(0.08, '#ffd98a', [2.8 * (Math.cos(a) * (1 - t) + Math.cos(a2) * t), 2.85 - Math.sin(t * Math.PI) * 0.3, 2.8 * (Math.sin(a) * (1 - t) + Math.sin(a2) * t)], [1, 1, 1], 0)
    }
  }
  b.cone(3.8, 1.8, 6, '#9c3540', [0, 3.85, 0], [0, Math.PI / 6, 0])
  b.cone(2.6, 1.3, 6, SNOW, [0, 4.25, 0], [0, Math.PI / 6, 0])
  // старый сарай
  b.at(SHED.x, 0, SHED.z); light.at(SHED.x, 0, SHED.z)
  b.box(5, 2.7, 0.3, '#5a3a29', [0, 1.35, -2.2])
  for (const s of [-1, 1]) b.box(0.3, 2.7, 4.6, '#66432f', [s * 2.4, 1.35, 0])
  b.box(5.8, 0.25, 5.4, dark, [0, 2.85, 0], [0.08, 0, 0])
  b.box(5.9, 0.25, 5.5, SNOW, [0, 3.07, 0], [0.08, 0, 0])
  light.ball(0.14, '#ffb347', [0, 2.3, -1.9])
  // ящики-рубильники
  b.reset()
  for (const w of SWITCHES) {
    b.at(w.x, 0, w.z)
    b.cyl(0.08, 0.1, 1, 6, '#2b344f', [0, 0.5, 0])
    b.box(0.6, 0.6, 0.35, '#c8323c', [0, 1.25, 0])
    b.box(0.68, 0.12, 0.45, SNOW, [0, 1.6, 0])
  }
  // снеговики-декорации
  for (const [x, z] of [[-42, 18], [31, 20], [-8, 50], [44, -44]]) {
    b.at(x, 0, z)
    b.ball(0.75, SNOW, [0, 0.6, 0]); b.ball(0.52, SNOW, [0, 1.6, 0]); b.ball(0.36, SNOW, [0, 2.35, 0])
    b.cone(0.08, 0.42, 6, '#ff8c2b', [0, 2.35, 0.5], [Math.PI / 2, 0, 0])
    for (const s of [-0.12, 0.12]) b.ball(0.045, '#111522', [s, 2.46, 0.33])
    b.cyl(0.26, 0.26, 0.4, 10, '#222a40', [0, 2.82, 0]); b.cyl(0.42, 0.42, 0.06, 10, '#222a40', [0, 2.63, 0])
    b.add(new THREE.TorusGeometry(0.36, 0.09, 5, 12), '#d93843', [0, 2.05, 0], [Math.PI / 2, 0, 0])
    for (const s of [-1, 1]) b.cyl(0.03, 0.04, 1, 4, dark, [s * 0.75, 1.85, 0], [0, 0, -s * 1.1])
  }
  return { solid: b.build(), light: light.build() }
}

// Провисающие гирлянды над улицами: каждая группа включается своим рубильником.
const STRINGS = [
  [[-21, 4.2, -5, 4.2], [-33, 4.2, -33, -4.2], [-44, 4.2, -44, -4.2], [-28, 10, -20, 10]],
  [[20, -25.8, 20, -34.2], [28, -20, 20, -20], [33, -25.8, 33, -34.2], [44, -25.8, 44, -34.2]],
  [[-12, -25.8, -12, -34.2], [0, -25.8, 0, -34.2], [12, -25.8, 12, -34.2], [-28, -18, -20, -18]],
  [[-4.4, 40, 4.4, 40], [-4.4, 48, 4.4, 48], [-4.4, 14, 4.4, 14], [-4.4, 22, 4.4, 22]],
]
function buildStrings(set) {
  const b = new Builder()
  for (const [x1, z1, x2, z2] of set) {
    for (let i = 0; i <= 18; i++) {
      const t = i / 18
      b.ball(0.085, ['#ff4757', '#ffd32a', '#2ed573', '#3dc1ff'][i % 4], [x1 + (x2 - x1) * t, 8 - Math.sin(t * Math.PI) * 0.7, z1 + (z2 - z1) * t], [1, 1.3, 1], 0)
    }
    for (const [x, z] of [[x1, z1], [x2, z2]]) b.cyl(0.05, 0.07, 8.1, 5, '#4a2b1c', [x, 4.05, z])
  }
  return b.build()
}

function StringLights() {
  const geos = useMemo(() => STRINGS.map(buildStrings), [])
  const mats = useMemo(() => STRINGS.map(() => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })), [])
  useFrame(({ clock }) => {
    const on = useGame.getState().switches
    mats.forEach((m, i) => m.color.setScalar(on.includes('w' + i) ? 2.2 + Math.sin(clock.elapsedTime * 3 + i) * 0.6 : 0.16))
  })
  return geos.map((g, i) => <mesh key={i} geometry={g} material={mats[i]} />)
}

// отсветы фонарей и окон на снегу (дёшево и без лишних источников света)
function LampGlows() {
  const ref = useRef(), halo = useRef()
  const haloGeo = useMemo(() => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(LAMPS.flatMap(([x, z]) => [x, 3.6, z]), 3)), [])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2)
    LAMPS.forEach(([x, z], i) => { m.compose(new THREE.Vector3(x, 0.09 + groundHeight(x, z), z), q, new THREE.Vector3(7, 7, 1)); ref.current.setMatrixAt(i, m) })
    ref.current.instanceMatrix.needsUpdate = true
  }, [])
  useFrame(() => {
    ref.current.material.opacity = 0.42 * rt.night
    halo.current.material.opacity = 0.75 * rt.night
  })
  return (
    <>
      <instancedMesh ref={ref} args={[null, null, LAMPS.length]} frustumCulled={false}>
        <planeGeometry />
        <meshBasicMaterial map={glowTexture()} color="#ff9d3d" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </instancedMesh>
      <points ref={halo} geometry={haloGeo}>
        <pointsMaterial map={glowTexture()} color="#ffb658" size={2.6} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </>
  )
}

// настоящие источники света переезжают к ближайшим к игроку фонарям
function LampLights({ count }) {
  const refs = useRef([]), timer = useRef(0)
  useFrame((_, dt) => {
    timer.current -= dt
    refs.current.forEach((l) => l && (l.intensity = 26 * rt.night))
    if (timer.current > 0) return
    timer.current = 0.25
    const { x, z } = rt.shadowTarget
    const near = [...LAMPS].sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z))
    refs.current.forEach((l, i) => l && l.position.set(near[i][0], 3.5, near[i][1]))
  })
  return Array.from({ length: count }, (_, i) => (
    <pointLight key={i} ref={(l) => (refs.current[i] = l)} color="#ffa84a" distance={13} decay={1.6} />
  ))
}

export default function World({ quality }) {
  const solidMat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85 }), [])
  const lightMat = useMemo(() => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), [])
  const ground = useMemo(buildGround, [])
  const props = useMemo(buildProps, [])
  useFrame(() => { lightMat.color.setScalar(0.75 + rt.night * 0.85) })
  return (
    <group>
      <mesh geometry={ground} material={solidMat} receiveShadow />
      <mesh position={[0, -0.32, RIVER.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[240, RIVER.half * 2]} />
        <meshStandardMaterial color="#5f93cf" roughness={0.12} metalness={0.45} emissive="#10305a" emissiveIntensity={0.5} />
      </mesh>
      <mesh geometry={props.solid} material={solidMat} castShadow receiveShadow />
      <mesh geometry={props.light} material={lightMat} />
      <Buildings solidMat={solidMat} lightMat={lightMat} />
      <Trees solidMat={solidMat} />
      <StringLights />
      <LampGlows />
      <LampLights key={quality} count={quality === 'high' ? 10 : quality === 'medium' ? 6 : 3} />
    </group>
  )
}
