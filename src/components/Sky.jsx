import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { rt } from '../state/runtime'
import { useGame } from '../state/store'
import { Builder } from '../utils/geo'
import { rand } from '../data/world'

const PRESETS = {
  night: { top: '#070d2b', bottom: '#27407a', sun: '#a9c1ff', sunI: 1.15, hemiSky: '#7f9be8', hemiGround: '#4a4f86', hemiI: 0.85, night: 1 },
  morning: { top: '#4d79c7', bottom: '#f6c4b0', sun: '#ffd3a8', sunI: 1.9, hemiSky: '#c9dcff', hemiGround: '#8d86a8', hemiI: 0.95, night: 0.3 },
  day: { top: '#3f8fe0', bottom: '#cbe6ff', sun: '#fff4e0', sunI: 2.2, hemiSky: '#dcecff', hemiGround: '#9aa6c4', hemiI: 1.05, night: 0.05 },
  evening: { top: '#2a2360', bottom: '#e0707a', sun: '#ff9a6b', sunI: 1.5, hemiSky: '#b89ae0', hemiGround: '#5c4a7a', hemiI: 0.9, night: 0.65 },
}
const CYCLE = ['night', 'morning', 'day', 'evening']

const skyShader = {
  uniforms: { top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() }, time: { value: 0 }, night: { value: 1 } },
  vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform vec3 top, bottom; uniform float time, night; varying vec3 vDir;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){
      vec3 d = normalize(vDir);
      float h = clamp(d.y, 0.0, 1.0);
      vec3 col = mix(bottom, top, pow(h, 0.55));
      // северное сияние: три волнистые ленты
      float a = atan(d.z, d.x);
      for (int k = 0; k < 3; k++) {
        float fk = float(k);
        float base = 0.15 + fk*0.085 + 0.06*sin(a*(2.0+fk) + time*0.12 + fk*2.0) + 0.05*(noise(vec2(a*4.0+time*0.1, fk))-0.5);
        float dy = d.y - base;
        float band = smoothstep(-0.015, 0.02, dy) * exp(-max(dy,0.0)*(11.0-fk*2.0));
        float rays = 0.45 + 0.55*noise(vec2(a*38.0 + sin(time*0.3+fk)*3.0, time*0.25+fk*7.0));
        float fade = smoothstep(0.1, 0.8, noise(vec2(a*1.7 - time*0.04, fk*5.0)));
        vec3 ac = mix(vec3(0.1,1.0,0.55), vec3(0.45,0.25,1.0), clamp(dy*7.0 + fk*0.25, 0.0, 1.0));
        col += ac * band * rays * fade * night * 0.75;
      }
      // звёзды
      vec2 sp = vec2(a*90.0, d.y*140.0);
      vec2 cell = floor(sp); float r = hash(cell);
      float star = step(0.975, r) * smoothstep(0.35, 0.0, length(fract(sp)-0.5));
      col += vec3(star * night * smoothstep(0.02,0.2,d.y) * (0.6 + 0.4*sin(time*2.0 + r*90.0)) * 1.4);
      gl_FragColor = vec4(col, 1.0);
      #include <colorspace_fragment>
    }`,
}

function mountains() {
  const b = new Builder()
  for (let ring = 0; ring < 2; ring++) {
    const n = ring ? 30 : 24, R = ring ? 165 : 115
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand() * 0.18 + ring
      const h = (ring ? 20 : 9) + rand() * (ring ? 14 : 12), r = h * (1 + rand() * 0.5)
      const x = Math.cos(a) * R, z = Math.sin(a) * R, rot = [0, rand() * 6, 0]
      b.cone(r, h, 6, ring ? '#34477c' : '#475b96', [x, h / 2 - 2, z], rot)
      const k = 0.42
      b.cone(r * k * 1.02, h * k, 6, ring ? '#93a9da' : '#d3e2ff', [x, h - 2 - (h * k) / 2 + 0.15, z], rot)
    }
  }
  return b.build()
}

export default function Sky({ quality }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({ ...skyShader, side: THREE.BackSide, depthWrite: false, fog: false }), [])
  const geo = useMemo(mountains, [])
  const mountainMat = useMemo(() => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false }), [])
  const group = useRef(), sun = useRef(), hemi = useRef(), fog = useRef(), moon = useRef()
  const cur = useMemo(() => {
    const p = PRESETS.night
    return { top: new THREE.Color(p.top), bottom: new THREE.Color(p.bottom), sun: new THREE.Color(p.sun), hemiSky: new THREE.Color(p.hemiSky), hemiGround: new THREE.Color(p.hemiGround), sunI: p.sunI, hemiI: p.hemiI }
  }, [])
  const tmp = useMemo(() => new THREE.Color(), [])

  useFrame(({ camera }, dt) => {
    const mode = useGame.getState().settings.time
    // «авто»: каждые 75 секунд следующее время суток; финал всегда ночью
    const finale = rt.finaleAt > 0 && rt.time - rt.finaleAt < 40
    const key = finale ? 'night' : mode === 'auto' ? CYCLE[Math.floor(rt.time / 75) % 4] : mode
    const p = PRESETS[key] || PRESETS.night
    const k = 1 - Math.exp(-dt * 0.9)
    for (const c of ['top', 'bottom', 'sun', 'hemiSky', 'hemiGround']) cur[c].lerp(tmp.set(p[c]), k)
    cur.sunI += (p.sunI - cur.sunI) * k; cur.hemiI += (p.hemiI - cur.hemiI) * k
    rt.night += (p.night - rt.night) * k
    mat.uniforms.top.value.copy(cur.top); mat.uniforms.bottom.value.copy(cur.bottom)
    mat.uniforms.time.value = rt.time; mat.uniforms.night.value = rt.night
    fog.current.color.copy(cur.bottom)
    sun.current.color.copy(cur.sun); sun.current.intensity = cur.sunI
    hemi.current.color.copy(cur.hemiSky); hemi.current.groundColor.copy(cur.hemiGround); hemi.current.intensity = cur.hemiI
    group.current.position.set(camera.position.x, 0, camera.position.z)
    moon.current.visible = rt.night > 0.4
    const { x, z } = rt.shadowTarget
    sun.current.position.set(x - 18, 30, z + 14)
    sun.current.target.position.set(x, 0, z)
    sun.current.target.updateMatrixWorld()
  })

  const size = quality === 'high' ? 2048 : 1024
  return (
    <>
      <fog ref={fog} attach="fog" args={['#27407a', 55, 160]} />
      <hemisphereLight ref={hemi} />
      <directionalLight key={quality} ref={sun} castShadow={quality !== 'low'} shadow-mapSize={[size, size]} shadow-bias={-0.0004} shadow-normalBias={0.05}
        shadow-camera-left={-32} shadow-camera-right={32} shadow-camera-top={32} shadow-camera-bottom={-32} shadow-camera-near={1} shadow-camera-far={90} />
      <group ref={group}>
        <mesh material={mat} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[260, 32, 20]} /></mesh>
        <mesh ref={moon} position={[-70, 85, -200]}>
          <sphereGeometry args={[7, 20, 20]} />
          <meshBasicMaterial color={[1.5, 1.55, 1.7]} fog={false} toneMapped={false} />
        </mesh>
      </group>
      <mesh geometry={geo} material={mountainMat} />
    </>
  )
}
