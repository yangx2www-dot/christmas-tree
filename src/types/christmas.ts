export type TreeTrait = 'warmth' | 'dreamy' | 'classic' | 'playful'

export type TreeShape = 'classic-pine' | 'layered-cartoon' | 'slender-fir' | 'fluffy-cedar'

export type TreePalette = 'forest-emerald' | 'frost-silver' | 'caramel-gold' | 'aurora-rose'

export type TreeBase = 'wood-stump' | 'gift-pile' | 'cozy-pot' | 'snow-mound'

export type TreeTopper = 'star' | 'bow' | 'angel' | 'moon'

export type LightStyle = 'warm-amber' | 'multicolor' | 'ice-blue' | 'rose-gold'

export type OrnamentTheme = 'classic-bells' | 'gingerbread-cocoa' | 'celestial-stars' | 'cozy-knits'

export type SkyTheme = 'aurora-night' | 'cabin-warmth' | 'silent-midnight' | 'pink-twilight'

export interface QuizOption {
  id: string
  text: string
  /** 短标签，用于在树上或结果摘要展示 */
  tag: string
  /** 答题时飞上树的光球主色 */
  orbColor: string
  /** 心理测试维度权重：不同选择累加倾向分，共同决定圣诞树的本体与气质 */
  weights: Partial<Record<TreeTrait, number>>
}

export interface QuizQuestion {
  id: string
  question: string
  subtitle?: string
  options: QuizOption[]
}

export interface EasterEgg {
  /** 匹配的昵称（不区分大小写）或 URL 参数 ?to=key */
  key: string
  displayName: string
  badge: string
  secretMessage: string
}

export interface TreeAppearance {
  shape: TreeShape
  palette: TreePalette
  base: TreeBase
  topper: TreeTopper
  lights: LightStyle
  ornamentTheme: OrnamentTheme
  skyTheme: SkyTheme
  dominantTrait: TreeTrait
  /** 是否为融合后的共同树 */
  isMerged?: boolean
  /** 共同树上与主人产生共鸣的金色挂件数量（0 ~ questions.length） */
  resonanceCount?: number
  /** 每道题对应的双色光球记录，用于在树上点亮专属纪念光点 */
  answerOrbs?: Array<{
    questionId: string
    matched: boolean
    guestColor: string
    hostColor: string
    tag: string
  }>
}

export interface ResonanceResult {
  similarityPercent: number
  title: string
  description: string
  matchedCount: number
  totalCount: number
  hostTree: TreeAppearance
  guestTree: TreeAppearance
  mergedTree: TreeAppearance
}

export interface ChristmasSiteConfig {
  hostName: string
  welcomeTitle: string
  welcomeLetter: string
  /** 主人自己的预设答案（按 questions 顺序对应 option.id） */
  hostAnswers: Record<string, string>
  defaultGiftMessage: string
  bgmUrl: string
  questions: QuizQuestion[]
  easterEggs: EasterEgg[]
}
