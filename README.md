# GPA Track

A local, offline-first CGPA planner for an IIIT-Hyderabad (CSD) degree — track
grades, project your final CGPA, and see what the remaining courses need to
average to clear a target.

The active project is **[`cgpa-app/`](cgpa-app)** (Vite + React) — see its
[README](cgpa-app/README.md) for setup, features, and how to run it as a
local desktop app. `cgpa.html` is the original single-file prototype, kept
for reference.

Sample grade data ships in `buildDefault()` in `src/App.jsx` purely to
demonstrate the app — swap in your own courses and grades; everything is
saved locally in your browser via `localStorage` and never leaves your
machine unless you explicitly export it.
