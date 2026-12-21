import * as THREE from 'three'

export interface ZodiacDefinition {
  id: string
  symbol: string
  name: string
  nameEn: string
  color: string
  /** 归一化局部坐标 [-1, 1] × [-1, 1]，还原真实十二星座经典星图轮廓 */
  stars: Array<[number, number]>
  /** 连线索引对 */
  edges: Array<[number, number]>
}

export const TWELVE_ZODIAC: ZodiacDefinition[] = [
  {
    id: 'aries',
    symbol: '♈',
    name: '白羊座',
    nameEn: 'Aries',
    color: '#ff6b9d',
    stars: [
      [-0.72, 0.25],
      [-0.12, 0.42],
      [0.45, 0.12],
      [0.72, -0.32],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
    ],
  },
  {
    id: 'taurus',
    symbol: '♉',
    name: '金牛座',
    nameEn: 'Taurus',
    color: '#fbbf24',
    stars: [
      [-0.78, 0.62], // 左角尖
      [-0.25, 0.22],
      [0.05, -0.05], // 毕宿五 (V字顶点)
      [0.36, 0.35],
      [0.78, 0.68], // 右角尖
      [-0.45, -0.55],
      [0.42, -0.58],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [2, 5],
      [2, 6],
    ],
  },
  {
    id: 'gemini',
    symbol: '♊',
    name: '双子座',
    nameEn: 'Gemini',
    color: '#38bdf8',
    stars: [
      [-0.42, 0.72], // 北河二
      [0.36, 0.76], // 北河三
      [-0.36, 0.16],
      [0.28, 0.2],
      [-0.52, -0.58],
      [-0.12, -0.45],
      [0.24, -0.42],
      [0.56, -0.62],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [2, 4],
      [2, 5],
      [3, 6],
      [3, 7],
    ],
  },
  {
    id: 'cancer',
    symbol: '♋',
    name: '巨蟹座',
    nameEn: 'Cancer',
    color: '#67e8f9',
    stars: [
      [-0.12, 0.76],
      [-0.04, 0.18],
      [0.04, -0.14],
      [-0.56, -0.62],
      [0.54, -0.52],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
    ],
  },
  {
    id: 'leo',
    symbol: '♌',
    name: '狮子座',
    nameEn: 'Leo',
    color: '#fde047',
    stars: [
      [-0.58, 0.56], // 镰刀头
      [-0.32, 0.72],
      [-0.14, 0.44],
      [-0.32, 0.16],
      [-0.48, -0.22], // 轩辕十四
      [0.22, 0.14],
      [0.3, -0.28],
      [0.78, -0.18], // 五帝座一 (狮尾)
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [3, 5],
      [4, 6],
      [5, 6],
      [5, 7],
      [6, 7],
    ],
  },
  {
    id: 'virgo',
    symbol: '♍',
    name: '处女座',
    nameEn: 'Virgo',
    color: '#c084fc',
    stars: [
      [-0.68, 0.44],
      [-0.22, 0.24],
      [0.22, 0.52],
      [0.26, 0.04],
      [-0.16, -0.22],
      [-0.64, -0.52], // 角宿一
      [0.68, -0.34],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [1, 3],
      [1, 4],
      [3, 4],
      [4, 5],
      [3, 6],
    ],
  },
  {
    id: 'libra',
    symbol: '♎',
    name: '天秤座',
    nameEn: 'Libra',
    color: '#f472b6',
    stars: [
      [0.0, 0.68],
      [-0.58, 0.14],
      [0.58, 0.1],
      [-0.34, -0.58],
      [0.34, -0.6],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 3],
      [2, 4],
    ],
  },
  {
    id: 'scorpio',
    symbol: '♏',
    name: '天蝎座',
    nameEn: 'Scorpio',
    color: '#fb7185',
    stars: [
      [-0.72, 0.62], // 蝎螯上
      [-0.58, 0.28],
      [-0.74, -0.02], // 蝎螯下
      [-0.28, 0.26], // 心宿二
      [0.02, 0.04],
      [0.16, -0.34],
      [0.36, -0.64],
      [0.64, -0.58],
      [0.74, -0.28], // 毒针尾
    ],
    edges: [
      [0, 1],
      [2, 1],
      [1, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
    ],
  },
  {
    id: 'sagittarius',
    symbol: '♐',
    name: '射手座',
    nameEn: 'Sagittarius',
    color: '#fb923c',
    stars: [
      [-0.12, 0.72], // 茶壶顶
      [-0.54, 0.24],
      [0.24, 0.28],
      [-0.46, -0.36],
      [0.26, -0.34],
      [0.74, 0.02], // 壶嘴/箭尖
      [-0.78, -0.08], // 壶把
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 3],
      [2, 4],
      [3, 4],
      [2, 5],
      [4, 5],
      [1, 6],
      [3, 6],
    ],
  },
  {
    id: 'capricorn',
    symbol: '♑',
    name: '摩羯座',
    nameEn: 'Capricorn',
    color: '#34d399',
    stars: [
      [-0.74, 0.44],
      [-0.12, 0.22],
      [0.74, 0.48],
      [0.44, -0.14],
      [0.02, -0.64],
      [-0.44, -0.2],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 0],
    ],
  },
  {
    id: 'aquarius',
    symbol: '♒',
    name: '水瓶座',
    nameEn: 'Aquarius',
    color: '#22d3ee',
    stars: [
      [-0.68, 0.56],
      [-0.24, 0.64],
      [0.14, 0.34],
      [-0.22, 0.04],
      [0.54, 0.14],
      [-0.52, -0.44],
      [0.12, -0.52],
      [0.64, -0.48],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [3, 5],
      [3, 6],
      [4, 7],
    ],
  },
  {
    id: 'pisces',
    symbol: '♓',
    name: '双鱼座',
    nameEn: 'Pisces',
    color: '#a78bfa',
    stars: [
      [-0.72, 0.54], // 左鱼头
      [-0.5, 0.3],
      [-0.74, 0.16],
      [-0.28, -0.12],
      [0.0, -0.58], // 丝带结
      [0.34, -0.22],
      [0.62, 0.18], // 右鱼环
      [0.76, 0.42],
      [0.46, 0.46],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 0],
      [1, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 6],
    ],
  },
]

