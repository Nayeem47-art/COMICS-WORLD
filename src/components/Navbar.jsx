import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const linkClass = ({ isActive }) =>
  `px-1 font-semibold transition hover:text-neon-cyan ${isActive ? 'text-neon-cyan' : 'text-violet-100'}`

export default function Navbar() {
  const { user, logout } = useAuth()

  return (
    <header className="sticky top-0 z-10 border-b border-edge bg-ink/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
        <Link to="/" className="font-display text-xl font-black tracking-wider text-white">
          Comics <span className="text-neon-pink drop-shadow-[0_0_8px_#ff2e97]">World</span>
        </Link>
        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <NavLink to="/" end className={linkClass}>Browse</NavLink>
          <NavLink to="/community" className={linkClass}>Community</NavLink>
          {user ? (
            <>
              <NavLink to="/my-comics" className={linkClass}>My comics</NavLink>
              <button onClick={logout} className="btn-ghost">Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Log in</NavLink>
              <Link to="/register" className="btn-neon">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
