# Abhinav Subedi — Portfolio

A quiet, minimal dark portfolio built with plain HTML, CSS, and JavaScript.

## Projects featured
- **Lernvane** — Mobile-first study workspace ([live demo](https://cramly-inky.vercel.app) · [code](https://github.com/nepaliterminal/Lernvane))
- **Pocket Spin** — iPod Classic-inspired Spotify player ([live demo](https://pocketspin100.vercel.app) · [code](https://github.com/nepaliterminal/pocket-spin-player))
- **Retro Pocket** — Retro-styled Android camera app (private repo)

## Spotify Now Playing Setup
The portfolio includes a monochrome **Now Playing** strip backed by a Vercel serverless function (`api/spotify.js`). It shows your live track when playing, or falls back to your most recently played song.

1. In the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard), create an app and note your **Client ID** and **Client Secret**.
2. Add a Redirect URI (for example, `http://127.0.0.1:3000/callback`).
3. Authorize your account with these scopes to get an authorization `code`:
   - `user-read-currently-playing`
   - `user-read-recently-played`
4. Exchange that `code` at `https://accounts.spotify.com/api/token` to get a **`refresh_token`**.
5. In your Vercel project → **Settings → Environment Variables**, add:
   - `SPOTIFY_CLIENT_ID`
   - `SPOTIFY_CLIENT_SECRET`
   - `SPOTIFY_REFRESH_TOKEN`
6. Redeploy on Vercel. Keep these values secret — never commit them to GitHub.

## Editing
- Update your bio, story timeline, and links in `index.html`.
- Update or add projects in the `PROJECTS` array inside `script.js`.
- Tweak colors or spacing in `styles.css`.
