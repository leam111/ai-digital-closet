# Refactor report: branch `refactor/structure`

Date: 2026-12-27. This file is **not committed** on purpose. Delete it whenever you like.

## Summary

- **23 small commits** on `refactor/structure`. `main` is untouched. Nothing was merged and nothing was pushed.
- Safety tag: `backup-before-refactor` points at `2e98e0a`, the same commit as `main`.
- After every commit I ran three checks:

  | Check | Result after every step |
  |---|---|
  | `npm run build` (in `/web`) | ✅ passed every time |
  | oxlint | ✅ 0 errors. Warnings went from 29 to 9. |
  | Built CSS file | ✅ **byte-for-byte identical** to before (`index-BvzpUuxn.css`) |

- Vite names the CSS file after its content. The name never changed, so **no CSS rule and no CSS order changed**.
- The `.css` files themselves have **0 lines changed**. They were only moved with `git mv`.
- `pytest` in `/api` at the end: **35 passed**.
- **Fresh clone test:**
  - Before: a fresh clone of the repo **failed to build**. Git ignores the clothing pictures, so 19 imports pointed at missing files.
  - After: a fresh clone **builds** (checked twice). See commit 16.
- Never read, printed or committed: any `.env` file, `web/public/cher-cutout.png`, `web/src/assets/cher.mp4`.
- Nothing in `web/public` or `web/src/assets` was added, removed, renamed or edited.
- Nothing in `/api` changed except `api/.env.example`.

---

## 1. What changed, commit by commit (oldest first)

### Part A: the new folder layout (4 commits)

The CSS files, the page files, the reusable components and the plain JS helpers are no longer mixed together:

```
web/src/
├── main.jsx, App.jsx          entry files stay at the root
├── pages/                     one file per route
│   Landing, Login, Register, Closet, Shuffle, Looks, Overview, Settings, NotFound
├── components/                reusable pieces
│   AtelierNav, AuthLayout, Carousel, ColorPicker, ConfirmModal,
│   LandingDemo, StylistChat, Swatch, WakingBanner, demoPieces
├── styles/                    ALL css
│   ├── theme.css, ui.css
│   ├── pages/                 Landing, Auth, Closet, Shuffle, Looks, Overview, Settings, NotFound
│   └── components/            AtelierNav, AuthLayout, Carousel, ColorPicker, ConfirmModal, StylistChat, WakingBanner
├── lib/                       plain .js
│   api, supabaseClient, demo, brand, categories, colors, occasions, passwordRules
└── assets/                    unchanged
```

| # | Commit | In simple words |
|---|---|---|
| 1 | `refactor: move plain JS helpers into web/src/lib` | 8 `.js` files moved. Only the `import` lines changed. |
| 2 | `refactor: move all stylesheets into web/src/styles` | 17 `.css` files moved. Each `import "...css"` stayed on the **same line of the same file**, so the browser still loads the CSS in the same order. |
| 3 | `refactor: move reusable components into web/src/components` | 10 component files moved. Only import paths changed (`./lib/` became `../lib/`, and so on). |
| 4 | `refactor: move route pages into web/src/pages` | 9 page files moved. Only import paths changed. |

### Part B: dead code (5 commits)

| # | Commit | In simple words |
|---|---|---|
| 5 | `chore: remove the unused WardrobePreview component` | No file imported it. Deleted. |
| 6 | `chore: remove unused imports and variables` | Settings: unused `Link`, `userId`, `shortId`. StylistChat: unused `API_URL`. main.jsx: the **second** `import theme.css` did nothing. The first one, which decides the order, stays. |
| 7 | `chore: remove the never-used "coming soon" branch on the landing steps` | No step has `soon`, so that code never ran. |
| 8 | `chore: drop unused catch parameters` | `catch (error) {` became `catch {` in 17 places where `error` was never used. Same behaviour, 17 fewer lint warnings. |
| 9 | `fix: correct the awindowTitle typo on the login page` | The prop was misspelled, so it was ignored. It looked right only by luck (the default text is the same). |

### Part C: your decisions (10 commits)

