# حكاية حجر وزاوية · A Tale of Stone and Corner

Jerusalem's Old City as a living, interactive museum. Scan a QR code at a stop, hear its story, ask the AI about what's in front of you, and collect stamps at local shops.

ITIQ Hackathon Jerusalem · 4 December 2026

## Run it

```bash
npm install
cp .env.example .env.local   # fill in keys (shared privately, never committed)
npm run dev                  # http://localhost:3000
```

The app runs without any keys. "Ask the Stone" gives a demo answer and stamps are saved in the browser.

## Screens

| URL | Screen | Owner |
|---|---|---|
| `/` | Pick local/tourist + language | A |
| `/map` | Map with the 4 stops | A |
| `/passport` | Digital passport and Explorer reward | A |
| `/spot/<id>` | Story: audio, then/now slider, Ask the Stone, Corner Challenge | B |
| `/api/ask` | Photo → Gemini answer, using only our facts | C |

Each QR code just points to `https://<your-site>/spot/<id>`.

## Who owns what

| Person | Role | Files |
|---|---|---|
| A | Frontend | `app/page.tsx`, `app/map/`, `app/passport/`, `components/MapView.tsx`, `app/layout.tsx`, `app/globals.css` |
| B | Frontend | `app/spot/` |
| C | AI + backend | `app/api/`, `lib/supabase.ts`, `lib/visitor.ts`, `supabase/` |
| D | Content + pitch | `data/spots.json`, `public/img/`, `public/audio/`, slides, QR codes |

Edit only your own files. If you need a change in someone else's file, ask them.

**Shared files with one owner:**
- `package.json`: install new libraries only after telling the team.
- `data/spots.json`: only D edits it.
- `lib/types.ts`: this is the data contract. Change it only after the whole team agrees.

## Git workflow

```bash
git checkout -b <your-branch>        # once: e.g. map-screen, story-screen, ai-route, content

# repeat every hour or whenever something works:
git add . && git commit -m "what you did"
git pull origin main                 # bring in teammates' work
git push origin <your-branch>        # open a Pull Request on GitHub and merge it
```

- Post "merging now" in the group chat before merging into `main`, and "done" after.
- After someone merges, everyone runs `git pull origin main`.
- One hour before the deadline: no new features. Fix bugs and rehearse the demo twice.

## Setup notes

- **Supabase (C):** Run `supabase/schema.sql` in the SQL editor and put the URL and anon key in `.env.local`. Spots stay in `data/spots.json`; only stamps go in the database.
- **Gemini (C):** Put `GEMINI_API_KEY` in `.env.local`. The prompt is in `app/api/ask/route.ts`.
- **Content (D):** Replace the placeholder stories, merchant names and offers in `data/spots.json`. Check the coordinates; the current ones are approximate. Put photos in `public/img/` and audio in `public/audio/`, then update the paths. A story audio clip set to `null` shows "Audio coming soon."
- **Deploy:** Import the repo into Vercel, add the same environment variables there, and every push to `main` goes live.
