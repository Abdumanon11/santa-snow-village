// Конструктор низкополигональных моделей: много примитивов склеиваются в одну геометрию
// с цветами вершин, поэтому весь квартал рисуется за один вызов отрисовки.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export class Builder {
  constructor() { this.parts = []; this.base = new THREE.Matrix4() }
  at(x, y, z, ry = 0) { this.base.makeRotationY(ry).setPosition(x, y, z); return this }
  reset() { this.base.identity(); return this }
  add(geo, color, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone()
    g.deleteAttribute('uv')
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scale),
    )
    g.applyMatrix4(m).applyMatrix4(this.base)
    g.computeVertexNormals()
    const c = new THREE.Color(color), n = g.attributes.position.count, arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) c.toArray(arr, i * 3)
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3))
    this.parts.push(g)
    return this
  }
  box(w, h, d, color, pos, rot) { return this.add(shared.box, color, pos, rot, [w, h, d]) }
  cyl(rt, rb, h, seg, color, pos, rot) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), color, pos, rot) }
  cone(r, h, seg, color, pos, rot) { return this.add(new THREE.ConeGeometry(r, h, seg), color, pos, rot) }
  ball(r, color, pos, scale, detail = 1) { return this.add(new THREE.IcosahedronGeometry(r, detail), color, pos, [0, 0, 0], scale) }
  build() {
    if (!this.parts.length) return new THREE.BufferGeometry()
    const g = mergeGeometries(this.parts)
    this.parts.forEach((p) => p.dispose())
    this.parts = []
    g.computeBoundingSphere()
    return g
  }
}
const shared = { box: new THREE.BoxGeometry(1, 1, 1) }

// мягкое круглое пятно света для ореолов и отсветов на снегу
let glow
export function glowTexture() {
  if (glow) return glow
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.35, 'rgba(255,255,255,0.45)'); grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128)
  glow = new THREE.CanvasTexture(c)
  return glow
}
