import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { rt } from '../state/runtime'
import { useGame } from '../state/store'

export default function Sleigh() {
  const ref = useRef()
  useFrame(() => {
    const p = rt.player
    ref.current.visible = useGame.getState().flying
    ref.current.position.set(p.x, p.y, p.z)
    ref.current.rotation.y = p.yaw
  })
  return (
    <group ref={ref} visible={false}>
      <mesh position={[0, 0.25, 0]}><boxGeometry args={[1.6, 0.35, 2.4]} /><meshStandardMaterial color="#c1121f" /></mesh>
      <mesh position={[0, 0.75, 1.15]}><boxGeometry args={[1.6, 0.8, 0.2]} /><meshStandardMaterial color="#c1121f" /></mesh>
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x, -0.1, 0.1]}><boxGeometry args={[0.12, 0.12, 2.9]} /><meshStandardMaterial color="#ffd23f" /></mesh>
      ))}
    </group>
  )
}
