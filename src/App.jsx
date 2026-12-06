import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import { isFirebaseConfigured } from './firebase/config'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import MangaDetail from './pages/MangaDetail'
import Reader from './pages/Reader'
import Community from './pages/Community'
import CommunityComic from './pages/CommunityComic'
import MyComics from './pages/MyComics'
import Login from './pages/Login'
import Register from './pages/Register'

// Only logged-in users can open these pages.
function Protected({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="p-10 text-center text-violet-200/80">Loading...</p>
  return user ? children : <Navigate to="/login" replace />
}

// Logged-in users do not need the login or register pages.
function GuestOnly({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="p-10 text-center text-violet-200/80">Loading...</p>
  return user ? <Navigate to="/my-comics" replace /> : children
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      {!isFirebaseConfigured && (
        <p className="bg-neon-pink/15 px-4 py-2 text-center text-neon-pink">
          Firebase is not set up. Login and community comics need it. Copy <code>.env.example</code> to <code>.env</code>, add your values, and restart <code>npm run dev</code>.
        </p>
      )}
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/manga/:id" element={<MangaDetail />} />
          <Route path="/read/:mangaId/:chapterId" element={<Reader />} />
          <Route path="/community" element={<Community />} />
          <Route path="/community/:comicId" element={<CommunityComic />} />
          <Route path="/my-comics" element={<Protected><MyComics /></Protected>} />
          <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <Footer />
    </div>
  )
}
