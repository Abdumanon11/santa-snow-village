import { useEffect, useRef } from 'react'
import { ROADS, HOUSES, RIVER, BRIDGES, SQUARE, houseBox } from '../data/world'
import { NPCS } from '../data/quests'
import { rt } from '../state/runtime'
import { useGame } from '../state/store'

const S = 150, k = S / 128
const X = (x) => (x + 64) * k

// Мини-карта рисуется на canvas, не вызывая перерисовок React.
export default function Minimap() {
  const ref = useRef()
  useEffect(() => {
    const g = ref.current.getContext('2d')
    const draw = () => {
      g.clearRect(0, 0, S, S)
      g.fillStyle = 'rgba(190,208,245,.28)'; g.fillRect(0, 0, S, S)
      g.fillStyle = '#4f86c6'; g.fillRect(0, X(RIVER.z - RIVER.half), S, RIVER.half * 2 * k)
      g.fillStyle = '#9a6a45'; for (const b of BRIDGES) g.fillRect(X(b.x - b.hw), X(RIVER.z - 5), b.hw * 2 * k, 10 * k)
      g.fillStyle = '#2c3352'; for (const r of ROADS) g.fillRect(X(r.x - r.w / 2), X(r.z - r.d / 2), r.w * k, r.d * k)
      g.fillStyle = '#b7a9b4'; g.beginPath(); g.arc(X(SQUARE.x), X(SQUARE.z), SQUARE.r * k, 0, 7); g.fill()
      g.fillStyle = '#a8683f'; for (const h of HOUSES) { const b = houseBox(h); g.fillRect(X(b.x - b.hw), X(b.z - b.hd), b.hw * 2 * k, b.hd * 2 * k) }
      const dot = (x, z, color, r) => { g.fillStyle = color; g.beginPath(); g.arc(X(x), X(z), r, 0, 7); g.fill() }
      dot(0, -16, '#2ed573', 4)
      for (const n of Object.values(NPCS)) dot(n.x, n.z, '#ffffff', 1.8)
      dot(rt.car.x, rt.car.z, '#ff4757', 3)
      if (rt.target) dot(rt.target.x, rt.target.z, '#7dffcf', 3 + Math.sin(rt.time * 6) * 1.2)
      const driving = useGame.getState().driving
      const p = driving ? rt.car : rt.player
      g.save(); g.translate(X(p.x), X(p.z)); g.rotate(-p.yaw + Math.PI)
      g.fillStyle = '#ffd23f'; g.strokeStyle = '#3a1d10'; g.lineWidth = 1.5
      g.beginPath(); g.moveTo(0, -6); g.lineTo(4.5, 5); g.lineTo(-4.5, 5); g.closePath(); g.fill(); g.stroke(); g.restore()
    }
    const id = setInterval(draw, 80)
    return () => clearInterval(id)
  }, [])
  return <canvas ref={ref} width={S} height={S} className="minimap" />
}
