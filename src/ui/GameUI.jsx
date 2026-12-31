import { useEffect, useState } from 'react'
import { useGame } from '../state/store'
import { QUESTS, NPCS, GIFTS } from '../data/quests'
import { input, releaseAll } from '../input/input'
import { advanceDialog } from '../components/Missions'
import { rt } from '../state/runtime'
import { sfx } from '../audio/AudioManager'
import Settings from './Settings'
import { Help } from './MainMenu'
import Minimap from './Minimap'
import TouchControls from './TouchControls'

const isTouch = window.matchMedia?.('(pointer: coarse)').matches

function useKeyboard() {
  useEffect(() => {
    const down = (e) => {
      const s = useGame.getState()
      if (s.screen === 'dialog') {
        if (['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); if (!e.repeat) advanceDialog() }
        if (e.code === 'Escape') { useGame.setState({ screen: 'playing', dialog: null }) }
        return
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (s.screen === 'playing') s.pause()
        else if (s.screen === 'paused') s.resume()
        return
      }
      if (s.screen !== 'playing') return
      if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
      input.keys.add(e.code)
      if (e.repeat) return
      if (e.code === 'Space') input.jumpQueued = true
      if (e.code === 'KeyE') input.actionQueued = true
      if (e.code === 'KeyG') s.toggleFlight()
      if (e.code === 'KeyC') s.toggleFp()
      if (e.code === 'KeyF') input.throwQueued = true
      if (e.code === 'KeyV') useGame.setState({ topView: !s.topView })
    }
    const up = (e) => input.keys.delete(e.code)
    const blur = () => { releaseAll(); useGame.getState().pause() }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur) }
  }, [])
  const screen = useGame((s) => s.screen)
  useEffect(() => {
    if (screen !== 'playing') { releaseAll(); document.exitPointerLock?.() }
  }, [screen])
}

function Hud() {
  const s = useGame()
  const q = QUESTS[s.quest]
  const secrets = s.gifts.filter((g) => g.startsWith('s')).length
  const title = s.finished ? 'С Новым годом!' : q.title
  const task = s.finished ? 'Гуляйте по деревне и ищите секреты' : s.active ? q.task : `Поговорите: ${NPCS[q.npc].name}`
  return (
    <>
      <div className="hud top-left">
        <div className="card quest">
          <div className="kicker">{s.finished ? 'Свободная игра' : `Задание ${s.quest + 1} из ${QUESTS.length}`}</div>
          <b>{title}</b>
          <span>{task}</span>
          {s.active && q.goal > 1 && (
            <div className="bar"><i style={{ width: `${Math.min(100, (q.progress(s) / q.goal) * 100)}%` }} /><em>{Math.min(q.progress(s), q.goal)} / {q.goal}</em></div>
          )}
        </div>
      </div>
      <div className="hud top-right">
        <div className="chips">
          <div className="chip" title="Найдено подарков">🎁 <b>{s.gifts.length}</b><small>/{GIFTS.length}</small></div>
          <div className="chip" title="Секреты">⭐ <b>{secrets}</b><small>/4</small></div>
          <div className="chip" title="Искры">✨ <b>{s.sparks}</b></div>
          <button className="chip" onClick={() => s.pause()} aria-label="Пауза">❚❚</button>
        </div>
        <div className="chips">
          <button className="chip" onClick={(e) => { e.currentTarget.blur(); s.toggleFp() }}>{s.fp ? '1-е лицо' : '3-е лицо'} (C)</button>
          <div className="chip">🎯 <b>{s.score}</b><small> · рекорд {s.best}</small></div>
        </div>
        <Minimap />
      </div>
      {s.prompt && !isTouch && <div className="prompt"><kbd>E</kbd>{s.prompt}</div>}
      {s.prompt && isTouch && <div className="prompt">{s.prompt}</div>}
      {s.driving && !isTouch && <div className="drive-hint">W/S — газ и тормоз · A/D — руль · Space — тормоз{s.perks.includes('turbo') ? ' · Shift — турбо' : ''}</div>}
      {!isTouch && !s.driving && <div className="drive-hint">F: снежок · G: сани (Space вверх, Shift вниз) · C: вид</div>}
      {s.fp && !s.topView && <div className="crosshair" />}
      {isTouch && <TouchControls />}
    </>
  )
}

function Dialog() {
  const d = useGame((s) => s.dialog)
  if (!d) return null
  const last = d.index === d.lines.length - 1
  return (
    <div className="dialog panel">
      <div className="kicker">{d.name}</div>
      <p>{d.lines[d.index]}</p>
      <button className="btn primary" onClick={advanceDialog}>{last ? (d.accept ? 'Берусь!' : 'Хорошо') : 'Дальше'} <kbd>E</kbd></button>
    </div>
  )
}

function Pause() {
  const [view, setView] = useState('main')
  const s = useGame.getState()
  const click = (fn) => () => { sfx('ui'); fn() }
  return (
    <div className="overlay dim">
      {view === 'main' && (
        <div className="panel">
          <h2>Пауза</h2>
          <button className="btn primary" onClick={click(s.resume)}>Продолжить</button>
          <button className="btn" onClick={click(() => setView('settings'))}>Настройки</button>
          <button className="btn" onClick={click(() => setView('help'))}>Управление</button>
          <button className="btn" onClick={click(() => { Object.assign(rt.player, { x: 0, z: 7, y: 0 }); Object.assign(rt.car, { x: 9, z: 2, yaw: Math.PI / 2, v: 0 }); useGame.setState({ driving: false, flying: false }); s.resume() })}>Вернуться на площадь</button>
          <button className="btn" onClick={click(s.toMenu)}>Главное меню</button>
        </div>
      )}
      {view === 'settings' && <Settings onBack={() => setView('main')} />}
      {view === 'help' && <Help onBack={() => setView('main')} />}
    </div>
  )
}

function End() {
  const s = useGame()
  const min = Math.floor(s.playTime / 60), sec = String(s.playTime % 60).padStart(2, '0')
  const secrets = s.gifts.filter((g) => g.startsWith('s')).length
  return (
    <div className="overlay end">
      <div className="panel">
        <div className="kicker">✦ миссия выполнена ✦</div>
        <h2>С Новым годом!</h2>
        <p>Деревня сияет, а вы получаете звание «Хранитель Нового года».</p>
        <div className="stats">
          <div><b>{s.gifts.length}/{GIFTS.length}</b><span>подарки</span></div>
          <div><b>{secrets}/4</b><span>секреты</span></div>
          <div><b>{s.sparks}</b><span>искры</span></div>
          <div><b>{min}:{sec}</b><span>время</span></div>
        </div>
        <button className="btn primary" onClick={s.resume}>Гулять дальше</button>
        <button className="btn" onClick={s.toMenu}>Главное меню</button>
      </div>
    </div>
  )
}

function Toasts() {
  const toasts = useGame((s) => s.toasts)
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div className="toast" key={t.id}><span>{t.icon}</span><div><b>{t.title}</b><small>{t.text}</small></div></div>
      ))}
    </div>
  )
}

export default function GameUI() {
  useKeyboard()
  const screen = useGame((s) => s.screen)
  if (screen === 'menu') return null
  return (
    <div className="ui">
      {(screen === 'playing' || screen === 'dialog') && <Hud />}
      {screen === 'dialog' && <Dialog />}
      {screen === 'paused' && <Pause />}
      {screen === 'end' && <End />}
      <Toasts />
    </div>
  )
}
