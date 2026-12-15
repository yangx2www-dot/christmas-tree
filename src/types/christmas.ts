export type TreeTrait = 'warmth' | 'dreamy' | 'classic' | 'playful'

export type TreePalette = 'forest-emerald' | 'frost-silver' | 'caramel-gold' | 'aurora-rose'

export type StarStyle = 'classic-5pt' | 'bethlehem-8pt'

export type SnowIntensity = 'gentle' | 'blizzard'

export type WishDisplayStyle = 'medallion' | 'orb'

export interface SharedWish {
  id: string
  guestName: string
  wish: string
  palette: TreePalette
  ornamentKind: OrnamentKind
  ornamentName: string
  color: string
  likes: number
  createdAt: number
  isOwn?: boolean
  isSeed?: boolean
}

/**
 * 24 个与 6 层 × 4 选项严格一一对应的专属挂件类型
 */
export type OrnamentKind =
  // 第一层：夜空底色
  | 'amber-lantern'      // 焦糖暖灯笼
  | 'aurora-crystal'     // 冰川极光水晶
  | 'pine-bell'          // 松林红金铃铛
  | 'frosting-bauble'    // 晚霞糖霜彩球
  // 第二层：圣诞集市
  | 'cocoa-mug'          // 棉花糖热可可杯
  | 'music-box'          // 旋转木质八音盒
  | 'carol-wreath'       // 颂歌冬青花环
  | 'candy-cane'         // 红白拐杖糖
  // 第三层：床头长袜
  | 'knit-stocking'      // 暖绒圣诞袜
  | 'snow-ticket'        // 雪国列车车票
  | 'wax-letter'         // 金色火漆手写信
  | 'mystery-box'        // 圣诞惊喜盲盒
  // 第四层：平安夜微光
  | 'hearth-pinecone'    // 暖金松果灯
  | 'ice-starlight'      // 树梢星芒冰灯
  | 'twin-bells'         // 并肩双生铃铛
  | 'secret-prism'       // 棱镜万花筒球
  // 第五层：雪夜定格
  | 'party-clink'        // 欢聚干杯挂坠
  | 'snow-globe'         // 落雪水晶球
  | 'fireplace-candles'  // 炉火双烛台
  | 'reindeer-antlers'   // 俏皮鹿角发箍
  // 第六层：新年能量星
  | 'peace-star'         // 松弛安眠金星
  | 'compass-star'       // 旷野指南针星
  | 'reunion-bow'        // 热烈红金蝴蝶结
  | 'clover-magic-star'  // 奇遇四叶魔法星

export interface ClimbOption {
  id: string
  text: string
  psychologyHint: string
  ornamentName: string
  ornamentKind: OrnamentKind
  color: string
  weights: Partial<Record<TreeTrait, number>>
  paletteOverride?: TreePalette
}

export interface ClimbLayerQuestion {
  id: string
  layerNumber: number
  layerTitle: string
  question: string
  subtitle?: string
  options: ClimbOption[]
}

export interface EasterEgg {
  key: string
  displayName: string
  badge: string
  secretMessage: string
}

export interface PlacedOrnament {
  layerNumber: number
  questionId: string
  optionId: string
  ornamentName: string
  ornamentKind: OrnamentKind
  color: string
  psychologyHint: string
  matchedHost: boolean
}

export type GingerbreadAccessory = 'none' | 'santa-hat' | 'cocoa' | 'bell'

export interface GingerbreadStyle {
  bodyColor: string
  icingColor: string
  scarfColor: string
  cheekColor: string
  accessory?: GingerbreadAccessory
}

export interface ClimbResult {
  palette: TreePalette
  dominantTrait: TreeTrait
  personalityTitle: string
  personalitySummary: string
  matchedCount: number
  totalCount: number
  ornaments: PlacedOrnament[]
  hostGingerbread: GingerbreadStyle
  guestGingerbread: GingerbreadStyle
}

export interface ChristmasSiteConfig {
  hostName: string
  welcomeTitle: string
  welcomeLetter: string
  hostWish: string
  defaultGiftMessage: string
  bgmUrl: string
  hostAnswers: Record<string, string>
  layers: ClimbLayerQuestion[]
  easterEggs: EasterEgg[]
}
