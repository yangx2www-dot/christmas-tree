import { useEffect, useRef } from 'react'
import type { OrnamentKind, PlacedOrnament, TreePalette } from '../types/christmas'

interface RealisticTreeCanvasProps {
  palette: TreePalette
  ornaments: PlacedOrnament[]
  /** 当前所在层数 1(树根) -> 6(树梢)，7 代表树顶 */
  currentLayer: number
  /** 是否切换为整棵树全景视图 */
  fullView: boolean
  /** 每次挂挂件时递增，触发魔法粒子爆发 */
  burstSignal?: number
  className?: string
}

interface PaletteColors {
  bgDeep: string
  bgMid: string
  bgWarm: string
  needleShadow: string
  needleDeep: string
  needleMid: string
  needleRim: string
  snow: string
  tinselMain: string
  tinselHighlight: string
  bokeh: string[]
  trunkDark: string
  trunkMid: string
}

const PALETTES: Record<TreePalette, PaletteColors> = {
  'caramel-gold': {
    bgDeep: '#090608',
    bgMid: '#181012',
    bgWarm: '#2a1a14',
    needleShadow: '#06150d',
    needleDeep: '#0f2f1e',
    needleMid: '#1f5436',
    needleRim: '#7fa868',
    snow: '#fff8eb',
    tinselMain: '#d97706',
    tinselHighlight: '#fef08a',
    bokeh: ['rgba(254, 215, 102, 0.48)', 'rgba(251, 146, 60, 0.38)', 'rgba(255, 248, 220, 0.44)'],
    trunkDark: '#1c0e07',
    trunkMid: '#4a2814',
  },
  'frost-silver': {
    bgDeep: '#030814',
    bgMid: '#08182e',
    bgWarm: '#0e2842',
    needleShadow: '#051520',
    needleDeep: '#0c2d40',
    needleMid: '#1d5875',
    needleRim: '#a3dbf5',
    snow: '#f8fafc',
    tinselMain: '#94a3b8',
    tinselHighlight: '#f8fafc',
    bokeh: ['rgba(125, 211, 252, 0.48)', 'rgba(254, 240, 138, 0.42)', 'rgba(224, 242, 254, 0.48)'],
    trunkDark: '#13111c',
    trunkMid: '#373042',
  },
  'forest-emerald': {
    bgDeep: '#030a08',
    bgMid: '#071c15',
    bgWarm: '#112a1e',
    needleShadow: '#04140d',
    needleDeep: '#0b2e1c',
    needleMid: '#195c38',
    needleRim: '#5ec480',
    snow: '#ecfdf5',
    tinselMain: '#ca8a04',
    tinselHighlight: '#fef9c3',
    bokeh: ['rgba(253, 224, 71, 0.48)', 'rgba(248, 113, 113, 0.38)', 'rgba(254, 243, 199, 0.45)'],
    trunkDark: '#1c0f08',
    trunkMid: '#472713',
  },
  'aurora-rose': {
    bgDeep: '#0d0614',
    bgMid: '#1f0e2c',
    bgWarm: '#331434',
    needleShadow: '#140921',
    needleDeep: '#331542',
    needleMid: '#68245d',
    needleRim: '#f9a8d4',
    snow: '#fdf2f8',
    tinselMain: '#ec4899',
    tinselHighlight: '#fde68a',
    bokeh: ['rgba(244, 114, 182, 0.48)', 'rgba(253, 224, 71, 0.42)', 'rgba(216, 180, 254, 0.44)'],
    trunkDark: '#1c0d1a',
    trunkMid: '#4a233b',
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

/**
 * 离屏绘制高精细度四层写实松枝（零实时性能损耗，60FPS 满帧）
 */
function drawDensePineBough(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  thickness: number,
  pal: PaletteColors,
  seed: number,
) {
  const rand = seededRandom(seed)
  const dx = x1 - x0
  const dy = y1 - y0
  const len = Math.hypot(dx, dy)
  const angle = Math.atan2(dy, dx)
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2 + len * 0.1

  ctx.beginPath()
  ctx.moveTo(x0, y0 + 5)
  ctx.quadraticCurveTo(cx, cy + 8, x1, y1 + 5)
  ctx.strokeStyle = pal.needleShadow
  ctx.lineWidth = thickness * 0.78
  ctx.lineCap = 'round'
  ctx.stroke()

  const steps = Math.floor(len / 2.2)
  for (let i = 0; i <= steps; i++) {
    const t = i / Math.max(1, steps)
    const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1
    const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1
    const env = Math.sin(t * Math.PI * 0.88 + 0.12)
    const baseLen = thickness * (0.5 + 0.72 * env)

    for (let side = -1; side <= 1; side += 2) {
      for (let k = 0; k < 4; k++) {
        const spread = side * (0.35 + rand() * 0.8)
        const nAngle = angle + spread
        const nLen = baseLen * (0.55 + rand() * 0.55)
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.lineTo(px + Math.cos(nAngle) * nLen, py + Math.sin(nAngle) * nLen)
        if (k === 0) {
          ctx.strokeStyle = pal.needleShadow
          ctx.lineWidth = 2.4
        } else if (k === 1) {
          ctx.strokeStyle = pal.needleDeep
          ctx.lineWidth = 1.7
        } else if (k === 2) {
          ctx.strokeStyle = pal.needleMid
          ctx.lineWidth = 1.2
        } else {
          ctx.strokeStyle = rand() > 0.5 ? pal.needleRim : pal.needleMid
          ctx.lineWidth = 0.85
        }
        ctx.stroke()
      }
    }

    if (rand() > 0.5) {
      ctx.beginPath()
      ctx.arc(px + (rand() - 0.5) * 9, py - baseLen * 0.32 + (rand() - 0.5) * 5, 1.2 + rand() * 2.2, 0, Math.PI * 2)
      ctx.fillStyle = pal.snow
      ctx.globalAlpha = 0.3 + rand() * 0.45
      ctx.fill()
      ctx.globalAlpha = 1
    }
  }
}

/**
 * 离屏预渲染：紧密饱满的写实 2D 圣诞树（760 x 920）
 * 爬树时展示它的右半边特写并随层数绕树螺旋向上移动；全景时居中展示整棵树！
 */
function buildCompactTreeCache(pal: PaletteColors): HTMLCanvasElement {
  const off = document.createElement('canvas')
  off.width = 760
  off.height = 920
  const ctx = off.getContext('2d')!
  const cx = 380

  // 底部厚雪堆
  const snowGrad = ctx.createRadialGradient(cx, 855, 20, cx, 860, 290)
  snowGrad.addColorStop(0, 'rgba(248, 250, 252, 0.94)')
  snowGrad.addColorStop(0.55, 'rgba(148, 163, 184, 0.32)')
  snowGrad.addColorStop(1, 'rgba(15, 23, 42, 0)')
  ctx.fillStyle = snowGrad
  ctx.beginPath()
  ctx.ellipse(cx, 862, 290, 52, 0, 0, Math.PI * 2)
  ctx.fill()

  // 扎实树干
  const trunkGrad = ctx.createLinearGradient(cx - 34, 0, cx + 34, 0)
  trunkGrad.addColorStop(0, pal.trunkDark)
  trunkGrad.addColorStop(0.4, pal.trunkMid)
  trunkGrad.addColorStop(1, '#120804')
  ctx.fillStyle = trunkGrad
  ctx.fillRect(cx - 30, 770, 60, 92)

  // 12 排紧密叠压的茂密写实松枝（y: 775 -> 165）
  const rows = 12
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1)
    const y = 768 - t * 600
    const span = 295 * (1 - t * 0.82) + 32
    const thick = 52 - t * 20

    drawDensePineBough(ctx, cx, y - 16, cx - span * 0.98, y + 32, thick, pal, 400 + i * 11 + 1)
    drawDensePineBough(ctx, cx, y - 16, cx + span * 0.98, y + 32, thick, pal, 400 + i * 11 + 2)
    drawDensePineBough(ctx, cx, y - 4, cx - span, y + 48, thick * 1.06, pal, 400 + i * 11 + 3)
    drawDensePineBough(ctx, cx, y - 4, cx + span, y + 48, thick * 1.06, pal, 400 + i * 11 + 4)
    drawDensePineBough(ctx, cx, y - 8, cx - span * 0.48, y + 52, thick * 0.94, pal, 400 + i * 11 + 5)
    drawDensePineBough(ctx, cx, y - 8, cx + span * 0.48, y + 52, thick * 0.94, pal, 400 + i * 11 + 6)
    drawDensePineBough(ctx, cx, y - 2, cx, y + 54, thick * 0.86, pal, 400 + i * 11 + 7)
  }

  return off
}

