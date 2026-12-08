import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import type { PlacedOrnament, TreePalette } from '../types/christmas'

interface ParticleTree3DProps {
  palette: TreePalette
  ornaments: PlacedOrnament[]
  /** 当前所在层数 1(树根) -> 6(树梢)，7 代表树顶 */
  currentLayer: number
  /** 是否拉远为可 360° 旋转的整棵树全景 */
  fullView: boolean
  /** 每次答题/发送愿望递增，触发流星飞向树身/树顶并炸开粒子烟花 */
  meteorSignal?: number
  /** 流星目标是否直奔树顶（树顶许愿模式） */
  meteorToSummit?: boolean
  className?: string
}

interface ThemeColors {
  bg: string
  primary: string
  secondary: string
  highlight: string
  gold: string
  ribbon: string
  topCore: string
}

const THEME_PALETTES: Record<TreePalette, ThemeColors> = {
  'aurora-rose': {
    bg: '#06040b',
    primary: '#ff6b90',
    secondary: '#ff9fb5',
    highlight: '#ffe8f0',
    gold: '#fbc96b',
    ribbon: '#ffd485',
    topCore: '#ff85a2',
  },
  'frost-silver': {
    bg: '#040a18',
    primary: '#38bdf8',
    secondary: '#93c5fd',
    highlight: '#f0f9ff',
    gold: '#fde68a',
    ribbon: '#bae6fd',
    topCore: '#e0f2fe',
  },
  'caramel-gold': {
    bg: '#0a0709',
    primary: '#f59e0b',
    secondary: '#fbbf24',
    highlight: '#fffbeb',
    gold: '#fde047',
    ribbon: '#fb923c',
    topCore: '#fef08a',
  },
  'forest-emerald': {
    bg: '#040e0a',
    primary: '#10b981',
    secondary: '#34d399',
    highlight: '#ecfdf5',
    gold: '#fbbf24',
    ribbon: '#fde047',
    topCore: '#fef08a',
  },
}

function seededRandom(seed: number) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
  grad.addColorStop(0.25, 'rgba(255, 255, 255, 0.78)')
  grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.2)')
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function treeRadiusAtHeight(normY: number): number {
  const baseCone = Math.pow(1 - normY, 0.88) * 3.55
  const tierRipple = 1 + 0.14 * Math.sin(normY * Math.PI * 11)
  return Math.max(0.08, baseCone * tierRipple)
}

interface ActiveMeteor {
  points: THREE.Points
  positions: Float32Array
  progress: number
  duration: number
  startPos: THREE.Vector3
  endPos: THREE.Vector3
  color: THREE.Color
}

interface ActiveFirework {
  points: THREE.Points
  positions: Float32Array
  velocities: Float32Array
  age: number
  maxAge: number
}

/**
 * 为已解锁的每一题道具构建专属的 3D 发光粒子流苏吊坠群（Particle Tassel Clusters）：
 * 每个吊坠由一颗璀璨星核粒子团 + 4 股柔光下垂粒子流苏组成，与 3 万颗粒子树浑然一体！
 */
