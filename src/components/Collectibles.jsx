import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { GIFTS, BELLS, RINGS, SWITCHES } from '../data/quests'
import { HOUSES, DELIVERY, doorPos, groundHeight } from '../data/world'
import { useGame } from '../state/store'
import { rt } from '../state/runtime'
import { Builder, glowTexture } from '../utils/geo'

const PALETTE = [['#e63946', '#ffd166'], ['#2a9d5c', '#f6f7fb'], ['#3b82f6', '#ffd166'], ['#a855f7', '#f6f7fb'], ['#f97316', '#2a9d5c']]

function giftGeo(c, ribbon) {
  const box = new Builder(), lid = new Builder()
  box.box(0.72, 0.56, 0.72, c, [0, 0.28, 0])
  box.box(0.74, 0.57, 0.14, ribbon, [0, 0.285, 0]); box.box(0.14, 0.57, 0.74, ribbon, [0, 0.285, 0])
  lid.box(0.82, 0.16, 0.82, c, [0, 0.64, 0])
  lid.box(0.84, 0.17, 0.15, ribbon, [0, 0.645, 0]); lid.box(0.15, 0.17, 0.84, ribbon, [0, 0.645, 0])
  for (const s of [-1, 1]) lid.add(new THREE.TorusGeometry(0.14, 0.05, 4, 8), ribbon, [s * 0.13, 0.84, 0], [0, 0, s * 0.5])
  return { box: box.build(), lid: lid.build() }
}

function Glow({ color, scale = 2.6, y = 0.6 }) {
  return (
    <sprite position={[0, y, 0]} scale={scale}>
      <spriteMaterial map={glowTexture()} color={color} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  )
}

function Gift({ gift, geo, mat }) {
  const ref = useRef()
  const y = groundHeight(gift.x, gift.z)
  useFrame(() => {
    ref.current.rotation.y = rt.time * 0.9 + gift.x
    ref.current.position.y = y + 0.25 + Math.sin(rt.time * 2.4 + gift.z) * 0.14
  })
  return (
    <group position={[gift.x, 0, gift.z]}>
      <group ref={ref} scale={gift.secret ? 1.25 : 1}>
        <mesh geometry={geo.box} material={mat} castShadow />
        <mesh geometry={geo.lid} material={mat} castShadow />
      </group>
      <Glow color={gift.secret ? '#ffd23f' : '#8fd8ff'} scale={gift.secret ? 3 : 1.9} y={1.1} />
    </group>
  )
}

// анимация открытия: крышка улетает, из коробки вылетают искры
function Burst({ b, mat }) {
  const lid = useRef(), box = useRef(), pts = useRef(), age = useRef(0)
  const geo = useMemo(() => giftGeo(...b.color), [b])
  const { pgeo, vel } = useMemo(() => {
    const n = 46, vel = []
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = 0.5 + Math.random() * 2.2
      vel.push([Math.cos(a) * r, 2 + Math.random() * 4, Math.sin(a) * r])
    }
    return { vel, pgeo: new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)) }
  }, [])
  useFrame((_, dt) => {
    const t = (age.current += dt)
    lid.current.position.set(t * 0.8, t * 4.5 - t * t * 3.4, 0)
    lid.current.rotation.set(t * 5, 0, t * 3)
    const k = Math.max(0, 1 - Math.max(0, t - 0.7) * 1.4)
    box.current.scale.set(k * (1 + Math.max(0, 0.25 - t)), k, k * (1 + Math.max(0, 0.25 - t)))
    lid.current.scale.setScalar(k)
    const p = pgeo.attributes.position
    vel.forEach(([x, y, z], i) => p.setXYZ(i, x * t, 0.6 + y * t - 3.6 * t * t, z * t))
    p.needsUpdate = true
    pts.current.material.opacity = Math.max(0, 1 - t / 1.5)
  })
  return (
    <group position={[b.x, b.y, b.z]}>
      <mesh ref={box} geometry={geo.box} material={mat} />
      <mesh ref={lid} geometry={geo.lid} material={mat} />
      <points ref={pts} geometry={pgeo} frustumCulled={false}>
        <pointsMaterial map={glowTexture()} color={[3, 2.3, 0.8]} size={0.5} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </points>
    </group>
  )
}

function Bell({ b }) {
  const ref = useRef()
  const y = groundHeight(b.x, b.z)
  useFrame(() => { ref.current.rotation.set(0, rt.time, Math.sin(rt.time * 4) * 0.3); ref.current.position.y = y + 1 + Math.sin(rt.time * 3) * 0.12 })
  return (
    <group position={[b.x, 0, b.z]}>
      <group ref={ref}>
        <mesh><sphereGeometry args={[0.3, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#ffc83d" metalness={0.7} roughness={0.25} emissive="#8a5a00" /></mesh>
        <mesh position={[0, -0.14, 0]}><cylinderGeometry args={[0.3, 0.42, 0.28, 10, 1, true]} /><meshStandardMaterial color="#ffc83d" metalness={0.7} roughness={0.25} emissive="#8a5a00" side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, -0.3, 0]}><icosahedronGeometry args={[0.1, 0]} /><meshStandardMaterial color="#b8860b" /></mesh>
        <mesh position={[0, 0.36, 0]}><torusGeometry args={[0.09, 0.035, 5, 10]} /><meshStandardMaterial color="#d12b34" /></mesh>
      </group>
      <Glow color="#ffc83d" y={1} />
    </group>
  )
}

