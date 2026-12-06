import type {
  EasterEgg,
  LightStyle,
  OrnamentTheme,
  QuizQuestion,
  ResonanceResult,
  SkyTheme,
  TreeAppearance,
  TreeBase,
  TreePalette,
  TreeShape,
  TreeTopper,
  TreeTrait,
} from '../types/christmas'

const TRAIT_ORDER: TreeTrait[] = ['warmth', 'dreamy', 'classic', 'playful']

const SHAPE_BY_TRAIT: Record<TreeTrait, TreeShape> = {
  warmth: 'classic-pine',
  dreamy: 'slender-fir',
  classic: 'fluffy-cedar',
  playful: 'layered-cartoon',
}

const PALETTE_BY_TRAIT: Record<TreeTrait, TreePalette> = {
  warmth: 'caramel-gold',
  dreamy: 'frost-silver',
  classic: 'forest-emerald',
  playful: 'aurora-rose',
}

const BASE_BY_TRAIT: Record<TreeTrait, TreeBase> = {
  warmth: 'cozy-pot',
  dreamy: 'snow-mound',
  classic: 'wood-stump',
  playful: 'gift-pile',
}

const TOPPER_BY_TRAIT: Record<TreeTrait, TreeTopper> = {
  warmth: 'star',
  dreamy: 'moon',
  classic: 'angel',
  playful: 'bow',
}

const LIGHT_BY_TRAIT: Record<TreeTrait, LightStyle> = {
  warmth: 'warm-amber',
  dreamy: 'ice-blue',
  classic: 'multicolor',
  playful: 'rose-gold',
}

const ORNAMENT_BY_TRAIT: Record<TreeTrait, OrnamentTheme> = {
  warmth: 'cozy-knits',
  dreamy: 'celestial-stars',
  classic: 'classic-bells',
  playful: 'gingerbread-cocoa',
}

const SKY_BY_TRAIT: Record<TreeTrait, SkyTheme> = {
  warmth: 'cabin-warmth',
  dreamy: 'aurora-night',
  classic: 'silent-midnight',
  playful: 'pink-twilight',
}

export function calculateTraitScores(
  answers: Record<string, string>,
  questions: QuizQuestion[],
): Record<TreeTrait, number> {
  const scores: Record<TreeTrait, number> = {
    warmth: 0,
    dreamy: 0,
    classic: 0,
    playful: 0,
  }

  for (const question of questions) {
    const selectedId = answers[question.id]
    const option = question.options.find((opt) => opt.id === selectedId)
    if (!option) continue

    for (const trait of TRAIT_ORDER) {
      scores[trait] += option.weights[trait] ?? 0
    }
  }

  return scores
}

function rankTraits(scores: Record<TreeTrait, number>): [TreeTrait, TreeTrait] {
  const sorted = [...TRAIT_ORDER].sort((a, b) => scores[b] - scores[a])
  return [sorted[0], sorted[1] ?? sorted[0]]
}

/**
 * 根据心理测试维度得分，综合生成圣诞树的 3 个本体维度和 3 个装饰氛围维度
 * 主导维度决定树形、底座、光效；次主导维度混入色彩或树顶，使每棵树都更有层次感
 */
export function generateTreeAppearance(
  answers: Record<string, string>,
  questions: QuizQuestion[],
  hostAnswers?: Record<string, string>,
): TreeAppearance {
  const scores = calculateTraitScores(answers, questions)
  const [primary, secondary] = rankTraits(scores)

  const answerOrbs = questions
    .filter((q) => answers[q.id])
    .map((q) => {
      const guestOpt = q.options.find((o) => o.id === answers[q.id])
      const hostOpt = hostAnswers ? q.options.find((o) => o.id === hostAnswers[q.id]) : undefined
      return {
        questionId: q.id,
        matched: Boolean(hostOpt && guestOpt && hostOpt.id === guestOpt.id),
        guestColor: guestOpt?.orbColor ?? '#fbbf24',
        hostColor: hostOpt?.orbColor ?? '#93c5fd',
        tag: guestOpt?.tag ?? '',
      }
    })

  // 当次高分接近最高分时，用次高分微调树顶与灯串，创造更多组合可能
  const closeSecond = scores[secondary] >= scores[primary] * 0.7 && secondary !== primary

  return {
    shape: SHAPE_BY_TRAIT[primary],
    palette: PALETTE_BY_TRAIT[primary],
    base: BASE_BY_TRAIT[primary],
    topper: TOPPER_BY_TRAIT[closeSecond ? secondary : primary],
    lights: LIGHT_BY_TRAIT[closeSecond ? secondary : primary],
    ornamentTheme: ORNAMENT_BY_TRAIT[primary],
    skyTheme: SKY_BY_TRAIT[primary],
    dominantTrait: primary,
    answerOrbs,
  }
}

