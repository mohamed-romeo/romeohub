# Romeo Hub

An Arabic catalogue of open-source GitHub repositories that people are actually talking about right now. Instead of collecting everything, it picks: every repository gets a one-line Arabic explanation, a longer Arabic summary, its language, stars, last update, topics and install command, and a page of its own.

Live: https://romeohub.pages.dev — tagline: "Discover the standout before everyone else does."

## Screenshots

![The home page at desktop width](docs/screenshots/home-desktop.png)

![The home page at phone width](docs/screenshots/home-mobile.png)

*Every picture in this README is of the live site at romeohub.pages.dev, captured on 1 January 2027 - not of this rebuilt project. The rebuild is not visually verified; see the limitations below.*

![A category page — live site](docs/screenshots/category.png)

![A repository page — live site](docs/screenshots/repo-page.png)

The site is Arabic and right-to-left. This README is in English so the code and the decisions can be read by anyone reviewing it.

---

## What it is

- **156 repositories** in the bundled data, in nine categories: open apps, vibe coding and skills, agents and assistants, dev tools, models and local inference, learning and references, web and mobile, security and privacy, data and databases.
- **A page per repository** (`/repo/<slug>`) with what it is, why it matters, the facts (owner, stars, last update, language, licence, topics) and how to install it; plus a page per category (`/cat/<section>`) and an about page.
- **Search** by repository name, owner, one-liner or a word from the longer summary.
- **Dark by default** with a warm brown palette and an Arabic Kufi heading face; RTL throughout.

The live site shows more than the 156 baked repositories, because its enhancement scripts pull fresh ones from GitHub's search API at runtime (205 on the day this was captured, with 168 currently listed). This project does not reimplement that fill — see [What is implemented](#what-is-implemented-and-what-is-not).

---

## How it is built

A **Vite + React single-page app**, no other runtime.

```
index.html                the entry document (RTL, Arabic metadata, font preloads)
vite.config.js            Vite with the React plugin, output to dist/
package.json              react, react-dom, react-router-dom, vite
src/
  main.jsx                mounts the router
  App.jsx                 the route table: / , /cat/:cat , /repo/:slug , /about
  data.js                 loads data/repos.json and derives the category list,
                          search, number and date formatting, GitHub URLs
  styles.css              the whole design: dark warm palette, cards, chips, repo page
  components/Header.jsx   brand and navigation
  components/Footer.jsx
  components/Chips.jsx    the category filter row
  components/Card.jsx     one repository row: avatar, name, one-liner, stars, language, date
  pages/Home.jsx          hero, search, chips, the list
  pages/Category.jsx      the same list filtered to one category
  pages/Repo.jsx          one repository: lead, screenshot, facts, topics, install command
  pages/About.jsx         what the site is and where the data comes from
data/repos.json           the 156 repositories with Arabic copy
public/                   the repository card images, the four fonts, the brand icons,
                          and _redirects (the SPA fallback for static hosting)
recovered/                the shipped site as evidence (see below)
docs/screenshots/         the screenshots in this README
```

### Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/
npm run preview    # serve dist/
```

The build is verified: `npm install` and `npm run build` both pass and produce `dist/` (44 modules, ~275 KB JS, 4 KB CSS). Deploy `dist/` to any static host; `public/_redirects` gives the SPA fallback on Cloudflare Pages, so `/repo/<slug>` opens the app instead of a 404.

---

## Provenance: what is original, what is reconstructed

The original source of this project was never kept: the site was built and published straight to Cloudflare, without a repository. Everything here was rebuilt from a **restore package captured on 11 December 2026** from the production deployment `89acda56` of the `romeohub` Pages project (348 files, verified against the live host when captured).

**Original and unchanged** (kept in `recovered/`):

- the five `rh-*.js` enhancement scripts — hand-written and shipped unminified, so they are real source, not a reconstruction;
- `data/repos.json` — the repository data extracted from the shipped bundle;
- the images, the four fonts, the brand icons, the manifest, `robots.txt` and `sitemap.xml`.

**Reconstructed:**

- `src/` is a new React project written from the recovered bundle and the live site. It is **not** the original component code — that was never recovered. The bundle's compiled logic was read to reproduce the routes, the card, the chips, the search and the repo page; the components here are clean re-implementations of that behaviour, not decompiled files.
- `recovered/site/assets/index-*.js` and `index-*.css` are the shipped bundle and stylesheet, and `recovered/readable/` holds de-minified copies (whitespace only — the character counts match the shipped files exactly). They are kept as evidence of what the live site actually runs.

**Not recovered, and not invented:**

- the original JSX/TS modules, the original Vite configuration and any `package.json`. There is no way to regenerate the shipped bundle from this repository.
- No feature, section, repository or claim was added that the live site does not have.

---

## What is implemented, and what is not

Implemented here: the catalogue, per-repository pages, category pages, search, the count line, the about page, the design and the Arabic copy.

Not ported: the five `rh-*` scripts. On the live site they (a) pull fresh repositories from GitHub's search API into their category with a 15-minute cache, (b) regroup the cards into the owner's fixed section list, (c) promote new topics to sections, (d) render repo pages for cards with no generated page, and (e) fade pages in. They are kept in `recovered/site/assets/` as evidence; re-attaching them to this React app would mean rewriting them against the new DOM, which was not done.

---

## Why these choices

- **A single-page app on static hosting.** The catalogue is one list with filters and a page per repository; rendering it in the browser keeps the deploy to plain files, with no server and no database, and makes search instant.
- **Data baked into the bundle.** The 156 repositories ship inside the JS, so the first screen is complete without a network round-trip — the same reason the live site does it.
- **A small, readable component tree.** One component per idea (header, chips, card, page); the whole app is a few hundred lines, which is what a catalogue of this size needs.
- **Dark-first, warm palette.** The catalogue is read in the evening, on a phone; a dark warm-brown surface with a single accent keeps 156 cards calm.

---

## Honest limitations

- **This is a reconstruction, not the original project.** The behaviour matches the live site closely; the code does not.
- **The dynamic layer is missing** (see above), so this build always shows the baked 156 repositories.
- **The data is a snapshot.** Stars, dates and the repository list are as of December 2026, so they go stale.
- **Known broken assets on the live site** when it was captured: a missing 512 icon, a misnamed font file, and an unused old `app.js` that is still uploaded.
- Repository descriptions are written by the owner; this repository does not re-license the third-party projects it describes.

Deployment captured: `89acda56-0e0c-4e59-bca4-f61ad98de063`, production, 10 December 2026.
