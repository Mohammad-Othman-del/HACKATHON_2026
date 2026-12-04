# حكاية سوق – Old City Stories

Web app for the ITIQ Hackathon: every shop and site in Jerusalem's Old City gets a QR code that opens its story.

## Run it

```
npm install
npm run dev
```

Open http://localhost:5173

## Turn on the AI

1. Copy `.env.example` to `.env`
2. Put one key in it (`GEMINI_API_KEY` or `OPENAI_API_KEY`)
3. Restart `npm run dev`

Without a key the app still works and shows demo answers.

## Deploy (Vercel)

1. Push the folder to GitHub
2. Vercel → New Project → import the repo
3. Add the same key under Settings → Environment Variables
4. Open the QR page on the live site and print the codes

Offline mode (service worker) only runs on the deployed site, or with `npm run build && npm run preview`.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/data/places.json` | All places and stories. Shops marked `"status": "verify"` are real: confirm details before the pitch |
| `src/i18n.jsx` | Every interface text, Arabic and English |
| `src/pages/` | Home, Place (story), TrailPlanner, Passport, StoryBuilder, QrCodes |
| `src/index.css` | Colours and layout (tokens at the top) |
| `api/` | The AI function |
| `public/images/`, `public/audio/` | Put photos and recordings here, named as in `places.json` |
| `public/sw.js` | Offline support |
| `src/components/RealMap.jsx` | The real map (OpenStreetMap + Leaflet). Without internet the page falls back to the drawn map in `src/pages/MapPage.jsx` |

Place positions in `places.json` are approximate. Before the pitch, correct `lat` / `lng` for the shops you will show (right-click a spot in Google Maps to copy its coordinates).
