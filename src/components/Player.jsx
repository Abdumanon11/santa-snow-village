import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import SantaModel from './SantaModel'
import { addFootprint } from './Footprints'
import { rt } from '../state/runtime'
import { useGame } from '../state/store'
import { onRoad, groundHeight } from '../data/world'
import { sfx } from '../audio/AudioManager'

const lerp = THREE.MathUtils.lerp

// Отрисовка и анимация Санты. Веса ходьбы, бега и прыжка смешиваются плавно.
export default function Player() {
  const group = useRef(), model = useRef(), ring = useRef()
  const a = useRef({ phase: 0, walk: 0, run: 0, air: 0, side: 1 })

  useFrame((_, dt) => {
    const s = useGame.getState(), p = rt.player, st = a.current
    const paused = s.screen === 'paused'
    group.current.visible = !s.driving && !(s.fp && !s.topView && s.screen !== 'menu')
    if (s.driving || paused) return
    group.current.position.set(p.x, p.y, p.z)
    let d = p.yaw - group.current.rotation.y
    d = Math.atan2(Math.sin(d), Math.cos(d))
    group.current.rotation.y += d * Math.min(1, dt * 14)

    const k = Math.min(1, dt * 9)
    const speed = s.screen === 'playing' ? p.speed : 0
    st.walk = lerp(st.walk, Math.min(1, speed / 3), k)
    st.run = lerp(st.run, THREE.MathUtils.clamp((speed - 4.6) / 2.6, 0, 1), k)
    st.air = lerp(st.air, p.grounded ? 0 : 1, Math.min(1, dt * 12))
    const prev = st.phase
    st.phase += dt * speed * lerp(2.05, 1.45, st.run) * (p.grounded ? 1 : 0.3)

    const m = model.current, t = rt.time
    const sin = Math.sin(st.phase), cos = Math.cos(st.phase)
    const stride = lerp(0.62, 1.05, st.run) * st.walk * (1 - st.air)
    m.legL.current.rotation.x = -sin * stride - st.air * 0.7
    m.legR.current.rotation.x = sin * stride + st.air * 0.25
    m.kneeL.current.rotation.x = Math.max(0, cos) * stride * 1.3 + st.air * 1.1
    m.kneeR.current.rotation.x = Math.max(0, -cos) * stride * 1.3 + st.air * 0.6
    m.armL.current.rotation.x = sin * stride * 0.9 - st.air * 1.2
    m.armR.current.rotation.x = -sin * stride * 0.9 - st.air * 1.2
    m.armL.current.rotation.z = -0.18 - st.air * 0.7
    m.armR.current.rotation.z = 0.18 + st.air * 0.7
    const bend = -0.15 - st.run * 1.0 - Math.sin(t * 2) * 0.04 * (1 - st.walk)
    m.elbowL.current.rotation.x = m.elbowR.current.rotation.x = bend
    const bob = Math.abs(cos) * lerp(0.06, 0.13, st.run) * st.walk
    m.body.current.position.y = 0.8 + bob + Math.sin(t * 2) * 0.012 * (1 - st.walk)
    m.body.current.rotation.x = 0.05 * st.walk + 0.22 * st.run
    m.body.current.rotation.z = sin * 0.05 * st.walk
    m.body.current.rotation.y = sin * 0.09 * st.walk
    m.head.current.rotation.x = -0.14 * st.run
    m.head.current.rotation.y = Math.sin(t * 0.6) * 0.25 * (1 - st.walk)
    m.hat.current.rotation.x = -0.25 * st.run + Math.sin(st.phase * 2) * 0.09 * st.walk
    m.sack.current.rotation.x = Math.sin(st.phase * 2 + 1) * 0.11 * st.walk

    // шаги и следы: два касания земли за цикл
    if (p.grounded && speed > 0.6 && Math.floor(prev / Math.PI) !== Math.floor(st.phase / Math.PI)) {
      st.side *= -1
      const road = onRoad(p.x, p.z) || groundHeight(p.x, p.z) > 0.02
      sfx(road ? 'road' : 'step')
      if (!road) addFootprint(p.x + Math.cos(p.yaw) * 0.2 * st.side, p.z - Math.sin(p.yaw) * 0.2 * st.side, p.yaw)
    }

    const gh = groundHeight(p.x, p.z)
    ring.current.position.y = gh - p.y + 0.09
    ring.current.scale.setScalar(1 + Math.sin(t * 4) * 0.05)
    ring.current.material.color.set(s.perks.includes('crown') ? '#7df9ff' : '#ffd23f').multiplyScalar(1.6)
  })

  return (
    <group ref={group}>
      <SantaModel ref={model} />
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.66, 0.8, 32]} />
        <meshBasicMaterial color="#ffd23f" transparent opacity={0.9} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}