function Ring({ r, current }) {
  const ref = useRef()
  const prev = useGame((s) => (s.rings ? RINGS[s.rings - 1] : null))
  const from = prev || { x: 9, z: 0 }
  const yaw = Math.atan2(r.x - from.x, r.z - from.z)
  useFrame(() => ref.current.scale.setScalar(current ? 1 + Math.sin(rt.time * 5) * 0.05 : 0.8))
  return (
    <group position={[r.x, 1.9, r.z]} rotation={[0, yaw, 0]}>
      <mesh ref={ref}>
        <torusGeometry args={[2.3, 0.16, 8, 36]} />
        <meshBasicMaterial color={current ? [0.4, 2.8, 1.4] : [0.5, 0.6, 1]} toneMapped={false} transparent opacity={current ? 1 : 0.45} />
      </mesh>
    </group>
  )
}

function Switch({ w, on }) {
  return (
    <group position={[w.x, 1.25, w.z]}>
      <group rotation={[on ? 0.7 : -0.7, 0, 0]}>
        <mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0.04, 0.04, 0.55, 6]} /><meshStandardMaterial color="#d5dbe8" /></mesh>
        <mesh position={[0, 0.57, 0]}><icosahedronGeometry args={[0.11, 1]} /><meshBasicMaterial color={on ? [0.3, 2.4, 0.7] : [2.6, 0.3, 0.3]} toneMapped={false} /></mesh>
      </group>
    </group>
  )
}

function DoorMarker({ h }) {
  const d = doorPos(h)
  const ref = useRef()
  useFrame(() => { ref.current.position.y = 3.9 + Math.sin(rt.time * 3) * 0.2; ref.current.rotation.y = rt.time * 2 })
  return (
    <group position={[d.x, 0, d.z]}>
      <mesh ref={ref}><octahedronGeometry args={[0.35, 0]} /><meshBasicMaterial color={[0.3, 2.6, 0.9]} toneMapped={false} /></mesh>
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.8, 1, 24]} /><meshBasicMaterial color={[0.3, 2, 0.8]} transparent opacity={0.8} toneMapped={false} /></mesh>
    </group>
  )
}

export default function Collectibles() {
  const gifts = useGame((s) => s.gifts)
  const bells = useGame((s) => s.bells)
  const rings = useGame((s) => s.rings)
  const quest = useGame((s) => (s.active ? s.quest : -1))
  const switches = useGame((s) => s.switches)
  const delivered = useGame((s) => s.delivered)
  const bursts = useGame((s) => s.bursts)
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.55, emissive: '#2a1a22' }), [])
  const geos = useMemo(() => PALETTE.map((c) => giftGeo(...c)), [])
  const gold = useMemo(() => giftGeo('#e8b020', '#d12b34'), [])
  return (
    <>
      {GIFTS.filter((g) => !gifts.includes(g.id)).map((g) => (
        <Gift key={g.id} gift={g} mat={mat} geo={g.secret ? gold : geos[Number(g.id.slice(1)) % geos.length]} />
      ))}
      {bursts.map((b) => <Burst key={b.id} b={b} mat={mat} />)}
      {quest === 2 && BELLS.filter((b) => !bells.includes(b.id)).map((b) => <Bell key={b.id} b={b} />)}
      {quest === 3 && RINGS.slice(rings, rings + 2).map((r, i) => <Ring key={r.id} r={r} current={i === 0} />)}
      {quest === 1 && HOUSES.filter((h) => DELIVERY.includes(h.id) && !delivered.includes(h.id)).map((h) => <DoorMarker key={h.id} h={h} />)}
      {SWITCHES.map((w) => <Switch key={w.id} w={w} on={switches.includes(w.id)} />)}
      {/* подарки, оставленные у дверей */}
      {HOUSES.filter((h) => delivered.includes(h.id)).map((h, i) => {
        const d = doorPos(h, 0.55)
        const g = geos[i % geos.length]
        return (
          <group key={h.id} position={[d.x + (h.rot % 2 ? 0 : 0.6), 0.18, d.z + (h.rot % 2 ? 0.6 : 0)]} scale={0.8}>
            <mesh geometry={g.box} material={mat} castShadow /><mesh geometry={g.lid} material={mat} />
          </group>
        )
      })}
    </>
  )
}
