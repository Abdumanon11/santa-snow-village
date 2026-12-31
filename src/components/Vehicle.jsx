import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Builder, glowTexture } from '../utils/geo'
import { rt } from '../state/runtime'
import { useGame } from '../state/store'

function body(paint) {
  const b = new Builder()
  b.box(2.1, 0.62, 3.9, paint, [0, 0.82, 0])
  b.box(1.95, 0.25, 1.15, paint, [0, 1.2, 1.3], [0.08, 0, 0])
  b.box(1.9, 0.14, 1.7, paint, [0, 2.12, -0.25])
  for (const s of [-1, 1]) for (const z of [0.55, -1.05]) b.box(0.12, 1, 0.12, paint, [s * 0.9, 1.6, z])
  b.box(1.75, 0.8, 0.06, '#8fd3ff', [0, 1.62, 0.62], [-0.18, 0, 0])
  b.box(2.2, 0.22, 0.25, '#f4f6fb', [0, 0.65, 2.02]); b.box(2.2, 0.22, 0.25, '#f4f6fb', [0, 0.65, -2.02])
  b.box(2.14, 0.1, 3.92, '#ffd166', [0, 0.98, 0])
  b.box(1.8, 0.12, 0.3, '#f4f6fb', [0, 2.24, 0.4])
  // водитель-эльф не нужен: за рулём Санта, виден только когда он внутри
  // багажник на крыше с подарками
  ;[['#2f9e63', -0.45, -0.3, 0.62], ['#3b82f6', 0.35, -0.65, 0.5], ['#a855f7', 0.4, 0.05, 0.4], ['#f59e0b', -0.25, -0.85, 0.36]].forEach(([c, x, z, k]) => {
    b.box(k, k, k, c, [x, 2.2 + k / 2, z])
    b.box(k + 0.02, k + 0.02, 0.09, '#f4f6fb', [x, 2.2 + k / 2, z])
    b.box(0.09, k + 0.02, k + 0.02, '#f4f6fb', [x, 2.2 + k / 2, z])
  })
  return b.build()
}

export default function Vehicle() {
  const group = useRef(), driver = useRef(), wheels = useRef([]), beams = useRef()
  const turbo = useGame((s) => s.perks.includes('turbo'))
  const geo = useMemo(() => body(turbo ? '#e8a21c' : '#cf2733'), [turbo])
  const wheel = useMemo(() => {
    const b = new Builder()
    b.cyl(0.5, 0.5, 0.36, 12, '#171a24', [0, 0, 0], [0, 0, Math.PI / 2])
    b.cyl(0.24, 0.24, 0.4, 8, '#d5dbe8', [0, 0, 0], [0, 0, Math.PI / 2])
    b.box(0.42, 0.34, 0.08, '#8892a8', [0, 0, 0])
    return b.build()
  }, [])

  useFrame((_, dt) => {
    const c = rt.car
    group.current.position.set(c.x, rt.player.y && useGame.getState().driving ? rt.player.y : 0, c.z)
    group.current.rotation.y = c.yaw
    if (useGame.getState().screen === 'playing') wheels.current.forEach((w) => (w.rotation.x += (c.v * dt) / 0.5))
    const on = useGame.getState().driving
    driver.current.visible = on
    beams.current.visible = on
  })

  return (
    <group ref={group}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial vertexColors flatShading roughness={0.35} metalness={0.25} />
      </mesh>
      {[[-1.08, 1.3], [1.08, 1.3], [-1.08, -1.3], [1.08, -1.3]].map(([x, z], i) => (
        <mesh key={i} ref={(m) => (wheels.current[i] = m)} geometry={wheel} position={[x, 0.5, z]} castShadow>
          <meshStandardMaterial vertexColors flatShading />
        </mesh>
      ))}
      {[-0.7, 0.7].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.86, 1.97]}><boxGeometry args={[0.36, 0.22, 0.06]} /><meshBasicMaterial color={[3, 2.6, 1.6]} toneMapped={false} /></mesh>
          <mesh position={[x, 0.86, -1.97]}><boxGeometry args={[0.3, 0.16, 0.06]} /><meshBasicMaterial color={[2.2, 0.2, 0.2]} toneMapped={false} /></mesh>
        </group>
      ))}
      <group ref={driver} position={[-0.35, 1.15, -0.2]}>
        <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.28, 0.36, 0.5, 8]} /><meshStandardMaterial color="#d12b34" flatShading /></mesh>
        <mesh position={[0, 0.62, 0]}><icosahedronGeometry args={[0.23, 1]} /><meshStandardMaterial color="#f2b896" flatShading /></mesh>
        <mesh position={[0, 0.52, 0.13]}><icosahedronGeometry args={[0.2, 1]} /><meshStandardMaterial color="#f6f7fb" flatShading /></mesh>
        <mesh position={[0, 0.91, -0.03]} rotation={[-0.3, 0, 0]}><coneGeometry args={[0.22, 0.36, 8]} /><meshStandardMaterial color="#d12b34" flatShading /></mesh>
      </group>
      <mesh ref={beams} position={[0, 0.1, 6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.5, 8]} />
        <meshBasicMaterial map={glowTexture()} color="#ffe6a8" transparent opacity={0.45} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  )
}
