import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import type { Language } from '../i18n/translations'
import type {
  PlacedOrnament,
  SharedWish,
  SnowIntensity,
  StarStyle,
  TreePalette,
  WishDisplayStyle,
} from '../types/christmas'
import { buildZodiacDomeData, fillZodiacNebulaPositions } from '../utils/constellations'
import {
  createMinimalWishOrbTexture,
  createWishMedallionTexture,
  createZodiacLabelTexture,
} from '../utils/wishMedallionTexture'

export interface ParticleTree3DProps {
  palette: TreePalette
  ornaments: PlacedOrnament[]
  /** 当前所在层数 1(树根) -> 6(树梢)，7 代表树顶 */
  currentLayer: number
  /** 是否拉远为可 360° 旋转的整棵树全景 */
  fullView: boolean
  /** 每次答题/发送愿望递增，触发流光脉冲波与星芒沿树身涌上 */
  meteorSignal?: number
  /** 流光是否直奔树顶星冠 */
  meteorToSummit?: boolean
  /** 树顶星冠样式：经典立体五角星 / 八芒伯利恒光星 */
  starStyle?: StarStyle
  /** 粒子星云炸裂 ⇄ 聚拢成树 */
  exploded?: boolean
  /** 雪景强度：微雪 / 暴雪 */
  snowIntensity?: SnowIntensity
  /** 递增时触发流光溢彩霓虹浪潮庆典 */
  celebrateSignal?: number
  /** 是否启用指尖霓虹波纹、点击流光音符、点击愿望星等完整交互 */
  interactive?: boolean
  /** 多人共创共享愿望星列表 */
  sharedWishes?: SharedWish[]
  /** 是否在树周身展示共享愿望星 */
  showSharedWishes?: boolean
  /** 共享愿望星外观：完整水晶挂牌 / 极简光球（隐藏图标与文字特征） */
  wishDisplayStyle?: WishDisplayStyle
  /** 是否显示树身 3D 金属彩球 */
  showBaubles?: boolean
  /** 当前界面语言（控制十二星座铭牌中英文） */
  lang?: Language
  /** 手机端允许在 3D 画布区域纵向滑动翻页（避免 OrbitControls 锁死页面滚动） */
  allowPageScroll?: boolean
  /** 递增时平滑将歪斜/缩放后的圣诞树视角一键回正居中 */
  resetViewSignal?: number
  /** 当用户拖歪或缩放视角偏离标准居中位时回调，便于显示「回正视角」按钮 */
  onViewOffsetChange?: (isOffset: boolean) => void
  /** 当前聚焦选中的愿望星 ID */
  selectedWishId?: string | null
  /** 点击树上某颗愿望星时回调 */
  onSelectWish?: (wish: SharedWish) => void
  /** 指尖拨动/点击树身时演奏音符回调 */
  onTouchNote?: (normalizedHeight: number, isTap: boolean) => void
  /** 注册画布截图函数，供纪念卡片直接复用当前 WebGL 画面 */
  onRegisterCapture?: (captureFn: () => string) => void
  className?: string
}

interface NeonTheme {
  bg: string
  foliageA: string
  foliageB: string
  neonA: string
  neonB: string
  neonC: string
  gold: string
  ribbonA: string
  ribbonB: string
  baubles: string[]
}

/**
 * 参照小红书 / GitHub 高赞 GLSL 3D 圣诞树打造的 4 套“流光溢彩 + 霓虹闪烁”奢华色盘
 */
