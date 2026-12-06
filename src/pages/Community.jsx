import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listenToAllComics } from '../firestore/comics'
import { isFirebaseConfigured } from '../firebase/config'
import ComicCard from '../components/ComicCard'

export default function Community() {
  const [comics, setComics] = useState([])
  const [loading, setLoading] = useState(isFirebaseConfigured)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isFirebaseConfigured) return
    return listenToAllComics(
      (items) => { setComics(items); setLoading(false) },
      () => { setError('Could not load comics. Check your Firestore rules.'); setLoading(false) }
    )
  }, [])

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-display text-2xl font-black text-white">Community comics</h1>
      <p className="mt-1 text-violet-200/80">
        Comics published by people on Comics World.{' '}
        <Link to="/my-comics" className="text-neon-cyan hover:underline">Publish yours</Link>
      </p>
      {error && <p role="alert" className="mt-4 text-neon-pink">{error}</p>}
      {loading ? (
        <p className="mt-6 text-violet-200/80">Loading comics...</p>
      ) : comics.length === 0 ? (
        <div className="neon-card mt-6 p-8 text-center text-violet-200/80">No comics yet. Be the first to publish one.</div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {comics.map((comic) => <ComicCard key={comic.id} comic={comic} />)}
        </div>
      )}
    </main>
  )
}
