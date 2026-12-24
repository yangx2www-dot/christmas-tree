import type { OrnamentKind, SharedWish, TreePalette } from '../types/christmas'

const API_BASE = (import.meta.env.VITE_WISH_API_URL as string | undefined)?.replace(/\/+$/, '') || ''
const LOCAL_WISHES_KEY = 'christmas_tree_shared_wishes_v1'
const LIKED_IDS_KEY = 'christmas_tree_liked_wishes_v1'
const REQUEST_TIMEOUT_MS = 3500

/**
 * 初始星光种子（当尚未部署云端 Worker 或树上愿望较少时，保证 3D 圣诞树周身始终有星光可点亮互动）
 */
const SEED_WISHES: SharedWish[] = [
  {
    id: 'seed-yang',
    guestName: 'Yang',
    wish: '愿明年我们都少走些弯路，天冷时有热汤喝，想见的人坐几站车就能见到。',
    palette: 'frost-silver',
    ornamentKind: 'compass-star',
    ornamentName: '旷野指南针星',
    color: '#fde68a',
    likes: 12,
    createdAt: Date.UTC(2026, 11, 15, 8, 0, 0),
    isSeed: true,
  },
  {
    id: 'seed-cocoa',
    guestName: '热可可星人',
    wish: '愿这个冬天的每一次晚归，都有暖灯、热饮和好消息在等你。',
    palette: 'caramel-gold',
    ornamentKind: 'cocoa-mug',
    ornamentName: '棉花糖热可可杯',
    color: '#fbbf24',
    likes: 7,
    createdAt: Date.UTC(2026, 11, 15, 9, 30, 0),
    isSeed: true,
  },
  {
    id: 'seed-aurora',
    guestName: '极光漫游者',
    wish: '明年想去看一场真正的大雪和极光，把没去过的地方都走一遍！',
    palette: 'frost-silver',
    ornamentKind: 'aurora-crystal',
    ornamentName: '冰川极光水晶',
    color: '#7dd3fc',
    likes: 9,
    createdAt: Date.UTC(2026, 11, 15, 11, 10, 0),
    isSeed: true,
  },
  {
    id: 'seed-candy',
    guestName: '糖霜小鹿',
    wish: '新的一年暴富暴美，烦恼清零，每天睡到自然醒！',
    palette: 'aurora-rose',
    ornamentKind: 'frosting-bauble',
    ornamentName: '晚霞糖霜彩球',
    color: '#f472b6',
    likes: 6,
    createdAt: Date.UTC(2026, 11, 15, 13, 20, 0),
    isSeed: true,
  },
  {
    id: 'seed-pine',
    guestName: '松林守夜人',
    wish: '家人朋友都平平安安、身体健康，就是最好的圣诞礼物。',
    palette: 'forest-emerald',
    ornamentKind: 'pine-bell',
    ornamentName: '松林红金铃铛',
    color: '#34d399',
    likes: 8,
    createdAt: Date.UTC(2026, 11, 15, 14, 45, 0),
    isSeed: true,
  },
]

function readLocalWishes(): SharedWish[] {
  try {
    const raw = localStorage.getItem(LOCAL_WISHES_KEY)
    if (!raw) return [...SEED_WISHES]
    const parsed = JSON.parse(raw) as SharedWish[]
    if (!Array.isArray(parsed) || parsed.length === 0) return [...SEED_WISHES]
    return parsed
  } catch {
    return [...SEED_WISHES]
  }
}

function writeLocalWishes(list: SharedWish[]) {
  try {
    localStorage.setItem(LOCAL_WISHES_KEY, JSON.stringify(list.slice(0, 50)))
  } catch {
    // 忽略无痕模式或存储空间不足错误
  }
}

export function getLikedWishIds(): Set<string> {
  try {
    const raw = localStorage.getItem(LIKED_IDS_KEY)
    if (!raw) return new Set()
    const arr = JSON.parse(raw) as string[]
    return new Set(Array.isArray(arr) ? arr : [])
  } catch {
    return new Set()
  }
}

function saveLikedWishIds(ids: Set<string>) {
  try {
    localStorage.setItem(LIKED_IDS_KEY, JSON.stringify([...ids]))
  } catch {
    // ignore
  }
}

