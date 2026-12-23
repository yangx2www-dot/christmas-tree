import * as THREE from 'three'
import type { SharedWish } from '../types/christmas'

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

/**
 * 为每位好友的共享愿望绘制专属的「精致水晶球挂牌」纹理（256×320）：
 * - 顶部鎏金挂环与星光微晕
 * - 通透水晶玻璃球壳 + 双层香槟金精致描边 + 玻璃反光月牙
 * - 球内嵌入该好友真实选择的 3D Fluent 专属挂件图标（绝不再是简陋菱形！）
 * - 球底悬挂精致暗玻璃铭牌，直接显示好友昵称与星光点亮标识
 */
export function createWishMedallionTexture(wish: SharedWish): THREE.CanvasTexture {
  const width = 256
  const height = 320
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  const accent = wish.color || '#fde68a'
  const cx = width / 2
  const cy = 128
  const orbR = 80

  const renderMedallion = (iconImg?: HTMLImageElement) => {
    ctx.clearRect(0, 0, width, height)

    // 1. 柔和外发光星晕
    const aura = ctx.createRadialGradient(cx, cy, orbR * 0.45, cx, cy, orbR * 1.48)
    aura.addColorStop(0, `${accent}55`)
    aura.addColorStop(0.6, `${accent}22`)
    aura.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = aura
    ctx.fillRect(0, 0, width, height)

    // 2. 顶部鎏金挂扣与吊环
    ctx.save()
    ctx.strokeStyle = wish.isOwn ? '#fde047' : '#fef3c7'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.arc(cx, cy - orbR - 14, 10, 0, Math.PI * 2)
    ctx.stroke()

    const capGrad = ctx.createLinearGradient(cx - 18, cy - orbR - 8, cx + 18, cy - orbR + 10)
    capGrad.addColorStop(0, '#fffbeb')
    capGrad.addColorStop(0.5, '#fbbf24')
    capGrad.addColorStop(1, '#b45309')
    drawRoundedRect(ctx, cx - 18, cy - orbR - 6, 36, 16, 5)
    ctx.fillStyle = capGrad
    ctx.fill()
    ctx.restore()

    // 3. 通透深空琉璃水晶球体底色
    ctx.save()
    const glassGrad = ctx.createRadialGradient(
      cx - orbR * 0.3,
      cy - orbR * 0.35,
      orbR * 0.1,
      cx,
      cy,
      orbR,
    )
    glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.24)')
    glassGrad.addColorStop(0.42, 'rgba(18, 25, 52, 0.78)')
    glassGrad.addColorStop(0.85, 'rgba(9, 13, 30, 0.9)')
    glassGrad.addColorStop(1, `${accent}66`)

    ctx.beginPath()
    ctx.arc(cx, cy, orbR, 0, Math.PI * 2)
    ctx.fillStyle = glassGrad
    ctx.fill()
    ctx.restore()

    // 4. 球内微光星点装饰
    const innerDots = [
      [cx - 46, cy - 30, 2.2],
      [cx + 48, cy - 22, 1.8],
      [cx - 38, cy + 44, 1.6],
      [cx + 42, cy + 36, 2.4],
      [cx + 12, cy - 54, 1.8],
    ]
    ctx.fillStyle = '#fffbeb'
    for (const [dx, dy, dr] of innerDots) {
      ctx.globalAlpha = 0.65
      ctx.beginPath()
      ctx.arc(dx, dy, dr, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1

    // 5. 球心绘制专属 3D 挂件图标（加载前用精致星芒占位，加载完瞬间重绘）
    if (iconImg) {
      const iconSize = 102
      ctx.save()
      ctx.shadowColor = `${accent}99`
      ctx.shadowBlur = 18
      ctx.drawImage(iconImg, cx - iconSize / 2, cy - iconSize / 2 + 2, iconSize, iconSize)
      ctx.restore()
    } else {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.fillStyle = '#fef3c7'
      ctx.beginPath()
      ctx.moveTo(0, -34)
      ctx.quadraticCurveTo(6, -6, 34, 0)
      ctx.quadraticCurveTo(6, 6, 0, 34)
      ctx.quadraticCurveTo(-6, 6, -34, 0)
      ctx.quadraticCurveTo(-6, -6, 0, -34)
      ctx.fill()
      ctx.restore()
    }

    // 6. 水晶玻璃左上角高光月牙反射
    ctx.save()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)'
    ctx.lineWidth = 4.5
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(cx, cy, orbR - 10, -Math.PI * 0.82, -Math.PI * 0.48)
    ctx.stroke()
    ctx.restore()

    // 7. 双层香槟金 / 霓虹外框描边（自己的星额外加璀璨金环）
    ctx.save()
    const rimGrad = ctx.createLinearGradient(cx - orbR, cy - orbR, cx + orbR, cy + orbR)
    rimGrad.addColorStop(0, '#fffbeb')
    rimGrad.addColorStop(0.45, wish.isOwn ? '#fde047' : accent)
    rimGrad.addColorStop(1, '#fbbf24')
    ctx.strokeStyle = rimGrad
    ctx.lineWidth = wish.isOwn ? 5.5 : 4
    ctx.beginPath()
    ctx.arc(cx, cy, orbR, 0, Math.PI * 2)
    ctx.stroke()

    if (wish.isOwn) {
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)'
      ctx.lineWidth = 2
      ctx.setLineDash([7, 5])
      ctx.beginPath()
      ctx.arc(cx, cy, orbR + 9, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
    }
    ctx.restore()

    // 8. 底部悬浮磨砂铭牌（直接展示昵称 + 点赞心光）
    const displayName =
      wish.guestName.length > 6 ? `${wish.guestName.slice(0, 5)}…` : wish.guestName
    const labelText = wish.isOwn ? `★ ${displayName}` : displayName

    ctx.save()
    ctx.font = '600 24px "PingFang SC", "Microsoft YaHei", sans-serif'
    const textW = ctx.measureText(labelText).width
    const pillW = Math.min(226, Math.max(114, textW + 44))
    const pillH = 44
    const pillX = cx - pillW / 2
    const pillY = cy + orbR + 12

    // 铭牌渐变底
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 22)
    ctx.fillStyle = 'rgba(8, 12, 28, 0.88)'
    ctx.fill()

    // 铭牌金丝边框
    ctx.strokeStyle = wish.isOwn ? 'rgba(253, 224, 71, 0.92)' : `${accent}cc`
    ctx.lineWidth = 2.4
    ctx.stroke()

    // 昵称文字
    ctx.fillStyle = wish.isOwn ? '#fef08a' : '#fffbeb'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(labelText, cx, pillY + pillH / 2 + 1)

    // 铭牌下方极简副标题（愿望前 8 字预览）
    const snippet = wish.wish.length > 9 ? `${wish.wish.slice(0, 8)}…` : wish.wish
    ctx.font = '400 16px "PingFang SC", "Microsoft YaHei", sans-serif'
    ctx.fillStyle = 'rgba(226, 232, 240, 0.82)'
    ctx.fillText(snippet, cx, pillY + pillH + 20)
    ctx.restore()
  }

  renderMedallion()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true

  // 异步载入对应的 3D Fluent 挂件图片，载入完毕自动刷新纹理
  if (wish.ornamentKind) {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      renderMedallion(img)
      texture.needsUpdate = true
    }
    img.src = `./ornaments/${wish.ornamentKind}.webp`
  }

  return texture
}

