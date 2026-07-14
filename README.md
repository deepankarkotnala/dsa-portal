# DSA Portal

A clean, light-themed practice portal for **507 curated DSA problems** across 13 topics — like LeetCode, but focused purely on systematic, pattern-first learning with progress tracking.

## Features

- **13 sections → sub-topics → problems**, each tagged with its algorithmic pattern and difficulty.
- **Contextual topic lessons on every question page**: plain-language explanations, Python syntax, pattern templates, worked examples, multiple solution approaches, common mistakes, and basic-to-intermediate practice.
- **In-browser Python**: write code in a real editor and run it instantly via [Pyodide](https://pyodide.org) (WebAssembly CPython — no install, no backend).
- **Test cases** for 30+ classic problems (`▶ tests` badge) — "Run Tests" validates your solution with ✅/❌ per case; passing all offers one-click "Mark as Completed".
- **Progress tracking**: To do → In progress → Completed per problem, saved automatically in your browser (`localStorage`).
- **Export / Import** progress as a JSON file — back up or move between machines.
- **Dashboard**: overall %, per-topic and per-difficulty progress, day streak, recent completions.
- **12-week study plan** with a settable start date and "you are here" highlighting.
- **Search** (`/` to focus) across all problems and patterns; filters by difficulty and status.
- **Notes and code auto-save** per problem.

## Run locally

Option 1 — just open it:

> Double-click `index.html`. (If Run doesn't work due to browser file:// restrictions, use option 2.)

Option 2 — tiny local server (recommended):

```bash
cd dsa-portal
python -m http.server 8000
# open http://localhost:8000
```

## Host on GitHub Pages

1. Push this folder to a GitHub repo.
2. Settings → Pages → Deploy from branch → `main` / root.
3. Done — the site is fully static.

The Python runtime (~12 MB) loads from the jsdelivr CDN the first time a visitor clicks **Run**, then is cached by the browser. Progress is per-browser; use Export/Import to move it.

## Notes

- Code runs in a Web Worker with a 15 s timeout — infinite loops can't freeze the page; the runtime resets on Stop/timeout.
- First "Run" ever takes a few seconds while Pyodide initializes; later runs are instant.
- Internet is required (Tailwind, CodeMirror, and Pyodide load from CDNs). Everything else works offline once cached.
