import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  chapterLabel, getAllChapters, getManga, getRatings, mangaAuthors, mangaCover, mangaDescription, mangaTitle, mangaType,
} from '../mangadex/api'

export default function MangaDetail() {
  const { id } = useParams()
  const [manga, setManga] = useState(null)
  const [chapters, setChapters] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getRatings([id]).then((r) => setStats(r[id] || null)).catch(() => {})
  }, [id])

  useEffect(() => {
    setLoading(true)
    setError('')
    Promise.all([getManga(id), getAllChapters(id)])
      .then(([m, list]) => { setManga(m); setChapters(list) })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  if (error) return <p role="alert" className="p-10 text-center text-neon-pink">{error}</p>
  if (loading || !manga) return <p className="p-10 text-center text-violet-200/80">Loading all chapters...</p>

  const title = mangaTitle(manga)
  const cover = mangaCover(manga)
  const first = chapters[0]
  const last = chapters[chapters.length - 1]

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link to="/" className="text-neon-cyan hover:underline">Back to browse</Link>
      <div className="mt-4 flex flex-col gap-6 sm:flex-row">
        <div className="w-44 shrink-0 overflow-hidden rounded-2xl border border-edge shadow-violet">
          {cover && <img src={cover} alt={`Cover of ${title}`} className="w-full" referrerPolicy="no-referrer" />}
        </div>
        <div>
          <h1 className="font-display text-2xl font-black text-white">{title}</h1>
          <p className="mt-1 text-neon-cyan">{mangaType(manga)}</p>
          {mangaAuthors(manga) && <p className="mt-1 text-violet-100">Created by {mangaAuthors(manga)}</p>}
          {stats?.rating && (
            <p className="mt-1 font-semibold text-yellow-300">
              ★ {stats.rating.toFixed(2)} / 10
              <span className="ml-2 font-normal text-violet-200/70">{stats.follows.toLocaleString()} follows</span>
            </p>
          )}
          <p className="mt-3 whitespace-pre-line text-violet-100/90">{mangaDescription(manga).slice(0, 700)}</p>
          {first && (
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to={`/read/${id}/${first.id}`} className="btn-neon">Start reading</Link>
              {last.id !== first.id && (
                <Link to={`/read/${id}/${last.id}`} className="btn-ghost">Latest chapter</Link>
              )}
            </div>
          )}
        </div>
      </div>

      <h2 className="mb-3 mt-8 font-display text-lg font-bold text-white">
        Chapters ({chapters.length})
      </h2>
      {chapters.length === 0 ? (
        <p className="text-violet-200/80">No chapters can be read here for this title.</p>
      ) : (
        <ul className="grid max-h-[32rem] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
          {chapters.map((c) => (
            <li key={c.id}>
              <Link to={`/read/${id}/${c.id}`} className="neon-card block truncate px-4 py-2.5 transition hover:border-neon-cyan">
                {chapterLabel(c)}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