const NEON_THEMES: Record<TreePalette, NeonTheme> = {
  'aurora-rose': {
    bg: '#05030b',
    foliageA: '#7c1d6f',
    foliageB: '#ff2a85',
    neonA: '#ff4da6',
    neonB: '#22d3ee',
    neonC: '#c084fc',
    gold: '#ffe27a',
    ribbonA: '#ff66c4',
    ribbonB: '#38bdf8',
    baubles: ['#ff3b9a', '#c084fc', '#fde047', '#22d3ee', '#fda4af'],
  },
  'frost-silver': {
    bg: '#030815',
    foliageA: '#0b4f8c',
    foliageB: '#38bdf8',
    neonA: '#22d3ee',
    neonB: '#a78bfa',
    neonC: '#f472b6',
    gold: '#fef08a',
    ribbonA: '#67e8f9',
    ribbonB: '#c4b5fd',
    baubles: ['#38bdf8', '#a78bfa', '#f0f9ff', '#fde047', '#f472b6'],
  },
  'caramel-gold': {
    bg: '#080507',
    foliageA: '#92400e',
    foliageB: '#f59e0b',
    neonA: '#fde047',
    neonB: '#fb7185',
    neonC: '#ff9e44',
    gold: '#fff3b0',
    ribbonA: '#fde047',
    ribbonB: '#fb7185',
    baubles: ['#fbbf24', '#f43f5e', '#fef08a', '#fb923c', '#ffffff'],
  },
  'forest-emerald': {
    bg: '#030b09',
    foliageA: '#065f46',
    foliageB: '#10b981',
    neonA: '#ff3366',
    neonB: '#fde047',
    neonC: '#38bdf8',
    gold: '#fef08a',
    ribbonA: '#fde047',
    ribbonB: '#34d399',
    baubles: ['#ef4444', '#fbbf24', '#34d399', '#38bdf8', '#f472b6'],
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

function treeRadiusAtHeight(normY: number): number {
  const baseCone = Math.pow(1 - normY, 0.86) * 3.65
  // 细腻的松枝层级起伏，形成优雅的圣诞树剪影
  const boughWave = 1 + 0.16 * Math.sin(normY * Math.PI * 12) * (1 - normY * 0.35)
  return Math.max(0.06, baseCone * boughWave)
}

function createSparkleStarTexture(): THREE.CanvasTexture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const half = size / 2

  const radial = ctx.createRadialGradient(half, half, 0, half, half, half)
  radial.addColorStop(0, 'rgba(255,255,255,1)')
  radial.addColorStop(0.2, 'rgba(255,248,220,0.88)')
  radial.addColorStop(0.55, 'rgba(253,224,71,0.18)')
  radial.addColorStop(1, 'rgba(253,224,71,0)')
  ctx.fillStyle = radial
  ctx.fillRect(0, 0, size, size)

  ctx.save()
  ctx.translate(half, half)
  ctx.fillStyle = 'rgba(255, 253, 240, 0.94)'
  for (let i = 0; i < 2; i++) {
    ctx.beginPath()
    ctx.moveTo(0, -half * 0.88)
    ctx.quadraticCurveTo(3, -3, half * 0.88, 0)
    ctx.quadraticCurveTo(3, 3, 0, half * 0.88)
    ctx.quadraticCurveTo(-3, 3, -half * 0.88, 0)
    ctx.quadraticCurveTo(-3, -3, 0, -half * 0.88)
    ctx.fill()
    ctx.rotate(Math.PI / 4)
    ctx.scale(0.52, 0.52)
  }
  ctx.restore()

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function createBokehTexture(): THREE.CanvasTexture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const half = size / 2
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.28, 'rgba(255,255,255,0.85)')
  grad.addColorStop(0.62, 'rgba(255,255,255,0.22)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function createFacetedStarGeometry(
  points: number,
  outerRadii: number[],
  innerRadius: number,
  depth: number,
): THREE.BufferGeometry {
  const perimeter: Array<[number, number]> = []
  const totalVerts = points * 2
  const startAngle = Math.PI / 2

  for (let i = 0; i < totalVerts; i++) {
    const angle = startAngle + (i * Math.PI * 2) / totalVerts
    const isOuter = i % 2 === 0
    const radius = isOuter ? outerRadii[(i / 2) % outerRadii.length] : innerRadius
    perimeter.push([Math.cos(angle) * radius, Math.sin(angle) * radius])
  }

  const positions: number[] = []
  const pushTri = (
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    cx: number,
    cy: number,
    cz: number,
  ) => {
    positions.push(ax, ay, az, bx, by, bz, cx, cy, cz)
  }

  for (let i = 0; i < totalVerts; i++) {
    const [x1, y1] = perimeter[i]
    const [x2, y2] = perimeter[(i + 1) % totalVerts]
    pushTri(0, 0, depth, x1, y1, 0, x2, y2, 0)
    pushTri(0, 0, -depth, x2, y2, 0, x1, y1, 0)
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.computeVertexNormals()
  return geo
}

function buildStarCrownGroups(
  glowTex: THREE.CanvasTexture,
  sparkleTex: THREE.CanvasTexture,
): {
  root: THREE.Group
  classicGroup: THREE.Group
  bethlehemGroup: THREE.Group
  haloRings: THREE.Mesh[]
  starDust: THREE.Points
} {
  const root = new THREE.Group()

  const goldFacetMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fde68a'),
    emissive: new THREE.Color('#d97706'),
    emissiveIntensity: 0.42,
    metalness: 0.72,
    roughness: 0.18,
    flatShading: true,
  })

  const edgeMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#fffbeb'),
    transparent: true,
    opacity: 0.75,
  })

  const classicGroup = new THREE.Group()
  const star5Geo = createFacetedStarGeometry(5, [0.76], 0.31, 0.25)
  const star5Mesh = new THREE.Mesh(star5Geo, goldFacetMat)
  classicGroup.add(star5Mesh)

  const star5Edges = new THREE.LineSegments(new THREE.EdgesGeometry(star5Geo, 18), edgeMat)
  star5Edges.scale.setScalar(1.015)
  classicGroup.add(star5Edges)

  const coreSpriteMat = new THREE.SpriteMaterial({
    map: sparkleTex,
    color: new THREE.Color('#fde68a'),
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const coreSprite5 = new THREE.Sprite(coreSpriteMat)
  coreSprite5.scale.set(1.75, 1.75, 1)
  classicGroup.add(coreSprite5)

  const bethlehemGroup = new THREE.Group()
  const star8Geo = createFacetedStarGeometry(
    8,
    [1.06, 0.52, 0.84, 0.52, 1.06, 0.52, 0.84, 0.52],
    0.15,
    0.18,
  )
  const bethlehemMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fef3c7'),
    emissive: new THREE.Color('#f59e0b'),
    emissiveIntensity: 0.45,
    metalness: 0.74,
    roughness: 0.15,
    flatShading: true,
  })
  const star8Mesh = new THREE.Mesh(star8Geo, bethlehemMat)
  bethlehemGroup.add(star8Mesh)

  const star8Edges = new THREE.LineSegments(new THREE.EdgesGeometry(star8Geo, 14), edgeMat)
  star8Edges.scale.setScalar(1.01)
  bethlehemGroup.add(star8Edges)

  const coreSprite8 = new THREE.Sprite(coreSpriteMat.clone())
  coreSprite8.scale.set(1.85, 1.85, 1)
  bethlehemGroup.add(coreSprite8)

  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#fde68a'),
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.012, 8, 72), ringMat)
  ring1.rotation.set(Math.PI * 0.38, 0.25, 0)
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.009, 8, 72), ringMat.clone())
  ring2.rotation.set(-Math.PI * 0.34, -0.3, 0.4)

  const dustCount = 160
  const dustPos = new Float32Array(dustCount * 3)
  const dustCol = new Float32Array(dustCount * 3)
  const randDust = seededRandom(8888)
  const cGold = new THREE.Color('#fde68a')
  const cWhite = new THREE.Color('#ffffff')
  for (let i = 0; i < dustCount; i++) {
    const a = randDust() * Math.PI * 2
    const elev = (randDust() - 0.5) * Math.PI
    const r = 0.72 + randDust() * 0.75
    dustPos[i * 3] = Math.cos(a) * Math.cos(elev) * r
    dustPos[i * 3 + 1] = Math.sin(elev) * r * 0.75
    dustPos[i * 3 + 2] = Math.sin(a) * Math.cos(elev) * r
    const c = i % 3 === 0 ? cWhite : cGold
    dustCol[i * 3] = c.r
    dustCol[i * 3 + 1] = c.g
    dustCol[i * 3 + 2] = c.b
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustCol, 3))
  const dustMat = new THREE.PointsMaterial({
    size: 0.095,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const starDust = new THREE.Points(dustGeo, dustMat)

  root.add(classicGroup, bethlehemGroup, ring1, ring2, starDust)
  return {
    root,
    classicGroup,
    bethlehemGroup,
    haloRings: [ring1, ring2],
    starDust,
  }
}

// =========================================================================
// 核心 GLSL Shaders：流光溢彩 + 霓虹闪烁 + 柔焦光斑 Bokeh + 交互极光脉冲波
// =========================================================================

const TREE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uExplode;
  uniform float uOpacity;
  uniform float uPulseNormY;
  uniform float uPulseAge;
  uniform vec3 uPulseColor;
  uniform vec3 uAccentA;
  uniform vec3 uAccentB;
  uniform vec3 uHoverPos;
  uniform float uHoverStrength;

  attribute vec3 aNebulaPos;
  attribute vec3 aColor;
  attribute float aScale;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aKind;
  attribute float aNormY;
  attribute float aAngle;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vBokeh;

  void main() {
    // 1. 树形 ⇄ 银河星云 GPU 平滑旋涡插值
    float e = uExplode < 0.5
      ? 4.0 * uExplode * uExplode * uExplode
      : 1.0 - pow(-2.0 * uExplode + 2.0, 3.0) / 2.0;

    vec3 pos = mix(position, aNebulaPos, e);
    float swirl = sin(uExplode * 3.14159265) * 2.15;
    float cs = cos(swirl);
    float sn = sin(swirl);
    pos.xz = mat2(cs, -sn, sn, cs) * pos.xz;

    // 2. 轻柔呼吸微风摆动（让圣诞树有“活光”的韵律）
    float sway = (1.0 - e * 0.75) * (0.04 + aNormY * 0.08);
    pos.x += sin(uTime * 1.15 + aNormY * 5.2 + aPhase) * sway;
    pos.z += cos(uTime * 0.95 + aNormY * 4.4 + aPhase) * sway;
    pos.y += sin(uTime * 1.4 + aPhase) * (0.025 + e * 0.14);

    // 3. 指尖轻扫丝滑星光牵引（温和柔化，不喷散成跑马灯）
    float hoverGlow = 0.0;
    if (uHoverStrength > 0.005) {
      vec3 diff = pos - uHoverPos;
      float d = length(diff);
      if (d < 2.6) {
        float inf = pow(1.0 - d / 2.6, 2.0) * uHoverStrength;
        pos += normalize(diff + vec3(0.0001)) * inf * 0.22;
        pos.y += inf * 0.14;
        hoverGlow = inf;
      }
    }

    // 4. 流光溢彩：双股螺旋霓虹能量带沿树身柔滑上涌
    float ribbonWave1 = 0.5 + 0.5 * sin(aNormY * 13.0 - uTime * 2.35 + aAngle * 2.0);
    ribbonWave1 = pow(ribbonWave1, 5.5);

    float ribbonWave2 = 0.5 + 0.5 * sin(aNormY * 8.5 - uTime * 1.55 - aAngle * 1.0 + 1.8);
    ribbonWave2 = pow(ribbonWave2, 4.5);

    // 5. 交互流光脉冲波（点击/答题/庆典时从触发点柔和漫延整棵树）
    float pulseGlow = 0.0;
    if (uPulseAge >= 0.0 && uPulseAge < 2.4) {
      float waveFront = uPulseNormY + uPulseAge * 0.68;
      float waveBack = uPulseNormY - uPulseAge * 0.35;
      float d1 = abs(aNormY - waveFront);
      float d2 = abs(aNormY - waveBack);
      float band = exp(-d1 * d1 * 48.0) + 0.45 * exp(-d2 * d2 * 36.0);
      float fade = smoothstep(2.4, 0.2, uPulseAge);
      pulseGlow = band * fade;
      // 脉冲扫过时粒子轻柔舒展发光
      pos.xz *= (1.0 + pulseGlow * 0.045);
    }

    // 6. 霓虹独立闪烁节奏（每颗灯珠各自异步呼吸闪烁）
    float rawTwinkle = 0.5 + 0.5 * sin(uTime * aSpeed + aPhase);
    float neonFlash = aKind > 0.5 ? pow(rawTwinkle, 2.2) : (0.55 + 0.45 * rawTwinkle);

    // 7. 色彩流光混合：保留高饱和深邃霓虹色彩，绝不发白过曝
    vec3 col = aColor;
    col = mix(col, uAccentA, ribbonWave1 * 0.65);
    col = mix(col, uAccentB, ribbonWave2 * 0.55);
    col = mix(col, uPulseColor, clamp(pulseGlow * 0.88, 0.0, 0.92));
    col = mix(col, vec3(1.0, 0.96, 0.86), clamp(hoverGlow * 0.45 + pulseGlow * 0.22, 0.0, 0.55));

    // 分层亮度控制：针叶柔和深邃，霓虹灯珠与流光波峰晶莹剔透
    float baseLum = aKind > 1.5 ? 0.72 : (aKind > 0.5 ? 0.58 : 0.34);
    float luminanceBoost = baseLum
      + neonFlash * (aKind > 1.5 ? 0.65 : (aKind > 0.5 ? 0.52 : 0.18))
      + ribbonWave1 * 0.48
      + ribbonWave2 * 0.34
      + pulseGlow * 0.72
      + hoverGlow * 0.52;

    float baseAlpha = aKind > 1.5 ? 0.62 : (aKind > 0.5 ? 0.52 : 0.22);
    vColor = col * luminanceBoost;
    vAlpha = uOpacity * (baseAlpha + neonFlash * (aKind > 0.5 ? 0.36 : 0.14) + ribbonWave1 * 0.28 + pulseGlow * 0.32 + hoverGlow * 0.25);
    vBokeh = aKind;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float sizePulse = 1.0
      + neonFlash * (aKind > 0.5 ? 0.28 : 0.08)
      + ribbonWave1 * 0.18
      + pulseGlow * 0.34
      + hoverGlow * 0.22;
    float rawPoint = aScale * sizePulse * uPixelRatio * (128.0 / max(2.2, -mvPosition.z));
    gl_PointSize = clamp(rawPoint, 1.4 * uPixelRatio, 9.5 * uPixelRatio);
  }
`

const TREE_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vBokeh;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // 清晰高饱和霓虹光斑（色核浓郁、边缘丝滑，不叠加成一片白）
    float halo = pow(smoothstep(0.5, 0.0, d), 2.5);
    float core = smoothstep(0.14, 0.0, d);

    // 高亮灯珠额外叠加精致纤细十字星芒
    float starRay = 0.0;
    if (vBokeh > 1.5) {
      float rx = exp(-abs(uv.y) * 32.0) * smoothstep(0.46, 0.0, abs(uv.x));
      float ry = exp(-abs(uv.x) * 32.0) * smoothstep(0.46, 0.0, abs(uv.y));
      starRay = (rx + ry) * 0.48;
    }

    vec3 finalCol = vColor * (halo * 0.92 + core * 0.45 + starRay) + vec3(1.0, 0.98, 0.95) * core * (vBokeh > 0.5 ? 0.28 : 0.08);
    float alpha = clamp((halo + core * 0.4 + starRay * 0.45) * vAlpha, 0.0, 0.92);
    gl_FragColor = vec4(finalCol, alpha);
  }
`

// 液态流光螺旋丝带 Shader（平滑流动的光头 + 柔和拖尾，彻底告别硬邦邦的跑马灯）
const RIBBON_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uOpacity;
  uniform float uSpeed;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  attribute float aProgress;
  attribute float aSize;
  attribute float aPhase;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 1.6 + aProgress * 12.0) * 0.04;

    // 3 道连续流光波头沿螺旋从树底流向树顶
    float flow1 = fract(aProgress * 2.2 - uTime * uSpeed);
    float head1 = smoothstep(0.0, 0.85, flow1) * smoothstep(1.0, 0.86, flow1);

    float flow2 = fract(aProgress * 2.2 - uTime * uSpeed + 0.5);
    float head2 = smoothstep(0.0, 0.82, flow2) * smoothstep(1.0, 0.85, flow2);

    float shimmer = 0.72 + 0.28 * sin(uTime * 4.5 + aPhase);
    float energy = 0.16 + (head1 + head2 * 0.75) * 0.82;

    vColor = mix(uColorA, uColorB, 0.5 + 0.5 * sin(aProgress * 9.0 - uTime * 1.8)) * (0.68 + energy * 0.62);
    vAlpha = uOpacity * clamp(energy * shimmer * 0.65, 0.0, 0.82);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    float rawRib = aSize * (0.72 + energy * 0.35) * uPixelRatio * (120.0 / max(2.2, -mvPosition.z));
    gl_PointSize = clamp(rawRib, 1.4 * uPixelRatio, 8.5 * uPixelRatio);
  }
`

const RIBBON_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = pow(smoothstep(0.5, 0.0, d), 2.4);
    float core = smoothstep(0.14, 0.0, d);
    gl_FragColor = vec4(vColor * (glow + core * 0.35) + vec3(1.0) * core * 0.2, (glow + core * 0.3) * vAlpha);
  }
`

// 底部镜面冰湖流光涟漪底座 Shader
const FLOOR_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FLOOR_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    // 柔和扩散的同心霓虹水波光环
    float rings = 0.5 + 0.5 * sin(r * 22.0 - uTime * 2.2);
    rings = pow(rings, 4.5);

    // 缓慢旋转的极光扇面微光
    float angle = atan(p.y, p.x);
    float sweep = 0.5 + 0.5 * sin(angle * 3.0 + uTime * 0.75 - r * 4.0);

    float radialFade = smoothstep(1.0, 0.12, r) * smoothstep(0.05, 0.28, r);
    float centerGlow = exp(-r * r * 5.5) * 0.55;

    vec3 col = mix(uColorA, uColorB, sweep);
    float intensity = (rings * 0.42 * radialFade) + centerGlow;
    gl_FragColor = vec4(col * (1.1 + rings * 0.6), intensity * uOpacity);
  }
