import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { deleteComic, listenToUserComics } from '../firestore/comics'
import ComicForm from '../components/ComicForm'
import ComicCard from '../components/ComicCard'

export default function MyComics() {
  const { user } = useAuth()
  const [comics, setComics] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const stop = listenToUserComics(
      user.uid,
      (items) => { setComics(items); setLoading(false) },
      () => { setError('Could not load your comics. Check your Firestore rules.'); setLoading(false) }
    )
    return stop
  }, [user.uid])

  async function handleDelete(comic) {
    if (!window.confirm(`Delete "${comic.title}"?`)) return
    try {
      await deleteComic(comic.id)
    } catch {
      setError('Could not delete the comic. Try again.')
    }
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[22rem_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <ComicForm userId={user.uid} />
      </aside>

      <section>
        <h1 className="mb-5 font-display text-2xl font-black text-white">
          My comics <span className="text-neon-cyan">({comics.length})</span>
        </h1>
        {error && <p role="alert" className="mb-4 text-neon-pink">{error}</p>}
        {loading ? (
          <p className="text-violet-200/80">Loading your comics...</p>
        ) : comics.length === 0 ? (
          <div className="neon-card p-8 text-center text-violet-200/80">
            You have not published a comic yet. Use the form to publish your first one.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {comics.map((comic) => (
              <ComicCard key={comic.id} comic={comic} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
