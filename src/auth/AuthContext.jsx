import { createContext, useContext, useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth'
import { auth } from '../firebase/config'
import { validateEmail, validatePassword } from './validation'
import { getAuthErrorMessage } from './authErrors'

const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Keep the user logged in after refresh, and listen for login/logout.
  useEffect(() => {
    if (!auth) {
      setLoading(false)
      return
    }
    setPersistence(auth, browserLocalPersistence).catch(() => {})
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setLoading(false)
    })
    return unsubscribe
  }, [])

  // Each function throws an Error with a friendly message on failure.
  async function register(email, password) {
    if (!auth) throw new Error('Firebase is not set up. Check your .env file.')
    const emailError = validateEmail(email)
    if (emailError) throw new Error(emailError)
    const passwordError = validatePassword(password)
    if (passwordError) throw new Error(passwordError)
    try {
      await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password)
    } catch (error) {
      throw new Error(getAuthErrorMessage(error))
    }
  }

  async function login(email, password) {
    if (!auth) throw new Error('Firebase is not set up. Check your .env file.')
    const emailError = validateEmail(email)
    if (emailError) throw new Error(emailError)
    if (!password) throw new Error('Password is required.')
    try {
      await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password)
    } catch (error) {
      throw new Error(getAuthErrorMessage(error))
    }
  }

  function logout() {
    return signOut(auth)
  }

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