`

// 树枝专属 3D 挂坠定制 Shader：顶部挂环真实钟摆轻晃 + 前后景深虚实融合 + 霓虹星光轮廓逆光描边 + 动态琉璃高光扫过
const ORNAMENT_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform float uScale;
  varying vec2 vUv;
  varying float vDepthMix;

  void main() {
    vUv = uv;
    // 以顶部挂环中心 (0,0,0) 为枢轴的相机朝向广告牌，并叠加真实轻柔钟摆摆动
    vec4 mvOrigin = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float treeCenterZ = (viewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).z;
    // 真实三维前后景深：面向镜头侧为 1.0（剔透闪耀），转到树背面自然柔和隐入星光雾气（0.0）
    vDepthMix = smoothstep(-2.4, 1.45, mvOrigin.z - treeCenterZ);

    float swing = sin(uTime * 1.45 + uPhase) * 0.072;
    float cs = cos(swing);
    float sn = sin(swing);
    vec2 swung = vec2(
      position.x * cs - position.y * sn,
      position.x * sn + position.y * cs
    );

    float depthScale = mix(0.84, 1.02, vDepthMix);
    mvOrigin.xy += swung * uScale * depthScale;
    gl_Position = projectionMatrix * mvOrigin;
  }
`

const ORNAMENT_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uPhase;
  uniform float uOpacity;
  uniform vec3 uAccent;
  uniform vec3 uThemeA;
  uniform vec3 uGold;
  varying vec2 vUv;
  varying float vDepthMix;

  void main() {
    vec4 tex = texture2D(uMap, vUv);

    // 4 方向采样透明通道，实时提取挂坠精准剪影边缘与微弱外辉光（仿佛被树上星光逆光照亮）
    float px = 0.017;
    float aL = texture2D(uMap, clamp(vUv + vec2(-px, 0.0), 0.0, 1.0)).a;
    float aR = texture2D(uMap, clamp(vUv + vec2(px, 0.0), 0.0, 1.0)).a;
    float aU = texture2D(uMap, clamp(vUv + vec2(0.0, px), 0.0, 1.0)).a;
    float aD = texture2D(uMap, clamp(vUv + vec2(0.0, -px), 0.0, 1.0)).a;
    float minA = min(min(aL, aR), min(aU, aD));
    float maxA = max(max(aL, aR), max(aU, aD));

    float innerRim = clamp((tex.a - minA) * 1.35, 0.0, 1.0);
    float outerHalo = clamp((maxA - tex.a) * 0.72, 0.0, 1.0);

    float totalAlpha = max(tex.a, outerHalo * 0.58);
    if (totalAlpha < 0.025) discard;

    // 1. 环境星光融合：让挂件暗部和中间调自然吃进圣诞树当前主题的暖金/霓虹环境光，彻底告别“白底贴图硬贴”感
    vec3 envTint = mix(mix(uThemeA, uAccent, 0.45), uGold, 0.52);
    float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    vec3 harmonized = mix(tex.rgb, tex.rgb * (0.55 + envTint * 0.85), 0.34);
    // 提亮挂件自身微光点（如烛火、星芒、水晶切面）
    harmonized += tex.rgb * smoothstep(0.62, 1.0, luma) * 0.18;

    // 2. 周期性斜向琉璃星光扫过（模拟实体水晶与金属随树旋转折射树灯）
    float sweepPhase = vUv.x * 4.8 - vUv.y * 2.8 - uTime * 1.25 + uPhase;
    float sheen = pow(max(0.0, cos(sweepPhase)), 12.0) * tex.a * (0.28 + 0.42 * vDepthMix);
    harmonized += mix(uGold, vec3(1.0, 0.98, 0.92), 0.5) * sheen * 0.55;

    // 3. 精准剪影星光逆光描边 + 轻柔外光晕
    float twinkle = 0.72 + 0.28 * sin(uTime * 2.4 + uPhase + vUv.y * 4.0);
    vec3 rimCol = mix(uGold, uAccent, 0.35);
    vec3 col = harmonized * tex.a + rimCol * innerRim * 0.42 * twinkle * vDepthMix;
    col += mix(uAccent, uGold, 0.6) * outerHalo * 0.48 * twinkle;

    // 4. 树背侧柔和空气景深融合：转到树背面时轻微偏星夜冷暖雾感并优雅淡出，立体层次瞬间出来
    vec3 backMist = mix(uThemeA, uGold, 0.32) * 0.58;
    col = mix(mix(col, backMist, 0.46), col, vDepthMix);

    float depthAlpha = mix(0.28, 0.96, vDepthMix);
    float finalAlpha = (tex.a * depthAlpha + outerHalo * 0.32 * vDepthMix) * uOpacity;
    gl_FragColor = vec4(col, finalAlpha);
  }