function buildParticleTasselOrnaments(
  ornaments: PlacedOrnament[],
  spriteTex: THREE.CanvasTexture,
  treeBottomY: number,
  treeHeight: number,
): THREE.Points | null {
  if (ornaments.length === 0) return null

  const rand = seededRandom(20261225)
  const slotsPerQuestion = 6 // 每解锁 1 题，跨层自然点缀 6 束对应配色的发光流苏吊坠
  const particlesPerTassel = 44 // 每束吊坠由 44 颗细密发光粒子编织而成（星核 + 4 股垂坠流苏）
  const activeCount = ornaments.length * slotsPerQuestion
  const totalParticles = activeCount * particlesPerTassel

  const positions = new Float32Array(totalParticles * 3)
  const colors = new Float32Array(totalParticles * 3)

  // 预先按黄金角生成 36 个均匀错落的全树表面点位
  const allSlots: Array<{ pos: THREE.Vector3; groupIndex: number }> = []
  for (let i = 0; i < 36; i++) {
    const normY = 0.08 + ((i + rand() * 0.6) / 36) * 0.8
    const y = treeBottomY + normY * treeHeight
    const r = treeRadiusAtHeight(normY) + 0.22
    const theta = i * 2.3999632 + rand() * 0.3
    allSlots.push({
      pos: new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r),
      groupIndex: i % 6,
    })
  }

  let cursor = 0
  const white = new THREE.Color('#fffbeb')
  const gold = new THREE.Color('#fde047')

  for (const slot of allSlots) {
    const orn = ornaments[slot.groupIndex]
    if (!orn) continue

    const baseColor = new THREE.Color(orn.color)
    const cx = slot.pos.x
    const cy = slot.pos.y
    const cz = slot.pos.z

    for (let p = 0; p < particlesPerTassel; p++) {
      if (p < 16) {
        // 顶部立体发光星核花簇（模拟立体挂件结扣）
        const a = rand() * Math.PI * 2
        const phi = Math.acos(2 * rand() - 1)
        const rad = 0.04 + rand() * 0.14
        positions[cursor * 3] = cx + Math.sin(phi) * Math.cos(a) * rad
        positions[cursor * 3 + 1] = cy + Math.cos(phi) * rad
        positions[cursor * 3 + 2] = cz + Math.sin(phi) * Math.sin(a) * rad

        const c = p < 4 ? white : orn.matchedHost && p % 2 === 0 ? gold : baseColor
        colors[cursor * 3] = c.r
        colors[cursor * 3 + 1] = c.g
        colors[cursor * 3 + 2] = c.b
      } else {
        // 下垂 4 股细密发光粒子流苏（自然舒展下垂 0.65~0.95 单位）
        const strand = (p - 16) % 4
        const step = Math.floor((p - 16) / 4) / 7 // 0(顶部) -> 1(流苏尾端)
        const strandAngle = (Math.PI * 2 * strand) / 4 + slot.groupIndex
        const spread = 0.03 + step * 0.11
        const dropLen = 0.65 + (strand % 2) * 0.18

        positions[cursor * 3] = cx + Math.cos(strandAngle) * spread
        positions[cursor * 3 + 1] = cy - 0.08 - step * dropLen
        positions[cursor * 3 + 2] = cz + Math.sin(strandAngle) * spread

        // 流苏从主色渐变到暖金与白尖端
        const c = baseColor.clone().lerp(step > 0.72 ? white : gold, step * 0.65)
        colors[cursor * 3] = c.r
        colors[cursor * 3 + 1] = c.g
        colors[cursor * 3 + 2] = c.b
      }
      cursor += 1
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions.subarray(0, cursor * 3), 3))
  geo.setAttribute('color', new THREE.BufferAttribute(colors.subarray(0, cursor * 3), 3))

  const mat = new THREE.PointsMaterial({
    size: 0.125,
    map: spriteTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })

  return new THREE.Points(geo, mat)
}

