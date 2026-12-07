# Comics World - Anime Comics Library

Comics World is a small web app. You make an account, log in, and keep your own list of anime comics.

Built with: **React**, **Vite**, **Tailwind CSS**, **Firebase Authentication** (email/password) and **Cloud Firestore**.

## What you need
- Node.js 18 or newer (https://nodejs.org)
- A free Google account for Firebase

## Step 1 - Install
Open this folder in VS Code, open the terminal, and run:

```bash
npm install
```

## Step 2 - Make a Firebase project
1. Go to https://console.firebase.google.com and click **Add project**.
2. In the project, click the **web icon (`</>`)** to add a web app. Copy the config values it shows.
3. Go to **Build > Authentication > Get started > Sign-in method** and turn on **Email/Password**.
4. Go to **Build > Firestore Database > Create database**. Choose a location. Start in **production mode**.

## Step 3 - Add your config
1. Copy `.env.example` to a new file named `.env`.
2. Paste your Firebase values after each `=` sign. Do not use quotes.

```
VITE_FIREBASE_API_KEY=your_value
VITE_FIREBASE_AUTH_DOMAIN=your_value
VITE_FIREBASE_PROJECT_ID=your_value
VITE_FIREBASE_STORAGE_BUCKET=your_value
VITE_FIREBASE_MESSAGING_SENDER_ID=your_value
VITE_FIREBASE_APP_ID=your_value
```

## Step 4 - Add the security rules
1. In Firestore, open the **Rules** tab.
2. Delete what is there, paste everything from `firestore.rules`, and click **Publish**.

These rules let a user read, add and delete **only their own** comics.

## Step 5 - Run
```bash
npm run dev
```
Open the link shown in the terminal (usually http://localhost:5173).

To make a production build: `npm run build`.

## How to test
1. Open the app. The **Browse** page shows manga from MangaDex. Open a title, pick a chapter, and read. No account is needed.
2. Try a bad email like `abc@` or `a..b@gmail.com` on the sign-up page - you will see the custom email rules work.
3. Create an account, then open **My comics** and publish a comic. Refresh the page - you stay logged in.
4. Open **Community** (log out first if you like). Your comic is there and anyone can read it.
5. Create a second account - it can read your comic, but it cannot delete it.

## MangaDex (Browse page)
- The app reads manga from the public MangaDex API: search, chapter lists and chapter pages.
- MangaDex does not allow calls from other websites, so the app sends requests to `/mdx-api`. Vite forwards them in `npm run dev` (see `vite.config.js`). For Vercel, `vercel.json` does the same.
- Browse has filters for type (manga, manhwa, manhua), genre and sort. Only "safe" and "suggestive" titles with English chapters are shown.
- On a comic page, press **Start reading** and use Previous / Next to read the whole comic chapter by chapter.
- MangaDex limits requests (about 5 per second). If you see "Too many requests", wait a little.
- MangaDex must be credited. The footer does this.
- Cover and page images are also loaded through our own server (`/mdx-image`), because some networks block MangaDex images in the browser. On Vercel, `api/mdx-image.js` does this.
- Each card shows the type, rating (out of 10) and creators. The comic page shows who created it, the rating and the follower count.
- Chapter page images come from MangaDex servers. They may fail on some networks. In the reader, press "Try another server". If it still fails, try another network.

## Publishing comics
- Publishing means adding a comic to **Comics World** (Community page). It does not publish to MangaDex.
- A comic has a title, author, genre, description, cover link and page image links (one link per line). Images are not uploaded - you paste links to images that are already online.
- Anyone can read published comics. Only the owner can delete.
- After changing `firestore.rules`, publish them again in the Firebase Console.

## Custom email rules
Defined in `src/auth/validation.js`: one `@` sign, no spaces, allowed characters only, no dot at the start or end, no double dots, a real domain with an ending of 2+ letters, and no temporary email domains. The password needs 8+ characters with a capital letter, a small letter and a number.

## Folder map
```
src/
  firebase/config.js      Firebase setup (reads .env)
  auth/                   Login logic, validation, error messages
  firestore/comics.js     Publish, read and delete comics
  mangadex/api.js         MangaDex API calls
  components/             Navbar, Footer, MangaCard, ComicCard, ComicForm, TextField
  pages/                  Home, MangaDetail, Reader, Community, CommunityComic, MyComics, Login, Register
  index.css               Tailwind and neon styles
firestore.rules           Firestore security rules
vercel.json               MangaDex proxy for Vercel
```

## Note about Firebase keys
Firebase web config values are not secret by themselves. Your data is protected by the security rules above. Still, keep `.env` out of Git (it is already in `.gitignore`).


VERCEL LIVE LINK: https://comics-world.vercel.app/
VERCEL LIVE LINK