`

interface FloatingBokehOrb {
  mesh: THREE.Sprite
  velocity: THREE.Vector3
  age: number
  maxAge: number
  baseScale: number
}

interface WishStarEntry {
  wish: SharedWish
  group: THREE.Group
  hitMesh: THREE.Mesh
  medallion: THREE.Sprite
  medallionTex: THREE.CanvasTexture
  aura: THREE.Sprite
  basePos: THREE.Vector3
  phase: number
}

export function ParticleTree3D({
  palette,
  ornaments,
  currentLayer,
  fullView,
  meteorSignal = 0,
  meteorToSummit = false,
  starStyle = 'classic-5pt',
  exploded = false,
  snowIntensity = 'gentle',
  celebrateSignal = 0,
  interactive = false,
  sharedWishes = [],
  showSharedWishes = false,
  wishDisplayStyle = 'medallion',
  showBaubles = true,
  lang = 'zh',
  allowPageScroll = false,
  resetViewSignal = 0,
  onViewOffsetChange,
  selectedWishId = null,
  onSelectWish,
  onTouchNote,
  onRegisterCapture,
  className = '',
}: ParticleTree3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const paletteRef = useRef(palette)
  const ornamentsRef = useRef(ornaments)
  const currentLayerRef = useRef(currentLayer)
  const fullViewRef = useRef(fullView)
  const starStyleRef = useRef(starStyle)
  const explodedRef = useRef(exploded)
  const snowIntensityRef = useRef(snowIntensity)
  const interactiveRef = useRef(interactive)
  const showSharedWishesRef = useRef(showSharedWishes)
  const wishDisplayStyleRef = useRef(wishDisplayStyle)
  const showBaublesRef = useRef(showBaubles)
  const langRef = useRef<Language>(lang)
  const allowPageScrollRef = useRef(allowPageScroll)
  const onViewOffsetChangeRef = useRef(onViewOffsetChange)
  const sharedWishesRef = useRef(sharedWishes)
  const selectedWishIdRef = useRef(selectedWishId)
  const onSelectWishRef = useRef(onSelectWish)
  const onTouchNoteRef = useRef(onTouchNote)
  const onRegisterCaptureRef = useRef(onRegisterCapture)

  const triggerPulseRef = useRef<((normY: number, hexColor?: string) => void) | null>(null)
  const triggerCelebrateRef = useRef<(() => void) | null>(null)
  const updatePaletteRef = useRef<((p: TreePalette) => void) | null>(null)
  const rebuildBaublesRef = useRef<((list: PlacedOrnament[]) => void) | null>(null)
  const rebuildZodiacLabelsRef = useRef<((l: Language) => void) | null>(null)
  const rebuildWishesRef = useRef<((list: SharedWish[], style: WishDisplayStyle) => void) | null>(
    null,
  )
  const focusWishRef = useRef<((wishId: string | null) => void) | null>(null)
  const resetViewRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    paletteRef.current = palette
    ornamentsRef.current = ornaments
    currentLayerRef.current = currentLayer
    fullViewRef.current = fullView
    starStyleRef.current = starStyle
    explodedRef.current = exploded
    snowIntensityRef.current = snowIntensity
    interactiveRef.current = interactive
    showSharedWishesRef.current = showSharedWishes
    wishDisplayStyleRef.current = wishDisplayStyle
    showBaublesRef.current = showBaubles
    langRef.current = lang
    allowPageScrollRef.current = allowPageScroll
    onViewOffsetChangeRef.current = onViewOffsetChange
    sharedWishesRef.current = sharedWishes
    selectedWishIdRef.current = selectedWishId
    onSelectWishRef.current = onSelectWish
    onTouchNoteRef.current = onTouchNote
    onRegisterCaptureRef.current = onRegisterCapture
  })

  useEffect(() => {
    updatePaletteRef.current?.(palette)
  }, [palette])

  useEffect(() => {
    rebuildBaublesRef.current?.(ornaments)
  }, [ornaments])

  useEffect(() => {
    rebuildZodiacLabelsRef.current?.(lang)
  }, [lang])

  useEffect(() => {
    rebuildWishesRef.current?.(sharedWishes, wishDisplayStyle)
  }, [sharedWishes, wishDisplayStyle])

  useEffect(() => {
    focusWishRef.current?.(selectedWishId ?? null)
  }, [selectedWishId])

  useEffect(() => {
    if (meteorSignal <= 0) return
    const latest = ornaments[ornaments.length - 1]
    const normY = meteorToSummit ? 0.12 : Math.max(0.05, (currentLayer - 1) / 6)
    triggerPulseRef.current?.(normY, latest?.color)
  }, [meteorSignal, meteorToSummit, ornaments, currentLayer])

  useEffect(() => {
    if (celebrateSignal <= 0) return
    triggerCelebrateRef.current?.()
  }, [celebrateSignal])

  useEffect(() => {
    if (resetViewSignal <= 0) return
    resetViewRef.current?.()
  }, [resetViewSignal])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const isMobile =
      window.innerWidth < 768 ||
      /MicroMessenger|Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)

    const width = Math.max(1, container.clientWidth)
    const height = Math.max(1, container.clientHeight)
    // 手机 Retina 同样启用 2x 高清渲染 + 抗锯齿，彻底告别手机端发糊画质
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(NEON_THEMES[paletteRef.current].bg, 0.015)

    // 精致暗调双光源（照亮立体金属彩球、树顶星冠、水晶愿望星）
    const ambientLight = new THREE.AmbientLight('#fffbeb', 0.78)
    scene.add(ambientLight)
    const keyLight = new THREE.DirectionalLight('#fef3c7', 1.85)
    keyLight.position.set(6, 11, 8)
    scene.add(keyLight)
    const rimLight = new THREE.DirectionalLight('#67e8f9', 1.15)
    rimLight.position.set(-7, 4, -6)
    scene.add(rimLight)
    const warmPoint = new THREE.PointLight('#ff9ebb', 1.4, 18)
    warmPoint.position.set(0, 1.5, 4)
    scene.add(warmPoint)

    const aspect = width / height
    const fullViewZ = aspect < 0.75 ? 20.4 : isMobile ? 19.2 : 18.2
    const camera = new THREE.PerspectiveCamera(42, aspect, 0.1, 130)
    if (fullViewRef.current) {
      camera.position.set(0, 1.45, fullViewZ)
    } else {
      camera.position.set(6.8, -1.6, 6.8)
    }

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    })
    renderer.setSize(width, height)
    renderer.setPixelRatio(dpr)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.79
    container.appendChild(renderer.domElement)

    // 全分辨率克制辉光：只让最亮的灯珠与星芒发散梦幻光晕，保证手机端挂件与树身锐利高清不发白
    const composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, width), Math.max(1, height)),
      isMobile ? 0.28 : 0.36,
      0.44,
      0.74,
    )
    composer.addPass(bloomPass)
    composer.addPass(new OutputPass())

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.enablePan = false
    controls.enableZoom = !allowPageScrollRef.current
    controls.minDistance = 9.0
    controls.maxDistance = 26.5
    // 限制俯仰角范围，既可自由环视赏树，又不会把圣诞树拖翻或拖歪到失真角度
    controls.minPolarAngle = Math.PI * 0.26
    controls.maxPolarAngle = Math.PI * 0.62
    controls.target.set(0, fullViewRef.current ? 0.68 : 0.3, 0)

    // 关键兼容修复：在答题选挂件页的移动端，OrbitControls 默认会写入 touch-action: none 并拦截触摸，
    // 导致用户在圣诞树画布区域上下滑时页面卡死无法滚动！这里改为仅允许原生纵向滚动 + 被动横向滑转树体。
    const yieldMobileScroll =
      allowPageScrollRef.current &&
      (isMobile ||
        (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches))

    if (yieldMobileScroll) {
      controls.enabled = false
      renderer.domElement.style.touchAction = 'pan-y'
    } else if (allowPageScrollRef.current) {
      renderer.domElement.style.touchAction = 'pan-y'
    }

    const bokehTex = createBokehTexture()
    const sparkleTex = createSparkleStarTexture()
    const treeGroup = new THREE.Group()
    scene.add(treeGroup)

    const TREE_HEIGHT = 9.0
    const TREE_BOTTOM_Y = -4.2

    // =========================================================
    // 1. 主树体：GLSL 自定义霓虹流光 & 柔焦光斑粒子系统（精控密度与外壳层次）
    //    星云目标升级为：360° 十二星座黄道星穹 + 金色星盘双环
    // =========================================================
    const zodiacDome = buildZodiacDomeData(8.2)
    const TREE_COUNT = isMobile ? 10500 : 17500
    const treeGeo = new THREE.BufferGeometry()
    const positions = new Float32Array(TREE_COUNT * 3)
    const nebulaPositions = new Float32Array(TREE_COUNT * 3)
    const colors = new Float32Array(TREE_COUNT * 3)
    const scales = new Float32Array(TREE_COUNT)
    const phases = new Float32Array(TREE_COUNT)
    const speeds = new Float32Array(TREE_COUNT)
    const kinds = new Float32Array(TREE_COUNT)
    const normYs = new Float32Array(TREE_COUNT)
    const angles = new Float32Array(TREE_COUNT)
    const seeds = new Float32Array(TREE_COUNT)

    const randTree = seededRandom(202612)
    for (let i = 0; i < TREE_COUNT; i++) {
      // 略微向树身下部均衡分布，避免树尖粒子过度堆叠发白
      const normY = Math.pow(randTree(), 1.12)
      const y = TREE_BOTTOM_Y + normY * TREE_HEIGHT
      const maxR = treeRadiusAtHeight(normY)

      const layerPick = randTree()
      let r: number
      let kind: number
      let scale: number
      if (layerPick < 0.72) {
        // 细腻针叶外壳星光层（空心感强、层次通透）
        r = maxR * (0.68 + randTree() * 0.32)
        kind = 0.0
        scale = 0.18 + randTree() * 0.2
      } else if (layerPick < 0.92) {
        // 树梢彩色霓虹闪烁灯珠
        r = maxR * (0.9 + randTree() * 0.15)
        kind = 1.0
        scale = 0.34 + randTree() * 0.34
      } else {
        // 璀璨大号十字星芒钻石光斑
        r = maxR * (0.94 + randTree() * 0.16)
        kind = 2.0
        scale = 0.56 + randTree() * 0.44
      }

      const theta = i * 2.3999632 + (randTree() - 0.5) * 0.42
      positions[i * 3] = Math.cos(theta) * r
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = Math.sin(theta) * r

      scales[i] = scale
      phases[i] = randTree() * Math.PI * 2
      speeds[i] = kind > 0.5 ? 2.2 + randTree() * 3.4 : 1.1 + randTree() * 1.8
      kinds[i] = kind
      normYs[i] = normY
      angles[i] = theta
      seeds[i] = randTree()
    }

    // 填充有序的十二星座星穹 + 天体星盘目标坐标
    fillZodiacNebulaPositions(nebulaPositions, TREE_COUNT, zodiacDome, seededRandom(202688))

    treeGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    treeGeo.setAttribute('aNebulaPos', new THREE.BufferAttribute(nebulaPositions, 3))
    treeGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    treeGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
    treeGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    treeGeo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
    treeGeo.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1))
    treeGeo.setAttribute('aNormY', new THREE.BufferAttribute(normYs, 1))
    treeGeo.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1))

    const initTheme = NEON_THEMES[paletteRef.current]
    const treeUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uExplode: { value: explodedRef.current ? 1 : 0 },
      uOpacity: { value: 0.92 },
      uPulseNormY: { value: 0 },
      uPulseAge: { value: 99 },
      uPulseColor: { value: new THREE.Color(initTheme.neonB) },
      uAccentA: { value: new THREE.Color(initTheme.neonA) },
      uAccentB: { value: new THREE.Color(initTheme.neonB) },
      uHoverPos: { value: new THREE.Vector3(0, -100, 0) },
      uHoverStrength: { value: 0 },
    }

    const treeMat = new THREE.ShaderMaterial({
      vertexShader: TREE_VERTEX_SHADER,
      fragmentShader: TREE_FRAGMENT_SHADER,
      uniforms: treeUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const treePoints = new THREE.Points(treeGeo, treeMat)
    treeGroup.add(treePoints)

    // =========================================================
    // 2. 双股液态霓虹螺旋流光带（GPU 流光波头 + 柔滑拖尾）
    // =========================================================
    const createFlowRibbon = (
      count: number,
      turns: number,
      radiusOffset: number,
      phaseShift: number,
      speed: number,
    ) => {
      const geo = new THREE.BufferGeometry()
      const rPos = new Float32Array(count * 3)
      const rProg = new Float32Array(count)
      const rSize = new Float32Array(count)
      const rPhase = new Float32Array(count)
      const rr = seededRandom(Math.floor(turns * 1000) + count)

      for (let i = 0; i < count; i++) {
        const t = i / count
        const y = TREE_BOTTOM_Y + 0.25 + t * (TREE_HEIGHT - 0.55)
        const r = treeRadiusAtHeight(t) + radiusOffset + (rr() - 0.5) * 0.14
        const a = t * Math.PI * 2 * turns + phaseShift
        rPos[i * 3] = Math.cos(a) * r
        rPos[i * 3 + 1] = y + (rr() - 0.5) * 0.08
        rPos[i * 3 + 2] = Math.sin(a) * r
        rProg[i] = t
        rSize[i] = (0.45 + rr() * 0.45) * (isMobile ? 1.2 : 1.0)
        rPhase[i] = rr() * Math.PI * 2
      }

      geo.setAttribute('position', new THREE.BufferAttribute(rPos, 3))
      geo.setAttribute('aProgress', new THREE.BufferAttribute(rProg, 1))
      geo.setAttribute('aSize', new THREE.BufferAttribute(rSize, 1))
      geo.setAttribute('aPhase', new THREE.BufferAttribute(rPhase, 1))

      const uniforms = {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uOpacity: { value: 0 },
        uSpeed: { value: speed },
        uColorA: { value: new THREE.Color(initTheme.ribbonA) },
        uColorB: { value: new THREE.Color(initTheme.ribbonB) },
      }
      const mat = new THREE.ShaderMaterial({
        vertexShader: RIBBON_VERTEX_SHADER,
        fragmentShader: RIBBON_FRAGMENT_SHADER,
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      const pts = new THREE.Points(geo, mat)
      treeGroup.add(pts)
      return { pts, uniforms }
    }

    const ribbonMain = createFlowRibbon(isMobile ? 1100 : 1800, 5.2, 0.2, 0, 0.26)
    const ribbonCounter = createFlowRibbon(isMobile ? 800 : 1300, -3.6, 0.28, Math.PI, 0.2)

    // =========================================================
    // 3. 奢华 3D 镜面金属圣诞彩球群 + 香槟金挂扣皇冠（双 InstancedMesh，仅 2 DrawCall）
    // =========================================================
    const BAUBLE_COUNT = isMobile ? 44 : 68
    const baubleGeo = new THREE.SphereGeometry(0.105, 18, 18)
    const baubleMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#1f1024',
      emissiveIntensity: 0.22,
      metalness: 0.72,
      roughness: 0.16,
    })
    const baubleMesh = new THREE.InstancedMesh(baubleGeo, baubleMat, BAUBLE_COUNT)
    const baubleCapGeo = new THREE.CylinderGeometry(0.026, 0.036, 0.044, 8)
    const baubleCapMat = new THREE.MeshStandardMaterial({
      color: '#f8dc8c',
      emissive: '#926318',
      emissiveIntensity: 0.35,
      metalness: 0.88,
      roughness: 0.2,
    })
    const baubleCapMesh = new THREE.InstancedMesh(baubleCapGeo, baubleCapMat, BAUBLE_COUNT)
    const baublePositions: THREE.Vector3[] = []
    const baubleScales: number[] = []
    const randBauble = seededRandom(202607)
    const dummy = new THREE.Object3D()

    for (let i = 0; i < BAUBLE_COUNT; i++) {
      const normY = 0.08 + ((i + 0.5) / BAUBLE_COUNT) * 0.84
      const y = TREE_BOTTOM_Y + normY * TREE_HEIGHT
      const r = treeRadiusAtHeight(normY) * (0.94 + randBauble() * 0.08)
      const theta = i * 2.3999632 + 0.85
      const pos = new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r)
      const sc = 0.72 + randBauble() * 0.65
      baublePositions.push(pos)
      baubleScales.push(sc)
      dummy.position.copy(pos)
      dummy.scale.setScalar(sc)
      dummy.updateMatrix()
      baubleMesh.setMatrixAt(i, dummy.matrix)
      dummy.position.set(pos.x, pos.y + 0.105 * sc, pos.z)
      dummy.scale.setScalar(sc)
      dummy.updateMatrix()
      baubleCapMesh.setMatrixAt(i, dummy.matrix)
    }
    baubleMesh.instanceMatrix.needsUpdate = true
    baubleCapMesh.instanceMatrix.needsUpdate = true
    treeGroup.add(baubleMesh)
    treeGroup.add(baubleCapMesh)

    // 底部柔和极光冰面涟漪底座
    const floorUniforms = {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(initTheme.neonA) },
      uColorB: { value: new THREE.Color(initTheme.neonB) },
      uOpacity: { value: 0.72 },
    }
    const floorGeo = new THREE.PlaneGeometry(13.5, 13.5)
    const floorMat = new THREE.ShaderMaterial({
      vertexShader: FLOOR_VERTEX_SHADER,
      fragmentShader: FLOOR_FRAGMENT_SHADER,
      uniforms: floorUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const floorMesh = new THREE.Mesh(floorGeo, floorMat)
    floorMesh.rotation.x = -Math.PI / 2
    floorMesh.position.y = TREE_BOTTOM_Y - 0.16
    treeGroup.add(floorMesh)

    // =========================================================
    // 4. 树顶精致立体晶面星冠（经典五角星 / 八芒伯利恒光星）
    // =========================================================
    const starCrown = buildStarCrownGroups(bokehTex, sparkleTex)
    starCrown.root.position.set(0, TREE_BOTTOM_Y + TREE_HEIGHT + 0.58, 0)
    treeGroup.add(starCrown.root)

    // =========================================================
    // 4b. 十二星座星穹叠加层（星图连线 + 主星璀璨星芒 + 黄金黄道星盘 + 12 星座铭牌）
    // =========================================================
    const zodiacGroup = new THREE.Group()
    zodiacGroup.visible = false
    treeGroup.add(zodiacGroup)

    // 12 星座星图发光连线
    const zodiacLinesGeo = new THREE.BufferGeometry()
    zodiacLinesGeo.setAttribute('position', new THREE.BufferAttribute(zodiacDome.linePositions, 3))
    zodiacLinesGeo.setAttribute('color', new THREE.BufferAttribute(zodiacDome.lineColors, 3))
    const zodiacLinesMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const zodiacLines = new THREE.LineSegments(zodiacLinesGeo, zodiacLinesMat)
    zodiacGroup.add(zodiacLines)

    // 12 星座所有主星璀璨星芒点
    const zodiacStarMats: THREE.SpriteMaterial[] = []
    zodiacDome.majorStarPositions.forEach((pos, idx) => {
      const col = zodiacDome.majorStarColors[idx] ?? new THREE.Color('#fde68a')
      const sMat = new THREE.SpriteMaterial({
        map: sparkleTex,
        color: col.clone().lerp(new THREE.Color('#ffffff'), 0.45),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const sp = new THREE.Sprite(sMat)
      sp.position.copy(pos)
      const sz = idx % 3 === 0 ? 0.85 : 0.62
      sp.scale.set(sz, sz, 1)
      zodiacGroup.add(sp)
      zodiacStarMats.push(sMat)
    })

    // 天体星盘双环（黄道与赤道金丝环）
    const astrolabeRingMat = new THREE.MeshBasicMaterial({
      color: '#fde68a',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const astrolabeRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(zodiacDome.ringRadius + 0.35, 0.022, 8, 128),
      astrolabeRingMat,
    )
    astrolabeRing1.rotation.set(Math.PI / 2 - 0.17, 0, 0)
    astrolabeRing1.position.y = 0.35

    const astrolabeRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(zodiacDome.ringRadius - 1.35, 0.015, 8, 128),
      astrolabeRingMat,
    )
    astrolabeRing2.rotation.set(Math.PI / 2 + 0.14, 0.18, 0)
    astrolabeRing2.position.y = 0.35
    zodiacGroup.add(astrolabeRing1, astrolabeRing2)

    // 12 个星座高清晰铭牌精灵（支持中英文实时切换）
    const zodiacLabelGroup = new THREE.Group()
    zodiacGroup.add(zodiacLabelGroup)
    let zodiacLabelMats: THREE.SpriteMaterial[] = []
    let zodiacLabelTextures: THREE.CanvasTexture[] = []

    const rebuildZodiacLabels = (currentLang: Language) => {
      while (zodiacLabelGroup.children.length > 0) {
        zodiacLabelGroup.remove(zodiacLabelGroup.children[0])
      }
      zodiacLabelMats.forEach((m) => m.dispose())
      zodiacLabelTextures.forEach((t) => t.dispose())
      zodiacLabelMats = []
      zodiacLabelTextures = []

      zodiacDome.labelAnchors.forEach((anchor) => {
        const displayLabel = currentLang === 'en' ? anchor.nameEn : anchor.name
        const tex = createZodiacLabelTexture(anchor.symbol, displayLabel, anchor.color)
        zodiacLabelTextures.push(tex)
        const lMat = new THREE.SpriteMaterial({
          map: tex,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
        const lSprite = new THREE.Sprite(lMat)
        lSprite.position.copy(anchor.position)
        lSprite.scale.set(2.35, 0.77, 1)
        zodiacLabelGroup.add(lSprite)
        zodiacLabelMats.push(lMat)
      })
    }
    rebuildZodiacLabelsRef.current = rebuildZodiacLabels
    rebuildZodiacLabels(langRef.current)

    // =========================================================
    // 4c. 树枝专属 3D 琉璃星光挂坠群（金丝细线真实垂挂 + 星芒枝扣 + GLSL 逆光描边与前后景深虚实融合）
    // =========================================================
    const chosenOrnamentsGroup = new THREE.Group()
    treeGroup.add(chosenOrnamentsGroup)
    const texLoader = new THREE.TextureLoader()
    const ornamentTexCache = new Map<string, THREE.Texture>()
    // 以顶部挂环 (0, 0) 为枢轴的挂坠几何体，向下垂落 [-0.96, 0.04]
    const ornamentPlaneGeo = new THREE.PlaneGeometry(1, 1)
    ornamentPlaneGeo.translate(0, -0.46, 0)
    const chosenOrnamentGeos: THREE.BufferGeometry[] = []
    let chosenOrnamentMats: THREE.Material[] = []
    let chosenOrnamentEntries: Array<{
      shaderMat: THREE.ShaderMaterial
      halo: THREE.Sprite
      clasp: THREE.Sprite
      threadMat: THREE.LineBasicMaterial
      baseY: number
      phase: number
    }> = []

    const rebuildChosenOrnaments = (list: PlacedOrnament[]) => {
      while (chosenOrnamentsGroup.children.length > 0) {
        chosenOrnamentsGroup.remove(chosenOrnamentsGroup.children[0])
      }
      chosenOrnamentMats.forEach((m) => m.dispose())
      chosenOrnamentMats = []
      chosenOrnamentGeos.forEach((g) => g.dispose())
      chosenOrnamentGeos.length = 0
      chosenOrnamentEntries = []

      const theme = NEON_THEMES[paletteRef.current]
      const themeColA = new THREE.Color(theme.neonA)
      const themeGold = new THREE.Color(theme.gold)

      list.forEach((orn, idx) => {
        let tex = ornamentTexCache.get(orn.ornamentKind)
        if (!tex) {
          tex = texLoader.load(`./ornaments/${orn.ornamentKind}.webp`)
          tex.colorSpace = THREE.SRGBColorSpace
          tex.minFilter = THREE.LinearFilter
          tex.magFilter = THREE.LinearFilter
          ornamentTexCache.set(orn.ornamentKind, tex)
        }

        // 每层黄金螺旋错落垂挂 2 枚精致珠宝比例挂坠，自然嵌入发光松枝边缘，既清晰可辨又不挡树形也不垂落到底座波纹外
        const copies = 2
        for (let c = 0; c < copies; c++) {
          const normY = Math.min(0.86, 0.21 + (orn.layerNumber - 1) * 0.122 + (c === 0 ? 0.016 : -0.012))
          const hookY = TREE_BOTTOM_Y + normY * TREE_HEIGHT
          const r = treeRadiusAtHeight(normY) + 0.12
          const theta = (orn.layerNumber - 1) * 2.18 + c * Math.PI + 0.42

          const px = Math.cos(theta) * r
          const pz = Math.sin(theta) * r
          const branchX = Math.cos(theta) * Math.max(0.18, r - 0.22)
          const branchY = hookY + 0.34
          const branchZ = Math.sin(theta) * Math.max(0.18, r - 0.22)
          const phase = idx * 1.47 + c * 2.35
          const sz = orn.layerNumber >= 5 ? 0.6 : orn.layerNumber >= 3 ? 0.68 : 0.74
          const accentColor = new THREE.Color(orn.color || '#ffe5a4')

          // 1. 精致香槟金丝垂挂细线（连接树枝内侧锚点 -> 挂坠顶部挂环）
          const threadGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(branchX, branchY, branchZ),
            new THREE.Vector3(px, hookY + 0.01, pz),
          ])
          const threadMat = new THREE.LineBasicMaterial({
            color: '#ffe8ad',
            transparent: true,
            opacity: 0.62,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
          const threadLine = new THREE.Line(threadGeo, threadMat)
          chosenOrnamentsGroup.add(threadLine)
          chosenOrnamentGeos.push(threadGeo)
          chosenOrnamentMats.push(threadMat)

          // 2. 树枝挂点璀璨小星芒枝扣
          const claspMat = new THREE.SpriteMaterial({
            map: sparkleTex,
            color: '#fff6d6',
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
          const clasp = new THREE.Sprite(claspMat)
          clasp.position.set(branchX, branchY, branchZ)
          clasp.scale.set(0.28, 0.28, 1)
          chosenOrnamentsGroup.add(clasp)
          chosenOrnamentMats.push(claspMat)

          // 3. 挂坠背后克制通透的微光氛围晕（衬托立体感而不发白）
          const haloMat = new THREE.SpriteMaterial({
            map: bokehTex,
            color: accentColor,
            transparent: true,
            opacity: 0.24,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
          const halo = new THREE.Sprite(haloMat)
          halo.position.set(px, hookY - sz * 0.45, pz)
          halo.scale.set(sz * 1.28, sz * 1.28, 1)
          chosenOrnamentsGroup.add(halo)
          chosenOrnamentMats.push(haloMat)

          // 4. GLSL 电影级星光融合挂坠主体（逆光描边 + 流光扫过 + 真实前后景深虚实 + 顶环轻摆）
          const shaderMat = new THREE.ShaderMaterial({
            vertexShader: ORNAMENT_VERTEX_SHADER,
            fragmentShader: ORNAMENT_FRAGMENT_SHADER,
            uniforms: {
              uMap: { value: tex },
              uTime: { value: 0 },
              uPhase: { value: phase },
              uScale: { value: sz },
              uOpacity: { value: 1 },
              uAccent: { value: accentColor },
              uThemeA: { value: themeColA.clone() },
              uGold: { value: themeGold.clone() },
            },
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
          const mesh = new THREE.Mesh(ornamentPlaneGeo, shaderMat)
          mesh.position.set(px, hookY, pz)
          mesh.frustumCulled = false
          chosenOrnamentsGroup.add(mesh)
          chosenOrnamentMats.push(shaderMat)

          chosenOrnamentEntries.push({
            shaderMat,
            halo,
            clasp,
            threadMat,
            baseY: hookY - sz * 0.45,
            phase,
          })
        }
      })
    }

    // =========================================================
    // 5. 多人共创：环绕圣诞树的「专属 3D 挂件水晶球挂牌」（含真实 3D 图标 + 好友昵称）
    // =========================================================
    const wishesGroup = new THREE.Group()
    treeGroup.add(wishesGroup)
    let wishEntries: WishStarEntry[] = []

    const sharedHitGeo = new THREE.SphereGeometry(0.76, 10, 10)
    const invisibleHitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })

    const clearWishStars = () => {
      for (const entry of wishEntries) {
        wishesGroup.remove(entry.group)
        ;(entry.medallion.material as THREE.Material).dispose()
        entry.medallionTex.dispose()
        ;(entry.aura.material as THREE.Material).dispose()
      }
      wishEntries = []
    }

    const rebuildWishes = (list: SharedWish[], style: WishDisplayStyle) => {
      clearWishStars()
      const limited = list.slice(0, 36)
      const count = limited.length
      if (count === 0) return

      const isOrbOnly = style === 'orb'

      limited.forEach((wish, idx) => {
        const rand = seededRandom(idx * 977 + wish.id.length * 131 + 17)
        const normY = 0.14 + ((idx + 0.5) / Math.max(count, 6)) * 0.72
        const clampedNormY = Math.min(0.86, Math.max(0.14, normY + (rand() - 0.5) * 0.05))
        const y = TREE_BOTTOM_Y + clampedNormY * TREE_HEIGHT
        const radius =
          treeRadiusAtHeight(clampedNormY) +
          (isOrbOnly ? 0.82 : 1.24) +
          (idx % 2) * (isOrbOnly ? 0.25 : 0.36)
        const theta = idx * 2.3999632 + 0.35

        const starGroup = new THREE.Group()
        const basePos = new THREE.Vector3(Math.cos(theta) * radius, y, Math.sin(theta) * radius)
        starGroup.position.copy(basePos)

        // 背景柔和星光微晕
        const wishColor = new THREE.Color(wish.color || '#fde68a')
        const auraMat = new THREE.SpriteMaterial({
          map: bokehTex,
          color: wishColor,
          transparent: true,
          opacity: wish.isOwn ? 0.38 : 0.24,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
        const aura = new THREE.Sprite(auraMat)
        const auraSz = isOrbOnly ? 0.78 : 1.18
        aura.scale.set(auraSz, auraSz, 1)
        aura.position.y = isOrbOnly ? 0 : 0.08
        starGroup.add(aura)

        // 主体：精致小巧版水晶挂牌 或 极简发光琉璃小光球（不遮挡圣诞树与 3D 挂件）
        const medallionTex = isOrbOnly
          ? createMinimalWishOrbTexture(wish)
          : createWishMedallionTexture(wish)
        const medallionMat = new THREE.SpriteMaterial({
          map: medallionTex,
          transparent: true,
          opacity: 0.94,
          depthWrite: false,
        })
        const medallion = new THREE.Sprite(medallionMat)
        if (isOrbOnly) {
          const orbSz = wish.isOwn ? 0.56 : 0.46
          medallion.scale.set(orbSz, orbSz, 1)
        } else {
          const medW = wish.isOwn ? 0.96 : 0.82
          medallion.scale.set(medW, medW * 1.25, 1)
        }
        starGroup.add(medallion)

        const hitMesh = new THREE.Mesh(sharedHitGeo, invisibleHitMat)
        hitMesh.userData = { wishId: wish.id }
        starGroup.add(hitMesh)

        wishesGroup.add(starGroup)
        wishEntries.push({
          wish,
          group: starGroup,
          hitMesh,
          medallion,
          medallionTex,
          aura,
          basePos,
          phase: rand() * Math.PI * 2,
        })
      })
    }
    rebuildWishesRef.current = rebuildWishes
    rebuildWishes(sharedWishesRef.current, wishDisplayStyleRef.current)

    let focusCameraGoal: THREE.Vector3 | null = null
    let focusTargetGoal: THREE.Vector3 | null = null
    let focusFramesLeft = 0
    let lastReportedOffset = false

    const heroCameraPos = () =>
      explodedRef.current
        ? new THREE.Vector3(0, 2.4, isMobile ? 25.5 : 22.6)
        : new THREE.Vector3(0, 1.45, fullViewZ)
    const heroTargetPos = () =>
      explodedRef.current ? new THREE.Vector3(0, 0.4, 0) : new THREE.Vector3(0, 0.68, 0)

    const resetCameraUpright = () => {
      focusCameraGoal = heroCameraPos()
      focusTargetGoal = heroTargetPos()
      focusFramesLeft = 56
    }
    resetViewRef.current = resetCameraUpright

    focusWishRef.current = (wishId: string | null) => {
      if (!wishId) {
        focusCameraGoal = null
        focusTargetGoal = null
        focusFramesLeft = 0
        return
      }
      const entry = wishEntries.find((e) => e.wish.id === wishId)
      if (!entry) return
      const worldPos = new THREE.Vector3()
      entry.group.getWorldPosition(worldPos)
      const dir = new THREE.Vector3(worldPos.x, 0, worldPos.z).normalize()
      if (dir.lengthSq() < 0.01) dir.set(0, 0, 1)
      focusCameraGoal = worldPos
        .clone()
        .addScaledVector(dir, 8.2)
        .add(new THREE.Vector3(0, 0.8, 0))
      focusTargetGoal = new THREE.Vector3(worldPos.x * 0.35, worldPos.y * 0.6, worldPos.z * 0.35)
      focusFramesLeft = 50
    }

    // =========================================================
    // 6. 3D 柔焦飘雪与深空星尘背景
    // =========================================================
    const SNOW_COUNT = isMobile ? 360 : 620
    const snowGeo = new THREE.BufferGeometry()
    const snowPos = new Float32Array(SNOW_COUNT * 3)
    const randSnow = seededRandom(9999)
    for (let i = 0; i < SNOW_COUNT; i++) {
      snowPos[i * 3] = (randSnow() - 0.5) * 30
      snowPos[i * 3 + 1] = (randSnow() - 0.5) * 22 + 2
      snowPos[i * 3 + 2] = (randSnow() - 0.5) * 30
    }
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3))
    const snowMat = new THREE.PointsMaterial({
      size: 0.145,
      map: bokehTex,
      color: '#f8fafc',
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const snowPoints = new THREE.Points(snowGeo, snowMat)
    scene.add(snowPoints)

    // =========================================================
    // 7. 主题着色更新（流光色盘 + 3D 金属彩球动态配色）
    // =========================================================
    const updateBaubleColors = (p: TreePalette, list: PlacedOrnament[]) => {
      const theme = NEON_THEMES[p]
      const pool = [
        ...list.map((o) => new THREE.Color(o.color)),
        ...theme.baubles.map((hex) => new THREE.Color(hex)),
      ]
      for (let i = 0; i < BAUBLE_COUNT; i++) {
        baubleMesh.setColorAt(i, pool[i % pool.length])
      }
      if (baubleMesh.instanceColor) baubleMesh.instanceColor.needsUpdate = true
    }

    const applyPalette = (p: TreePalette) => {
      const theme = NEON_THEMES[p]
      scene.fog = new THREE.FogExp2(theme.bg, 0.015)

      const cFolA = new THREE.Color(theme.foliageA)
      const cFolB = new THREE.Color(theme.foliageB)
      const cNeonA = new THREE.Color(theme.neonA)
      const cNeonB = new THREE.Color(theme.neonB)
      const cNeonC = new THREE.Color(theme.neonC)
      const cGold = new THREE.Color(theme.gold)

      const colAttr = treeGeo.getAttribute('aColor') as THREE.BufferAttribute
      const tmp = new THREE.Color()
      for (let i = 0; i < TREE_COUNT; i++) {
        const k = kinds[i]
        const s = seeds[i]
        if (k < 0.5) {
          // 深邃底色针叶渐变（树底浓郁、树梢明亮）
          tmp.copy(cFolA).lerp(cFolB, normYs[i] * 0.72 + s * 0.28)
        } else if (k < 1.5) {
          // 缤纷霓虹闪烁灯珠
          tmp.copy(s < 0.36 ? cNeonA : s < 0.72 ? cNeonB : cNeonC)
        } else {
          // 璀璨香槟金 / 虹彩星芒大光斑
          tmp.copy(s < 0.58 ? cGold : s < 0.8 ? cNeonA : cNeonB)
        }
        colAttr.setXYZ(i, tmp.r, tmp.g, tmp.b)
      }
      colAttr.needsUpdate = true

      treeUniforms.uAccentA.value.copy(cNeonA)
      treeUniforms.uAccentB.value.copy(cNeonB)
      ribbonMain.uniforms.uColorA.value.set(theme.ribbonA)
      ribbonMain.uniforms.uColorB.value.set(theme.ribbonB)
      ribbonCounter.uniforms.uColorA.value.set(theme.gold)
      ribbonCounter.uniforms.uColorB.value.set(theme.neonA)
      floorUniforms.uColorA.value.copy(cNeonA)
      floorUniforms.uColorB.value.copy(cNeonB)

      // 实时同步树枝挂坠的环境光染色，切主题色盘时挂坠光韵立刻无缝融为一体
      for (let i = 0; i < chosenOrnamentEntries.length; i++) {
        chosenOrnamentEntries[i].shaderMat.uniforms.uThemeA.value.copy(cNeonA)
        chosenOrnamentEntries[i].shaderMat.uniforms.uGold.value.copy(cGold)
      }

      updateBaubleColors(p, ornamentsRef.current)
    }

    updatePaletteRef.current = applyPalette
    rebuildBaublesRef.current = (list) => {
      updateBaubleColors(paletteRef.current, list)
      rebuildChosenOrnaments(list)
    }
    applyPalette(paletteRef.current)
    rebuildChosenOrnaments(ornamentsRef.current)

    // =========================================================
    // 8. 梦幻漂浮光斑精灵（替代生硬“喷水烟花”）+ 霓虹流光脉冲波
    // =========================================================
    const floatingOrbs: FloatingBokehOrb[] = []

    const spawnDreamyLanterns = (origin: THREE.Vector3, hexColor: string, count = 12) => {
      const maxOrbs = isMobile ? 32 : 54
      const actualCount = Math.min(count, maxOrbs - floatingOrbs.length + 6)
      const theme = NEON_THEMES[paletteRef.current]
      const palettePick = [hexColor, theme.neonA, theme.neonB, theme.gold]

      for (let i = 0; i < Math.max(4, actualCount); i++) {
        const col = new THREE.Color(palettePick[i % palettePick.length])
        const mat = new THREE.SpriteMaterial({
          map: i % 3 === 0 ? sparkleTex : bokehTex,
          color: col,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
        const sprite = new THREE.Sprite(mat)
        sprite.position.set(
          origin.x + (Math.random() - 0.5) * 0.9,
          origin.y + (Math.random() - 0.5) * 0.7,
          origin.z + (Math.random() - 0.5) * 0.9,
        )
        const baseScale = 0.28 + Math.random() * 0.45
        sprite.scale.set(baseScale, baseScale, 1)
        scene.add(sprite)

        // 轻盈优雅地缓缓螺旋飘升，而非生硬喷射
        floatingOrbs.push({
          mesh: sprite,
          velocity: new THREE.Vector3(
            (Math.random() - 0.5) * 0.65,
            0.55 + Math.random() * 0.85,
            (Math.random() - 0.5) * 0.65,
          ),
          age: 0,
          maxAge: 1.8 + Math.random() * 1.1,
          baseScale,
        })
      }
    }

    const triggerPulseWave = (normY: number, hexColor?: string) => {
      const theme = NEON_THEMES[paletteRef.current]
      const c = hexColor || theme.neonB
      treeUniforms.uPulseNormY.value = Math.max(0, Math.min(1, normY))
      treeUniforms.uPulseAge.value = 0
      treeUniforms.uPulseColor.value.set(c)

      const y = TREE_BOTTOM_Y + normY * TREE_HEIGHT
      const r = treeRadiusAtHeight(Math.max(0.05, Math.min(0.95, normY))) * 0.85
      const a = Math.random() * Math.PI * 2
      spawnDreamyLanterns(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), c, 10)
    }
    triggerPulseRef.current = triggerPulseWave

    const triggerCelebration = () => {
      const theme = NEON_THEMES[paletteRef.current]
      const waveColors = [theme.neonA, theme.neonB, theme.gold]
      waveColors.forEach((hex, idx) => {
        window.setTimeout(() => {
          triggerPulseWave(0.06 + idx * 0.14, hex)
          spawnDreamyLanterns(
            new THREE.Vector3((idx - 1) * 1.6, TREE_BOTTOM_Y + 2.5 + idx * 1.8, 1.5),
            hex,
            12,
          )
        }, idx * 520)
      })
    }
    triggerCelebrateRef.current = triggerCelebration

    // =========================================================
    // 9. 丝滑指尖交互：流光脉冲波 + 梦幻漂浮光斑 + 点击愿望星
    // =========================================================
    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2()
    const interactionPlane = new THREE.Plane()
    const planeNormal = new THREE.Vector3()
    const hitPoint = new THREE.Vector3()
    const localHit = new THREE.Vector3()

    let pointerDownPos: { x: number; y: number; time: number } | null = null
    let lastQuickTapAt = 0
    let hoverTargetStrength = 0
    let lastTrailAt = 0

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1
    }

    const raycastTreePlane = (): THREE.Vector3 | null => {
      raycaster.setFromCamera(pointerNdc, camera)
      camera.getWorldDirection(planeNormal).negate()
      interactionPlane.setFromNormalAndCoplanarPoint(planeNormal, new THREE.Vector3(0, 0.35, 0))
      if (raycaster.ray.intersectPlane(interactionPlane, hitPoint)) {
        return hitPoint.clone()
      }
      return null
    }

    const handlePointerDown = (e: PointerEvent) => {
      focusFramesLeft = 0
      pointerDownPos = { x: e.clientX, y: e.clientY, time: performance.now() }
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (!interactiveRef.current) return
      const isDragging = Boolean(pointerDownPos)
      if (!isDragging && e.pointerType !== 'mouse') return

      updateNdc(e.clientX, e.clientY)
      const pt = raycastTreePlane()
      if (!pt || pt.length() > 7.2) {
        hoverTargetStrength = 0
        return
      }

      localHit.copy(pt)
      treeGroup.worldToLocal(localHit)
      treeUniforms.uHoverPos.value.copy(localHit)
      hoverTargetStrength = isDragging ? 1.0 : 0.65

      const now = performance.now()
      if (isDragging && now - lastTrailAt > 150) {
        lastTrailAt = now
        const theme = NEON_THEMES[paletteRef.current]
        spawnDreamyLanterns(pt, theme.neonA, 2)
        const normH = (pt.y - TREE_BOTTOM_Y) / TREE_HEIGHT
        onTouchNoteRef.current?.(normH, false)
      }
    }

    const handlePointerUp = (e: PointerEvent) => {
      hoverTargetStrength = 0
      if (!pointerDownPos) return
      const dx = e.clientX - pointerDownPos.x
      const dy = e.clientY - pointerDownPos.y
      const elapsed = performance.now() - pointerDownPos.time
      pointerDownPos = null

      if (!interactiveRef.current || Math.hypot(dx, dy) > 11 || elapsed > 360) return

      // 双击树身 / 空白处：平滑一键回正圣诞树居中直立视角
      const tapNow = performance.now()
      if (fullViewRef.current && tapNow - lastQuickTapAt < 320) {
        lastQuickTapAt = 0
        resetCameraUpright()
        return
      }
      lastQuickTapAt = tapNow

      updateNdc(e.clientX, e.clientY)
      raycaster.setFromCamera(pointerNdc, camera)

      // 优先检测点击共享愿望星
      if (showSharedWishesRef.current && wishEntries.length > 0 && !explodedRef.current) {
        const hitTargets = wishEntries.map((entry) => entry.hitMesh)
        const hits = raycaster.intersectObjects(hitTargets, false)
        if (hits.length > 0) {
          const wishId = hits[0].object.userData?.wishId as string | undefined
          const matched = wishEntries.find((entry) => entry.wish.id === wishId)
          if (matched) {
            const worldPos = new THREE.Vector3()
            matched.group.getWorldPosition(worldPos)
            const normH = (worldPos.y - TREE_BOTTOM_Y) / TREE_HEIGHT
            triggerPulseWave(normH, matched.wish.color || '#fde68a')
            onSelectWishRef.current?.(matched.wish)
            return
          }
        }
      }

      // 点击树身任意位置：从指尖处激起一道柔美霓虹流光波 + 升腾梦幻光斑 + 八音盒和弦
      const pt = raycastTreePlane()
      if (pt) {
        const normH = Math.max(0.02, Math.min(0.98, (pt.y - TREE_BOTTOM_Y) / TREE_HEIGHT))
        const theme = NEON_THEMES[paletteRef.current]
        const cycle = [theme.neonA, theme.neonB, theme.neonC, theme.gold]
        const pick = cycle[Math.floor(Math.random() * cycle.length)]
        treeUniforms.uPulseNormY.value = normH
        treeUniforms.uPulseAge.value = 0
        treeUniforms.uPulseColor.value.set(pick)
        spawnDreamyLanterns(pt, pick, 10)
        onTouchNoteRef.current?.(normH, true)
      }
    }

    const handlePointerLeave = () => {
      hoverTargetStrength = 0
    }

    renderer.domElement.addEventListener('pointerdown', handlePointerDown)
    renderer.domElement.addEventListener('pointermove', handlePointerMove)
    renderer.domElement.addEventListener('pointerup', handlePointerUp)
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave)

    // 移动端答题页专用：被动监听横向滑动来旋转圣诞树，绝不调用 preventDefault，100% 放行原生纵向页面滚动
    let touchLastX = 0
    let touchLastY = 0
    let touchTracking = false
    const handlePassiveTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return
      touchLastX = e.touches[0].clientX
      touchLastY = e.touches[0].clientY
      touchTracking = true
    }
    const handlePassiveTouchMove = (e: TouchEvent) => {
      if (!touchTracking || e.touches.length !== 1) return
      const nx = e.touches[0].clientX
      const ny = e.touches[0].clientY
      const dx = nx - touchLastX
      const dy = ny - touchLastY
      touchLastX = nx
      touchLastY = ny
      if (Math.abs(dx) > Math.abs(dy) * 1.15) {
        treeGroup.rotation.y += dx * 0.011
      }
    }
    const handlePassiveTouchEnd = () => {
      touchTracking = false
    }
    if (yieldMobileScroll) {
      renderer.domElement.addEventListener('touchstart', handlePassiveTouchStart, { passive: true })
      renderer.domElement.addEventListener('touchmove', handlePassiveTouchMove, { passive: true })
      renderer.domElement.addEventListener('touchend', handlePassiveTouchEnd, { passive: true })
    }

    onRegisterCaptureRef.current?.(() => {
      composer.render()
      return renderer.domElement.toDataURL('image/png')
    })

    // =========================================================
    // 10. 丝滑 60FPS GPU 渲染主循环
    // =========================================================
    let animId = 0
    const clock = new THREE.Clock()
    let prevFullView = fullViewRef.current
    let prevExploded = explodedRef.current
    let explodeCurrent = explodedRef.current ? 1 : 0

    const desiredCamPos = new THREE.Vector3()
    const desiredTarget = new THREE.Vector3()

    const animate = () => {
      animId = requestAnimationFrame(animate)
      const dt = Math.min(0.05, clock.getDelta())
      const elapsed = clock.elapsedTime

      // 更新所有 GLSL 时间与流光参数
      treeUniforms.uTime.value = elapsed
      ribbonMain.uniforms.uTime.value = elapsed
      ribbonCounter.uniforms.uTime.value = elapsed
      floorUniforms.uTime.value = elapsed

      if (treeUniforms.uPulseAge.value < 3.0) {
        treeUniforms.uPulseAge.value += dt
      }
      treeUniforms.uHoverStrength.value +=
        (hoverTargetStrength - treeUniforms.uHoverStrength.value) * Math.min(1, dt * 8)

      // 树体优雅慢旋（十二星座星穹态时缓慢旋转便于欣赏每个星座）
      const rotSpeed = fullViewRef.current ? (explodeCurrent > 0.35 ? 0.055 : 0.115) : 0.2
      treeGroup.rotation.y += dt * rotSpeed

      // GPU 十二星座星穹展开 / 聚拢平滑过渡
      const targetExplode = explodedRef.current ? 1 : 0
      if (explodedRef.current !== prevExploded && fullViewRef.current) {
        prevExploded = explodedRef.current
        if (explodedRef.current) {
          // 展开十二星座时轻柔拉远视角，完整呈现黄金黄道星盘与环幕星座
          focusCameraGoal = new THREE.Vector3(0, 2.4, isMobile ? 25.5 : 22.6)
          focusTargetGoal = new THREE.Vector3(0, 0.4, 0)
          focusFramesLeft = 48
        } else {
          focusCameraGoal = new THREE.Vector3(0, 1.45, fullViewZ)
          focusTargetGoal = new THREE.Vector3(0, 0.68, 0)
          focusFramesLeft = 48
        }
      }
      explodeCurrent += (targetExplode - explodeCurrent) * Math.min(1, dt * 2.5)
      if (Math.abs(explodeCurrent - targetExplode) < 0.001) explodeCurrent = targetExplode
      treeUniforms.uExplode.value = explodeCurrent

      // 十二星座星图连线、主星光芒、黄金黄道星盘与 12 星座铭牌渐显
      const zodiacVis = THREE.MathUtils.smoothstep(explodeCurrent, 0.32, 0.94)
      zodiacGroup.visible = zodiacVis > 0.01
      if (zodiacGroup.visible) {
        zodiacLinesMat.opacity = zodiacVis * 0.72
        astrolabeRingMat.opacity = zodiacVis * 0.32
        for (let i = 0; i < zodiacStarMats.length; i++) {
          const tw = 0.72 + 0.28 * Math.sin(elapsed * 2.8 + i * 1.1)
          zodiacStarMats[i].opacity = zodiacVis * 0.92 * tw
        }
        for (let i = 0; i < zodiacLabelMats.length; i++) {
          zodiacLabelMats[i].opacity = zodiacVis * 0.94
        }
      }

      // 树顶星冠呼吸旋转
      const isClassicStar = starStyleRef.current === 'classic-5pt'
      starCrown.classicGroup.visible = isClassicStar
      starCrown.bethlehemGroup.visible = !isClassicStar
      starCrown.classicGroup.rotation.y += dt * 0.48
      starCrown.bethlehemGroup.rotation.y -= dt * 0.42
      starCrown.haloRings[0].rotation.z += dt * 0.36
      starCrown.haloRings[1].rotation.z -= dt * 0.28
      starCrown.starDust.rotation.y += dt * 0.24
      const starPulse = 1 + Math.sin(elapsed * 2.2) * 0.045
      starCrown.root.scale.setScalar(starPulse * Math.max(0.01, 1 - explodeCurrent * 0.9))
      starCrown.root.visible = explodeCurrent < 0.9

      // 金属彩球与流光丝带随答题解锁、开关和星云状态优雅渐显/隐退
      const treeVis = Math.max(0, 1 - explodeCurrent * 1.65)

      // 树枝专属 3D 挂坠在星云展开时优雅淡出，树形下呈现金丝垂挂、逆光星芒与真实前后景深
      chosenOrnamentsGroup.visible = treeVis > 0.15
      if (chosenOrnamentsGroup.visible) {
        const ornOpacity = Math.min(1, treeVis)
        for (let i = 0; i < chosenOrnamentEntries.length; i++) {
          const entry = chosenOrnamentEntries[i]
          entry.shaderMat.uniforms.uTime.value = elapsed
          entry.shaderMat.uniforms.uOpacity.value = ornOpacity
          const tw = 0.7 + 0.3 * Math.sin(elapsed * 2.5 + entry.phase)
          entry.halo.position.y = entry.baseY + Math.sin(elapsed * 1.6 + entry.phase) * 0.025
          ;(entry.halo.material as THREE.SpriteMaterial).opacity = ornOpacity * 0.22 * tw
          ;(entry.clasp.material as THREE.SpriteMaterial).opacity = ornOpacity * (0.55 + 0.4 * tw)
          const claspSz = 0.24 + 0.07 * tw
          entry.clasp.scale.set(claspSz, claspSz, 1)
          entry.threadMat.opacity = ornOpacity * 0.58
        }
      }
      const unlocked = ornamentsRef.current.length
      const baubleRatio = fullViewRef.current ? 1 : Math.min(1, Math.max(0.25, unlocked / 6))
      const baublesOn = showBaublesRef.current && treeVis > 0.04
      baubleMesh.visible = baublesOn
      baubleCapMesh.visible = baublesOn
      if (baublesOn) {
        const sFactor = treeVis * baubleRatio
        for (let i = 0; i < BAUBLE_COUNT; i++) {
          const pos = baublePositions[i]
          const sc = baubleScales[i] * sFactor
          dummy.position.copy(pos)
          dummy.scale.setScalar(sc)
          dummy.updateMatrix()
          baubleMesh.setMatrixAt(i, dummy.matrix)
          dummy.position.set(pos.x, pos.y + 0.105 * sc, pos.z)
          dummy.scale.setScalar(sc)
          dummy.updateMatrix()
          baubleCapMesh.setMatrixAt(i, dummy.matrix)
        }
        baubleMesh.instanceMatrix.needsUpdate = true
        baubleCapMesh.instanceMatrix.needsUpdate = true
      }

      const mainRibTarget = (fullViewRef.current || unlocked >= 1 ? 0.85 : 0.35) * treeVis
      const counterRibTarget = (fullViewRef.current || unlocked >= 3 ? 0.72 : 0.0) * treeVis
      ribbonMain.uniforms.uOpacity.value += (mainRibTarget - ribbonMain.uniforms.uOpacity.value) * 0.06
      ribbonCounter.uniforms.uOpacity.value +=
        (counterRibTarget - ribbonCounter.uniforms.uOpacity.value) * 0.06
      floorUniforms.uOpacity.value = 0.72 * treeVis

      // 共享愿望水晶球挂牌轻柔悬浮与呼吸光晕
      wishesGroup.visible = showSharedWishesRef.current && explodeCurrent < 0.45
      if (wishesGroup.visible && wishEntries.length > 0) {
        const activeId = selectedWishIdRef.current
        for (const entry of wishEntries) {
          const isSelected = activeId === entry.wish.id
          entry.group.position.y = entry.basePos.y + Math.sin(elapsed * 1.85 + entry.phase) * 0.16
          const pulseAura = 0.22 + 0.12 * Math.sin(elapsed * 2.6 + entry.phase)
          ;(entry.aura.material as THREE.SpriteMaterial).opacity = isSelected
            ? 0.58
            : entry.wish.isOwn
              ? pulseAura + 0.14
              : pulseAura
          const targetScale = isSelected ? 1.24 : 1.0
          entry.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12)
        }
      }

      // 梦幻飘升光斑精灵更新
      for (let i = floatingOrbs.length - 1; i >= 0; i--) {
        const orb = floatingOrbs[i]
        orb.age += dt
        const ratio = orb.age / orb.maxAge
        orb.mesh.position.x += orb.velocity.x * dt + Math.sin(elapsed * 2.4 + i) * dt * 0.25
        orb.mesh.position.y += orb.velocity.y * dt
        orb.mesh.position.z += orb.velocity.z * dt + Math.cos(elapsed * 2.1 + i) * dt * 0.25

        const fade = Math.sin(Math.min(1, ratio) * Math.PI)
        ;(orb.mesh.material as THREE.SpriteMaterial).opacity = fade * 0.88
        const sc = orb.baseScale * (0.7 + fade * 0.55)
        orb.mesh.scale.set(sc, sc, 1)

        if (orb.age >= orb.maxAge) {
          scene.remove(orb.mesh)
          ;(orb.mesh.material as THREE.Material).dispose()
          floatingOrbs.splice(i, 1)
        }
      }

      // 柔和 3D 飘雪（微雪 vs 暴雪）
      const isBlizzard = snowIntensityRef.current === 'blizzard'
      snowMat.opacity += ((isBlizzard ? 0.84 : 0.48) - snowMat.opacity) * 0.08
      snowMat.size += ((isBlizzard ? 0.22 : 0.14) - snowMat.size) * 0.08
      const sAttr = snowGeo.getAttribute('position') as THREE.BufferAttribute
      const fallSpeed = isBlizzard ? 3.5 : 0.92
      const windX = isBlizzard ? 2.1 : 0.14
      for (let i = 0; i < SNOW_COUNT; i++) {
        let sx = sAttr.getX(i) + dt * (windX + Math.sin(elapsed * 0.9 + i) * (isBlizzard ? 0.6 : 0.14))
        let sy = sAttr.getY(i) - dt * fallSpeed
        if (sy < -8.5) sy = 12.5
        if (sx > 15) sx = -15
        if (sx < -15) sx = 15
        sAttr.setX(i, sx)
        sAttr.setY(i, sy)
      }
      sAttr.needsUpdate = true

      // 相机运镜
      if (!fullViewRef.current) {
        controls.enabled = false
        const lv = Math.min(7, Math.max(1, currentLayerRef.current))
        const normLv = (lv - 1) / 6
        const camY = TREE_BOTTOM_Y + 1.15 + normLv * (TREE_HEIGHT - 0.9)
        const orbitAngle = normLv * Math.PI * 2.0 + 0.65
        const orbitRadius = 9.4 - normLv * 1.7

        desiredCamPos.set(
          Math.cos(orbitAngle) * orbitRadius,
          camY + 0.4,
          Math.sin(orbitAngle) * orbitRadius,
        )
        desiredTarget.set(0, camY + 0.15, 0)

        camera.position.lerp(desiredCamPos, 0.055)
        controls.target.lerp(desiredTarget, 0.065)
        camera.lookAt(controls.target)
      } else {
        if (!prevFullView) {
          camera.position.set(0, 1.45, fullViewZ)
          controls.target.set(0, 0.68, 0)
        }
        controls.enabled = !yieldMobileScroll
        if (focusFramesLeft > 0 && focusCameraGoal && focusTargetGoal) {
          camera.position.lerp(focusCameraGoal, 0.075)
          controls.target.lerp(focusTargetGoal, 0.085)
          focusFramesLeft -= 1
        }
        if (controls.enabled) {
          controls.update()
        } else {
          camera.lookAt(controls.target)
        }

        // 检测视角是否被拖歪或缩放偏离标准居中位（用于自动浮现「回正视角」按钮）
        if (onViewOffsetChangeRef.current && fullViewRef.current && focusFramesLeft === 0) {
          const hPos = heroCameraPos()
          const hTarget = heroTargetPos()
          const heroDist = hPos.distanceTo(hTarget)
          const curDist = camera.position.distanceTo(controls.target)
          const heroPolar = Math.acos(
            THREE.MathUtils.clamp((hPos.y - hTarget.y) / Math.max(0.01, heroDist), -1, 1),
          )
          const curPolar = Math.acos(
            THREE.MathUtils.clamp(
              (camera.position.y - controls.target.y) / Math.max(0.01, curDist),
              -1,
              1,
            ),
          )
          const isOffset =
            Math.abs(curPolar - heroPolar) > 0.085 ||
            Math.abs(curDist - heroDist) > 1.35 ||
            controls.target.distanceTo(hTarget) > 0.28
          if (isOffset !== lastReportedOffset) {
            lastReportedOffset = isOffset
            onViewOffsetChangeRef.current(isOffset)
          }
        } else if (focusFramesLeft > 0 && lastReportedOffset) {
          lastReportedOffset = false
          onViewOffsetChangeRef.current?.(false)
        }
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
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown)
      renderer.domElement.removeEventListener('pointermove', handlePointerMove)
      renderer.domElement.removeEventListener('pointerup', handlePointerUp)
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave)
      if (yieldMobileScroll) {
        renderer.domElement.removeEventListener('touchstart', handlePassiveTouchStart)
        renderer.domElement.removeEventListener('touchmove', handlePassiveTouchMove)
        renderer.domElement.removeEventListener('touchend', handlePassiveTouchEnd)
      }
      observer.disconnect()
      cancelAnimationFrame(animId)
      clearWishStars()
      for (const orb of floatingOrbs) {
        scene.remove(orb.mesh)
        ;(orb.mesh.material as THREE.Material).dispose()
      }
      treeGeo.dispose()
      treeMat.dispose()
      ribbonMain.pts.geometry.dispose()
      ;(ribbonMain.pts.material as THREE.Material).dispose()
      ribbonCounter.pts.geometry.dispose()
      ;(ribbonCounter.pts.material as THREE.Material).dispose()
      baubleGeo.dispose()
      baubleMat.dispose()
      baubleCapGeo.dispose()
      baubleCapMat.dispose()
      ornamentPlaneGeo.dispose()
      chosenOrnamentGeos.forEach((g) => g.dispose())
      floorGeo.dispose()
      floorMat.dispose()
      zodiacLinesGeo.dispose()
      zodiacLinesMat.dispose()
      astrolabeRing1.geometry.dispose()
      astrolabeRing2.geometry.dispose()
      astrolabeRingMat.dispose()
      zodiacStarMats.forEach((m) => m.dispose())
      zodiacLabelMats.forEach((m) => m.dispose())
      zodiacLabelTextures.forEach((t) => t.dispose())
      chosenOrnamentMats.forEach((m) => m.dispose())
      ornamentTexCache.forEach((t) => t.dispose())
      sharedHitGeo.dispose()
      invisibleHitMat.dispose()
      controls.dispose()
      composer.dispose()
      renderer.dispose()
      bokehTex.dispose()
      sparkleTex.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden select-none ${
        allowPageScroll ? 'touch-pan-y' : interactive || fullView ? 'touch-none' : ''
      } ${className}`}
      style={{ background: NEON_THEMES[palette].bg }}
    />
  )
}
