import { Link } from 'react-router-dom'
import { mangaAuthors, mangaCover, mangaTitle, mangaType } from '../mangadex/api'

// stats is optional: { rating, follows }
export default function MangaCard({ manga, stats }) {
  const cover = mangaCover(manga)
  const title = mangaTitle(manga)
  const authors = mangaAuthors(manga)

  return (
    <Link to={`/manga/${manga.id}`} className="neon-card block overflow-hidden transition hover:border-neon-pink hover:shadow-pink">
      <div className="relative aspect-[2/3] w-full bg-gradient-to-br from-neon-violet/40 via-ink to-neon-pink/30">
        {cover && (
          <img src={cover} alt={`Cover of ${title}`} className="h-full w-full object-cover" loading="lazy" />
        )}
        <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2.5 py-0.5 text-sm font-semibold text-neon-cyan">
          {mangaType(manga)}
        </span>
        {stats?.rating && (
          <span className="absolute right-2 top-2 rounded-full bg-ink/80 px-2.5 py-0.5 text-sm font-semibold text-yellow-300">
            ★ {stats.rating.toFixed(1)}
          </span>
        )}
      </div>
      <div className="p-3">
        <h3 className="line-clamp-2 font-display text-sm font-bold text-white">{title}</h3>
        {authors && <p className="mt-1 truncate text-sm text-violet-200/70">{authors}</p>}
      </div>
    </Link>
  )
}
