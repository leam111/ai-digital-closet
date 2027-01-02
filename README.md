# AI Digital Closet

[![tests](https://github.com/leam111/ai-digital-closet/actions/workflows/tests.yml/badge.svg)](https://github.com/leam111/ai-digital-closet/actions/workflows/tests.yml)
![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)

A full-stack web app for your wardrobe. Upload photos of your clothes, let AI remove the background, shuffle outfits from your own pieces, save the looks you love, and ask an AI stylist what to wear.

<!-- Live demo: add the Vercel link here, for example: **[Open the live demo](https://YOUR-SITE.vercel.app)** -->
<!-- Demo video: add the link here, for example: **[Watch the 60 second demo](https://YOUR-VIDEO-LINK)** -->

## Screenshots

| Your closet | Shuffle and lock |
|---|---|
| ![Closet page with cut-out clothes](docs/screenshots/closet.webp) | ![Shuffle page with a locked piece](docs/screenshots/shuffle.webp) |

| AI stylist | Saved looks |
|---|---|
| ![AI stylist chat with a styled look](docs/screenshots/stylist.webp) | ![Saved looks page](docs/screenshots/looks.webp) |

**Background removal, before and after**

| Before | After |
|---|---|
| ![Photo of a teal top before background removal](docs/screenshots/tealtopbefore.webp) | ![The same top after automatic background removal](docs/screenshots/tealtopafter.webp) |

## What it does

| Feature | Details |
|---|---|
| **Digital closet** | Upload a photo of a piece, give it a name, a category (top, bottom, shoes) and a color. Search and filter your closet. |
| **Automatic cutouts** | A Python service removes the photo background (rembg) so every piece looks like a clean cutout. |
| **Outfit shuffle** | Shuffle tops, bottoms and shoes. Lock the pieces you like and shuffle the rest, or press **Surprise me**. |
| **Saved looks** | Save, rename and delete your favorite outfits. |
| **AI stylist chat** | Describe the occasion ("date tonight, it is raining") and the stylist builds a look from *your* closet and explains why. |
| **Backup stylist** | If the AI is busy or the limit is reached, a rule-based stylist (color families and categories) answers instead. |
| **Overview page** | Closet statistics at a glance. |
| **Accounts** | Sign up, log in, change password, delete your account and all your data. |
| **Installable app (PWA)** | Add it to your home screen or desktop. It opens like an app, with its own icon. |
| **Works on every screen** | Responsive from small phones to large desktops, with safe areas for notched phones and support for reduced motion. |
| **Demo mode** | A read-only build with a shared demo account, so visitors can look around safely. |

## How it works

```mermaid
flowchart LR
    U[Browser<br/>React + Vite] -->|JWT in every request| A[FastAPI<br/>Python]
    U -->|sign up / log in| S[(Supabase Auth)]
    A -->|verify JWT| S
    A -->|closet, looks| D[(Supabase<br/>PostgreSQL)]
    A -->|cutout images| B[(Supabase<br/>Storage)]
    A -->|remove background| R[rembg + Pillow]
    A -->|outfit suggestions<br/>strict JSON| G[Gemini API]
    A -.->|fallback| F[Rule-based stylist]
```

1. The React app signs the user in with **Supabase Auth** and receives a JWT.
2. Every call to the API carries that token. The API verifies it, and the **user id always comes from the verified token**, never from the request body.
3. On upload, the API removes the background with `rembg`, stores the cutout in Supabase Storage, and saves the piece in PostgreSQL.
4. For the stylist, the API sends the user's closet to **Gemini** and asks for strict JSON. The server then **checks every returned item id** against the user's real closet before showing anything. If the AI fails or the limit is reached, the rule-based stylist answers.

## Tech stack

| Layer | Tools |
|---|---|
| Front end | React, Vite, react-router-dom, plain CSS, vite-plugin-pwa |
| Back end | Python 3.12, FastAPI, Uvicorn |
| AI | Google Gemini (`google-genai`), rembg (`silueta` model), Pillow |
| Data and auth | Supabase: PostgreSQL, Auth, Storage |
| Tests and CI | pytest (35 tests), GitHub Actions |

## Project structure

```
project/
├── api/                  FastAPI back end
│   ├── main.py           routes, auth, limits, demo mode
│   ├── llm_stylist.py    Gemini stylist + validation of the AI answer
│   ├── stylist.py        rule-based backup stylist
│   ├── test_*.py         pytest tests
│   ├── scripts/          small manual experiments (not part of the app)
│   ├── requirements.txt
│   └── requirements-dev.txt
├── web/                  React front end
│   ├── src/
│   │   ├── main.jsx, App.jsx   entry files
│   │   ├── pages/              one file per route (Landing, Closet, Shuffle, ...)
│   │   ├── components/         reusable pieces (nav, modal, color picker, stylist chat, ...)
│   │   ├── styles/             all CSS: theme.css, ui.css, pages/, components/
│   │   ├── lib/                plain JS helpers (API calls, Supabase client, constants)
│   │   └── assets/             pictures and video
│   └── LICENSE
├── docs/screenshots/     pictures used in this README
├── migrations/           SQL files for the database (run in order)
└── .github/workflows/    CI: runs the tests on every push
```

## API overview

All routes except `/health` need a valid Supabase JWT (`Authorization: Bearer <token>`).

| Method | Route | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/getAll` | List the user's closet |
| POST | `/cutout` | Upload a photo, remove the background, save the piece |
| PATCH / DELETE | `/closet/{id}` | Edit or delete a piece |
| POST / GET | `/outfits` | Save a look / list looks |
| PATCH / DELETE | `/outfits/{id}` | Rename or delete a look |
| POST | `/suggest` | AI (or backup) outfit suggestions |
| POST | `/chat` | AI stylist chat |
| DELETE | `/account` | Delete the account and all its data |

## Run it locally

You need Python 3.12, Node.js 22 (see `web/.nvmrc`), and a free [Supabase](https://supabase.com) project.

### 1. Database

1. Create a Supabase project.
2. In the SQL editor, run the files in `migrations/` **in order** (`001_baseline.sql`, then `002_shoes.sql`).
3. `001_baseline.sql` also creates the **public** Storage bucket named `cutouts`. Check in Storage that it is there.

### 2. API

```bash
cd api
python -m venv ../venv
../venv/Scripts/activate          # Windows. On macOS/Linux: source ../venv/bin/activate
pip install -r requirements.txt
```

Create `api/.env`:

```
SUPABASE_URL=https://YOUR-PROJECT.supabase.co
SUPABASE_SECRET_KEY=your-secret-key
GEMINI_API_KEY=your-gemini-key
```

Optional settings:

| Variable | Default | Meaning |
|---|---|---|
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Which Gemini model to use |
| `STYLIST_ENGINE` | (AI) | Set to `rules` to force the backup stylist |
| `ALLOWED_ORIGINS` | local dev | Allowed web origins (CORS) |
| `UPLOADS_ENABLED` | `true` | Set to `false` to turn uploads off |
| `DEMO_USER_ID` | (none) | The shared demo account's user id |
| `DEMO_AI_LIMIT` | `60` | AI requests per hour for the demo account |

Start it (restart after any `.env` change, the reload does not notice it):

```bash
uvicorn main:app --reload
```

### 3. Web app

```bash
cd web
npm install
```

Create `web/.env`:

```
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
VITE_API_URL=http://localhost:8000
```

```bash
npm run dev
```

The install button and the offline support only work in the built app (`npm run build`, then `npm run preview`) and need HTTPS when deployed.

Optional demo build settings: `VITE_DEMO_MODE=true` hides sign-up and turns uploads off. The "Open the demo closet" button appears when `VITE_DEMO_EMAIL` and `VITE_DEMO_PASSWORD` are set, and `VITE_DEMO_USER_ID` marks the shared demo account. Everything starting with `VITE_` ends up in the public website, so never put a real secret in it.

## Tests

```bash
cd api
pip install -r requirements-dev.txt
pytest -v
```

35 tests cover the color-family logic and the validation of the AI's answer (rejecting unknown ids, garbage ids, duplicates and wrong categories). The same tests run on every push with GitHub Actions.

## Security notes

- **The secret key stays on the server.** Only the publishable key is used in the browser.
- **The user id comes from the verified JWT**, never from the front end, so one user cannot read or change another user's data.
- **The AI's output is never trusted.** Gemini must answer in strict JSON, and the server checks every item id against the user's own closet.
- **Rate limits per user:** 30 uploads per hour and 10 AI requests per hour.
- **Row Level Security** is on for the tables, and the API is the only way in.
- **Delete account** removes the user's pieces, looks, stored images and the auth user.
- **The offline cache never stores API or login requests.** It only keeps the app's own files.
- `.env` files are git-ignored, and the git history was checked for leaked keys.

## Known limits

- Rate limits are kept in memory, so they reset when the server restarts and do not work across several server copies.
- Background removal is heavy (about 2 GB of RAM in my tests), so it needs a bigger machine than most free hosts offer. For this reason the public demo build has uploads turned off.
- Cutout images are served from a public storage bucket. The links are hard to guess, but they are not private.
- On Gemini's free tier, Google may use the content sent to the model. Use a paid key before real users.
- The delete-account password check happens in the browser only.

## Ideas for later

- Shrink photos before upload
- Learn the user's taste from saved looks
- Run background removal in the browser
- A native mobile app (the web app is already installable as a PWA)

## License

[MIT](web/LICENSE) © 2026 Léa Mazmanian