/**
 * 离屏预渲染：单根前景滑过松枝（用于模拟“绕着树侧面旋转往上爬”时的前景螺旋掠过视差！）
 */
function buildForegroundSwishBough(pal: PaletteColors): HTMLCanvasElement {
  const off = document.createElement('canvas')
  off.width = 420
  off.height = 180
  const ctx = off.getContext('2d')!
  drawDensePineBough(ctx, 20, 70, 390, 115, 52, pal, 9191)
  return off
}

/**
 * 在树上真实绘制用户选中的 24 种具体装饰物造型（不再千篇一律画圆球！）
 */
function drawActualOrnamentShape(
  ctx: CanvasRenderingContext2D,
  kind: OrnamentKind,
  color: string,
) {
  switch (kind) {
    case 'amber-lantern':
      ctx.fillStyle = '#92400e'
      ctx.fillRect(-8, -10, 16, 4)
      ctx.fillStyle = '#fef3c7'
      ctx.strokeStyle = '#b45309'
      ctx.lineWidth = 2
      ctx.fillRect(-9, -6, 18, 20)
      ctx.strokeRect(-9, -6, 18, 20)
      ctx.fillStyle = '#f59e0b'
      ctx.beginPath()
      ctx.ellipse(0, 4, 4.5, 6.5, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#78350f'
      ctx.fillRect(-8, 14, 16, 4)
      break

    case 'aurora-crystal':
      ctx.beginPath()
      ctx.moveTo(0, -14)
      ctx.lineTo(11, 2)
      ctx.lineTo(0, 20)
      ctx.lineTo(-11, 2)
      ctx.closePath()
      ctx.fillStyle = '#38bdf8'
      ctx.fill()
      ctx.strokeStyle = '#e0f2fe'
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, -14)
      ctx.lineTo(11, 2)
      ctx.lineTo(0, 6)
      ctx.closePath()
      ctx.fillStyle = 'rgba(224,242,254,0.6)'
      ctx.fill()
      break

    case 'pine-bell':
    case 'twin-bells':
      ctx.beginPath()
      ctx.moveTo(0, -11)
      ctx.bezierCurveTo(-10, -10, -11, 4, -13, 13)
      ctx.lineTo(13, 13)
      ctx.bezierCurveTo(11, 4, 10, -10, 0, -11)
      ctx.closePath()
      ctx.fillStyle = kind === 'twin-bells' ? '#fb7185' : '#fbbf24'
      ctx.fill()
      ctx.strokeStyle = '#fef3c7'
      ctx.lineWidth = 1.2
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, 15, 3.5, 0, Math.PI * 2)
      ctx.fillStyle = '#fef08a'
      ctx.fill()
      break

    case 'cocoa-mug':
      ctx.fillStyle = '#dc2626'
      ctx.fillRect(-10, -4, 18, 18)
      ctx.strokeStyle = '#dc2626'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(8, 5, 5, -Math.PI / 2, Math.PI / 2)
      ctx.stroke()
      ctx.fillStyle = '#78350f'
      ctx.beginPath()
      ctx.ellipse(-1, -4, 9, 3, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(-6, -8, 5, 4)
      ctx.fillRect(0, -7, 5, 4)
      break

    case 'music-box':
      ctx.fillStyle = '#92400e'
      ctx.strokeStyle = '#fde68a'
      ctx.lineWidth = 1.4
      ctx.fillRect(-11, -4, 22, 17)
      ctx.strokeRect(-11, -4, 22, 17)
      ctx.strokeStyle = '#fde047'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(11, 4)
      ctx.lineTo(16, 4)
      ctx.moveTo(16, 1)
      ctx.lineTo(16, 7)
      ctx.stroke()
      ctx.fillStyle = '#93c5fd'
      ctx.beginPath()
      ctx.arc(-2, -9, 2.5, 0, Math.PI * 2)
      ctx.arc(5, -11, 2.5, 0, Math.PI * 2)
      ctx.fill()
      break

    case 'carol-wreath':
      ctx.beginPath()
      ctx.arc(0, 4, 12, 0, Math.PI * 2)
      ctx.strokeStyle = '#15803d'
      ctx.lineWidth = 6
      ctx.stroke()
      ctx.fillStyle = '#ef4444'
      ctx.beginPath()
      ctx.arc(-7, -3, 2.2, 0, Math.PI * 2)
      ctx.arc(8, -1, 2.2, 0, Math.PI * 2)
      ctx.arc(0, 15, 3, 0, Math.PI * 2)
      ctx.fill()
      break

    case 'candy-cane':
      ctx.save()
      ctx.rotate(0.25)
      ctx.beginPath()
      ctx.moveTo(-4, 18)
      ctx.lineTo(-4, -4)
      ctx.arc(2, -4, 6, Math.PI, 0, false)
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 6
      ctx.lineCap = 'round'
      ctx.stroke()
      ctx.setLineDash([4, 4])
      ctx.strokeStyle = '#ef4444'
      ctx.stroke()
      ctx.setLineDash([])
      ctx.restore()
      break

    case 'knit-stocking':
      ctx.beginPath()
      ctx.moveTo(-6, -10)
      ctx.lineTo(6, -10)
      ctx.lineTo(6, 5)
      ctx.quadraticCurveTo(14, 7, 13, 14)
      ctx.quadraticCurveTo(6, 19, -4, 14)
      ctx.quadraticCurveTo(-7, 10, -6, 3)
      ctx.closePath()
      ctx.fillStyle = '#dc2626'
      ctx.fill()
      ctx.fillStyle = '#f8fafc'
      ctx.fillRect(-8, -12, 16, 5)
      break

    case 'snow-ticket':
      ctx.save()
      ctx.rotate(-0.18)
      ctx.fillStyle = '#bae6fd'
      ctx.strokeStyle = '#0284c7'
      ctx.lineWidth = 1.6
      ctx.fillRect(-14, -7, 28, 16)
      ctx.strokeRect(-14, -7, 28, 16)
      ctx.fillStyle = '#0369a1'
      ctx.beginPath()
      ctx.arc(2, 1, 3.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
      break

    case 'wax-letter':
      ctx.fillStyle = '#fef3c7'
      ctx.strokeStyle = '#d97706'
      ctx.lineWidth = 1.4
      ctx.fillRect(-13, -7, 26, 18)
      ctx.strokeRect(-13, -7, 26, 18)
      ctx.beginPath()
      ctx.moveTo(-13, -7)
      ctx.lineTo(0, 3)
      ctx.lineTo(13, -7)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, 3, 4, 0, Math.PI * 2)
      ctx.fillStyle = '#dc2626'
      ctx.fill()
      break

    case 'mystery-box':
      ctx.fillStyle = '#ec4899'
      ctx.fillRect(-10, -5, 20, 18)
      ctx.fillStyle = '#f472b6'
      ctx.fillRect(-12, -8, 24, 5)
      ctx.fillStyle = '#fef08a'
      ctx.fillRect(-2, -8, 4, 21)
      break

    case 'reunion-bow':
      ctx.fillStyle = '#e11d48'
      ctx.beginPath()
      ctx.ellipse(-8, 2, 8, 5, -0.3, 0, Math.PI * 2)
      ctx.ellipse(8, 2, 8, 5, 0.3, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#fb7185'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(-2, 5)
      ctx.lineTo(-8, 17)
      ctx.moveTo(2, 5)
      ctx.lineTo(8, 17)
      ctx.stroke()
      ctx.fillStyle = '#fde047'
      ctx.beginPath()
      ctx.arc(0, 2, 3.5, 0, Math.PI * 2)
      ctx.fill()
      break

    case 'peace-star':
    case 'compass-star':
    case 'ice-starlight':
    case 'clover-magic-star': {
      ctx.fillStyle = color
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? 14 : 5.5
        const a = (Math.PI * i) / 4 - Math.PI / 2
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad + 3)
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad + 3)
      }
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      break
    }

    case 'snow-globe':
      ctx.beginPath()
      ctx.arc(0, 2, 11, 0, Math.PI * 2)
      ctx.fillStyle = '#0c4a6e'
      ctx.fill()
      ctx.strokeStyle = '#bae6fd'
      ctx.lineWidth = 1.8
      ctx.stroke()
      ctx.fillStyle = '#22c55e'
      ctx.beginPath()
      ctx.moveTo(0, -5)
      ctx.lineTo(-6, 7)
      ctx.lineTo(6, 7)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#78350f'
      ctx.fillRect(-9, 11, 18, 5)
      break

    case 'reindeer-antlers':
      ctx.strokeStyle = '#dc2626'
      ctx.lineWidth = 3.2
      ctx.beginPath()
      ctx.arc(0, 10, 9, Math.PI, 0)
      ctx.stroke()
      ctx.strokeStyle = '#92400e'
      ctx.lineWidth = 2.6
      ctx.beginPath()
      ctx.moveTo(-6, 3)
      ctx.lineTo(-12, -10)
      ctx.moveTo(6, 3)
      ctx.lineTo(12, -10)
      ctx.stroke()
      break

    default: {
      // 高光玻璃彩球 / 松果 / 棱镜 / 烛台 / 干杯
      ctx.fillStyle = '#eab308'
      ctx.fillRect(-3.5, -10, 7, 4)
      const grad = ctx.createRadialGradient(-4, -1, 1.5, 0, 4, 13)
      grad.addColorStop(0, '#ffffff')
      grad.addColorStop(0.25, color)
      grad.addColorStop(0.8, color)
      grad.addColorStop(1, '#090b12')
      ctx.beginPath()
      ctx.arc(0, 4, 13, 0, Math.PI * 2)
      ctx.fillStyle = grad
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(-4.5, -1, 4, 1.8, -0.5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.85)'
      ctx.fill()
      break
    }
  }
}

