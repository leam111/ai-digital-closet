# Installable web app (PWA): report for branch `feature/pwa`

Date: 2026-12-27. This file is **not committed** on purpose.

## Summary

**Start check passed.** `git status` was clean, the branch was `main`, and all six icons were in `web/public/icons/`.

**5 small commits** on `feature/pwa`. Nothing was merged or pushed, and nothing was committed to `main`.

**Checks:**

| When | Check | Result |
|---|---|---|
| After every step | `npm run build` | ✅ passed |
| After every step | oxlint | ✅ 0 errors, 9 warnings (the same 9 as on `main`) |
| At the end | `pytest` in `/api` | ✅ **35 passed** |

**Built output** (`web/dist/`) contains `manifest.webmanifest`, `sw.js`, `registerSW.js`, a `workbox-*.js` helper, and all six icons in `icons/`.

**`npm run preview` test.** I started the preview server, fetched these addresses, then stopped it:

| Address | Result |
|---|---|
| `/manifest.webmanifest` | 200, `application/manifest+json`, valid JSON (name, short name, standalone, 3 icons) |
| `/sw.js`, `/registerSW.js` | 200, JavaScript |
| all 6 icons | 200, PNG or SVG |
| `/closet`, `/banana` (an unknown address) | 200, the app page, so React Router can show the right page or the 404 page |

**Precache list:** 11 files, **no API or Supabase address**. I also checked that the Supabase address used by the app bundle appears **0 times** anywhere in the service worker files.

**Untouched:** nothing under `web/src` (the React code and CSS), `/api`, `/migrations` or `web/src/assets`, and no `.env` file was read or changed.

**One new dependency:** `vite-plugin-pwa` (dev only). All existing packages keep their exact versions.

---

## 1. Every file created or changed

| File | New or changed | What it does, in simple words |
|---|---|---|
| `web/package.json` | changed (1 line) | Adds `vite-plugin-pwa` ^2.0.0 to `devDependencies`. It's a build tool, so nothing extra is shipped to users. |
| `web/package-lock.json` | changed | npm's exact list of installed packages. The plugin and its helpers (Workbox) were added. Your existing packages kept their exact versions (I checked react, react-dom, react-router-dom, supabase-js, vite, plugin-react and oxlint). |
| `.gitignore` | changed (2 lines) | Adds one exception, `!web/public/icons/*.png`, so the app icons can be committed. All other pictures are still ignored (checked: `cher-cutout.png`, the clothing pictures, the test photos). |
| `web/public/icons/*.png` (5 files) | new in git | Your icons: 192, 512, maskable 512, apple-touch, favicon-32. They were already on your disk; now they're in git too (see decision 1). I didn't create or edit any picture. |
| `web/vite.config.js` | changed | Keeps `react()` and adds the `VitePWA(...)` plugin. It (a) writes the manifest, (b) writes the service worker that keeps the app files, and (c) adds a tiny script that registers the service worker. |
| `web/index.html` | changed (+11 lines, 1 line replaced) | Favicons from `/icons` (SVG, with a 32px PNG fallback), the apple-touch-icon, `<meta name="theme-color">`, and the iPhone/iPad tags for full-screen mode. The old `/favicon.svg` link was replaced by the identical `/icons/favicon.svg`. The title, fonts and other tags are unchanged. During the build the plugin also adds `<link rel="manifest">` and the `registerSW.js` script. |

**Commits (oldest first):**
1. `chore: add vite-plugin-pwa as a dev dependency`
2. `chore: commit the PNG app icons`
3. `feat: add the web app manifest`
4. `feat: link the favicons, the apple touch icon and the theme color`
5. `feat: add the service worker (app files only, never the API or Supabase)`

---

## 2. How the manifest, the icons and the service worker work together

Picture a **shop**.

- **The manifest** (`manifest.webmanifest`) is the shop's **business card**: its name ("AI Digital Closet", or "Digital Closet" when space is short), its colours, its logo, and "open me as a real app window, without the browser bars" (`display: standalone`). When Chrome reads a valid business card with good icons on a site served over HTTPS (or on localhost), it shows the **Install** button.
- **The icons** are the **logo on the card and on the shop sign**. They appear on the home screen, in the app switcher, on the splash screen and in the tab. The "maskable" icon has extra empty margin, so Android can cut it into a circle or a rounded square without chopping off the hanger.
- **The service worker** (`sw.js`) is a **shop assistant who keeps a small stockroom of the shop's own furniture**: the HTML page, the JavaScript, the CSS, the icons. On your next visit, the assistant hands you the furniture from the stockroom straight away, so the app opens fast. The assistant **never touches your parcels**: your closet data, your login, your photos. Those always go directly between your browser and the real servers.
- **A new deploy** is new furniture. The assistant notices it, takes the new set, and throws the old one away.

