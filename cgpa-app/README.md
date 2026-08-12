# CGPA Control

A local CGPA planner for an IIIT-Hyderabad (CSD) degree — all 10 graded
semesters, a live run-to-target projection, an SGPA trend chart, a grade
distribution breakdown, a what-if target solver, and a cutoff ruler. Your
edits save automatically to the browser via `localStorage` (key
`cgpa-planner-v2`).

## Features

- **Editable target CGPA** — the 8.5 "ceiling" used throughout the app is a
  plain number field; change it and the ruler, the header delta, and the
  trend chart's reference line all update live.
- **SGPA trend chart** — an inline SVG line chart of SGPA across your graded
  semesters, with a dashed target line and a hover tooltip per point.
- **Grade distribution** — a bar chart of credits earned per letter grade.
- **What-if solver** — set a target CGPA and see the average the remaining
  open credits need to hit it, for end of Year 3 or the full degree.
- **Backup & restore** — export the full planner state as JSON and re-import
  it later (or on another machine); also export the transcript as CSV for a
  spreadsheet.
- **Offline-first** — everything above works fully offline; nothing leaves
  the browser except the files you explicitly export.

This is a [Vite](https://vite.dev) + React app. The original single-file
`cgpa.html` lives one directory up; this project is the same app, extracted so
you can develop on it and launch it like a desktop app — **fully offline**
(React is bundled locally; no CDN).

## Open it with a single click

Double-click **`CGPA-Control.html`** (in this folder) — it opens in your default
browser just like any web page. No terminal, no server, fully offline. You can
copy it anywhere (e.g. your Desktop); it's a single self-contained file.

```bash
npm run build:single   # (re)generates CGPA-Control.html
```

> If double-clicking opens it in a text editor instead of the browser,
> right-click → **Open With** → your browser (or set the browser as the default
> app for `.html`).

> **Note on saved grades.** Grades live in the browser's `localStorage`, keyed by
> where the page is opened from. The double-click file uses a `file://` origin;
> `./run.sh` (below) uses `http://localhost:8123`. Each remembers its own grades
> and they don't transfer between the two — pick one way to open the app and
> stick with it. Keep `CGPA-Control.html` in the same location so it keeps its
> saved grades.

## Develop (hot reload)

```bash
npm install      # first time only
npm run dev      # http://localhost:5173 with hot module reload
```

Edit `src/App.jsx` and the browser updates instantly. All component code,
styling, grade data, and logic live in that one file.

## Build

```bash
npm run build    # outputs a static bundle into dist/
```

`vite.config.js` sets `base: './'`, so the built assets use relative paths.

```bash
npm run build:single   # build, then inline everything into CGPA-Control.html
```

`build:single` runs the normal build and then `scripts/inline.mjs`, which inlines
the JS and CSS into one double-clickable `CGPA-Control.html` (a plain `dist/`
build can't be opened via `file://` — the browser blocks the external module
script for CORS reasons, which is exactly what inlining avoids).

## Launch as a desktop app (fixed-port server)

```bash
./run.sh
```

`run.sh` serves the built `dist/` on a **fixed port (8123)** and opens
<http://localhost:8123> in your default browser. The fixed port matters: because
`localStorage` is per-origin, keeping the same `http://localhost:8123` origin is
what makes your saved grades persist across launches. If `dist/` doesn't exist
yet, `run.sh` builds it for you first.

### Add it to the applications menu

Install the launcher and refresh the menu:

```bash
install -Dm644 /home/aakarsh-mishra/Desktop/gpa_track/cgpa-app/cgpa.desktop \
  ~/.local/share/applications/cgpa.desktop
update-desktop-database ~/.local/share/applications 2>/dev/null || true
```

Then search **“CGPA Control”** in your app launcher. (It appears under the
*Education* category.)

## Project layout

```
cgpa-app/
├─ CGPA-Control.html # ← double-click this to open the app (self-contained)
├─ index.html        # mounts #root, loads src/main.jsx
├─ src/
│  ├─ main.jsx       # ReactDOM.createRoot(...).render(<App />)
│  ├─ App.jsx        # the entire app (components, grade data, logic)
│  └─ index.css      # page background only; all UI styling is inline in App.jsx
├─ scripts/
│  └─ inline.mjs     # bundles dist/ into the single CGPA-Control.html
├─ vite.config.js    # base: './'
├─ run.sh            # serve dist/ on :8123 and open the browser
├─ cgpa.desktop      # Ubuntu app-menu launcher
└─ dist/             # production build (created by `npm run build`)
```
