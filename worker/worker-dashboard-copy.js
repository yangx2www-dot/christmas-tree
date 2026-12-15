/**
 * 🎄 圣诞星光树 · Cloudflare Dashboard 浏览器直接粘贴版 (纯 JS，零类型语法)
 * 绑定要求：
 * - KV Namespace Binding: WISHES_KV
 * - 环境变量 (可选): ADMIN_SECRET
 */

const WISHES_LIST_KEY = 'shared_wishes_v1'
const MAX_STORED_WISHES = 55

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Secret',
  'Access-Control-Max-Age': '86400',
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
    },
  })
}

async function readWishes(kv) {
  const raw = await kv.get(WISHES_LIST_KEY)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS })
    }

    const url = new URL(request.url)
    const path = url.pathname.replace(/\/+$/, '')

    if (request.method === 'GET' && path === '/api/wishes') {
      const wishes = await readWishes(env.WISHES_KV)
      return jsonResponse({ wishes: wishes.slice(0, 48) })
    }

    if (request.method === 'POST' && path === '/api/wishes') {
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
      const rateKey = `rate:${ip}`
      const recentCount = Number((await env.WISHES_KV.get(rateKey)) || '0')
      if (recentCount >= 5) {
        return jsonResponse({ error: '许愿太频繁啦，稍等片刻再挂星吧~' }, 429)
      }

      let payload
      try {
        payload = await request.json()
      } catch {
        return jsonResponse({ error: 'Invalid JSON' }, 400)
      }

      const guestName = String(payload.guestName ?? '').trim().slice(0, 16)
      const wish = String(payload.wish ?? '').trim().slice(0, 80)
      if (!guestName || !wish) {
        return jsonResponse({ error: '昵称和愿望不能为空' }, 400)
      }

      const newWish = {
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        guestName,
        wish,
        palette: String(payload.palette || 'frost-silver').slice(0, 24),
        ornamentKind: String(payload.ornamentKind || 'peace-star').slice(0, 32),
        ornamentName: String(payload.ornamentName || '圣诞愿望星').slice(0, 24),
        color: /^#[0-9a-fA-F]{6}$/.test(String(payload.color || ''))
          ? String(payload.color)
          : '#fde68a',
        likes: 1,
        createdAt: Date.now(),
      }

      const list = await readWishes(env.WISHES_KV)
      const updated = [newWish, ...list].slice(0, MAX_STORED_WISHES)
      await env.WISHES_KV.put(WISHES_LIST_KEY, JSON.stringify(updated))
      await env.WISHES_KV.put(rateKey, String(recentCount + 1), { expirationTtl: 600 })

      return jsonResponse({ wish: newWish }, 201)
    }

    const likeMatch = path.match(/^\/api\/wishes\/([^/]+)\/like$/)
    if (request.method === 'POST' && likeMatch) {
      const targetId = decodeURIComponent(likeMatch[1])
      const list = await readWishes(env.WISHES_KV)
      let nextLikes = null
      const updated = list.map((item) => {
        if (item.id === targetId) {
          nextLikes = (item.likes || 0) + 1
          return { ...item, likes: nextLikes }
        }
        return item
      })

      if (nextLikes === null) {
        return jsonResponse({ error: 'Wish not found' }, 404)
      }

      await env.WISHES_KV.put(WISHES_LIST_KEY, JSON.stringify(updated))
      return jsonResponse({ id: targetId, likes: nextLikes })
    }

    const delMatch = path.match(/^\/api\/wishes\/([^/]+)$/)
    if (request.method === 'DELETE' && delMatch) {
      const providedSecret = request.headers.get('X-Admin-Secret') || ''
      if (!env.ADMIN_SECRET || providedSecret !== env.ADMIN_SECRET) {
        return jsonResponse({ error: 'Unauthorized' }, 401)
      }
      const targetId = decodeURIComponent(delMatch[1])
      const list = await readWishes(env.WISHES_KV)
      const filtered = list.filter((item) => item.id !== targetId)
      await env.WISHES_KV.put(WISHES_LIST_KEY, JSON.stringify(filtered))
      return jsonResponse({ deleted: targetId })
    }

    return jsonResponse({ ok: true, service: 'christmas-tree-wishes' })
  },
}
