import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { BIG_TREE } from '../data/world'
import { useGame } from '../state/store'

const pad = (n) => String(n).padStart(2, '0')

// Отсчёт до Нового года в небе над главной ёлкой (по часам устройства).
export default function SkyCountdown() {
  const last = useRef('')
  const { canvas, texture } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024; canvas.height = 384
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return { canvas, texture }
  }, [])
  useEffect(() => () => texture.dispose(), [texture])

  useFrame(() => {
    const now = new Date()
    const holiday = now.getMonth() === 0 && now.getDate() === 1
    const left = Math.max(0, Math.ceil((new Date(now.getFullYear() + 1, 0, 1) - now) / 1000))
    const d = Math.floor(left / 86400)
    const title = holiday ? 'С Новым годом!' : `До ${now.getFullYear() + 1} года`
    const time = holiday ? String(now.getFullYear()) : `${d ? d + ' д ' : ''}${pad(Math.floor(left / 3600) % 24)}:${pad(Math.floor(left / 60) % 60)}:${pad(left % 60)}`
    if (last.current === title + time) return
    last.current = title + time

    // праздничный салют в первую минуту года
    const s = useGame.getState()
    if (holiday && !now.getHours() && !now.getMinutes() && s.screen === 'playing') s.burst((Math.random() - 0.5) * 20, 12, BIG_TREE.z, ['#ffd23f', '#ff4d6d'])

    const c = canvas.getContext('2d')
    c.clearRect(0, 0, 1024, 384)
    c.textAlign = 'center'; c.textBaseline = 'middle'
    c.shadowBlur = 30
    c.shadowColor = '#4cc9f0'; c.fillStyle = '#ffffff'
    c.font = '700 80px Comfortaa, sans-serif'
    c.fillText(title, 512, 90, 980)
    c.shadowColor = '#ff8800'; c.fillStyle = '#ffe9a8'
    c.font = '700 180px Comfortaa, sans-serif'
    c.fillText(time, 512, 250, 980)
    texture.needsUpdate = true
  })

  return (
    <sprite position={[BIG_TREE.x, 14.5, BIG_TREE.z]} scale={[13, 4.875, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} fog={false} toneMapped={false} />
    </sprite>
  )
}