---

## 3. What the service worker caches, and what it never touches

**It caches** (the "precache"; all 11 files are listed in `dist/sw.js` after a build):
- `index.html`, `registerSW.js`, `manifest.webmanifest`
- the app's JavaScript and CSS bundles (`assets/index-*.js`, `assets/index-*.css`)
- the six icons in `icons/`

**It never caches or intercepts:**

| What | Why |
|---|---|
| **API calls** (`VITE_API_URL`: `/getAll`, `/outfits`, `/chat`, `/cutout`, ...) | This is live, private data. An old copy would show the wrong closet, or another person's data on a shared device. |
| **Supabase:** login (auth), database, storage, the cutout pictures | Login tokens and private photos must never sit in a cache, and login must always be checked by the real server. |
| **Any request with an `Authorization` header** | It belongs to one person and must always be fresh. |
| **Google Fonts** | They live on Google's servers, and caching them wasn't asked for. Offline, the app falls back to system fonts. |
| **The demo pictures and the login video** (`assets/*.png`, `cher.mp4`) | They're big (up to 3 MB each) and only needed on some pages. The browser's normal cache still handles them. |

**How that's guaranteed:** the service worker has **no runtime caching rules at all** (`runtimeCaching: []`). Workbox only answers requests that match a rule. It has exactly two: "is this one of the 11 precached files?" and "is this a page navigation inside the app?". Every other request, including every API and Supabase call, is never answered by the service worker, so the browser sends it to the network exactly as it does today. In the built `sw.js` there's no Supabase address, no API address and no `Authorization` handling.

**Page navigation (refresh on `/closet`, or `/banana`):** the service worker answers with the cached `index.html`, then React Router shows the right page, or the existing 404 page for unknown addresses. Addresses that end in a file extension (such as `/cher-cutout.png` or `/icons.svg`) are excluded, so real files still come from the server.

---

## 4. Choices I made alone, and why

1. **I committed your five PNG icons.** The root `.gitignore` ignores `*.png`, so your commit "add the app icons" only contained `favicon.svg`. The PNGs existed only on your computer. A deploy built from git would have had no icons, and browsers only show Install when the manifest icons load.
   - I added a narrow exception (`!web/public/icons/*.png`) and committed them in their own commit.
   - I checked every icon first: an original hanger with sparkles, with no film material.
   - If you don't want them in git, drop commit `chore: commit the PNG app icons`. Then the icons must reach your host another way.
2. **Colours come from the project CSS.**
   - `theme_color` = `#d94b8c` (`--rose`, the accent used across the pages)
   - `background_color` = `#fbf7f4` (`--paper`, the cream base behind Landing, Closet, Looks, Shuffle, Overview and Settings)

   The splash screen therefore matches the first thing you see. To change them, edit the `ROSE` and `CREAM` constants in `vite.config.js` and the `theme-color` meta tag in `index.html`.
3. **The `theme-color` meta tag is also rose.** Note: on Android Chrome this also tints the browser's address bar on normal (not installed) visits. That's the standard effect of the tag you asked for.
4. **iOS status bar `default`** (a light bar), not `black-translucent`. The translucent style would put the clock over the page and change how the page looks.
5. **No runtime caching at all.** This is the safest way to be sure the API, Supabase and Authorization requests are never touched (see section 3).
6. **Small precache:** only JS, CSS, HTML (plus the manifest and icons). The demo pictures and the video stay out, which keeps the first install small (11 files, about 0.7 MB).
7. **Updates:** `registerType: 'autoUpdate'` + `skipWaiting` + `clientsClaim` + `cleanupOutdatedCaches`. The new service worker takes over as soon as it's downloaded and deletes the old files, so nobody gets stuck on an old version.
   - The page is **not** force-reloaded while someone is using it (for example while typing a look name). The new version appears on the next refresh or visit.
   - I used the plugin's small `registerSW.js` script instead of adding code to React, so the React code didn't change at all.
8. **The service worker doesn't run during `npm run dev`** (the plugin's dev mode is off). Development works exactly as before. Use `npm run build` + `npm run preview` to test the PWA.
9. **The old `web/public/favicon.svg` stays.** It's identical to `icons/favicon.svg`. `index.html` now points to the `/icons` copy, and I didn't delete anything in `web/public`.
10. **The 4 "moderate" npm audit warnings stay.** All four come from `glob` / `minimatch` inside `workbox-build`, which only runs on your computer during the build and never ships to users. The only offered fix (`npm audit fix --force`) would change versions without control.

---

## 5. Not done, and why

