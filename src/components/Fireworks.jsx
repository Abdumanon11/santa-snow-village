import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { rt } from '../state/runtime'
import { useGame } from '../state/store'
import { glowTexture } from '../utils/geo'
import { sfx } from '../audio/AudioManager'

const SHELLS = 8, PER = 160
const COLORS = [[3, 0.6, 0.6], [0.6, 3, 1], [0.7, 1.4, 3], [3, 2.2, 0.5], [2.6, 0.8, 3]]

export default function Fireworks() {
  const ref = useRef(), timer = useRef(0), slot = useRef(0)
  const data = useMemo(() => {
    const pos = new Float32Array(SHELLS * PER * 3).fill(-100), col = new Float32Array(SHELLS * PER * 3)
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return { geo, pos, col, vel: new Float32Array(SHELLS * PER * 3), life: new Float32Array(SHELLS) }
  }, [])

  useFrame((_, delta) => {
    const s = useGame.getState()
    if (s.screen === 'paused') return
    const dt = Math.min(delta, 0.05)
    const active = s.finished && s.screen !== 'menu' && (s.screen === 'end' || (rt.finaleAt > 0 && rt.time - rt.finaleAt > 9))
    timer.current -= dt
    if (active && timer.current <= 0) {
      timer.current = 0.55 + Math.random() * 0.5
      const i = slot.current++ % SHELLS
      const c = [(Math.random() - 0.5) * 30, 15 + Math.random() * 9, -20 - Math.random() * 14]
      const color = COLORS[(Math.random() * COLORS.length) | 0]
      for (let j = 0; j < PER; j++) {
        const k = (i * PER + j) * 3
        const v = new THREE.Vector3().randomDirection().multiplyScalar(5 + Math.random() * 3)
        data.pos.set(c, k); data.col.set(color, k); data.vel.set([v.x, v.y, v.z], k)
      }
      data.life[i] = 1.8
      sfx('boom')
    }
    for (let i = 0; i < SHELLS; i++) {
      if (data.life[i] <= 0) continue
      data.life[i] -= dt
      for (let j = 0; j < PER; j++) {
        const k = (i * PER + j) * 3
        data.vel[k + 1] -= 3 * dt
        for (let a = 0; a < 3; a++) {
          data.vel[k + a] *= 1 - dt * 0.9
          data.pos[k + a] += data.vel[k + a] * dt
        }
        data.col[k] *= 1 - dt * 0.8; data.col[k + 1] *= 1 - dt * 0.8; data.col[k + 2] *= 1 - dt * 0.8
        if (data.life[i] <= 0) data.pos[k + 1] = -100
      }
    }
    data.geo.attributes.position.needsUpdate = true
    data.geo.attributes.color.needsUpdate = true
  })
  return (
    <points ref={ref} geometry={data.geo} frustumCulled={false}>
      <pointsMaterial map={glowTexture()} vertexColors size={0.9} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} fog={false} />
    </points>
  )
}