/**
 * 绘制树枝上真实摇晃的挂件（含挂丝、光环、具体装饰造型、底部垂坠小流苏）
 */
function drawTreeOrnament(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  ornament: PlacedOrnament,
  scale: number,
  time: number,
  phase: number,
) {
  const swing = Math.sin(time * 2.0 + phase) * 0.08
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(swing)
  ctx.scale(scale, scale)

  // 金色挂丝
  ctx.beginPath()
  ctx.moveTo(0, -20)
  ctx.lineTo(0, -10)
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)'
  ctx.lineWidth = 1.2
  ctx.stroke()

  // 柔和发光光晕
  const glowR = ornament.matchedHost ? 28 : 20
  const aura = ctx.createRadialGradient(0, 3, 2, 0, 3, glowR)
  aura.addColorStop(0, ornament.matchedHost ? 'rgba(254, 240, 138, 0.6)' : `${ornament.color}50`)
  aura.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.beginPath()
  ctx.arc(0, 3, glowR, 0, Math.PI * 2)
  ctx.fillStyle = aura
  ctx.fill()

  // 绘制对应的具体装饰造型！
  drawActualOrnamentShape(ctx, ornament.ornamentKind, ornament.color)

  // 底部迷你发光金丝流苏
  ctx.beginPath()
  ctx.moveTo(0, 18)
  ctx.lineTo(0, 26)
  ctx.moveTo(-2, 18)
  ctx.lineTo(-3, 24)
  ctx.moveTo(2, 18)
  ctx.lineTo(3, 24)
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.78)'
  ctx.lineWidth = 0.9
  ctx.stroke()

  ctx.restore()
}