- **No install banner of my own.** As you asked, the browser's own Install button is used.
- **No offline data storage.** As you asked. Offline, the app shell opens, but no closet data is shown.
  - The pages' existing messages appear, such as "could not reach the server, please try again".
  - The "Waking up the stylist…" banner only appears when a request is *slow* (more than 4 seconds). A request with no internet fails fast, so offline you'll usually see the error message rather than the banner. This is the existing behaviour, unchanged.
- **The login video, the demo pictures and Google Fonts aren't available offline** (see section 3). Offline, the text uses system fonts until the connection is back.
- **A note for your host (not a code change):** ask it to serve `sw.js` with `Cache-Control: no-cache`, so browsers notice a new deploy at once. Without it, browsers still check `sw.js` at least once every 24 hours. Your host must also keep sending `index.html` for routes like `/closet` on a first visit; that's already needed today.
- **Not merged with `feature/mannequin-preview`.** The two branches touch different files, so they should merge without conflicts.
- **Nothing failed.** No step needed the "undo after 3 tries" rule.

---

## 6. Hand-test checklist

**Build and preview** (the service worker only works on a build, not with `npm run dev`):

```bash
cd api && uvicorn main:app --reload           # terminal 1 (the API)
cd web && npm run build && npm run preview    # terminal 2, then open http://localhost:4173
```

> The API must allow the preview address. If calls fail with a CORS error, add `http://localhost:4173` to `ALLOWED_ORIGINS` in your own `api/.env` (comma separated), then restart uvicorn.

**Install button (Chrome or Edge)**
- [ ] On http://localhost:4173, an **Install** icon appears at the right end of the address bar (a monitor with an arrow). Or use the ⋮ menu → "Cast, save and share" → "Install page as app…".
- [ ] Install it. The app opens in its own window without browser bars, with the hanger icon and the title "AI Digital Closet".
- [ ] The Start menu (or taskbar) shows the hanger icon.

**DevTools > Application**
- [ ] **Manifest:** name "AI Digital Closet", short name "Digital Closet", start URL `/`, display standalone, theme colour `#d94b8c`, background `#fbf7f4`. All 3 icons show pictures (the maskable one shows a circle preview). No red errors.
- [ ] **Service workers:** `sw.js` is "activated and is running" for `http://localhost:4173/`.
- [ ] **Cache storage:** one `workbox-precache-v2-…` cache with exactly 11 entries (index.html, registerSW.js, manifest, one JS, one CSS, six icons). **No** API, Supabase or picture-upload URLs.

**Login and live data still work**
- [ ] Log in, and log out and in again. It works.
- [ ] Closet loads your pieces. In the **Network** tab, `/getAll` shows a normal size (not "(ServiceWorker)"), and the Supabase requests also don't say "(ServiceWorker)".
- [ ] Upload or edit a piece (with your own account). The change shows straight away.
- [ ] Open the stylist chat and send a message. An answer arrives, and saving a look works.
- [ ] The demo account still logs in and works (read-only, as before).
- [ ] Refresh on `/closet`, `/looks` and `/settings`: the same page opens. Go to `/banana`: the 404 page shows.

**Offline (DevTools > Network > set "No throttling" to "Offline")**
- [ ] Reload: the app shell still opens (nav, page layout), not the browser's "No internet" dinosaur.
- [ ] The pages show their existing errors ("could not reach the server, please try again"). No old closet data appears.
- [ ] The text may use a fallback font, and demo pictures may be missing. That's expected.
- [ ] Switch back to "No throttling" and press "Try again". The data comes back.

**Update replaces the old files**
- [ ] With the preview open, note the JS file name in Application > Cache storage (for example `assets/index-Ca0RKe_I.js`).
- [ ] Make a tiny temporary change (for example one word in `web/src/pages/NotFound.jsx`), run `npm run build`, and restart `npm run preview`.
- [ ] Reload the page once. The service worker installs the new version in the background, and Application > Service workers shows a new one activated.
- [ ] Reload once more. The change is visible. Cache storage now shows the **new** JS file name, and the old one is **gone**.
- [ ] Undo the temporary change (`git checkout -- web/src/pages/NotFound.jsx`).

**To start over:** Application > Service workers > "Unregister", and Application > Storage > "Clear site data". To uninstall the app: open it → ⋮ menu → "Uninstall".

---

## 7. Commands to review the branch

```bash
git switch feature/pwa

git log --oneline main..HEAD       # the 5 commits
git diff --stat main               # 10 files (5 of them are the icons)
git diff main -- web/vite.config.js web/index.html .gitignore

cd web && npm install && npm run build && npm run lint
cd ../api && pytest                # 35 passed
```

To throw it away (`main` is untouched):

```bash
git switch main
git branch -D feature/pwa
cd web && npm install              # puts node_modules back to main's packages
```