export function ParticleTree3D({
  palette,
  ornaments,
  currentLayer,
  fullView,
  meteorSignal = 0,
  meteorToSummit = false,
  className = '',
}: ParticleTree3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const paletteRef = useRef(palette)
  const ornamentsRef = useRef(ornaments)
  const currentLayerRef = useRef(currentLayer)
  const fullViewRef = useRef(fullView)
  const triggerMeteorRef = useRef<((toSummit: boolean, hexColor?: string) => void) | null>(null)
  const updatePaletteRef = useRef<((p: TreePalette) => void) | null>(null)
  const rebuildDecorRef = useRef<((list: PlacedOrnament[]) => void) | null>(null)

  paletteRef.current = palette
  ornamentsRef.current = ornaments
  currentLayerRef.current = currentLayer
  fullViewRef.current = fullView

  useEffect(() => {
    updatePaletteRef.current?.(palette)
  }, [palette])

  useEffect(() => {
    rebuildDecorRef.current?.(ornaments)
  }, [ornaments])

  useEffect(() => {
    if (meteorSignal <= 0) return
    const latest = ornaments[ornaments.length - 1]
    triggerMeteorRef.current?.(meteorToSummit, latest?.color)
  }, [meteorSignal, meteorToSummit, ornaments])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const width = Math.max(1, container.clientWidth)
    const height = Math.max(1, container.clientHeight)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(THEME_PALETTES[paletteRef.current].bg, 0.02)

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
    camera.position.set(6.8, -1.6, 6.8)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    // 黄金平衡曝光：明亮通透有星光氛围，又不过曝发白
    renderer.toneMappingExposure = 0.86
    container.appendChild(renderer.domElement)

    // 黄金平衡 Bloom：梦幻高级晕染，树顶和近景依然层次清晰
    const composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.42, 0.48, 0.62)
    composer.addPass(bloomPass)
    composer.addPass(new OutputPass())

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.enablePan = false
    controls.minDistance = 5.5
    controls.maxDistance = 24
    controls.target.set(0, 0.2, 0)

    const spriteTex = createGlowSpriteTexture()
    const treeGroup = new THREE.Group()
    scene.add(treeGroup)

    const TREE_HEIGHT = 9.0
    const TREE_BOTTOM_Y = -4.2

    // =========================================================
    // 1. 主树体：30,000 颗璀璨发光粒子
    // =========================================================
    const TREE_COUNT = 30000
    const treeGeo = new THREE.BufferGeometry()
    const treePos = new Float32Array(TREE_COUNT * 3)
    const treeCol = new Float32Array(TREE_COUNT * 3)
    const treeSeeds = new Float32Array(TREE_COUNT)
    const randTree = seededRandom(2026)

    for (let i = 0; i < TREE_COUNT; i++) {
      const normY = Math.pow(randTree(), 0.86)
      const y = TREE_BOTTOM_Y + normY * TREE_HEIGHT
      const maxR = treeRadiusAtHeight(normY)
      const isShell = randTree() < 0.74
      const r = isShell ? maxR * (0.86 + randTree() * 0.16) : maxR * Math.sqrt(randTree()) * 0.86
      const theta = randTree() * Math.PI * 2

      treePos[i * 3] = Math.cos(theta) * r
      treePos[i * 3 + 1] = y
      treePos[i * 3 + 2] = Math.sin(theta) * r
      treeSeeds[i] = randTree()
    }

    treeGeo.setAttribute('position', new THREE.BufferAttribute(treePos, 3))
    treeGeo.setAttribute('color', new THREE.BufferAttribute(treeCol, 3))

    const treeMat = new THREE.PointsMaterial({
      size: 0.105,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const treePoints = new THREE.Points(treeGeo, treeMat)
    treeGroup.add(treePoints)

    // =========================================================
    // 2. 底部三圈反向缓慢旋转星环底座
    // =========================================================
    const ringGroups: Array<{ points: THREE.Points; speed: number }> = []
    const ringRadii = [3.85, 4.55, 5.3]
    const ringSpeeds = [0.085, -0.06, 0.042]

    ringRadii.forEach((rad, rIdx) => {
      const count = 280
      const geo = new THREE.BufferGeometry()
      const pos = new Float32Array(count * 3)
      const col = new Float32Array(count * 3)
      const rr = seededRandom(500 + rIdx)
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + rr() * 0.08
        const r = rad + (rr() - 0.5) * 0.22
        pos[i * 3] = Math.cos(a) * r
        pos[i * 3 + 1] = TREE_BOTTOM_Y - 0.12 + (rr() - 0.5) * 0.12
        pos[i * 3 + 2] = Math.sin(a) * r
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
      const mat = new THREE.PointsMaterial({
        size: 0.115,
        map: spriteTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      const pts = new THREE.Points(geo, mat)
      treeGroup.add(pts)
      ringGroups.push({ points: pts, speed: ringSpeeds[rIdx] })
    })

    // =========================================================
    // 3. 树顶优雅星冠粒子雕塑（1,200 颗粒子，明亮精致但不刺眼）
    // =========================================================
    const TOP_COUNT = 1200
    const topGeo = new THREE.BufferGeometry()
    const topPos = new Float32Array(TOP_COUNT * 3)
    const topCol = new Float32Array(TOP_COUNT * 3)
    const randTop = seededRandom(8888)
    for (let i = 0; i < TOP_COUNT; i++) {
      const mode = randTop()
      if (mode < 0.72) {
        const arm = Math.floor(randTop() * 6)
        const dist = Math.pow(randTop(), 1.3) * 0.92
        const spread = (1 - dist / 0.92) * 0.18
        let x = (randTop() - 0.5) * spread
        let y = (randTop() - 0.5) * spread
        let z = (randTop() - 0.5) * spread
        if (arm === 0) y += dist
        else if (arm === 1) y -= dist * 0.8
        else if (arm === 2) x += dist * 0.9
        else if (arm === 3) x -= dist * 0.9
        else if (arm === 4) z += dist * 0.9
        else z -= dist * 0.9
        topPos[i * 3] = x
        topPos[i * 3 + 1] = y
        topPos[i * 3 + 2] = z
      } else {
        const a = randTop() * Math.PI * 2
        const r = 0.52 + randTop() * 0.24
        topPos[i * 3] = Math.cos(a) * r
        topPos[i * 3 + 1] = (randTop() - 0.5) * 0.12
        topPos[i * 3 + 2] = Math.sin(a) * r
      }
    }
    topGeo.setAttribute('position', new THREE.BufferAttribute(topPos, 3))
    topGeo.setAttribute('color', new THREE.BufferAttribute(topCol, 3))
    const topMat = new THREE.PointsMaterial({
      size: 0.1,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const topSculpture = new THREE.Points(topGeo, topMat)
    topSculpture.position.set(0, TREE_BOTTOM_Y + TREE_HEIGHT + 0.5, 0)
    treeGroup.add(topSculpture)

    // =========================================================
    // 4. 逐题点缀的【螺旋金色流苏光带 + 垂坠流苏穗子 + 专属粒子流苏吊坠群】
    // =========================================================
    const garlandGroup = new THREE.Group()
    treeGroup.add(garlandGroup)

    // 4a. 螺旋金色流苏带 + 垂坠流苏穗子（第 2 题解锁）
    const GARLAND_COUNT = 3600
    const garlandGeo = new THREE.BufferGeometry()
    const garlandPos = new Float32Array(GARLAND_COUNT * 3)
    const garlandCol = new Float32Array(GARLAND_COUNT * 3)
    const randGar = seededRandom(4242)
    const turns = 6.5

    for (let i = 0; i < GARLAND_COUNT; i++) {
      const isTassel = i > 2200
      if (!isTassel) {
        const t = i / 2200
        const y = TREE_BOTTOM_Y + 0.35 + t * (TREE_HEIGHT - 0.75)
        const r = treeRadiusAtHeight(t) + 0.18
        const angle = t * Math.PI * 2 * turns
        garlandPos[i * 3] = Math.cos(angle) * r + (randGar() - 0.5) * 0.06
        garlandPos[i * 3 + 1] = y + (randGar() - 0.5) * 0.06
        garlandPos[i * 3 + 2] = Math.sin(angle) * r + (randGar() - 0.5) * 0.06
      } else {
        const tasselIdx = Math.floor((i - 2200) / 18)
        const t = (tasselIdx % 78) / 78
        const drop = ((i - 2200) % 18) / 18
        const y = TREE_BOTTOM_Y + 0.45 + t * (TREE_HEIGHT - 1.0) - drop * 0.65
        const r = treeRadiusAtHeight(t) + 0.21
        const angle = t * Math.PI * 2 * turns
        garlandPos[i * 3] = Math.cos(angle) * r + (randGar() - 0.5) * 0.04 * drop
        garlandPos[i * 3 + 1] = y
        garlandPos[i * 3 + 2] = Math.sin(angle) * r + (randGar() - 0.5) * 0.04 * drop
      }
    }
    garlandGeo.setAttribute('position', new THREE.BufferAttribute(garlandPos, 3))
    garlandGeo.setAttribute('color', new THREE.BufferAttribute(garlandCol, 3))
    const garlandMat = new THREE.PointsMaterial({
      size: 0.125,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.NormalBlending,
    })
    const garlandPoints = new THREE.Points(garlandGeo, garlandMat)
    garlandGroup.add(garlandPoints)

    // 4b. 反向星光极光丝带（第 4 题解锁）
    const FAIRY_COUNT = 1800
    const fairyGeo = new THREE.BufferGeometry()
    const fairyPos = new Float32Array(FAIRY_COUNT * 3)
    const fairyCol = new Float32Array(FAIRY_COUNT * 3)
    const randFairy = seededRandom(7171)
    for (let i = 0; i < FAIRY_COUNT; i++) {
      const t = i / FAIRY_COUNT
      const y = TREE_BOTTOM_Y + 0.55 + t * (TREE_HEIGHT - 1.1)
      const r = treeRadiusAtHeight(t) + 0.25
      const angle = -t * Math.PI * 2 * 4.5 + Math.PI
      fairyPos[i * 3] = Math.cos(angle) * r + (randFairy() - 0.5) * 0.08
      fairyPos[i * 3 + 1] = y + (randFairy() - 0.5) * 0.08
      fairyPos[i * 3 + 2] = Math.sin(angle) * r + (randFairy() - 0.5) * 0.08
    }
    fairyGeo.setAttribute('position', new THREE.BufferAttribute(fairyPos, 3))
    fairyGeo.setAttribute('color', new THREE.BufferAttribute(fairyCol, 3))
    const fairyMat = new THREE.PointsMaterial({
      size: 0.13,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.NormalBlending,
    })
    const fairyPoints = new THREE.Points(fairyGeo, fairyMat)
    garlandGroup.add(fairyPoints)

    // 4c. 环绕树身的倾斜星轨流苏花环（第 5 题解锁）
    const ORBIT_COUNT = 900
    const orbitGeo = new THREE.BufferGeometry()
    const orbitPos = new Float32Array(ORBIT_COUNT * 3)
    const orbitCol = new Float32Array(ORBIT_COUNT * 3)
    const randOrbit = seededRandom(5511)
    for (let i = 0; i < ORBIT_COUNT; i++) {
      const a = (Math.PI * 2 * i) / ORBIT_COUNT
      const r = 3.9 + (randOrbit() - 0.5) * 0.35
      orbitPos[i * 3] = Math.cos(a) * r
      orbitPos[i * 3 + 1] = Math.sin(a) * 1.45 + 0.2
      orbitPos[i * 3 + 2] = Math.sin(a) * r
    }
    orbitGeo.setAttribute('position', new THREE.BufferAttribute(orbitPos, 3))
    orbitGeo.setAttribute('color', new THREE.BufferAttribute(orbitCol, 3))
    const orbitMat = new THREE.PointsMaterial({
      size: 0.11,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const orbitRing = new THREE.Points(orbitGeo, orbitMat)
    treeGroup.add(orbitRing)

    // 4d. 专属 3D 发光粒子流苏吊坠群（每答 1 题就跨层自然凝结 6 束对应配色的发光流苏吊坠！）
    const tasselOrnamentsContainer = new THREE.Group()
    treeGroup.add(tasselOrnamentsContainer)

    const rebuildTasselOrnaments = (list: PlacedOrnament[]) => {
      while (tasselOrnamentsContainer.children.length > 0) {
        const child = tasselOrnamentsContainer.children[0]
        tasselOrnamentsContainer.remove(child)
        if (child instanceof THREE.Points) {
          child.geometry.dispose()
          ;(child.material as THREE.Material).dispose()
        }
      }
      const pts = buildParticleTasselOrnaments(list, spriteTex, TREE_BOTTOM_Y, TREE_HEIGHT)
      if (pts) {
        tasselOrnamentsContainer.add(pts)
      }
    }

    rebuildDecorRef.current = rebuildTasselOrnaments
    rebuildTasselOrnaments(ornamentsRef.current)

    // =========================================================
    // 5. 3D 空间立体飘雪（2,000 颗）
    // =========================================================
    const SNOW_COUNT = 2000
    const snowGeo = new THREE.BufferGeometry()
    const snowPos = new Float32Array(SNOW_COUNT * 3)
    const randSnow = seededRandom(9999)
    for (let i = 0; i < SNOW_COUNT; i++) {
      snowPos[i * 3] = (randSnow() - 0.5) * 32
      snowPos[i * 3 + 1] = randSnow() * 20 - 8
      snowPos[i * 3 + 2] = (randSnow() - 0.5) * 28
    }
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3))
    const snowMat = new THREE.PointsMaterial({
      size: 0.095,
      map: spriteTex,
      color: '#f8fafc',
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const snowPoints = new THREE.Points(snowGeo, snowMat)
    scene.add(snowPoints)

    // =========================================================
    // 6. 配色应用函数
    // =========================================================
    const applyPalette = (p: TreePalette) => {
      const theme = THEME_PALETTES[p]
      scene.fog = new THREE.FogExp2(theme.bg, 0.02)

      const c1 = new THREE.Color(theme.primary)
      const c2 = new THREE.Color(theme.secondary)
      const c3 = new THREE.Color(theme.highlight)
      const cGold = new THREE.Color(theme.gold)
      const cRibbon = new THREE.Color(theme.ribbon)
      const cTop = new THREE.Color(theme.topCore)

      const tColAttr = treeGeo.getAttribute('color') as THREE.BufferAttribute
      for (let i = 0; i < TREE_COUNT; i++) {
        const s = treeSeeds[i]
        const chosen = s < 0.48 ? c1 : s < 0.78 ? c2 : s < 0.92 ? c3 : cGold
        tColAttr.setXYZ(i, chosen.r, chosen.g, chosen.b)
      }
      tColAttr.needsUpdate = true

      ringGroups.forEach((rg) => {
        const attr = rg.points.geometry.getAttribute('color') as THREE.BufferAttribute
        for (let i = 0; i < attr.count; i++) {
          const chosen = i % 3 === 0 ? cGold : i % 3 === 1 ? c2 : c3
          attr.setXYZ(i, chosen.r, chosen.g, chosen.b)
        }
        attr.needsUpdate = true
      })

      const topAttr = topGeo.getAttribute('color') as THREE.BufferAttribute
      for (let i = 0; i < TOP_COUNT; i++) {
        const chosen = i % 3 === 0 ? cTop : i % 3 === 1 ? cGold : c3
        topAttr.setXYZ(i, chosen.r, chosen.g, chosen.b)
      }
      topAttr.needsUpdate = true

      const gAttr = garlandGeo.getAttribute('color') as THREE.BufferAttribute
      for (let i = 0; i < GARLAND_COUNT; i++) {
        const chosen = i % 4 === 0 ? c3 : i % 2 === 0 ? cGold : cRibbon
        gAttr.setXYZ(i, chosen.r, chosen.g, chosen.b)
      }
      gAttr.needsUpdate = true

      const fAttr = fairyGeo.getAttribute('color') as THREE.BufferAttribute
      for (let i = 0; i < FAIRY_COUNT; i++) {
        const chosen = i % 2 === 0 ? c3 : c2
        fAttr.setXYZ(i, chosen.r, chosen.g, chosen.b)
      }
      fAttr.needsUpdate = true

      const oAttr = orbitGeo.getAttribute('color') as THREE.BufferAttribute
      for (let i = 0; i < ORBIT_COUNT; i++) {
        const chosen = i % 2 === 0 ? cGold : c3
        oAttr.setXYZ(i, chosen.r, chosen.g, chosen.b)
      }
      oAttr.needsUpdate = true
    }

    updatePaletteRef.current = applyPalette
    applyPalette(paletteRef.current)

    // =========================================================
    // 7. 愿望流星 + 烟花绽放系统
    // =========================================================
    const activeMeteors: ActiveMeteor[] = []
    const activeFireworks: ActiveFirework[] = []

    const spawnFirework = (origin: THREE.Vector3, color: THREE.Color) => {
      const count = 340
      const geo = new THREE.BufferGeometry()
      const pos = new Float32Array(count * 3)
      const vel = new Float32Array(count * 3)
      for (let i = 0; i < count; i++) {
        pos[i * 3] = origin.x
        pos[i * 3 + 1] = origin.y
        pos[i * 3 + 2] = origin.z
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(2 * Math.random() - 1)
        const speed = 1.3 + Math.random() * 3.0
        vel[i * 3] = Math.sin(phi) * Math.cos(theta) * speed
        vel[i * 3 + 1] = Math.cos(phi) * speed
        vel[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
      const mat = new THREE.PointsMaterial({
        size: 0.15,
        map: spriteTex,
        color,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      const pts = new THREE.Points(geo, mat)
      scene.add(pts)
      activeFireworks.push({ points: pts, positions: pos, velocities: vel, age: 0, maxAge: 1.6 })
    }

    const spawnMeteor = (toSummit: boolean, hexColor?: string) => {
      const theme = THEME_PALETTES[paletteRef.current]
      const col = new THREE.Color(hexColor ?? theme.gold)
      const trailCount = 100
      const geo = new THREE.BufferGeometry()
      const pos = new Float32Array(trailCount * 3)
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
      const mat = new THREE.PointsMaterial({
        size: 0.18,
        map: spriteTex,
        color: col,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      const pts = new THREE.Points(geo, mat)
      scene.add(pts)

      const targetY = toSummit
        ? TREE_BOTTOM_Y + TREE_HEIGHT + 0.5
        : TREE_BOTTOM_Y + ((currentLayerRef.current - 0.5) / 6) * TREE_HEIGHT
      const angle = Math.random() * Math.PI * 2
      const startPos = new THREE.Vector3(Math.cos(angle) * 8.5, targetY - 2.4, Math.sin(angle) * 8.5)
      const endPos = new THREE.Vector3(0, targetY, 0)

      activeMeteors.push({
        points: pts,
        positions: pos,
        progress: 0,
        duration: toSummit ? 1.7 : 1.1,
        startPos,
        endPos,
        color: col,
      })
    }

    triggerMeteorRef.current = spawnMeteor

    // =========================================================
    // 8. 60FPS 主渲染循环
    // =========================================================
    let animId = 0
    const clock = new THREE.Clock()
    let prevFullView = fullViewRef.current
    const desiredCamPos = new THREE.Vector3()
    const desiredTarget = new THREE.Vector3()

    const animate = () => {
      animId = requestAnimationFrame(animate)
      const dt = Math.min(0.05, clock.getDelta())

      treeGroup.rotation.y += dt * 0.14
      topSculpture.rotation.y += dt * 0.35
      orbitRing.rotation.y -= dt * 0.22

      ringGroups.forEach((rg) => {
        rg.points.rotation.y += dt * rg.speed
      })

      // 黄金平衡亮度：全景明亮璀璨，近景穿梭略微柔化不刺眼
      const targetTreeOpacity = fullViewRef.current ? 0.72 : 0.56
      treeMat.opacity += (targetTreeOpacity - treeMat.opacity) * 0.06

      const unlockedCount = ornamentsRef.current.length
      const targetGarlandOpacity = unlockedCount >= 2 ? 0.85 : unlockedCount >= 1 ? 0.42 : 0.0
      const targetFairyOpacity = unlockedCount >= 4 ? 0.75 : 0.0
      const targetOrbitOpacity = unlockedCount >= 5 ? 0.62 : 0.0

      garlandMat.opacity += (targetGarlandOpacity - garlandMat.opacity) * 0.05
      fairyMat.opacity += (targetFairyOpacity - fairyMat.opacity) * 0.05
      orbitMat.opacity += (targetOrbitOpacity - orbitMat.opacity) * 0.05

      // 飘雪
      const sAttr = snowGeo.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i < SNOW_COUNT; i++) {
        let sy = sAttr.getY(i) - dt * 1.1
        if (sy < -8) sy = 12
        sAttr.setY(i, sy)
      }
      sAttr.needsUpdate = true

      // 流星
      for (let i = activeMeteors.length - 1; i >= 0; i--) {
        const m = activeMeteors[i]
        m.progress += dt / m.duration
        const t = Math.min(1, m.progress)
        const attr = m.points.geometry.getAttribute('position') as THREE.BufferAttribute
        const count = attr.count

        for (let k = 0; k < count; k++) {
          const kt = Math.max(0, t - (k / count) * 0.24)
          const ease = 1 - Math.pow(1 - kt, 2.5)
          const spiralA = kt * Math.PI * 2.4
          const spiralR = (1 - ease) * 3.6
          const x = THREE.MathUtils.lerp(m.startPos.x, m.endPos.x, ease) + Math.cos(spiralA) * spiralR * 0.35
          const y = THREE.MathUtils.lerp(m.startPos.y, m.endPos.y, ease) + Math.sin(kt * Math.PI) * 1.0
          const z = THREE.MathUtils.lerp(m.startPos.z, m.endPos.z, ease) + Math.sin(spiralA) * spiralR * 0.35
          attr.setXYZ(k, x, y, z)
        }
        attr.needsUpdate = true

        if (m.progress >= 1) {
          spawnFirework(m.endPos, m.color)
          scene.remove(m.points)
          m.points.geometry.dispose()
          ;(m.points.material as THREE.Material).dispose()
          activeMeteors.splice(i, 1)
        }
      }

      // 烟花
      for (let i = activeFireworks.length - 1; i >= 0; i--) {
        const fw = activeFireworks[i]
        fw.age += dt
        const ratio = fw.age / fw.maxAge
        const attr = fw.points.geometry.getAttribute('position') as THREE.BufferAttribute
        for (let k = 0; k < attr.count; k++) {
          fw.velocities[k * 3 + 1] -= dt * 1.3
          attr.setXYZ(
            k,
            attr.getX(k) + fw.velocities[k * 3] * dt,
            attr.getY(k) + fw.velocities[k * 3 + 1] * dt,
            attr.getZ(k) + fw.velocities[k * 3 + 2] * dt,
          )
        }
        attr.needsUpdate = true
        ;(fw.points.material as THREE.PointsMaterial).opacity = Math.max(0, (1 - ratio) * 0.9)

        if (fw.age >= fw.maxAge) {
          scene.remove(fw.points)
          fw.points.geometry.dispose()
          ;(fw.points.material as THREE.Material).dispose()
          activeFireworks.splice(i, 1)
        }
      }

      // 相机运镜
      if (!fullViewRef.current) {
        controls.enabled = false
        const lv = Math.min(7, Math.max(1, currentLayerRef.current))
        const normLv = (lv - 1) / 6
        const camY = TREE_BOTTOM_Y + 1.1 + normLv * (TREE_HEIGHT - 0.9)
        const orbitAngle = normLv * Math.PI * 2.0 + 0.65
        const orbitRadius = 9.2 - normLv * 1.8

        desiredCamPos.set(Math.cos(orbitAngle) * orbitRadius, camY + 0.4, Math.sin(orbitAngle) * orbitRadius)
        desiredTarget.set(0, camY + 0.15, 0)

        camera.position.lerp(desiredCamPos, 0.055)
        controls.target.lerp(desiredTarget, 0.065)
        camera.lookAt(controls.target)
      } else {
        if (!prevFullView) {
          camera.position.set(0, 1.4, 15.2)
          controls.target.set(0, 0.35, 0)
        }
        controls.enabled = true
        controls.update()
      }
      prevFullView = fullViewRef.current

      composer.render()
    }

    animate()

    const observer = new ResizeObserver(() => {
      if (!container) return
      const w = Math.max(1, container.clientWidth)
      const h = Math.max(1, container.clientHeight)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      composer.setSize(w, h)
    })
    observer.observe(container)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(animId)
      controls.dispose()
      composer.dispose()
      renderer.dispose()
      spriteTex.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden ${className}`}
      style={{ background: THEME_PALETTES[palette].bg }}
    />
  )
}
