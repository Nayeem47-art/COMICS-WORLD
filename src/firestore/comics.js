// All Firestore operations for the "comics" collection live here.
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore'
import { db } from '../firebase/config'

const comicsRef = () => collection(db, 'comics')

// Publish a comic that belongs to the logged-in user.
export function addComic(userId, { title, author, genre, description, coverUrl, pages }) {
  return addDoc(comicsRef(), {
    title: title.trim(),
    author: author.trim(),
    genre,
    description: description.trim(),
    coverUrl: coverUrl.trim(),
    pages,
    userId,
    createdAt: serverTimestamp(),
  })
}

// Live list of ONE user's comics. Returns a function that stops listening.
export function listenToUserComics(userId, onData, onError) {
  const q = query(comicsRef(), where('userId', '==', userId))
  return onSnapshot(
    q,
    (snapshot) => {
      const comics = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      // Newest first. A just-created comic has no timestamp yet, so it goes on top.
      comics.sort((a, b) => (b.createdAt?.seconds ?? Infinity) - (a.createdAt?.seconds ?? Infinity))
      onData(comics)
    },
    onError
  )
}

// Live list of ALL published comics (newest 60). Anyone can read these.
export function listenToAllComics(onData, onError) {
  const q = query(comicsRef(), orderBy('createdAt', 'desc'), limit(60))
  return onSnapshot(q, (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))), onError)
}

export async function getComic(comicId) {
  const snap = await getDoc(doc(db, 'comics', comicId))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export function deleteComic(comicId) {
  return deleteDoc(doc(db, 'comics', comicId))
}
