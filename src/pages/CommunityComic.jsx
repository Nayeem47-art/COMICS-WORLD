import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getComic } from '../firestore/comics'

export default function CommunityComic() {
  const { comicId } = useParams()
  const [comic, setComic] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getComic(comicId)
      .then(setComic)
      .catch(() => setError('Could not load this comic.'))
      .finally(() => setLoading(false))
  }, [comicId])

  if (loading) return <p className="p-10 text-center text-violet-200/80">Loading...</p>
  if (error) return <p role="alert" className="p-10 text-center text-neon-pink">{error}</p>
  if (!comic) return <p className="p-10 text-center text-violet-200/80">This comic was not found.</p>

  const pages = comic.pages ?? []

  return (
    <main className="mx-auto max-w-3xl px-2 py-8 sm:px-4">
      <Link to="/community" className="text-neon-cyan hover:underline">Back to community</Link>
      <h1 className="mt-4 font-display text-2xl font-black text-white">{comic.title}</h1>
      <p className="text-neon-cyan">by {comic.author} - {comic.genre}</p>
      {comic.description && <p className="mt-3 whitespace-pre-line text-violet-100/90">{comic.description}</p>}

      <div className="mt-6 flex flex-col items-center gap-1">
        {pages.length === 0 ? (
          <p className="text-violet-200/80">The author has not added any pages yet.</p>
        ) : (
          pages.map((src, i) => (
            <img key={`${src}-${i}`} src={src} alt={`Page ${i + 1}`} className="w-full" loading="lazy" referrerPolicy="no-referrer" />
          ))
        )}
      </div>
    </main>
  )
}