export interface ZodiacLabelAnchor {
  id: string
  symbol: string
  name: string
  nameEn: string
  color: string
  position: THREE.Vector3
}

export interface ZodiacDomeGeometryData {
  /** 12 星座所有星图连线顶点（用于 THREE.LineSegments） */
  linePositions: Float32Array
  lineColors: Float32Array
  /** 12 星座所有主星 3D 坐标（含颜色） */
  majorStarPositions: THREE.Vector3[]
  majorStarColors: THREE.Color[]
  /** 12 星座每条星线的 3D 端点（供树粒子聚合成星光连桥） */
  edgeSegments: Array<{ a: THREE.Vector3; b: THREE.Vector3; color: THREE.Color }>
  /** 12 个星座铭牌悬浮锚点 */
  labelAnchors: ZodiacLabelAnchor[]
  /** 黄道星盘半径 */
  ringRadius: number
}

/**
 * 将十二星座精准排布在环绕视野的 360° 倾斜黄道星穹上
 */
export function buildZodiacDomeData(ringRadius = 8.4): ZodiacDomeGeometryData {
  const linePosArr: number[] = []
  const lineColArr: number[] = []
  const majorStarPositions: THREE.Vector3[] = []
  const majorStarColors: THREE.Color[] = []
  const edgeSegments: Array<{ a: THREE.Vector3; b: THREE.Vector3; color: THREE.Color }> = []
  const labelAnchors: ZodiacLabelAnchor[] = []

  const panelHalfWidth = 1.65
  const panelHalfHeight = 1.55

  TWELVE_ZODIAC.forEach((zodiac, idx) => {
    // 12 宫均分 360°，从正前方略偏左开始，让默认视角正对双子/狮子/巨蟹等华丽星图
    const sectorAngle = (idx / 12) * Math.PI * 2 + Math.PI / 12
    // 模拟真实黄道倾斜起伏
    const centerY = Math.sin(sectorAngle) * 1.45 + 0.35

    const center = new THREE.Vector3(
      Math.cos(sectorAngle) * ringRadius,
      centerY,
      Math.sin(sectorAngle) * ringRadius,
    )

    // 面向圆心的切线基向量（确保每个星座正对观赏者）
    const tangent = new THREE.Vector3(-Math.sin(sectorAngle), 0, Math.cos(sectorAngle)).normalize()
    const up = new THREE.Vector3(0, 1, 0)
    const zColor = new THREE.Color(zodiac.color)

    const starWorldPos = zodiac.stars.map(([lx, ly]) => {
      const p = center
        .clone()
        .addScaledVector(tangent, lx * panelHalfWidth)
        .addScaledVector(up, ly * panelHalfHeight)
      majorStarPositions.push(p)
      majorStarColors.push(zColor)
      return p
    })

    for (const [i, j] of zodiac.edges) {
      const a = starWorldPos[i]
      const b = starWorldPos[j]
      if (!a || !b) continue
      linePosArr.push(a.x, a.y, a.z, b.x, b.y, b.z)
      lineColArr.push(zColor.r, zColor.g, zColor.b, zColor.r, zColor.g, zColor.b)
      edgeSegments.push({ a, b, color: zColor })
    }

    // 星座名称悬浮于该星座星图正下方
    const labelPos = center.clone().addScaledVector(up, -(panelHalfHeight + 0.62))
    labelAnchors.push({
      id: zodiac.id,
      symbol: zodiac.symbol,
      name: zodiac.name,
      nameEn: zodiac.nameEn,
      color: zodiac.color,
      position: labelPos,
    })
  })

  return {
    linePositions: new Float32Array(linePosArr),
    lineColors: new Float32Array(lineColArr),
    majorStarPositions,
    majorStarColors,
    edgeSegments,
    labelAnchors,
    ringRadius,
  }
}

