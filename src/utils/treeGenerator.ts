import { PERSONALITY_COPY_EN } from '../i18n/translations'
import type { Language } from '../i18n/translations'
import type {
  ClimbLayerQuestion,
  ClimbResult,
  EasterEgg,
  GingerbreadStyle,
  PlacedOrnament,
  TreePalette,
  TreeTrait,
} from '../types/christmas'

const TRAIT_ORDER: TreeTrait[] = ['warmth', 'dreamy', 'classic', 'playful']

const PALETTE_BY_TRAIT: Record<TreeTrait, TreePalette> = {
  warmth: 'caramel-gold',
  dreamy: 'frost-silver',
  classic: 'forest-emerald',
  playful: 'aurora-rose',
}

/** 根据性格主倾向为姜饼人自动换色（饼干底色 + 糖霜勾边 + 围巾配色） */
export const GINGERBREAD_BY_TRAIT: Record<TreeTrait, GingerbreadStyle> = {
  warmth: {
    bodyColor: '#c67d3b',
    icingColor: '#fef3c7',
    scarfColor: '#ef4444',
    cheekColor: '#fb7185',
  },
  dreamy: {
    bodyColor: '#8b5e3c',
    icingColor: '#bae6fd',
    scarfColor: '#38bdf8',
    cheekColor: '#f472b6',
  },
  classic: {
    bodyColor: '#b45309',
    icingColor: '#ffffff',
    scarfColor: '#10b981',
    cheekColor: '#fda4af',
  },
  playful: {
    bodyColor: '#d97757',
    icingColor: '#fbcfe8',
    scarfColor: '#a855f7',
    cheekColor: '#fb7185',
  },
}

const PERSONALITY_COPY: Record<TreeTrait, { title: string; summary: string }> = {
  warmth: {
    title: '炉火暖阳型 · 温柔的冬日光源',
    summary: '你的心里装着一家永远亮着暖灯的小屋，总能用踏实的陪伴和细碎的善意，把身边的冬天烘得暖融融的。',
  },
  dreamy: {
    title: '极光星夜型 · 自由的雪国旅人',
    summary: '你有着通透而浪漫的内心世界，喜欢保留一点安静的想象空间，在漫天风雪里也能听见星光落下的声音。',
  },
  classic: {
    title: '松林常青型 · 珍重记忆的守护者',
    summary: '你重情重义、珍惜每一段长久的陪伴。对你来说，最动人的圣诞魔法不是奇迹，而是重要的人一直都在身旁。',
  },
  playful: {
    title: '糖霜童话型 · 发光的惊喜制造机',
    summary: '你心里永远住着对世界充满好奇的小孩，总能把平淡的日常过出奇思妙想，有你在的冬天永远不会无聊。',
  },
}

export function calculateTraitScores(
  answers: Record<string, string>,
  layers: ClimbLayerQuestion[],
): Record<TreeTrait, number> {
  const scores: Record<TreeTrait, number> = {
    warmth: 0,
    dreamy: 0,
    classic: 0,
    playful: 0,
  }

  for (const layer of layers) {
    const selectedId = answers[layer.id]
    const option = layer.options.find((opt) => opt.id === selectedId)
    if (!option) continue

    for (const trait of TRAIT_ORDER) {
      scores[trait] += option.weights[trait] ?? 0
    }
  }

  return scores
}

export function getDominantTrait(scores: Record<TreeTrait, number>): TreeTrait {
  return [...TRAIT_ORDER].sort((a, b) => scores[b] - scores[a])[0] ?? 'warmth'
}

export function buildClimbResult(
  hostAnswers: Record<string, string>,
  guestAnswers: Record<string, string>,
  layers: ClimbLayerQuestion[],
  lang: Language = 'zh',
): ClimbResult {
  const guestScores = calculateTraitScores(guestAnswers, layers)
  const hostScores = calculateTraitScores(hostAnswers, layers)
  const guestTrait = getDominantTrait(guestScores)
  const hostTrait = getDominantTrait(hostScores)

  // 第一层选项直接影响树的底色；未选第一层时回退到主性格配色
  const l1Opt = layers[0]?.options.find((o) => o.id === guestAnswers[layers[0].id])
  const palette: TreePalette = l1Opt?.paletteOverride ?? PALETTE_BY_TRAIT[guestTrait]

  let matchedCount = 0
  const ornaments: PlacedOrnament[] = []

  for (const layer of layers) {
    const opt = layer.options.find((o) => o.id === guestAnswers[layer.id])
    if (!opt) continue
    const matchedHost = Boolean(hostAnswers[layer.id] && hostAnswers[layer.id] === opt.id)
    if (matchedHost) matchedCount += 1

    ornaments.push({
      layerNumber: layer.layerNumber,
      questionId: layer.id,
      optionId: opt.id,
      ornamentName: opt.ornamentName,
      ornamentKind: opt.ornamentKind,
      color: opt.color,
      psychologyHint: opt.psychologyHint,
      matchedHost,
    })
  }

  const copy = lang === 'en' ? PERSONALITY_COPY_EN[guestTrait] : PERSONALITY_COPY[guestTrait]

  return {
    palette,
    dominantTrait: guestTrait,
    personalityTitle: copy.title,
    personalitySummary: copy.summary,
    matchedCount,
    totalCount: layers.length,
    ornaments,
    hostGingerbread: GINGERBREAD_BY_TRAIT[hostTrait],
    guestGingerbread: GINGERBREAD_BY_TRAIT[guestTrait],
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
  w?: string
}

export function encodeShareState(
  guestName: string,
  answers: Record<string, string>,
  layers: ClimbLayerQuestion[],
  guestWish?: string,
): string {
  const payload: SharePayload = {
    n: guestName,
    a: layers.map((l) => answers[l.id] ?? ''),
    w: guestWish?.trim() || undefined,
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
  layers: ClimbLayerQuestion[],
): { guestName: string; answers: Record<string, string>; guestWish: string } | null {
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
    layers.forEach((l, idx) => {
      if (parsed.a[idx]) {
        answers[l.id] = parsed.a[idx]
      }
    })

    return { guestName: parsed.n, answers, guestWish: parsed.w ?? '' }
  } catch {
    return null
  }
}