| # | Commit | In simple words |
|---|---|---|
| 10 | `refactor: use APP_NAME instead of typing the app name` | The nav, the landing top bar and footer, the auth layout, login and register now read the name from `lib/brand.js`. Upper-case places use `APP_NAME.toUpperCase()`, so the text is identical. |
| 11 | `chore: stop loading the unused Press Start 2P font` | Removed from the Google Fonts link in `index.html`. No style used it. |
| 12 | `fix: ignore a second click while an edit is being saved` | Edit pop-ups in Closet and Looks: a double click used to send the save twice. Now the second click is ignored until the first save finishes. |
| 13 | `fix: do not stay on "loading..." forever if the session check fails` | If Supabase can't read the session, the app now continues as "logged out" instead of hanging. |
| 14 | `fix: fall back to the local API address in dev when VITE_API_URL is missing` | With `npm run dev`, a missing `VITE_API_URL` now means `http://127.0.0.1:8000`. A production build doesn't guess. |
| 15 | `fix: show the right picture for demo shoes 4, 5 and 6` | They all showed `shoes3.png`. Now each uses its own picture. ⚠️ **Visible change**, as you asked. |
| 16 | `fix: let the site build even when the demo pictures are missing` | `demoPieces.jsx` now finds the pictures with `import.meta.glob`, which skips missing files instead of breaking the build. The small landing shuffle demo hides itself if pictures are missing. With pictures present it's the same as before. |
| 17 | `fix: show a sparkle when the chat launcher picture is missing` | If `/cher-cutout.png` can't load (it isn't in git), the round chat button shows ✦ instead of a broken-image icon. |
| 18 | `content: replace the film references shown to users` | See the wording table below. ⚠️ **Visible change**, as you asked. |

**Wording changes in commit 18:**

| Before | After | Where |
|---|---|---|
| CHER'S WARDROBE | YOUR WARDROBE | Login / Register video panel |
| "Totally crucial." | "Dressed in seconds." | Login / Register video panel |
| BEVERLY HILLS · DIGITAL WARDROBE | SMART CLOSET · DIGITAL WARDROBE | Landing hero |
| "As if this closet were empty." | "A fresh closet, ready to fill." | Empty Closet |
| "Nothing saved yet — as if!" | "Nothing saved yet." | Empty Looks |
| alt text "Cher stylist" | alt text "AI stylist" | Chat button picture |

### Part D: professional files (5 commits)

