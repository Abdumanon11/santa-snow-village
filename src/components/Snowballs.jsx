import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { rt } from '../state/runtime'
import { input } from '../input/input'
import { useGame } from '../state/store'
import { groundHeight } from '../data/world'
import { sfx } from '../audio/AudioManager'

// Снежки: ими сбивают тролля-воришку.
export default function Snowballs() {
  const balls = useRef([]), meshes = useRef([])
  const next = useRef(0)

  useFrame((_, delta) => {
    const s = useGame.getState(), dt = Math.min(delta, 0.05)
    if (s.screen !== 'playing') return
    if (input.throwQueued) {
      input.throwQueued = false
      if (!s.driving) {
        const fp = s.fp && !s.topView
        const yaw = fp ? rt.cam.yaw + Math.PI : rt.player.yaw
        const pitch = fp ? 0.2 - rt.cam.pitch : 0.05
        const h = Math.cos(pitch) * 20
        balls.current[next.current] = { x: rt.player.x, y: rt.player.y + 1.7, z: rt.player.z, vx: Math.sin(yaw) * h, vy: Math.sin(pitch) * 20 + 2, vz: Math.cos(yaw) * h }
        next.current = (next.current + 1) % 6
        sfx('jump')
      }
    }
    meshes.current.forEach((mesh, i) => {
      const b = balls.current[i]
      mesh.visible = !!b
      if (!b) return
      b.vy -= 9 * dt
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt
      mesh.position.set(b.x, b.y, b.z)
      if (rt.thief && rt.thief.stun <= 0 && Math.hypot(b.x - rt.thief.x, b.z - rt.thief.z) < 0.9 && b.y < 2.6) {
        rt.thief.stun = 4
        s.catchThief(); s.burst(b.x, b.y, b.z, '#7df9ff'); sfx('pickup')
        balls.current[i] = null
        return
      }
      if (b.y < groundHeight(b.x, b.z)) balls.current[i] = null
    })
  })

  return (
    <>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} ref={(m) => (meshes.current[i] = m)} visible={false}>
          <sphereGeometry args={[0.16, 10, 8]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      ))}
    </>
  )
}
