import { useMemo, useEffect } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { rt } from '../state/runtime'
import { useGame } from '../state/store'
import { BOXES } from '../data/world'
import { axis, rotateCamera, zoomCamera } from '../input/input'

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export default function CameraController() {
  const gl = useThree((s) => s.gl)
  const look = useMemo(() => new THREE.Vector3(0, 1.5, 7), [])
  const want = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    const el = gl.domElement
    let last = null
    const down = (e) => { last = { id: e.pointerId, x: e.clientX, y: e.clientY }; el.setPointerCapture?.(e.pointerId) }
    const move = (e) => {
      if (useGame.getState().screen !== 'playing') return
      if (document.pointerLockElement === el) return rotateCamera(e.movementX * 0.6, e.movementY * 0.6)
      if (!last || last.id !== e.pointerId) return
      rotateCamera(e.clientX - last.x, e.clientY - last.y)
      last = { id: e.pointerId, x: e.clientX, y: e.clientY }
    }
    const up = () => (last = null)
    const wheel = (e) => zoomCamera(Math.sign(e.deltaY))
    const lock = () => { try { el.requestPointerLock?.()?.catch?.(() => {}) } catch { /* недоступно */ } }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: true })
    el.addEventListener('dblclick', lock)
    return () => {
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel); el.removeEventListener('dblclick', lock)
    }
  }, [gl])

  useFrame(({ camera, clock }, delta) => {
    const s = useGame.getState()
    const dt = Math.min(delta, 0.05)
    if (s.screen === 'menu') {
      const t = clock.elapsedTime * 0.06
      camera.position.set(Math.sin(t) * 25, 12, -15 + Math.cos(t) * 25)
      look.set(0, 4.5, -15)
      camera.lookAt(look)
      rt.shadowTarget.x = 0; rt.shadowTarget.z = -10
      return
    }
    const finale = rt.finaleAt > 0 ? rt.time - rt.finaleAt : 99
    if (finale < 14) {
      const t = finale * 0.16 - 0.4
      camera.position.lerp(want.set(Math.sin(t) * 24, 7 + finale * 0.3, -16 + Math.cos(t) * 24), 1 - Math.exp(-dt * 2.5))
      look.lerp(want.set(0, 9, -16), 1 - Math.exp(-dt * 3))
      camera.lookAt(look)
      return
    }
    const target = s.driving ? rt.car : rt.player
    // плавно заходим за спину, если игрок сам не крутит камеру
    const fp = s.fp && !s.topView
    const fov = fp ? 72 : 52
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix() }
    const moving = s.driving ? Math.abs(rt.car.v) > 1 : rt.player.speed > 1 && axis().y > 0.5
    if ((!fp || s.driving) && moving && rt.time - rt.cam.lastDrag > 1.5 && s.screen === 'playing') {
      rt.cam.yaw += wrap(target.yaw + Math.PI - rt.cam.yaw) * Math.min(1, dt * (s.driving ? 2.6 : 1.1))
    }
    const ty = rt.player.y * (s.flying ? 1 : 0.6) + 1.6
    const aspectBoost = camera.aspect < 1 ? 1.35 : 1
    if (fp) {
      // вид от первого лица: камера в глазах Санты или в кабине
      const p = rt.cam.pitch - 0.2, cp = Math.cos(p)
      camera.position.set(target.x, rt.player.y + (s.driving ? 2.3 : 1.85), target.z)
      look.set(target.x - Math.sin(rt.cam.yaw) * cp * 5, camera.position.y - Math.sin(p) * 5, target.z - Math.cos(rt.cam.yaw) * cp * 5)
      camera.lookAt(look)
      return
    }
    if (s.topView) {
      want.set(target.x, 36, target.z + 13)
    } else {
      let dist = (rt.cam.dist + (s.driving ? 2.5 : 0)) * aspectBoost
      const cp = Math.cos(rt.cam.pitch), sp = Math.sin(rt.cam.pitch)
      const dx = Math.sin(rt.cam.yaw) * cp, dz = Math.cos(rt.cam.yaw) * cp
      // не даём камере залезть внутрь домов
      for (let d = 1.5; d <= dist; d += 0.4) {
        const x = target.x + dx * d, z = target.z + dz * d, y = ty + sp * d
        if (BOXES.some((b) => b.h > 3.5 && y < b.h + 0.5 && Math.abs(x - b.x) < b.hw + 0.5 && Math.abs(z - b.z) < b.hd + 0.5)) { dist = Math.max(2.8, d - 0.5); break }
      }
      want.set(target.x + dx * dist, Math.max(1.2, ty + sp * dist), target.z + dz * dist)
    }
    camera.position.lerp(want, 1 - Math.exp(-dt * 8))
    look.lerp(want.set(target.x, ty + (s.topView ? -1 : 0.3 + Math.max(0, 0.36 - rt.cam.pitch) * 9), target.z), 1 - Math.exp(-dt * 12))
    camera.lookAt(look)
  })
  return null
}
