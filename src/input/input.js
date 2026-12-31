import { rt } from '../state/runtime'
// Клавиатура, мышь и сенсорное управление складываются в один объект.
export const input = { keys: new Set(), joy: { x: 0, y: 0 }, touchRun: false, jumpQueued: false, actionQueued: false, throwQueued: false }

export const axis = () => {
  const k = input.keys
  let x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) + input.joy.x
  let y = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) + input.joy.y
  const len = Math.hypot(x, y)
  if (len > 1) { x /= len; y /= len }
  return { x, y }
}
export const running = () => input.keys.has('ShiftLeft') || input.keys.has('ShiftRight') || input.touchRun
export const rotateCamera = (dx, dy) => {
  rt.cam.yaw -= dx * 0.005
  rt.cam.pitch = Math.max(-0.6, Math.min(1.15, rt.cam.pitch + dy * 0.004))
  rt.cam.lastDrag = rt.time
}
export const zoomCamera = (d) => { rt.cam.dist = Math.max(5, Math.min(18, rt.cam.dist + d)) }
export const releaseAll = () => { input.keys.clear(); input.joy.x = input.joy.y = 0; input.jumpQueued = input.actionQueued = false }