function getResonanceCopy(percent: number, hostName: string, guestName: string): { title: string; description: string } {
  if (percent >= 80) {
    return {
      title: '冬日双子星 · 灵魂共振',
      description: `${guestName} 与 ${hostName} 的心意几乎同频！你们对这个冬夜的期待惊人地一致，这棵树上满载着双倍闪耀的金色星光。`,
    }
  }
  if (percent >= 55) {
    return {
      title: '星光交织 · 默契同行',
      description: `${guestName} 和 ${hostName} 有着恰到好处的默契，既有相似的温暖底色，又各自带着一点点独特的惊喜。`,
    }
  }
  if (percent >= 30) {
    return {
      title: '奇妙反差 · 互补星河',
      description: `虽然 ${guestName} 和 ${hostName} 偏爱着不同的冬日风景，但正因为这份互补，才让这棵共同圣诞树挂满了双色星光！`,
    }
  }
  return {
    title: '平行宇宙的圣诞奇遇',
    description: `${guestName} 与 ${hostName} 就像是雪夜里两条截然不同却同样迷人的轨迹——因为这棵树，你们的世界在此刻温柔交汇。`,
  }
}

export function buildResonanceResult(
  hostName: string,
  guestName: string,
  hostAnswers: Record<string, string>,
  guestAnswers: Record<string, string>,
  questions: QuizQuestion[],
): ResonanceResult {
  const hostTree = generateTreeAppearance(hostAnswers, questions)
  const guestTree = generateTreeAppearance(guestAnswers, questions, hostAnswers)

  let matchedCount = 0
  for (const q of questions) {
    if (hostAnswers[q.id] && hostAnswers[q.id] === guestAnswers[q.id]) {
      matchedCount += 1
    }
  }

  const totalCount = questions.length
  // 基础分 + 维度余弦倾向加权，避免即使选项没完全重合时显得太低
  const exactRatio = totalCount > 0 ? matchedCount / totalCount : 0
  const hostScores = calculateTraitScores(hostAnswers, questions)
  const guestScores = calculateTraitScores(guestAnswers, questions)

  let dot = 0
  let normA = 0
  let normB = 0
  for (const trait of TRAIT_ORDER) {
    dot += hostScores[trait] * guestScores[trait]
    normA += hostScores[trait] ** 2
    normB += guestScores[trait] ** 2
  }
  const traitCosine = normA > 0 && normB > 0 ? dot / (Math.sqrt(normA) * Math.sqrt(normB)) : 0
  const similarityPercent = Math.min(99, Math.max(25, Math.round((exactRatio * 0.65 + traitCosine * 0.35) * 100)))

  // 融合树：保留一方的树形与另一方的配色/氛围，将一致选择转为金色共鸣挂件
  const mergedTree: TreeAppearance = {
    shape: guestTree.shape,
    palette: similarityPercent >= 65 ? hostTree.palette : guestTree.palette,
    base: hostTree.base,
    topper: similarityPercent >= 50 ? 'star' : guestTree.topper,
    lights: hostTree.lights === guestTree.lights ? hostTree.lights : 'warm-amber',
    ornamentTheme: guestTree.ornamentTheme,
    skyTheme: hostTree.skyTheme,
    dominantTrait: guestTree.dominantTrait,
    isMerged: true,
    resonanceCount: matchedCount,
    answerOrbs: guestTree.answerOrbs,
  }

  const { title, description } = getResonanceCopy(similarityPercent, hostName, guestName)

  return {
    similarityPercent,
    title,
    description,
    matchedCount,
    totalCount,
    hostTree,
    guestTree,
    mergedTree,
  }
}

export function findEasterEgg(
  guestName: string,
  toParam: string | null,
  easterEggs: EasterEgg[],
): EasterEgg | null {
  const normalizedTo = toParam?.trim().toLowerCase()
  const normalizedName = guestName.trim().toLowerCase()

  if (normalizedTo) {
    const byParam = easterEggs.find(
      (egg) => egg.key.toLowerCase() === normalizedTo || egg.displayName.toLowerCase() === normalizedTo,
    )
    if (byParam) return byParam
  }

  if (normalizedName) {
    const byName = easterEggs.find(
      (egg) => egg.key.toLowerCase() === normalizedName || egg.displayName.toLowerCase() === normalizedName,
    )
    if (byName) return byName
  }

  return null
}

interface SharePayload {
  n: string
  a: string[]
}

export function encodeShareState(guestName: string, answers: Record<string, string>, questions: QuizQuestion[]): string {
  const payload: SharePayload = {
    n: guestName,
    a: questions.map((q) => answers[q.id] ?? ''),
  }
  const json = JSON.stringify(payload)
  const bytes = new TextEncoder().encode(json)
  let binary = ''
  bytes.forEach((b) => {
    binary += String.fromCharCode(b)
  })
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeShareState(
  token: string,
  questions: QuizQuestion[],
): { guestName: string; answers: Record<string, string> } | null {
  try {
    const base64 = token.replace(/-/g, '+').replace(/_/g, '/')
    const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4))
    const binary = atob(base64 + pad)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    const json = new TextDecoder().decode(bytes)
    const parsed = JSON.parse(json) as SharePayload
    if (!parsed.n || !Array.isArray(parsed.a)) return null

    const answers: Record<string, string> = {}
    questions.forEach((q, idx) => {
      if (parsed.a[idx]) {
        answers[q.id] = parsed.a[idx]
      }
    })

    return { guestName: parsed.n, answers }
  } catch {
    return null
  }
}
