// All MangaDex API calls live here. Requests go to "/mdx-api" (a proxy, see vite.config.js).
const BASE = '/mdx-api'
const RATINGS = ['safe', 'suggestive'] // we only show safe and suggestive titles

async function get(path, params = {}) {
  const url = new URL(BASE + path, window.location.origin)
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) value.forEach((v) => url.searchParams.append(key, v))
    else if (value !== undefined && value !== '') url.searchParams.set(key, value)
  }
  // Try up to 3 times. Some networks cut a connection now and then.
  let res
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      res = await fetch(url)
    } catch {
      throw new Error('Cannot reach MangaDex. Check your internet and the proxy.')
    }
    if (res.status < 500) break
    await new Promise((resolve) => setTimeout(resolve, 700 * (attempt + 1)))
  }
  if (res.status === 429) throw new Error('Too many requests to MangaDex. Wait a moment and try again.')
  if (!res.ok) throw new Error(`MangaDex is not working right now (error ${res.status}). Try again later.`)
  return res.json()
}

// Images are loaded through our own server too, because some networks block them in the browser.
const proxyImage = (url) => `/mdx-image?url=${encodeURIComponent(url)}`

// ----- helpers to read manga data -----
export function mangaTitle(manga) {
  const t = manga.attributes.title
  return t.en || Object.values(t)[0] || 'Untitled'
}

export function mangaDescription(manga) {
  return manga.attributes.description?.en || ''
}

export function mangaAuthors(manga) {
  const names = manga.relationships
    .filter((r) => (r.type === 'author' || r.type === 'artist') && r.attributes?.name)
    .map((r) => r.attributes.name)
  return [...new Set(names)].join(', ')
}

export function mangaCover(manga, size = 512) {
  const cover = manga.relationships.find((r) => r.type === 'cover_art')
  if (!cover?.attributes?.fileName) return ''
  return proxyImage(`https://uploads.mangadex.org/covers/${manga.id}/${cover.attributes.fileName}.${size}.jpg`)
}

export function mangaType(manga) {
  const lang = manga.attributes.originalLanguage
  if (lang === 'ja') return 'Manga'
  if (lang === 'ko') return 'Manhwa'
  if (lang === 'zh' || lang === 'zh-hk') return 'Manhua'
  return 'Comic'
}

export function chapterLabel(chapter) {
  const { chapter: number, title } = chapter.attributes
  return `${number ? `Chapter ${number}` : 'Oneshot'}${title ? ` - ${title}` : ''}`
}

const TYPE_LANGUAGES = { manga: ['ja'], manhwa: ['ko'], manhua: ['zh', 'zh-hk'] }

// ----- API calls -----
// type: "" (all), "manga", "manhwa" or "manhua". genre: a tag id. sort: "popular" or "latest".
export async function searchManga({ title = '', offset = 0, type = '', genre = '', sort = 'popular' }) {
  const params = {
    limit: 20,
    offset,
    title,
    'includes[]': ['cover_art', 'author', 'artist'],
    'contentRating[]': RATINGS,
    'availableTranslatedLanguage[]': ['en'],
    'hasAvailableChapters': 'true',
  }
  if (type) params['originalLanguage[]'] = TYPE_LANGUAGES[type]
  if (genre) params['includedTags[]'] = [genre]
  if (title) params['order[relevance]'] = 'desc'
  else if (sort === 'latest') params['order[latestUploadedChapter]'] = 'desc'
  else params['order[followedCount]'] = 'desc'
  const json = await get('/manga', params)
  return { items: json.data, total: json.total }
}

// Genre list for the filter, as [{ id, name }].
export async function getGenres() {
  const json = await get('/manga/tag')
  return json.data
    .filter((t) => t.attributes.group === 'genre')
    .map((t) => ({ id: t.id, name: t.attributes.name.en }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export async function getManga(id) {
  const json = await get(`/manga/${id}`, { 'includes[]': ['cover_art', 'author', 'artist'] })
  return json.data
}

// One batch of English chapters that can be read here (some only link to other websites).
async function getChapterBatch(mangaId, offset) {
  const json = await get(`/manga/${mangaId}/feed`, {
    limit: 100,
    offset,
    'translatedLanguage[]': ['en'],
    'contentRating[]': RATINGS,
    'order[chapter]': 'asc',
  })
  const items = json.data.filter((c) => c.attributes.pages > 0 && !c.attributes.externalUrl)
  return { items, nextOffset: offset + json.data.length, total: json.total }
}

// ALL readable English chapters of a comic, in order. Saved in memory so we do not ask twice.
const chapterCache = new Map()
export async function getAllChapters(mangaId) {
  if (chapterCache.has(mangaId)) return chapterCache.get(mangaId)
  let all = []
  let offset = 0
  let total = Infinity
  for (let i = 0; i < 10 && offset < total; i++) { // up to 1000 chapters
    const batch = await getChapterBatch(mangaId, offset)
    all = all.concat(batch.items)
    offset = batch.nextOffset
    total = batch.total
  }
  const seen = new Set() // several groups can upload the same chapter, keep the first
  const chapters = all.filter((c) => {
    const key = c.attributes.chapter ?? c.id
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  chapterCache.set(mangaId, chapters)
  return chapters
}

// Returns a list of page image links for one chapter.
// Calling this again gives another image server, so it is also the "retry".
export async function getChapterPages(chapterId) {
  const json = await get(`/at-home/server/${chapterId}`)
  const { hash, data } = json.chapter
  return data.map((file) => proxyImage(`${json.baseUrl}/data/${hash}/${file}`))
}

// Rating (out of 10) and follower count for a list of comics: { [id]: { rating, follows } }
export async function getRatings(ids) {
  if (ids.length === 0) return {}
  const json = await get('/statistics/manga', { 'manga[]': ids })
  const result = {}
  for (const [id, stat] of Object.entries(json.statistics || {})) {
    const value = stat.rating?.average || stat.rating?.bayesian
    result[id] = { rating: value ? Number(value) : null, follows: stat.follows ?? 0 }
  }
  return result
}