/**
 * 极简模式：隐藏挂件图标、昵称与文字，只保留一颗精致通透的彩色发光小水晶球（依然支持点击查看愿望）
 */
export function createMinimalWishOrbTexture(wish: SharedWish): THREE.CanvasTexture {
  const size = 160
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  const accent = wish.color || '#fde68a'
  const cx = size / 2
  const cy = size / 2
  const orbR = 42

  // 柔和彩色星晕
  const aura = ctx.createRadialGradient(cx, cy, orbR * 0.4, cx, cy, orbR * 1.75)
  aura.addColorStop(0, `${accent}aa`)
  aura.addColorStop(0.55, `${accent}33`)
  aura.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = aura
  ctx.fillRect(0, 0, size, size)

  // 通透彩色琉璃小球本体
  const glass = ctx.createRadialGradient(
    cx - orbR * 0.32,
    cy - orbR * 0.34,
    orbR * 0.08,
    cx,
    cy,
    orbR,
  )
  glass.addColorStop(0, '#ffffff')
  glass.addColorStop(0.28, accent)
  glass.addColorStop(0.78, `${accent}cc`)
  glass.addColorStop(1, 'rgba(12, 18, 42, 0.85)')

  ctx.beginPath()
  ctx.arc(cx, cy, orbR, 0, Math.PI * 2)
  ctx.fillStyle = glass
  ctx.fill()

  // 精致外框与高光月牙
  ctx.strokeStyle = wish.isOwn ? '#fef08a' : 'rgba(255, 255, 255, 0.65)'
  ctx.lineWidth = wish.isOwn ? 3.5 : 2.2
  ctx.stroke()

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)'
  ctx.lineWidth = 3.5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(cx, cy, orbR - 8, -Math.PI * 0.82, -Math.PI * 0.48)
  ctx.stroke()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

/**
 * 为 360° 十二星座星穹生成高清半透明星座铭牌纹理（如 ♏ 天蝎座）
 */
export function createZodiacLabelTexture(
  symbol: string,
  name: string,
  color: string,
): THREE.CanvasTexture {
  const width = 256
  const height = 84
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  const pillX = 16
  const pillY = 14
  const pillW = width - 32
  const pillH = height - 28

  ctx.save()
  // 柔和微光底
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 28)
  ctx.fillStyle = 'rgba(7, 11, 26, 0.72)'
  ctx.fill()

  const borderGrad = ctx.createLinearGradient(pillX, pillY, pillX + pillW, pillY + pillH)
  borderGrad.addColorStop(0, `${color}dd`)
  borderGrad.addColorStop(0.5, '#fef3c7')
  borderGrad.addColorStop(1, `${color}aa`)
  ctx.strokeStyle = borderGrad
  ctx.lineWidth = 2.4
  ctx.stroke()

  ctx.font = '600 28px "PingFang SC", "Noto Serif SC", "Microsoft YaHei", sans-serif'
  ctx.fillStyle = '#fffbeb'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.shadowColor = color
  ctx.shadowBlur = 12
  ctx.fillText(`${symbol} ${name}`, width / 2, height / 2 + 1)
  ctx.restore()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}
