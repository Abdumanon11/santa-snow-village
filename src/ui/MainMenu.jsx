import { useState } from 'react'
import { useGame } from '../state/store'
import { initAudio, sfx } from '../audio/AudioManager'
import Settings from './Settings'

export default function MainMenu() {
  const hasSave = useGame((s) => s.hasSave)
  const [view, setView] = useState('main')
  const go = (fn) => () => { initAudio(); sfx('ui'); fn() }
  return (
    <div className="overlay menu">
      {view === 'main' && (
        <div className="menu-box">
          <div className="kicker">✦ праздничное приключение ✦</div>
          <h1>Санта и<br />Снежная деревня</h1>
          <p>Верните подарки, зажгите огни и встретьте Новый год.</p>
          {hasSave && <button className="btn primary" onClick={go(() => useGame.getState().continueGame())}>Продолжить</button>}
          <button className={'btn ' + (hasSave ? '' : 'primary')} onClick={go(() => (hasSave ? setView('confirm') : useGame.getState().newGame()))}>Играть</button>
          <button className="btn" onClick={go(() => setView('settings'))}>Настройки</button>
          <button className="btn" onClick={go(() => setView('help'))}>Управление</button>
        </div>
      )}
      {view === 'confirm' && (
        <div className="panel">
          <h2>Начать заново?</h2>
          <p>Сохранённый прогресс будет стёрт.</p>
          <button className="btn primary" onClick={go(() => useGame.getState().newGame())}>Да, новая игра</button>
          <button className="btn" onClick={() => setView('main')}>Назад</button>
        </div>
      )}
      {view === 'settings' && <Settings onBack={() => setView('main')} />}
      {view === 'help' && <Help onBack={() => setView('main')} />}
    </div>
  )
}

export function Help({ onBack }) {
  const rows = [['W A S D / стрелки', 'движение'], ['Shift', 'бег (в машине: турбо)'], ['Space', 'прыжок (в машине: тормоз)'], ['E', 'взаимодействие'], ['Мышь (зажать и вести)', 'камера'], ['Двойной щелчок', 'захват мыши'], ['Колесо', 'приближение'], ['V', 'вид сверху'], ['Esc / P', 'пауза']]
  return (
    <div className="panel">
      <h2>Управление</h2>
      <dl>{rows.map(([k, v]) => <div className="row" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="hint">На телефоне: джойстик слева, кнопки справа, камера крутится пальцем по экрану.</p>
      <button className="btn primary" onClick={onBack}>Понятно</button>
    </div>
  )
}