| # | Commit | In simple words |
|---|---|---|
| 19 | `chore: add an .editorconfig` | Tells editors: 2 spaces for JS, CSS, HTML, JSON, YAML and SQL; 4 spaces for Python. |
| 20 | `chore: add web/.nvmrc (Node 22)` | `nvm use` (or fnm) in `/web` picks Node 22. Vite 8 needs 20.19+ or 22.12+. |
| 21 | `chore: tidy .gitignore and add the film-file rule` | Grouped with comments. Added `.venv/`, `.pytest_cache/`, `dist/`, `*.log`, `.vscode/`, `.idea/`, `.DS_Store`, `Thumbs.db`, plus explicit lines for the two film files. |
| 22 | `chore: list DEMO_AI_LIMIT in api/.env.example` | `main.py` reads it, but the example file didn't list it. It's added commented out, with the default 60. |
| 23 | `docs: update the README for the new layout and fix wrong facts` | New folder tree. LICENSE link now points to `web/LICENSE`. The bucket is created by the migration. The demo button depends on the demo email and password. The README no longer claims a "malformed JSON" test (there isn't one). Node 22. |

---

## 2. Decisions I made alone

1. **Where the "demo pieces" file lives.** `demoPieces.jsx` holds both data and a small picture component, so it went into `components/`, not `lib/` (which is for plain `.js` only).
2. **Kept the name `AtelierNav`.** You said the `atelier-` names are fine. Renaming the component wasn't needed for the layout.
3. **CSS rules left exactly as they were, including unused ones.** Your hard rule says "all CSS rules as they are", and that wins over dead-code removal. These classes are still in the CSS but no JSX uses them:
   - `ui.css`: `.page`, `.page-narrow`, `.row`, `.card`, `.tag`, `.muted`, `.brand`, `.empty-state`, `.btn.active`
   - `Looks.css`, `Settings.css`, `Shuffle.css`: `.looks-nav`, `.looks-pill`, `.looks-pill-accent`, `.settings-nav`, `.settings-pill`, `.settings-pill-soft`, `.shuffle-nav`, `.shuffle-pill`, `.shuffle-pill-soft`
   - Other CSS files: `.mono-text`, `.demo-svg`, `.lp-step.is-soon`, `.lp-soon`
   - Also left in place: the unused `--font-pixel` variable and a duplicated comment line in `Landing.css`.

   They can be removed later in a "CSS only" pass.
4. **Busy guard is invisible.** I used a `useRef` flag instead of disabling the button or showing "saving…", so nothing on screen changes.
5. **API fallback works only in dev.** A production build with a missing `VITE_API_URL` doesn't fall back to `127.0.0.1`, so a live site never quietly calls a visitor's own computer.
6. **The safe fallback for the pictures was code, not git.** I didn't commit any images (rule 4 and the film-file rule). The build now copes with missing pictures instead.
7. **New wording.** I chose short, neutral replacements in the same tone (see the table above). "FALL FASHIONS · ARCHIVE" stayed, because it isn't a film reference.
8. **File names and class names that contain "cher" stayed:** `cher.mp4`, `cher-cutout.png`, `sc-cher-img`, and CSS comments. Users never see them, and assets and CSS were off limits.
9. **`.editorconfig` has no line-ending or final-newline rules.** Git converts line endings on your Windows machine, and those rules would make editors rewrite files you didn't touch.
10. **`.nvmrc` lives in `web/`, and there is no `engines` field in package.json**, to keep it small.
11. **`.gitignore` keeps `*.png` / `*.jpg`**, so no picture can be committed by accident.
12. **I edited `api/.env.example`** even though `/api` was "propose only", because you listed `.env.example` in your decisions. No Python code changed.
13. **I fixed the README**, because the new folder layout would have made it wrong.

---

## 3. Skipped, and why

**Needs your decision:**
- ⚠️ **`web/src/assets/cher.mp4` is still tracked by git.** It was committed on `main` before today. A `.gitignore` line can't un-track a file. Un-tracking it (`git rm --cached`) would remove an asset from the repo, and the login page imports it, so I left it. If you want it out of git, that's a separate decision. It also stays in the old history unless the history is rewritten.

**Out of scope (only proposed):**
- **API changes:**
  - Block "delete look" for the demo account (today one visitor can empty the shared demo).
  - Turn `print()` into `logging`.
  - Decide what to do with the unused `/suggest` route.
  - Add tests for `stylist.py`, `guess_occasion`, `rate_ok`, the `clean_*` helpers, and the routes (using FastAPI's `TestClient`).
- **Accessibility:**
  - `ConfirmModal`: add `role="dialog"`, close with Escape, move keyboard focus into it.
  - Add labels to the placeholder-only inputs.
  - Add an `aria-label` to the chat send button.

  These were in the audit but weren't in your list, and some need small visual checks.
- **Sharing duplicate code:**
  - A shared "load closet" helper for Closet, Shuffle, Looks and Overview.
  - Have Register reuse `firstPasswordProblem`.
  - Merge the copied `:root` blocks in the CSS. ⚠️ Careful: today `--espresso`, `--blush` and `--surface` have different values in different files, and the file loaded last wins. Merging them would change colours.
- **A GitHub Actions job for the web build and lint.** Not asked for. It would now pass on GitHub thanks to commit 16.

**Left alone:**
- The 9 remaining lint warnings: 6 × "setState inside an effect", which works fine today, and 3 × "a component file also exports data". Fixing them means changing how pages load data, and that is a behaviour risk.
- `index.html` keeps its own `<title>AI Digital Closet</title>`. HTML can't import JS, and `main.jsx` already sets the title from `APP_NAME`.

**Nothing failed.** No step needed the "undo after 3 tries" rule.

**Side effects on your disk (not in git):**
- `npm run build` left a fresh `web/dist/` folder. It's ignored by git, and safe to delete or keep.
- `REFACTOR_REPORT.md` (this file) is untracked.

---

## 4. Checklist to test by hand

Start both servers:

```bash
cd api && uvicorn main:app --reload    # terminal 1
cd web && npm run dev                  # terminal 2
```

Then open http://localhost:5173.

Check every page twice: once on a **desktop width**, and once at **phone width** (DevTools → toggle device toolbar → for example iPhone SE, 375 px). For each page, compare with `main`. To see `main`: `git switch main`, look, then `git switch refactor/structure`.

**Logged out**
- [ ] **Landing `/`**
  - Cream, rose and gold look unchanged.
  - Top bar shows "AI Digital Closet".
  - Hero badge now says "SMART CLOSET · DIGITAL WARDROBE".
  - Hero picture shows a top, a bottom and shoes.
- [ ] **Landing shuffle demo**
  - Arrows, Lock, and "Shuffle unlocked pieces" all work.
  - Shoes 4, 5 and 6 are now **different** shoes.
  - On a phone, the buttons don't crowd.
- [ ] **Landing stylist preview:** the sample chips reply, Reset works, and the input sends.
- [ ] **Landing "How it works":** 4 steps look the same as before.
- [ ] **Landing footer:** "AI Digital Closet · Your wardrobe, styled by AI" and "Log in".
- [ ] **Login `/login`**
  - Video plays, and Pause/Play works.
  - Text says "YOUR WARDROBE" and "Dressed in seconds.".
  - Label "AI DIGITAL CLOSET".
  - Log in / Sign up pills are visible on a small phone.
  - Eye button works.
  - A wrong password shows the error.
- [ ] **Register `/register`:** same panel, the password rules tick live, "show/hide" works.
- [ ] **404:** go to `/banana`. The 404 card shows "Back to the home page".

**Logged in**
- [ ] **Nav**
  - Brand "AI Digital Closet". All links work.
  - Phone: burger opens and closes, Escape closes it, Logout works.
- [ ] **Closet `/closet`**
  - Upload a piece (name, category, colour, photo).
  - Filters, colour filter and search work.
  - Edit a piece, and **double-click "save"**: only one save happens, the pop-up closes, and "item updated" shows.
  - Delete a piece.
  - With an empty closet: "A fresh closet, ready to fill.".
- [ ] **Shuffle `/shuffle`:** carousels, arrows, "Keep this", skip shoes, "Surprise me", saving a look (and saving it again: "already saved").
- [ ] **Looks `/looks`**
  - Occasion filter works.
  - Edit a look, **double-click save**: one save.
  - Delete a look.
  - With no looks: "Nothing saved yet.".
- [ ] **Overview `/overview`:** tiles, colour bar, latest pieces, "not in any look".
- [ ] **Settings `/settings`:** copy email, change password (rules list), the delete-account pop-up opens and Cancel closes it, Logout.
- [ ] **Stylist chat (any logged-in page)**
  - The round button shows the picture.
  - Speech bubble opens the chat.
  - Chips send, a look can be saved, "New chat" and ✕ work.
  - Phone: the panel fits the screen.
- [ ] **Waking banner:** stop the API and reload a page. After about 4 seconds the "Waking up the stylist…" banner appears.

**Fallback checks (optional)**
- [ ] Temporarily rename `web/public/cher-cutout.png` and reload. The chat button shows ✦ instead of a broken image. Rename it back.
- [ ] Temporarily remove `VITE_API_URL` from your `web/.env`, then restart `npm run dev`. The app still talks to the local API. Put it back.

---

## 5. Commands to review the branch

```bash
git switch refactor/structure

git log --oneline main..HEAD          # the 23 commits
git diff --stat main                  # files changed (moves show as renames)
git diff -M main -- '*.css'           # should print nothing: no CSS line changed
git show <commit-id>                  # look at one commit in detail

cd web && npm run build && npm run lint
cd ../api && pytest                   # 35 passed
```

To throw everything away (main is untouched anyway):

```bash
git switch main
git branch -D refactor/structure      # the backup tag stays: backup-before-refactor
```
