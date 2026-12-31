import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { rt } from '../state/runtime'
import { useGame } from '../state/store'
import { collide, groundHeight } from '../data/world'

const point = () => ({ x: (Math.random() - 0.5) * 32, z: (Math.random() - 0.5) * 32 })

// Снежный тролль бегает по деревне с мешком и крадёт очки.
export default function Thief() {
  const ref = useRef()
  const me = useRef({ x: 8, z: -6, stun: 0, goal: point(), timer: 30, walk: 0 })
  useEffect(() => {
    rt.thief = me.current
    return () => { rt.thief = null }
  }, [])

  useFrame((_, delta) => {
    const s = useGame.getState(), t = me.current, dt = Math.min(delta, 0.05)
    ref.current.visible = s.screen !== 'menu'
    if (s.screen !== 'playing') return
    if (t.stun > 0) {
      t.stun -= dt
      t.timer = 30
    } else {
      const dx = t.goal.x - t.x, dz = t.goal.z - t.z, d = Math.hypot(dx, dz)
      t.walk += dt
      if (d < 1 || t.walk > 6) { t.goal = point(); t.walk = 0 }
      else {
        t.x += (dx / d) * 4.5 * dt; t.z += (dz / d) * 4.5 * dt
        collide(t, 0.5, [])
        ref.current.rotation.y = Math.atan2(dx, dz)
      }
      t.timer -= dt
      if (t.timer <= 0) { t.timer = 30; s.steal() }
    }
    ref.current.position.set(t.x, groundHeight(t.x, t.z), t.z)
    ref.current.rotation.z = t.stun > 0 ? Math.PI / 2 : 0
  })

  return (
    <group ref={ref}>
      {/* туловище, живот и голова */}
      <mesh position={[0, 0.75, 0]} scale={[1, 1.1, 0.9]}><dodecahedronGeometry args={[0.6]} /><meshStandardMaterial color="#3a6ea5" flatShading /></mesh>
      <mesh position={[0, 0.65, 0.35]}><dodecahedronGeometry args={[0.32]} /><meshStandardMaterial color="#bfe3f5" flatShading /></mesh>
      <mesh position={[0, 1.6, 0]}><dodecahedronGeometry args={[0.42]} /><meshStandardMaterial color="#4f86bd" flatShading /></mesh>
      <mesh position={[0, 1.48, 0.4]}><sphereGeometry args={[0.13, 8, 6]} /><meshStandardMaterial color="#8e5ea2" /></mesh>
      {[-1, 1].map((k) => (
        <group key={k}>
          <mesh position={[k * 0.25, 2.05, 0]} rotation={[0, 0, -k * 0.5]}><coneGeometry args={[0.11, 0.5, 6]} /><meshStandardMaterial color="#dff6ff" emissive="#4cc9f0" emissiveIntensity={0.4} /></mesh>
          <mesh position={[k * 0.15, 1.68, 0.38]}><sphereGeometry args={[0.07, 8, 6]} /><meshBasicMaterial color="#ffd23f" /></mesh>
          <mesh position={[k * 0.65, 0.85, 0]} rotation={[0, 0, k * 0.4]}><capsuleGeometry args={[0.14, 0.6, 4, 8]} /><meshStandardMaterial color="#3a6ea5" /></mesh>
          <mesh position={[k * 0.28, 0.15, 0.1]}><boxGeometry args={[0.32, 0.3, 0.5]} /><meshStandardMaterial color="#2c527c" /></mesh>
        </group>
      ))}
      <mesh position={[0, 1.15, -0.65]}><sphereGeometry args={[0.42, 10, 8]} /><meshStandardMaterial color="#8d6346" /></mesh>
    </group>
  )
}
