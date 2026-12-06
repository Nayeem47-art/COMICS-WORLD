import { useState } from 'react'
import TextField from './TextField'
import { addComic } from '../firestore/comics'

export const GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports']

const empty = { title: '', author: '', genre: GENRES[0], description: '', coverUrl: '', pages: '' }
const isLink = (text) => /^https?:\/\/\S+$/i.test(text)

export default function ComicForm({ userId }) {
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!form.title.trim()) return setError('Enter the comic title.')
    if (form.title.trim().length > 100) return setError('Title must be 100 characters or fewer.')
    if (!form.author.trim()) return setError('Enter the author name.')
    if (form.author.trim().length > 80) return setError('Author name must be 80 characters or fewer.')
    if (form.description.trim().length > 1000) return setError('Description must be 1000 characters or fewer.')
    if (form.coverUrl.trim() && !isLink(form.coverUrl.trim())) {
      return setError('Cover image link must start with http:// or https://')
    }

    // One page link per line.
    const pages = form.pages.split('\n').map((line) => line.trim()).filter(Boolean)
    if (pages.length > 200) return setError('You can add up to 200 pages.')
    const badLine = pages.findIndex((p) => !isLink(p) || p.length > 500)
    if (badLine !== -1) return setError(`Page link on line ${badLine + 1} is not a valid http(s) link.`)

    setSaving(true)
    try {
      await addComic(userId, { ...form, pages })
      setForm(empty)
    } catch {
      setError('Could not publish the comic. Check your connection and Firestore rules.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="neon-card space-y-4 p-5" noValidate>
      <h2 className="font-display text-lg font-bold text-white">Publish a comic</h2>
      <TextField id="title" label="Title" value={form.title} onChange={update('title')} placeholder="Blade of the Moon" />
      <TextField id="author" label="Author" value={form.author} onChange={update('author')} placeholder="Author name" />
      <div>
        <label htmlFor="genre" className="mb-1.5 block text-sm font-semibold text-neon-cyan">Genre</label>
        <select id="genre" value={form.genre} onChange={update('genre')} className="neon-input">
          {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-semibold text-neon-cyan">Description (optional)</label>
        <textarea id="description" rows="3" value={form.description} onChange={update('description')} className="neon-input" placeholder="What is your comic about?" />
      </div>
      <TextField id="coverUrl" label="Cover image link (optional)" value={form.coverUrl} onChange={update('coverUrl')} placeholder="https://..." />
      <div>
        <label htmlFor="pages" className="mb-1.5 block text-sm font-semibold text-neon-cyan">Page image links (one per line)</label>
        <textarea id="pages" rows="4" value={form.pages} onChange={update('pages')} className="neon-input" placeholder={'https://.../page1.jpg\nhttps://.../page2.jpg'} />
      </div>
      {error && <p role="alert" className="text-neon-pink">{error}</p>}
      <button type="submit" disabled={saving} className="btn-neon w-full">
        {saving ? 'Publishing...' : 'Publish comic'}
      </button>
    </form>
  )
}
