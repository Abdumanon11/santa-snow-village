import { Suspense, lazy, useEffect } from 'react'
import { useGame } from './state/store'
import { setVolumes } from './audio/AudioManager'
import MainMenu from './ui/MainMenu'
import GameUI from './ui/GameUI'

const GameScene = lazy(() => import('./components/GameScene'))

export default function App() {
  const screen = useGame((s) => s.screen)
  const music = useGame((s) => s.settings.music)
  const sfx = useGame((s) => s.settings.sfx)
  useEffect(() => setVolumes({ music, sfx }), [music, sfx])
  return (
    <main>
      <Suspense fallback={<div className="loading">Наряжаем ёлки…</div>}>
        <GameScene />
      </Suspense>
      {screen === 'menu' && <MainMenu />}
      <GameUI />
    </main>
  )
}