/**
 * 生成整棵树“无规律但整体均匀好看”的 30 个全树装饰槽位（覆盖左右两边）
 * 爬树展示右半棵树特写时，右半边有丰富的错落点缀；全景时整棵树均匀饱满！
 */
interface TreeSlot {
  x: number
  y: number
  scale: number
  phase: number
  groupIndex: number
}

function generateWholeTreeSlots(): TreeSlot[] {
  const rand = seededRandom(20261224)
  const slots: TreeSlot[] = []
  const minDist = 52

  let attempts = 0
  while (slots.length < 30 && attempts < 800) {
    attempts += 1
    const y = 205 + rand() * 555
    const p = (y - 165) / 605 // 0(顶) -> 1(底)
    const maxHalfW = 28 + p * 255
    const x = 380 + (rand() * 2 - 1) * maxHalfW * 0.88

    const tooClose = slots.some((s) => Math.hypot(s.x - x, s.y - y) < minDist)
    if (!tooClose) {
      slots.push({
        x,
        y,
        scale: 0.78 + rand() * 0.38,
        phase: rand() * Math.PI * 2,
        groupIndex: slots.length % 6, // 每获得 1 种装饰，跨层自然混搭到整棵树！
      })
    }
  }
  return slots
}

const WHOLE_TREE_SLOTS = generateWholeTreeSlots()

