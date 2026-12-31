// Изменяемое состояние «на каждый кадр»: не вызывает перерисовок React.
import { CAR_START } from '../data/quests'
export const rt = {
  player: { x: 0, y: 0, z: 7, yaw: Math.PI, vy: 0, speed: 0, grounded: true },
  car: { x: CAR_START.x, z: CAR_START.z, yaw: CAR_START.yaw, v: 0 },
  cam: { yaw: 0, pitch: 0.36, dist: 9.5, lastDrag: -10 },
  time: 0,
  night: 1,
  finaleAt: -1,
  shadowTarget: { x: 0, z: 0 },
}
export function resetRuntime(pos) {
  Object.assign(rt.player, { x: pos?.x ?? 0, z: pos?.z ?? 7, y: 0, yaw: Math.PI, vy: 0, speed: 0, grounded: true })
  Object.assign(rt.car, { x: CAR_START.x, z: CAR_START.z, yaw: CAR_START.yaw, v: 0 })
  Object.assign(rt.cam, { yaw: 0, pitch: 0.36, dist: 9.5 })
  rt.finaleAt = -1
}
