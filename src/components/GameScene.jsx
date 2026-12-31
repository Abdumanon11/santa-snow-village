import { Suspense, lazy } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei'
import { useGame } from '../state/store'
import World from './World'
import Sky from './Sky'
import SnowSystem from './SnowSystem'
import Footprints from './Footprints'
import Player from './Player'
import PlayerController from './PlayerController'
import CameraController from './CameraController'
import Vehicle from './Vehicle'
import NPCs from './NPC'
import Collectibles from './Collectibles'
import Missions from './Missions'
import Snowballs from './Snowballs'
import Thief from './Thief'
import Sleigh from './Sleigh'
import SkyCountdown from './SkyCountdown'
import Fireworks from './Fireworks'

const Effects = lazy(() => import('./Effects'))
const DPR = { low: 1, medium: 1.25, high: 1.75 }

export default function GameScene() {
  const quality = useGame((s) => s.settings.quality)
  const dpr = Math.min(window.devicePixelRatio || 1, DPR[quality])
  return (
    <Canvas
      key={quality === 'low' ? 'low' : 'full'}
      shadows={quality !== 'low' ? { type: THREE.PCFSoftShadowMap } : false}
      dpr={dpr}
      gl={{ antialias: quality === 'low', powerPreference: 'high-performance' }}
      camera={{ fov: 52, near: 0.3, far: 500, position: [0, 12, 10] }}
    >
      {/* при просадках FPS временно снижаем разрешение */}
      <PerformanceMonitor>
        <AdaptiveDpr />
      </PerformanceMonitor>
      {/* порядок важен: сначала физика и логика, потом камера */}
      <PlayerController />
      <Missions />
      <CameraController />
      <Sky quality={quality} />
      <World quality={quality} />
      <Player />
      <Vehicle />
      <NPCs />
      <Collectibles />
      <Footprints />
      <SnowSystem quality={quality} />
      <Fireworks />
      <Snowballs />
      <Thief />
      <Sleigh />
      <SkyCountdown />
      {quality !== 'low' && <Suspense fallback={null}><Effects quality={quality} /></Suspense>}
    </Canvas>
  )
}
