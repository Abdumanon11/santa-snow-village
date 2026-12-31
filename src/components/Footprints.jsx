import { useMemo, useRef, useLayoutEffect } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

const MAX = 160
let queue = []
export const addFootprint = (x, z, yaw) => queue.push({ x, z, yaw })

export default function Footprints() {
  const ref = useRef(), next = useRef(0)
  const data = useMemo(() => Array.from({ length: MAX }, () => null), [])
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3() }), [])
  useLayoutEffect(() => {
    queue = []
    tmp.m.makeScale(0, 0, 0)
    for (let i = 0; i < MAX; i++) ref.current.setMatrixAt(i, tmp.m)
    ref.current.instanceMatrix.needsUpdate = true
  }, [tmp])
  useFrame(({ clock }) => {
    for (const f of queue.splice(0)) data[next.current++ % MAX] = { ...f, born: clock.elapsedTime }
    data.forEach((f, i) => {
      if (!f) return
      const life = Math.min(1, Math.max(0, (25 - (clock.elapsedTime - f.born)) / 8))
      tmp.e.set(-Math.PI / 2, 0, f.yaw, 'YXZ'); tmp.e.set(-Math.PI / 2, f.yaw, 0, 'YXZ')
      tmp.m.compose(tmp.p.set(f.x, 0.035, f.z), tmp.q.setFromEuler(tmp.e), tmp.s.set(0.17 * life, 0.27 * life, 1))
      ref.current.setMatrixAt(i, tmp.m)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[null, null, MAX]} frustumCulled={false}>
      <circleGeometry args={[1, 8]} />
      <meshBasicMaterial color="#4a5f94" transparent opacity={0.42} depthWrite={false} />
    </instancedMesh>
  )
}