export function getAdminSecretFromUrl(): string | null {
  if (typeof window === 'undefined') return null
  const secret = new URLSearchParams(window.location.search).get('admin')?.trim()
  return secret || null
}

async function fetchWithTimeout(input: string, init?: RequestInit): Promise<Response> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    return await fetch(input, { ...init, signal: controller.signal })
  } finally {
    window.clearTimeout(timer)
  }
}

export function hasCloudBackend(): boolean {
  return Boolean(API_BASE)
}

export async function fetchSharedWishes(): Promise<{
  wishes: SharedWish[]
  mode: 'cloud' | 'local'
}> {
  if (API_BASE) {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/api/wishes`)
      if (res.ok) {
        const data = (await res.json()) as { wishes?: SharedWish[] }
        const remote = Array.isArray(data.wishes) ? data.wishes : []
        // 如果云端刚开始还没有愿望，补上种子星光让圣诞树不冷清
        const combined = remote.length >= 3 ? remote : [...remote, ...SEED_WISHES.slice(0, 5 - remote.length)]
        return { wishes: combined.slice(0, 48), mode: 'cloud' }
      }
    } catch {
      // 网络超时或异常时静默降级，保证微信端永不白屏
    }
  }
  return { wishes: readLocalWishes(), mode: 'local' }
}

export interface SubmitWishInput {
  guestName: string
  wish: string
  palette: TreePalette
  ornamentKind: OrnamentKind
  ornamentName: string
  color: string
}

export async function submitSharedWish(input: SubmitWishInput): Promise<{
  wish: SharedWish
  mode: 'cloud' | 'local'
}> {
  const fallbackWish: SharedWish = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    guestName: input.guestName.trim().slice(0, 16),
    wish: input.wish.trim().slice(0, 80),
    palette: input.palette,
    ornamentKind: input.ornamentKind,
    ornamentName: input.ornamentName,
    color: input.color,
    likes: 1,
    createdAt: Date.now(),
    isOwn: true,
  }

  if (API_BASE) {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/api/wishes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      if (res.ok) {
        const data = (await res.json()) as { wish?: SharedWish }
        if (data.wish) {
          return { wish: { ...data.wish, isOwn: true }, mode: 'cloud' }
        }
      }
    } catch {
      // 降级本地保存
    }
  }

  const localList = readLocalWishes()
  writeLocalWishes([fallbackWish, ...localList])
  return { wish: fallbackWish, mode: 'local' }
}

export async function likeSharedWish(id: string): Promise<{ likes: number | null; alreadyLiked: boolean }> {
  const liked = getLikedWishIds()
  if (liked.has(id)) {
    return { likes: null, alreadyLiked: true }
  }

  liked.add(id)
  saveLikedWishIds(liked)

  if (API_BASE && !id.startsWith('seed-') && !id.startsWith('local-')) {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/api/wishes/${encodeURIComponent(id)}/like`, {
        method: 'POST',
      })
      if (res.ok) {
        const data = (await res.json()) as { likes?: number }
        if (typeof data.likes === 'number') {
          return { likes: data.likes, alreadyLiked: false }
        }
      }
    } catch {
      // 乐观更新兜底
    }
  }

  const localList = readLocalWishes()
  let nextLikes: number | null = null
  const updated = localList.map((item) => {
    if (item.id === id) {
      nextLikes = (item.likes || 0) + 1
      return { ...item, likes: nextLikes }
    }
    return item
  })
  writeLocalWishes(updated)
  return { likes: nextLikes, alreadyLiked: false }
}

export async function deleteSharedWish(id: string, adminSecret: string): Promise<boolean> {
  if (API_BASE && !id.startsWith('seed-') && !id.startsWith('local-')) {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/api/wishes/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 'X-Admin-Secret': adminSecret },
      })
      return res.ok
    } catch {
      return false
    }
  }

  const localList = readLocalWishes().filter((item) => item.id !== id)
  writeLocalWishes(localList)
  return true
}

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000))
  if (diffSec < 60) return '刚刚点亮'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin} 分钟前`
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return `${diffHour} 小时前`
  const diffDay = Math.floor(diffHour / 24)
  return `${diffDay} 天前`
}
