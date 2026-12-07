import { useEffect, useState } from 'react'
import MangaCard from '../components/MangaCard'
import { getGenres, getRatings, searchManga } from '../mangadex/api'

const TYPES = [
  { value: '', label: 'All' },
  { value: 'manga', label: 'Manga' },
  { value: 'manhwa', label: 'Manhwa' },
  { value: 'manhua', label: 'Manhua' },
]

export default function Home() {
  const [input, setInput] = useState('')
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const [genre, setGenre] = useState('')
  const [sort, setSort] = useState('popular')
  const [genres, setGenres] = useState([])
  const [items, setItems] = useState([])
  const [ratings, setRatings] = useState({})
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load(offset) {
    setLoading(true)
    setError('')
    try {
      const result = await searchManga({ title: query, offset, type, genre, sort })
      setItems((old) => (offset ? [...old, ...result.items] : result.items))
      setTotal(result.total)
      // Ratings come in a second call. If it fails, the cards just show no rating.
      getRatings(result.items.map((m) => m.id)).then((r) => setRatings((old) => ({ ...old, ...r }))).catch(() => {})
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Load the genre list once. If it fails, the app still works without the filter.
  useEffect(() => {
    getGenres().then(setGenres).catch(() => {})
  }, [])

  // Start from the first page whenever a search or filter changes.
  useEffect(() => {
    load(0)
  }, [query, type, genre, sort])

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-display text-2xl font-black text-white">ONE UNIVERSE-ENDLESS ADVENTURES</h1>
      <p className="mt-1 text-violet-200/80">EXPLORE MANGA->MANHWA->MANHUA — YOUR NEXT OBSESSION AWAITS.</p>

      <form onSubmit={(e) => { e.preventDefault(); setQuery(input.trim()) }} className="mt-6 flex gap-3">
        <input className="neon-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Search by title" aria-label="Search comics by title" />
        <button type="submit" className="btn-neon">Search</button>
      </form>

      <div className="my-5 flex flex-wrap items-center gap-3">
        {TYPES.map((t) => (
          <button
            key={t.value}
            onClick={() => setType(t.value)}
            aria-pressed={type === t.value}
            className={`rounded-full border px-4 py-1.5 font-semibold transition ${
              type === t.value ? 'border-neon-pink bg-neon-pink/20 text-white shadow-pink' : 'border-edge text-violet-200 hover:border-neon-cyan'
            }`}
          >
            {t.label}
          </button>
        ))}
        <select value={genre} onChange={(e) => setGenre(e.target.value)} className="neon-input !w-auto" aria-label="Genre">
          <option value="">All genres</option>
          {genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="neon-input !w-auto" aria-label="Sort by" disabled={Boolean(query)}>
          <option value="popular">Most popular</option>
          <option value="latest">Newest chapters</option>
        </select>
      </div>

      {error && <p role="alert" className="mb-4 text-neon-pink">{error}</p>}
      {!loading && !error && items.length === 0 && <p className="text-violet-200/80">No comics found. Try another title or filter.</p>}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {items.map((manga) => <MangaCard key={manga.id} manga={manga} stats={ratings[manga.id]} />)}
      </div>

      {loading && <p className="mt-6 text-violet-200/80">Loading...</p>}
      {!loading && items.length < total && (
        <button onClick={() => load(items.length)} className="btn-ghost mt-6">Load more</button>
      )}
    </main>
  )
}
