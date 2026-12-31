import { useGame } from '../state/store'

const Choice = ({ label, value, options, onChange }) => (
  <div className="row">
    <span>{label}</span>
    <div className="seg">
      {options.map(([v, t]) => <button key={v} className={v === value ? 'on' : ''} onClick={() => onChange(v)}>{t}</button>)}
    </div>
  </div>
)

export default function Settings({ onBack }) {
  const s = useGame((g) => g.settings)
  const set = useGame((g) => g.setSettings)
  return (
    <div className="panel settings">
      <h2>Настройки</h2>
      <Choice label="Графика" value={s.quality} onChange={(quality) => set({ quality })} options={[['low', 'Низкая'], ['medium', 'Средняя'], ['high', 'Высокая']]} />
      <Choice label="Время суток" value={s.time} onChange={(time) => set({ time })} options={[['night', 'Ночь'], ['evening', 'Вечер'], ['morning', 'Утро'], ['day', 'День'], ['auto', 'Смена']]} />
      {[['music', 'Музыка'], ['sfx', 'Звуки']].map(([k, label]) => (
        <label className="row" key={k}>
          <span>{label}</span>
          <input type="range" min="0" max="1" step="0.05" value={s[k]} onChange={(e) => set({ [k]: Number(e.target.value) })} />
        </label>
      ))}
      <button className="btn primary" onClick={onBack}>Готово</button>
    </div>
  )
}
