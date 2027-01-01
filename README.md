# Romeo Hub — روميو هب

An Arabic catalogue of open-source GitHub repositories that people are actually talking about right now. Instead of collecting everything, it picks: every repository gets a one-line Arabic explanation, a longer Arabic summary, its language, stars, last update, licence, topics and install command, and a page of its own.

Live: https://romeohub.pages.dev — tagline: «اكتشف المميز.. قبل أن يعرفه الجميع.»

The site is Arabic and right-to-left. This README is in English so the code and the decisions can be read by anyone reviewing it.

---

## What it is

- **156 repositories** in the bundled data, in nine categories: تطبيقات مفتوحة (open apps), فايب كودينج وسكيلز, وكلاء ومساعدين (agents), أدوات مطورين (dev tools), موديلات وتشغيل محلي (models and local inference), تعلم ومراجع (learning), ويب وموبايل, أمن وخصوصية, داتا وقواعد بيانات.
- **A page per repository** (`/repo/<slug>/`) with what it is, why it matters, and how to install it; plus nine category pages (`/cat/<section>/`) and an about page — 167 URLs in the sitemap.
- **Search** by repository name or owner, category chips, and a "new only" filter for repositories that appeared recently.
- **The site keeps itself current.** A background script pulls fresh repositories from GitHub's search API into the category they belong to, and new sections appear only when real repositories carry the topic.
- **Dark by default** with a warm brown palette and a light mode toggle; compact header, pill nav, the owner's cat logo, Arabic RTL throughout.

---

## How it is built

A static single-page app on Cloudflare Pages.

- **One HTML shell.** Every route — home, about, nine categories, 156 repositories — is served the same 3.8 KB `index.html`, which contains `<div id="root">` and loads the bundle. The app renders the page from the URL. (The deployed site ships 168 identical copies of that file, one per route, because it was uploaded as plain static files; a `_redirects` rule with a single copy does the same job.)
- **The app bundle** (`assets/index-*.js`, ~660 KB) is a React application built with Vite, plus its stylesheet. It holds the router, the cards, the repo pages, search and theming.
- **Five hand-written enhancement scripts** run alongside the bundle. They are plain ES5, unminified, and they are where most of the site's behaviour lives:

  | file | what it does |
  |---|---|
  | `rh-taxonomy.js` | rebuilds the sections around the owner's fixed list, and sorts every card by what the repository actually is (name, description, language, old tag) |
  | `rh-trending.js` | pulls fresh repositories from GitHub's search API into their category, using the same card markup as the baked ones; 15-minute cache, refreshed in the background, last good data kept on failure |
  | `rh-sections.js` | watches fresh repositories for topics no section covers yet, and turns the strongest into a section chip that filters in place — a topic only becomes a section when real repositories carry it |
  | `rh-repo.js` | in-site repository pages for cards that have no generated page |
  | `rh-motion.js` | a 100 ms page fade-in on the compositor; no click interception, no layout work |

- **Data** (`data/repos.json`): the 156 repositories with slug, owner, name, category, language, colour, stars, last update, one-line description, longer Arabic lead, English description, topics, licence and install command.
- **Cloudflare Pages**, direct upload, 348 files in the production deployment.

---

## Provenance: what is original, what is reconstructed

The original source of this project was never kept: the site was built and published straight to Cloudflare, without a repository. This project was rebuilt from a **restore package captured on 11 December 2026** from the production deployment `89acda56` of the `romeohub` Pages project (348 files, verified byte-for-byte against the live host when captured).

**Original and unchanged:**
- the five `rh-*.js` enhancement scripts — these were hand-written and shipped unminified, so they are the real source, not a reconstruction;
- `data/repos.json` — the repository data extracted from the shipped bundle;
- `index.html` (the shell), the images, the fonts, the brand icons, `sitemap.xml`, `robots.txt`, `manifest.webmanifest`.

**Reconstructed:**
- `src/app.bundle.pretty.js` and `src/app.bundle.pretty.css` are the shipped bundle and stylesheet **de-minified** — whitespace and line breaks only, no logic touched (the character counts match the shipped files exactly). They are readable, but they are the *compiled* React app: variable names are shortened and the original JSX/TS modules do not exist in them.

**Not recovered, and not invented:**
- the React component sources, the Vite configuration and `package.json` — so there is **no build step** in this repository: the site here is the built output plus its data and its hand-written scripts. Nothing in this repository can regenerate `assets/index-*.js` from source.
- No feature, section, repository or claim was added that the live site does not have.

If the app is ever to be developed further, the honest options are to write the components again from the de-minified bundle, or to start the app fresh and keep `data/repos.json` and the `rh-*` scripts, which are the parts that hold the content and the live behaviour.

---

## Repository layout

```
index.html              the app shell (one file for every route)
assets/                 the shipped bundle and stylesheet, the five rh-*.js scripts,
                        4 self-hosted woff2 fonts, 161 repository card images, brand mark
brand/                  app icons (32 / 180 / 512)
data/repos.json         the 156 repositories
src/                    readable copies: app.bundle.pretty.js, app.bundle.pretty.css,
                        rh-*.pretty.js (the five scripts, formatted)
_redirects              /* /index.html 200 — SPA fallback for static hosting
serve.py                tiny local server with the same fallback
sitemap.xml robots.txt manifest.webmanifest og.png
```

### Run it locally

```bash
python3 serve.py        # http://localhost:8000
```

or deploy the folder as-is to any static host; `_redirects` gives the SPA fallback on Cloudflare Pages, and `serve.py` does the same locally.

---

## Why these choices

- **A single-page app on static hosting.** The catalogue is one list with filters and a page per repository; rendering it in the browser keeps the deploy to plain files, with no server and no database, and makes search instant.
- **Data baked into the build, not fetched.** The 156 repositories ship inside the bundle, so the first screen is complete without a network round-trip.
- **Behaviour added by small scripts instead of a rebuild.** The `rh-*` layer lets the site gain fresh repositories, new sections and repository pages without touching the bundle or redeploying — which is also why the site can keep itself current while the app source is gone.
- **GitHub's search API from the browser, cached for 15 minutes.** No backend and no token, and a failure keeps the last good data instead of emptying the page.
- **Dark-first, warm palette.** The catalogue is read in the evening, on a phone; a dark warm-brown surface with a single accent keeps 156 cards calm. Light mode is a real theme, not an inversion.

---

## Honest limitations

- **The app source is gone.** This repository is the shipped build, de-minified, plus the real hand-written scripts and data. It cannot rebuild `assets/index-*.js`.
- **The data is a snapshot.** Stars, dates and repository lists are as of December 2026 plus whatever `rh-trending.js` fetches at runtime, so they go stale when nobody visits.
- **The dynamic layer needs GitHub.** Fresh repositories, the "new" filter and auto sections depend on GitHub's API being reachable; without it the site still shows the baked 156.
- **Known broken assets on the live site** when this was captured: a missing 512 icon, a misnamed font file, and an unused old `app.js` that is still uploaded.
- Repository descriptions and summaries are written in Arabic by the owner; this repository does not re-license the third-party projects it describes.

Deployment captured: `89acda56-0e0c-4e59-bca4-f61ad98de063`, production, 10 December 2026.
