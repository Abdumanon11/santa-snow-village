import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { NPCS, QUESTS } from '../data/quests'
import { useGame } from '../state/store'
import { rt } from '../state/runtime'

const M = ({ c }) => <meshStandardMaterial color={c} flatShading roughness={0.8} />
const P = ({ g, a, c, ...p }) => (
  <mesh castShadow {...p}>
    {g === 'box' && <boxGeometry args={a} />}
    {g === 'ball' && <icosahedronGeometry args={a} />}
    {g === 'cyl' && <cylinderGeometry args={a} />}
    {g === 'cone' && <coneGeometry args={a} />}
    {g === 'torus' && <torusGeometry args={a} />}
    <M c={c} />
  </mesh>
)

const LOOK = {
  elf: { coat: '#1f9d5c', hat: '#1f9d5c', legs: '#c8323c', scale: 0.85 },
  granny: { coat: '#7c4dbe', hat: '#e85d75', legs: '#4b3a6b', scale: 0.95 },
  boy: { coat: '#2f7de0', hat: '#f59e0b', legs: '#2a3352', scale: 0.72 },
  mechanic: { coat: '#e07a2f', hat: '#2a3352', legs: '#3c4a78', scale: 1.02 },
}

function Person({ id, arm }) {
  const L = LOOK[id]
  return (
    <group scale={L.scale}>
      {[-0.17, 0.17].map((x) => (
        <group key={x}>
          <P g="cyl" a={[0.13, 0.12, 0.6, 7]} c={L.legs} position={[x, 0.42, 0]} />
          <P g="box" a={[0.26, 0.18, 0.4]} c="#3a241a" position={[x, 0.09, 0.06]} />
        </group>
      ))}
      <P g="cyl" a={[0.28, 0.45, 0.8, 9]} c={L.coat} position={[0, 1.05, 0]} />
      <P g="torus" a={[0.25, 0.09, 5, 10]} c="#f6f7fb" position={[0, 1.45, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <P g="ball" a={[0.3, 1]} c="#f2c0a0" position={[0, 1.75, 0]} />
      {[-0.11, 0.11].map((x) => <P key={x} g="ball" a={[0.038, 0]} c="#1c1d26" position={[x, 1.79, 0.28]} />)}
      {id === 'granny' && <P g="ball" a={[0.33, 1]} c="#d8d8e4" position={[0, 1.82, -0.08]} />}
      {id === 'elf' && [-1, 1].map((s) => <P key={s} g="cone" a={[0.08, 0.26, 4]} c="#f2c0a0" position={[s * 0.33, 1.78, 0]} rotation={[0, 0, -s * 1.3]} />)}
      <P g="cyl" a={[0.31, 0.32, 0.12, 9]} c="#f6f7fb" position={[0, 1.99, 0]} />
      <P g="cone" a={[0.28, id === 'mechanic' ? 0.22 : 0.55, 8]} c={L.hat} position={[0, id === 'mechanic' ? 2.14 : 2.3, 0]} />
      <P g="ball" a={[0.09, 0]} c="#ffd166" position={[0, id === 'mechanic' ? 2.28 : 2.6, 0]} />
      <group position={[-0.36, 1.34, 0]} rotation={[0, 0, -0.25]}><P g="cyl" a={[0.1, 0.09, 0.6, 6]} c={L.coat} position={[0, -0.28, 0]} /></group>
      <group ref={arm} position={[0.36, 1.34, 0]}><P g="cyl" a={[0.1, 0.09, 0.6, 6]} c={L.coat} position={[0, -0.28, 0]} /><P g="ball" a={[0.11, 0]} c="#f2c0a0" position={[0, -0.6, 0]} /></group>
    </group>
  )
}

function Snowman({ arm }) {
  return (
    <group>
      <P g="ball" a={[0.68, 1]} c="#eef4ff" position={[0, 0.55, 0]} />
      <P g="ball" a={[0.48, 1]} c="#eef4ff" position={[0, 1.42, 0]} />
      <P g="ball" a={[0.34, 1]} c="#eef4ff" position={[0, 2.07, 0]} />
      <P g="cone" a={[0.07, 0.4, 6]} c="#ff8c2b" position={[0, 2.06, 0.47]} rotation={[Math.PI / 2, 0, 0]} />
      {[-0.11, 0.11].map((x) => <P key={x} g="ball" a={[0.042, 0]} c="#111522" position={[x, 2.17, 0.31]} />)}
      <P g="torus" a={[0.33, 0.09, 5, 12]} c="#2f9e63" position={[0, 1.8, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <P g="cyl" a={[0.24, 0.24, 0.36, 10]} c="#c8323c" position={[0, 2.54, 0]} />
      <P g="cyl" a={[0.38, 0.38, 0.06, 10]} c="#c8323c" position={[0, 2.36, 0]} />
      <group position={[-0.42, 1.5, 0]} rotation={[0, 0, -1]}><P g="cyl" a={[0.035, 0.04, 0.85, 4]} c="#4a2b1c" position={[0, -0.4, 0]} /></group>
      <group ref={arm} position={[0.42, 1.5, 0]}><P g="cyl" a={[0.035, 0.04, 0.85, 4]} c="#4a2b1c" position={[0, -0.4, 0]} /></group>
    </group>
  )
}

function Npc({ id }) {
  const n = NPCS[id]
  const group = useRef(), arm = useRef(), mark = useRef()
  useFrame(() => {
    const s = useGame.getState(), t = rt.time
    const q = QUESTS[s.quest]
    const wants = q && q.npc === id && !s.active && !s.finished
    mark.current.visible = !!wants
    mark.current.position.y = 3.5 + Math.sin(t * 3) * 0.15
    mark.current.rotation.y = t * 2
    const dx = rt.player.x - n.x, dz = rt.player.z - n.z
    const near = Math.hypot(dx, dz) < 6
    const want = near ? Math.atan2(dx, dz) : n.yaw
    const d = want - group.current.rotation.y
    group.current.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * 0.08
    arm.current.rotation.z = wants || near ? 2.5 + Math.sin(t * 7) * 0.35 : 0.25
    group.current.scale.y = 1 + Math.sin(t * 2.3 + n.x) * 0.015
  })
  return (
    <group position={[n.x, 0, n.z]}>
      <group ref={group} rotation={[0, n.yaw, 0]}>
        {id === 'snowman' ? <Snowman arm={arm} /> : <Person id={id} arm={arm} />}
      </group>
      <group ref={mark} position={[0, 3.5, 0]}>
        <mesh position={[0, 0.18, 0]}><boxGeometry args={[0.18, 0.55, 0.18]} /><meshBasicMaterial color={[2.6, 1.8, 0.2]} toneMapped={false} /></mesh>
        <mesh position={[0, -0.28, 0]}><boxGeometry args={[0.18, 0.18, 0.18]} /><meshBasicMaterial color={[2.6, 1.8, 0.2]} toneMapped={false} /></mesh>
      </group>
    </group>
  )
}

export default function NPCs() {
  return Object.keys(NPCS).map((id) => <Npc key={id} id={id} />)
}
