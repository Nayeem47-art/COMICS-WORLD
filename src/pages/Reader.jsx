import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { chapterLabel, getAllChapters, getChapterPages } from '../mangadex/api'

export default function Reader() {
  const { mangaId, chapterId } = useParams()
  const navigate = useNavigate()
  const [chapters, setChapters] = useState([])
  const [pages, setPages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [failedImages, setFailedImages] = useState(0)
  const [attempt, setAttempt] = useState(0) // changes to ask MangaDex for another image server

  useEffect(() => {
    getAllChapters(mangaId).then(setChapters).catch(() => {})
  }, [mangaId])

  useEffect(() => {
    setLoading(true)
    setError('')
    setFailedImages(0)
    getChapterPages(chapterId)
      .then(setPages)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [chapterId, attempt])

  // Go to the top when a new chapter opens.
  useEffect(() => { window.scrollTo(0, 0) }, [chapterId])

  const index = chapters.findIndex((c) => c.id === chapterId)
  const prev = index > 0 ? chapters[index - 1] : null
  const next = index !== -1 && index < chapters.length - 1 ? chapters[index + 1] : null
  const goTo = (c) => navigate(`/read/${mangaId}/${c.id}`)

  const controls = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link to={`/manga/${mangaId}`} className="btn-ghost">All chapters</Link>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => prev && goTo(prev)} disabled={!prev} className="btn-ghost disabled:opacity-40">Previous</button>
        {chapters.length > 0 && (
          <select value={chapterId} onChange={(e) => navigate(`/read/${mangaId}/${e.target.value}`)} className="neon-input !w-auto max-w-[12rem]" aria-label="Choose chapter">
            {chapters.map((c) => <option key={c.id} value={c.id}>{chapterLabel(c)}</option>)}
          </select>
        )}
        <button onClick={() => next && goTo(next)} disabled={!next} className="btn-neon disabled:opacity-40">Next</button>
      </div>
    </div>
  )

  return (
    <main className="mx-auto max-w-3xl px-2 py-6 sm:px-4">
      {controls}
      {loading && <p className="mt-6 text-violet-200/80">Loading pages...</p>}
      {error && <p role="alert" className="mt-6 text-neon-pink">{error}</p>}
      {(failedImages > 0 || error) && (
        <button onClick={() => setAttempt((n) => n + 1)} className="btn-ghost mt-4">
          Pages not loading? Try another server
        </button>
      )}
      <div className="my-6 flex flex-col items-center gap-1">
        {pages.map((src, i) => (
          <img
            key={`${attempt}-${src}`}
            src={src}
            alt={`Page ${i + 1}`}
            className="w-full"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailedImages((n) => n + 1)}
          />
        ))}
      </div>
      {!loading && pages.length > 0 && controls}
    </main>
  )
}