/**
 * 为圣诞树的数万颗粒子分配“十二星座星穹”有序目标位置：
 * - 42% 凝聚为 12 星座主星核与星图光桥
 * - 30% 构成金色黄道星盘双轨道 + 12 宫刻度光柱
 * - 28% 舒展为环绕穹顶的柔和星河带
 */
export function fillZodiacNebulaPositions(
  outPositions: Float32Array,
  count: number,
  dome: ZodiacDomeGeometryData,
  rand: () => number,
) {
  const starCount = dome.majorStarPositions.length
  const edgeCount = dome.edgeSegments.length

  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    const bucket = rand()

    if (bucket < 0.2 && starCount > 0) {
      // 1) 十二星座主星璀璨星团（紧致高光星核）
      const star = dome.majorStarPositions[i % starCount]
      const spread = Math.pow(rand(), 1.8) * 0.22
      const a = rand() * Math.PI * 2
      const phi = Math.acos(2 * rand() - 1)
      outPositions[i3] = star.x + Math.sin(phi) * Math.cos(a) * spread
      outPositions[i3 + 1] = star.y + Math.cos(phi) * spread
      outPositions[i3 + 2] = star.z + Math.sin(phi) * Math.sin(a) * spread
    } else if (bucket < 0.44 && edgeCount > 0) {
      // 2) 沿十二星座星图连线排列的星尘光丝
      const seg = dome.edgeSegments[i % edgeCount]
      const t = rand()
      const jitter = (rand() - 0.5) * 0.14
      outPositions[i3] = THREE.MathUtils.lerp(seg.a.x, seg.b.x, t) + jitter
      outPositions[i3 + 1] = THREE.MathUtils.lerp(seg.a.y, seg.b.y, t) + (rand() - 0.5) * 0.14
      outPositions[i3 + 2] = THREE.MathUtils.lerp(seg.a.z, seg.b.z, t) + (rand() - 0.5) * 0.14
    } else if (bucket < 0.72) {
      // 3) 精密天体黄道星盘双环 + 12 宫分界光弧
      const mode = rand()
      if (mode < 0.78) {
        const isOuter = rand() < 0.5
        const ringR = dome.ringRadius + (isOuter ? 0.55 : -1.55) + (rand() - 0.5) * 0.18
        const a = rand() * Math.PI * 2
        const y = Math.sin(a) * 1.45 + (isOuter ? 2.55 : -2.15) + (rand() - 0.5) * 0.12
        outPositions[i3] = Math.cos(a) * ringR
        outPositions[i3 + 1] = y
        outPositions[i3 + 2] = Math.sin(a) * ringR
      } else {
        // 12 宫金色经线刻度
        const sector = Math.floor(rand() * 12)
        const a = (sector / 12) * Math.PI * 2
        const r = dome.ringRadius + (rand() - 0.5) * 0.14
        const y = Math.sin(a) * 1.45 + (rand() - 0.5) * 4.4 + 0.35
        outPositions[i3] = Math.cos(a) * r
        outPositions[i3 + 1] = y
        outPositions[i3 + 2] = Math.sin(a) * r
      }
    } else {
      // 4) 环绕天穹的柔和银河星云带（带规律双旋臂波浪）
      const a = rand() * Math.PI * 2
      const r = 4.2 + rand() * 7.8
      const waveY = Math.sin(a * 2.0 + r * 0.35) * 2.8 + (rand() - 0.5) * 2.4
      outPositions[i3] = Math.cos(a) * r
      outPositions[i3 + 1] = waveY
      outPositions[i3 + 2] = Math.sin(a) * r
    }
  }
}
