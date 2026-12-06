import { useState } from 'react'
import { Link } from 'react-router-dom'

// onDelete is optional: only the owner's page passes it.
export default function ComicCard({ comic, onDelete }) {
  const [imageFailed, setImageFailed] = useState(false)
  const showImage = comic.coverUrl && !imageFailed

  return (
    <article className="neon-card overflow-hidden transition hover:border-neon-pink hover:shadow-pink">
      <Link to={`/community/${comic.id}`} className="block aspect-[2/3] w-full bg-gradient-to-br from-neon-violet/40 via-ink to-neon-pink/30">
        {showImage ? (
          <img
            src={comic.coverUrl}
            alt={`Cover of ${comic.title}`}
            className="h-full w-full object-cover"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="flex h-full items-center justify-center p-4 text-center font-display text-3xl font-black text-white/80">
            {comic.title.slice(0, 1).toUpperCase()}
          </div>
        )}
      </Link>
      <div className="space-y-1 p-4">
        <h3 className="truncate font-display text-base font-bold text-white" title={comic.title}>{comic.title}</h3>
        <p className="truncate text-violet-200/80">by {comic.author}</p>
        <div className="flex items-center justify-between pt-2">
          <span className="rounded-full border border-neon-cyan/60 px-3 py-0.5 text-sm text-neon-cyan">{comic.genre}</span>
          {onDelete && (
            <button
              onClick={() => onDelete(comic)}
              className="text-sm font-semibold text-neon-pink hover:underline"
              aria-label={`Delete ${comic.title}`}
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
