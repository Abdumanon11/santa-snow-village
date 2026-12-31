import { useRef, useState } from 'react'
import { input } from '../input/input'
import { useGame } from '../state/store'

export default function TouchControls() {
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const [run, setRun] = useState(false)
  const base = useRef()
  const prompt = useGame((s) => s.prompt)
  const move = (e) => {
    const r = base.current.getBoundingClientRect()
    let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2)
    const len = Math.hypot(x, y)
    if (len > 1) { x /= len; y /= len }
    input.joy.x = x; input.joy.y = -y
    setKnob({ x, y })
  }
  const stop = () => { input.joy.x = input.joy.y = 0; setKnob({ x: 0, y: 0 }) }
  const press = (fn) => (e) => { e.preventDefault(); fn() }
  return (
    <div className="touch">
      <div ref={base} className="joy"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e) }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e)}
        onPointerUp={stop} onPointerCancel={stop}>
        <div className="knob" style={{ transform: `translate(${knob.x * 38}px, ${knob.y * 38}px)` }} />
      </div>
      <div className="pad">
        <button className={'e ' + (prompt ? 'ready' : '')} onPointerDown={press(() => (input.actionQueued = true))}>E</button>
        <button className="jump" onPointerDown={press(() => (input.jumpQueued = true))}>⤒</button>
        <button className={'run ' + (run ? 'ready' : '')} onPointerDown={press(() => { input.touchRun = !run; setRun(!run) })}>Бег</button>
        <button onPointerDown={press(() => (input.throwQueued = true))}>❄</button>
        <button onPointerDown={press(() => useGame.getState().toggleFp())}>1/3</button>
        <button onPointerDown={press(() => useGame.getState().toggleFlight())}>🛷</button>
        <button className="view" onPointerDown={press(() => useGame.setState((s) => ({ topView: !s.topView })))}>👁</button>
      </div>
    </div>
  )
}