/**
 * 绘制垂坠闪耀流苏与金色流苏穗子（Tinsel & Tassels）
 */
function drawGarlandTassels(
  ctx: CanvasRenderingContext2D,
  pal: PaletteColors,
  time: number,
  spiralOffset: number,
) {
  for (let g = 0; g < 7; g++) {
    const gy = 230 + g * 88
    const halfW = 55 + g * 38
    const shiftX = Math.sin(spiralOffset + g * 0.6) * 14

    ctx.save()
    ctx.beginPath()
    ctx.moveTo(380 - halfW, gy)
    ctx.quadraticCurveTo(380 + shiftX, gy + 44, 380 + halfW, gy)
    ctx.strokeStyle = pal.tinselHighlight
    ctx.lineWidth = 2.8
    ctx.globalAlpha = 0.65 + 0.18 * Math.sin(time * 2.2 + g)
    ctx.stroke()

    // 沿弧线垂下闪耀的金色流苏穗子
    const tassels = 7 + g
    for (let i = 1; i < tassels; i++) {
      const t = i / tassels
      const px = (1 - t) * (1 - t) * (380 - halfW) + 2 * (1 - t) * t * (380 + shiftX) + t * t * (380 + halfW)
      const py = (1 - t) * (1 - t) * gy + 2 * (1 - t) * t * (gy + 44) + t * t * gy
      const sway = Math.sin(time * 2.4 + i + g) * 2.5
      const len = 18 + (i % 3) * 6

      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.lineTo(px + sway, py + len)
      ctx.moveTo(px, py)
      ctx.lineTo(px - 2.2 + sway * 0.8, py + len * 0.85)
      ctx.moveTo(px, py)
      ctx.lineTo(px + 2.2 + sway * 0.8, py + len * 0.85)
      ctx.strokeStyle = pal.tinselHighlight
      ctx.lineWidth = 1.05
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(px + sway, py + len, 1.8, 0, Math.PI * 2)
      ctx.fillStyle = '#ffffff'
      ctx.fill()
    }
    ctx.restore()
  }
}

