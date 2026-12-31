import { forwardRef, useImperativeHandle, useRef } from 'react'

const RED = '#d12b34', DARK_RED = '#a81f2b', WHITE = '#f6f7fb', SKIN = '#f2b896', BLACK = '#1c1d26', GOLD = '#ffc83d'

const M = ({ c, ...p }) => <meshStandardMaterial color={c} roughness={0.75} flatShading {...p} />
function Part({ g, a, c, ...p }) {
  return (
    <mesh castShadow {...p}>
      {g === 'box' && <boxGeometry args={a} />}
      {g === 'ball' && <icosahedronGeometry args={a} />}
      {g === 'cyl' && <cylinderGeometry args={a} />}
      {g === 'cone' && <coneGeometry args={a} />}
      {g === 'torus' && <torusGeometry args={a} />}
      <M c={c} />
    </mesh>
  )
}

// Санта из суставов: таз → туловище → голова/руки, таз → бёдра → колени.
const SantaModel = forwardRef(function SantaModel(_, ref) {
  const r = {
    root: useRef(), body: useRef(), head: useRef(), hat: useRef(), sack: useRef(),
    armL: useRef(), armR: useRef(), elbowL: useRef(), elbowR: useRef(),
    legL: useRef(), legR: useRef(), kneeL: useRef(), kneeR: useRef(),
  }
  useImperativeHandle(ref, () => r)
  const arm = (s, sh, el) => (
    <group ref={sh} position={[s * 0.47, 0.62, 0]} rotation={[0, 0, s * 0.16]}>
      <Part g="cyl" a={[0.14, 0.13, 0.4, 8]} c={RED} position={[0, -0.18, 0]} />
      <group ref={el} position={[0, -0.36, 0]}>
        <Part g="cyl" a={[0.13, 0.12, 0.3, 8]} c={RED} position={[0, -0.12, 0]} />
        <Part g="cyl" a={[0.15, 0.15, 0.11, 8]} c={WHITE} position={[0, -0.29, 0]} />
        <Part g="ball" a={[0.12, 1]} c="#2f6b4a" position={[0, -0.41, 0.01]} />
      </group>
    </group>
  )
  const leg = (s, hip, knee) => (
    <group ref={hip} position={[s * 0.2, 0, 0]}>
      <Part g="cyl" a={[0.17, 0.15, 0.36, 8]} c={DARK_RED} position={[0, -0.17, 0]} />
      <group ref={knee} position={[0, -0.34, 0]}>
        <Part g="cyl" a={[0.15, 0.14, 0.24, 8]} c={DARK_RED} position={[0, -0.1, 0]} />
        <Part g="cyl" a={[0.175, 0.165, 0.24, 8]} c={BLACK} position={[0, -0.27, 0]} />
        <Part g="box" a={[0.31, 0.16, 0.44]} c={BLACK} position={[0, -0.37, 0.08]} />
        <Part g="cyl" a={[0.19, 0.19, 0.07, 8]} c={WHITE} position={[0, -0.16, 0]} />
      </group>
    </group>
  )
  return (
    <group ref={r.root}>
      <group ref={r.body} position={[0, 0.8, 0]}>
        {/* туловище */}
        <Part g="cyl" a={[0.36, 0.5, 0.72, 10]} c={RED} position={[0, 0.38, 0]} />
        <Part g="ball" a={[0.42, 1]} c={RED} position={[0, 0.31, 0.06]} scale={[1.05, 0.95, 1]} />
        <Part g="cyl" a={[0.52, 0.55, 0.13, 10]} c={WHITE} position={[0, 0.01, 0]} />
        <Part g="cyl" a={[0.49, 0.5, 0.13, 10]} c={BLACK} position={[0, 0.17, 0.02]} />
        <Part g="box" a={[0.21, 0.17, 0.06]} c={GOLD} position={[0, 0.17, 0.51]} />
        <Part g="box" a={[0.11, 0.08, 0.07]} c={BLACK} position={[0, 0.17, 0.52]} />
        {[0.38, 0.55].map((y) => <Part key={y} g="ball" a={[0.045, 0]} c={WHITE} position={[0, y, 0.47 - (y - 0.38) * 0.3]} />)}
        {/* голова */}
        <group ref={r.head} position={[0, 0.82, 0]}>
          <Part g="ball" a={[0.29, 1]} c={SKIN} position={[0, 0.14, 0.02]} />
          <Part g="ball" a={[0.29, 1]} c={WHITE} position={[0, -0.05, 0.14]} scale={[1.05, 1.1, 0.75]} />
          <Part g="cone" a={[0.2, 0.34, 8]} c={WHITE} position={[0, -0.27, 0.2]} rotation={[Math.PI - 0.2, 0, 0]} />
          {[-1, 1].map((s) => (
            <group key={s}>
              <Part g="ball" a={[0.09, 0]} c={WHITE} position={[s * 0.09, 0.06, 0.3]} scale={[1.3, 0.65, 0.8]} />
              <Part g="ball" a={[0.035, 0]} c={BLACK} position={[s * 0.1, 0.2, 0.28]} />
              <Part g="box" a={[0.11, 0.035, 0.05]} c={WHITE} position={[s * 0.1, 0.27, 0.28]} rotation={[0, 0, -s * 0.15]} />
              <Part g="ball" a={[0.13, 0]} c={WHITE} position={[s * 0.25, 0.08, -0.04]} />
              <Part g="ball" a={[0.05, 0]} c="#ea8f7d" position={[s * 0.18, 0.11, 0.25]} />
            </group>
          ))}
          <Part g="ball" a={[0.065, 1]} c="#e98a75" position={[0, 0.13, 0.33]} />
          <Part g="ball" a={[0.18, 0]} c={WHITE} position={[0, 0.05, -0.17]} />
          {/* шапка */}
          <Part g="cyl" a={[0.3, 0.31, 0.13, 10]} c={WHITE} position={[0, 0.37, 0]} />
          <group ref={r.hat} position={[0, 0.42, 0]}>
            <Part g="cone" a={[0.27, 0.42, 9]} c={RED} position={[0, 0.18, -0.03]} rotation={[-0.25, 0, 0]} />
            <Part g="cone" a={[0.13, 0.36, 8]} c={RED} position={[0.06, 0.34, -0.2]} rotation={[-1.7, 0, -0.3]} />
            <Part g="ball" a={[0.11, 1]} c={WHITE} position={[0.11, 0.31, -0.39]} />
          </group>
        </group>
        {arm(-1, r.armL, r.elbowL)}
        {arm(1, r.armR, r.elbowR)}
        {/* мешок с подарками */}
        <group ref={r.sack} position={[0.08, 0.46, -0.56]}>
          <Part g="ball" a={[0.4, 1]} c="#8b5a35" scale={[1, 1.1, 0.85]} />
          <Part g="cyl" a={[0.1, 0.19, 0.2, 7]} c="#8b5a35" position={[0.05, 0.47, 0.03]} />
          <Part g="torus" a={[0.12, 0.035, 4, 8]} c={GOLD} position={[0.05, 0.45, 0.03]} rotation={[Math.PI / 2, 0, 0]} />
          <Part g="box" a={[0.2, 0.2, 0.2]} c="#2f9e63" position={[-0.04, 0.6, 0]} rotation={[0.3, 0.5, 0.2]} />
          <Part g="box" a={[0.15, 0.22, 0.15]} c="#3b82f6" position={[0.17, 0.57, -0.04]} rotation={[-0.2, 0.3, -0.35]} />
        </group>
      </group>
      <group position={[0, 0.8, 0]}>
        {leg(-1, r.legL, r.kneeL)}
        {leg(1, r.legR, r.kneeR)}
      </group>
    </group>
  )
})
export default SantaModel
