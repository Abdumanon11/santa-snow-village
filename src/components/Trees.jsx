import { useMemo, useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { TREES, DECOR_TREES, BIG_TREE } from '../data/world'
import { Builder } from '../utils/geo'
import { useGame } from '../state/store'
import { rt } from '../state/runtime'

function fir(b, greens = ['#1d5c47', '#216a50', '#27785a']) {
  b.cyl(0.22, 0.3, 1, 6, '#5c3b28', [0, 0.5, 0])
  ;[[1.55, 1.7, 1.55], [1.2, 1.5, 2.45], [0.85, 1.35, 3.3]].forEach(([r, h, y], i) => {
    b.cone(r, h, 8, greens[i], [0, y, 0], [0, i * 0.4, 0])
    b.cone(r * 0.66, h * 0.5, 8, '#e8f1ff', [0, y + h * 0.27, 0], [0, i * 0.4, 0])
  })
}

const BULB_COLORS = ['#ff4757', '#ffd32a', '#2ed573', '#3dc1ff', '#ff6bd6']
// три группы лампочек мигают по очереди
function garlands(groups, x, z, scale, tiers, turns, count) {
  for (let i = 0; i < count; i++) {
    const t = i / count
    const y = (tiers[0] + (tiers[1] - tiers[0]) * t) * scale
    const r = (tiers[2] * (1 - t) + 0.22) * scale
    const a = t * Math.PI * 2 * turns
    groups[i % 3].ball(0.085 * Math.max(0.9, scale * 0.75), BULB_COLORS[i % 5], [x + Math.cos(a) * r, y, z + Math.sin(a) * r], [1, 1, 1], 0)
  }
}

export default function Trees({ solidMat }) {
  const inst = useRef()
  const geo = useMemo(() => { const b = new Builder(); fir(b); return b.build() }, [])

  const decor = useMemo(() => {
    const solid = new Builder(), groups = [new Builder(), new Builder(), new Builder()]
    DECOR_TREES.forEach(([x, z, s]) => {
      const k = s * 1.4
      solid.at(x, 0, z)
      const tmp = new Builder(); fir(tmp, ['#17604a', '#1c6e52', '#22805c'])
      const g = tmp.build()
      const pos = g.attributes.position
      // переносим готовую ель с сохранением цветов
      g.scale(k, k, k).translate(x, 0, z)
      pos.needsUpdate = true
      solid.parts.push(g)
      solid.at(x, 0, z).ball(0.22 * k, '#ffd32a', [0, 4.15 * k, 0], [1, 1, 1], 0)
      garlands(groups, x, z, k, [1, 3.8, 1.45], 4, 46)
    })
    return { solid: solid.build(), groups: groups.map((g) => g.build()) }
  }, [])

  const big = useMemo(() => {
    const solid = new Builder(), groups = [new Builder(), new Builder(), new Builder()]
    solid.cyl(3.2, 3.4, 0.5, 16, '#7a808f', [0, 0.25, 0])
    solid.cyl(3.0, 3.0, 0.12, 16, '#eef4ff', [0, 0.55, 0])
    solid.cyl(0.6, 0.8, 2, 8, '#5c3b28', [0, 1.4, 0])
    for (let i = 0; i < 6; i++) {
      const r = 3.6 - i * 0.5, y = 2.6 + i * 1.25
      solid.cone(r, 2.3, 11, i % 2 ? '#1c6e52' : '#17604a', [0, y, 0], [0, i * 0.5, 0])
      solid.cone(r * 0.55, 0.9, 11, '#e8f1ff', [0, y + 0.75, 0], [0, i * 0.5, 0])
      for (let j = 0; j < 7 - i; j++) {
        const a = (j / (7 - i)) * Math.PI * 2 + i
        solid.ball(0.2, BULB_COLORS[(i + j) % 5], [Math.cos(a) * r * 0.82, y - 0.7, Math.sin(a) * r * 0.82], [1, 1, 1], 1)
      }
    }
    garlands(groups, 0, 0, 1, [1.9, 9.6, 3.3], 8, 190)
    const star = new THREE.Shape()
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.34 : 0.85
      star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
    }
    const starGeo = new THREE.ExtrudeGeometry(star, { depth: 0.2, bevelEnabled: false }); starGeo.translate(0, 0, -0.1)
    return { solid: solid.build(), groups: groups.map((g) => g.build()), star: starGeo }
  }, [])

  const bulbMats = useMemo(() => [0, 1, 2].map(() => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })), [])
  const bigMats = useMemo(() => [0, 1, 2].map(() => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })), [])
  const starMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#665a30', toneMapped: false }), [])
  const starRef = useRef(), beam = useRef(), bigLight = useRef()

  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color()
    TREES.forEach(([x, z, s], i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), (i * 2.4) % 6.28)
      m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s, s * (0.9 + (i % 5) * 0.06), s))
      inst.current.setMatrixAt(i, m)
      inst.current.setColorAt(i, c.setScalar(0.85 + (i % 7) * 0.05))
    })
    inst.current.instanceMatrix.needsUpdate = true
    inst.current.computeBoundingSphere()
  }, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const lit = useGame.getState().finished && rt.time - rt.finaleAt > 0
    bulbMats.forEach((m, i) => m.color.setScalar(1.1 + Math.max(0, Math.sin(t * 2.2 + i * 2.1)) * 1.6))
    bigMats.forEach((m, i) => m.color.setScalar(lit ? 1.6 + Math.max(0, Math.sin(t * 5 + i * 2.1)) * 2.4 : 0.22))
    starMat.color.set(lit ? '#ffd860' : '#6e6038'); if (lit) starMat.color.multiplyScalar(3)
    starRef.current.rotation.y = lit ? t * 1.2 : 0
    beam.current.visible = lit
    bigLight.current.intensity = lit ? 90 : 8
  })

  return (
    <group>
      <instancedMesh ref={inst} args={[geo, solidMat, TREES.length]} castShadow receiveShadow />
      <mesh geometry={decor.solid} material={solidMat} castShadow />
      {decor.groups.map((g, i) => <mesh key={i} geometry={g} material={bulbMats[i]} />)}
      <group position={[BIG_TREE.x, 0, BIG_TREE.z]}>
        <mesh geometry={big.solid} material={solidMat} castShadow />
        {big.groups.map((g, i) => <mesh key={i} geometry={g} material={bigMats[i]} />)}
        <mesh ref={starRef} geometry={big.star} material={starMat} position={[0, 10.9, 0]} />
        <mesh ref={beam} position={[0, 34, 0]} visible={false}>
          <cylinderGeometry args={[2.2, 0.4, 46, 16, 1, true]} />
          <meshBasicMaterial color="#ffe9a8" transparent opacity={0.09} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        <pointLight ref={bigLight} position={[0, 4, 4.5]} color="#ffcf7a" distance={28} decay={1.7} />
      </group>
    </group>
  )
}