export function RealisticTreeCanvas({
  palette,
  ornaments,
  currentLayer,
  fullView,
  burstSignal = 0,
  className = '',
}: RealisticTreeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const camYRef = useRef(740)
  const camXRef = useRef(510)
  const zoomRef = useRef(1.45)
  const spiralAngleRef = useRef(0) // 每次爬上一层旋转 60° 模拟绕着树侧面转着爬上去！
  const swishProgressRef = useRef(1) // 0 -> 1 爬层时前景松枝横向掠过动画
  const prevLayerRef = useRef(currentLayer)

  const burstsRef = useRef<
    Array<{ x: number; y: number; vx: number; vy: number; r: number; life: number; maxLife: number; color: string }>
  >([])

  const cacheRef = useRef<{
    palette: TreePalette | null
    treeImg: HTMLCanvasElement | null
    swishImg: HTMLCanvasElement | null
  }>({ palette: null, treeImg: null, swishImg: null })

  // 监测层数上升：触发“绕树旋转 + 向上爬升”小动画
  useEffect(() => {
    if (currentLayer !== prevLayerRef.current) {
      prevLayerRef.current = currentLayer
      swishProgressRef.current = 0
    }
  }, [currentLayer])

  useEffect(() => {
    if (burstSignal <= 0) return
    const canvas = canvasRef.current
    if (!canvas) return
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const colors = ['#fef08a', '#fbbf24', '#ffffff', '#f9a8d4', '#7dd3fc']
    for (let i = 0; i < 55; i++) {
      const a = Math.random() * Math.PI * 2
      const sp = 1.4 + Math.random() * 4.5
      burstsRef.current.push({
        x: w * 0.45 + (Math.random() - 0.5) * 90,
        y: h * 0.48 + (Math.random() - 0.5) * 70,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.8,
        r: 1.2 + Math.random() * 2.6,
        life: 0,
        maxLife: 45 + Math.random() * 25,
        color: colors[i % colors.length],
      })
    }
  }, [burstSignal])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const pal = PALETTES[palette]
    if (cacheRef.current.palette !== palette) {
      cacheRef.current = {
        palette,
        treeImg: buildCompactTreeCache(pal),
        swishImg: buildForegroundSwishBough(pal),
      }
    }

    let animId = 0
    let width = canvas.clientWidth
    let height = canvas.clientHeight

    const resize = () => {
      if (!canvas) return
      width = canvas.clientWidth
      height = canvas.clientHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, width * dpr)
      canvas.height = Math.max(1, height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    // 6 层对应树上的 Y 坐标（从树根 y=740 一路紧密向上爬到树梢 y=240）
    const LAYER_Y: Record<number, number> = {
      1: 740,
      2: 640,
      3: 540,
      4: 440,
      5: 340,
      6: 240,
      7: 155,
    }

    const bokehDots = Array.from({ length: 26 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 16 + Math.random() * 44,
      cIdx: i % 3,
      phase: Math.random() * Math.PI * 2,
    }))

    const treeLights = Array.from({ length: 54 }, (_, i) => {
      const rand = seededRandom(990 + i)
      const y = 185 + rand() * 580
      const p = (y - 165) / 605
      const halfW = 26 + p * 255
      return {
        x: 380 + (rand() * 2 - 1) * halfW * 0.9,
        y,
        phase: rand() * Math.PI * 2,
      }
    })

    const snow = Array.from({ length: 85 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 2.2,
      vy: 0.0012 + Math.random() * 0.0022,
      vx: (Math.random() - 0.5) * 0.0006,
      isGold: Math.random() > 0.55,
      phase: Math.random() * Math.PI * 2,
    }))

    let time = 0

    const render = () => {
      time += 0.016

      // 目标相机：
      // - 爬树模式（fullView=false）：聚焦在“树的一半（右半边）”特写！树干位于左边缘，枝叶向右铺满左屏
      // - 全景模式（fullView=true）：丝滑拉远并居中展示整棵紧密饱满的圣诞树
      const targetLayerY = LAYER_Y[currentLayer] ?? 740
      const targetZoom = fullView
        ? Math.min((width * 0.92) / 760, (height * 0.92) / 920)
        : Math.max(width / 360, height / 430) * 0.88
      const targetCamX = fullView ? 380 : 380 + 115 - (currentLayer - 1) * 10
      const targetCamY = fullView ? 470 : targetLayerY
      const targetSpiral = (currentLayer - 1) * 1.15

      camXRef.current += (targetCamX - camXRef.current) * 0.075
      camYRef.current += (targetCamY - camYRef.current) * 0.075
      zoomRef.current += (targetZoom - zoomRef.current) * 0.075
      spiralAngleRef.current += (targetSpiral - spiralAngleRef.current) * 0.065

      if (swishProgressRef.current < 1) {
        swishProgressRef.current = Math.min(1, swishProgressRef.current + 0.022)
      }

      const camX = camXRef.current
      const camY = camYRef.current
      const zoom = zoomRef.current
      const spiral = spiralAngleRef.current

      // 1. 深暖圣诞夜空背景
      const bgGrad = ctx.createRadialGradient(
        width * 0.35,
        height * 0.4,
        20,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85,
      )
      bgGrad.addColorStop(0, pal.bgWarm)
      bgGrad.addColorStop(0.55, pal.bgMid)
      bgGrad.addColorStop(1, pal.bgDeep)
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // 2. 暖金焦外散景光斑 Bokeh（随绕树旋转产生横向视差移动！）
      for (const bk of bokehDots) {
        const bx = ((bk.x * width - spiral * 48) % (width + 100) + (width + 100)) % (width + 100) - 50
        const by = ((bk.y * height + (740 - camY) * 0.25) % (height + 100) + (height + 100)) % (height + 100) - 50
        const pulse = 0.68 + 0.32 * Math.sin(time * 1.5 + bk.phase)
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, bk.r)
        g.addColorStop(0, pal.bokeh[bk.cIdx])
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.save()
        ctx.globalAlpha = fullView ? 0.45 * pulse : 0.82 * pulse
        ctx.beginPath()
        ctx.arc(bx, by, bk.r, 0, Math.PI * 2)
        ctx.fillStyle = g
        ctx.fill()
        ctx.restore()
      }

      // 3. 树体世界坐标系（60FPS 高速离屏贴图 + 流苏 + 闪烁暖灯 + 24 种真实具体挂件）
      const treeImg = cacheRef.current.treeImg
      if (treeImg) {
        ctx.save()
        ctx.translate(width * 0.5, height * 0.5)
        ctx.scale(zoom, zoom)
        ctx.translate(-camX, -camY)

        // 贴上高精细度紧密松枝树体
        ctx.drawImage(treeImg, 0, 0)

        // 缠绕树身并随绕树产生微幅视差移动的闪耀金色流苏与穗子
        drawGarlandTassels(ctx, pal, time, spiral)

        // 密集暖光仙女灯珠
        for (const pt of treeLights) {
          const pulse = 0.5 + 0.5 * Math.sin(time * 2.8 + pt.phase)
          const lg = ctx.createRadialGradient(pt.x, pt.y, 0.5, pt.x, pt.y, 14 * pulse)
          lg.addColorStop(0, '#ffffff')
          lg.addColorStop(0.32, '#fde047')
          lg.addColorStop(1, 'rgba(251, 191, 36, 0)')
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, 14 * pulse, 0, Math.PI * 2)
          ctx.fillStyle = lg
          ctx.fill()
        }

        // 把用户选中的具体装饰物真实地混搭点缀在整棵树各个层上！
        for (const slot of WHOLE_TREE_SLOTS) {
          const orn = ornaments[slot.groupIndex]
          if (!orn) continue
          // 轻微绕树视差偏移，增强立体环绕感
          const parallaxX = Math.sin(spiral + slot.phase) * 7
          drawTreeOrnament(ctx, slot.x + parallaxX, slot.y, orn, slot.scale, time, slot.phase)
        }

        // 树顶璀璨八芒星
        const starPulse = 0.88 + 0.14 * Math.sin(time * 2.4)
        const sg = ctx.createRadialGradient(380, 128, 4, 380, 128, 84 * starPulse)
        sg.addColorStop(0, '#ffffff')
        sg.addColorStop(0.28, 'rgba(254, 240, 138, 0.78)')
        sg.addColorStop(1, 'rgba(251, 191, 36, 0)')
        ctx.beginPath()
        ctx.arc(380, 128, 84 * starPulse, 0, Math.PI * 2)
        ctx.fillStyle = sg
        ctx.fill()

        ctx.save()
        ctx.translate(380, 128)
        ctx.fillStyle = '#fef9c3'
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 4)
          ctx.beginPath()
          ctx.ellipse(0, 0, i % 2 === 0 ? 34 : 17, 4.4, 0, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()

        ctx.restore()
      }

      // 4. 爬往上一层时的“绕树旋转掠过”前景松枝小动画（只在特写爬树切层时触发）
      const swishImg = cacheRef.current.swishImg
      if (!fullView && swishImg && swishProgressRef.current < 1) {
        const p = swishProgressRef.current
        const ease = 1 - Math.pow(1 - p, 3)
        const alpha = Math.sin(p * Math.PI) * 0.75
        const sx = width * (0.95 - ease * 1.45)
        const sy = height * (0.15 + ease * 0.55)
        ctx.save()
        ctx.globalAlpha = alpha
        ctx.drawImage(swishImg, sx, sy, 460, 200)
        ctx.restore()
      }

      // 5. 前景雪花与漂浮金粉粒子
      for (const f of snow) {
        f.y += f.vy
        f.x += f.vx + Math.sin(time + f.phase) * 0.0005
        if (f.y > 1.02) {
          f.y = -0.02
          f.x = Math.random()
        }
        const a = f.isGold ? 0.4 + 0.5 * Math.abs(Math.sin(time * 2.5 + f.phase)) : 0.78
        ctx.beginPath()
        ctx.arc(f.x * width, f.y * height, f.r, 0, Math.PI * 2)
        ctx.fillStyle = f.isGold ? `rgba(254, 240, 138, ${a})` : `rgba(255, 253, 248, ${a})`
        ctx.fill()
      }

      // 6. 解锁新挂件的金色星尘粒子爆发
      if (burstsRef.current.length > 0) {
        const next: typeof burstsRef.current = []
        for (const p of burstsRef.current) {
          p.life += 1
          if (p.life >= p.maxLife) continue
          p.x += p.vx
          p.y += p.vy
          p.vy += 0.045
          p.vx *= 0.985
          const a = 1 - p.life / p.maxLife
          ctx.save()
          ctx.globalAlpha = a
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
          ctx.fillStyle = p.color
          ctx.shadowBlur = 12
          ctx.shadowColor = p.color
          ctx.fill()
          ctx.restore()
          next.push(p)
        }
        burstsRef.current = next
      }

      animId = requestAnimationFrame(render)
    }

    animId = requestAnimationFrame(render)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(animId)
    }
  }, [palette, ornaments, currentLayer, fullView])

  return <canvas ref={canvasRef} className={`h-full w-full ${className}`} />
}
