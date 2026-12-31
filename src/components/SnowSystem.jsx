import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

const COUNT = { low: 900, medium: 2500, high: 4500 }

// Снег считается на видеокарте: CPU только передаёт время и позицию камеры.
export default function SnowSystem({ quality }) {
  const { geo, mat } = useMemo(() => {
    const n = COUNT[quality]
    const pos = new Float32Array(n * 3), size = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      pos.set([Math.random() * 60, Math.random() * 28, Math.random() * 60], i * 3)
      size[i] = Math.random() < 0.06 ? 2.6 + Math.random() : 0.6 + Math.random() * 1.2
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('size', new THREE.BufferAttribute(size, 1))
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { time: { value: 0 }, center: { value: new THREE.Vector3() }, scale: { value: 1 } },
      vertexShader: `
        attribute float size; uniform float time, scale; uniform vec3 center; varying float vA;
        void main(){
          vec3 p = position;
          p.y = mod(p.y - time*(0.9 + size*0.5), 28.0);
          p.x += sin(time*0.7 + position.z)*0.6 + time*0.35;
          p.z += cos(time*0.5 + position.x)*0.6;
          p.x = mod(p.x - center.x + 30.0, 60.0) - 30.0 + center.x;
          p.z = mod(p.z - center.z + 30.0, 60.0) - 30.0 + center.z;
          vec4 mv = modelViewMatrix * vec4(p,1.0);
          gl_PointSize = min(size * 0.075 * scale / -mv.z, 22.0);
          vA = smoothstep(1.0, 5.0, -mv.z) * (size > 2.4 ? 0.55 : 0.9);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        varying float vA;
        void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(0.95,0.97,1.0, smoothstep(0.5, 0.12, d)*vA); }`,
    })
    return { geo, mat }
  }, [quality])

  useFrame(({ clock, camera, size, viewport }) => {
    mat.uniforms.time.value = clock.elapsedTime
    camera.getWorldDirection(mat.uniforms.center.value).multiplyScalar(18).add(camera.position)
    mat.uniforms.scale.value = size.height * viewport.dpr
  })
  return <points geometry={geo} material={mat} frustumCulled={false} />
}
