# Peak Circuit Breakers — self-hosted website and Team HQ

A standalone copy of the Peak Circuit Breakers website (FTC Team #32174). It includes the public site, the private Team HQ tools, the team's content, and local copies of the team's images. It does not use Lovable, Supabase, or any other hosted backend from the original site.

The public website can be hosted free on GitHub Pages. Team HQ needs the included Node server (see [Host on GitHub Pages](#host-on-github-pages-free)).

**Live site:** <https://ftcpeakcircutbreakers.github.io/peak-circuit-breakers/>. GitHub Pages is already enabled for this repository. To update the live site, push changes to `main`.

## What is included

**Public pages**

- Home, Team, Robot, Coding, Past Seasons
- Schedule, Match Record, Build Log, Season Journal and journal posts
- Awards, Gallery, Alumni
- Alliance strategy board at `/alliance/CODE` (needs the Node server)
- Dark and light themes, mobile navigation, a 404 page, and a generated 404 fallback for static hosts

**Team HQ** (sign in at `/hq`; needs the Node server)

- Dashboard, Tasks, Meeting Journal (notes, tags, attendance), Schedule (events and checkpoints), Match Results, Build Log
- Edit Team, Edit Robot (specs, subsystems, 3D model URL), Code Library
- Edit Home & Story, Awards, Gallery, Journal, Outreach, Alumni
- Alliance Board, Scouting, Telemetry CSV viewer, Judge Q&A
- Parts Inventory, Budget with CSV export, Splat Capture photo bundle

HQ changes are saved on the Node server in `data/db.json` and appear on the public pages right away.

## Requirements

- Node.js 20.12 or newer (Node 24 is recommended)
- npm

## Run locally

```bash
cp .env.example .env
# Edit .env and set TEAM_CODE (for all members) and EXEC_CODE (for executives).
npm install
npm run dev
```

Open <http://localhost:3000>. Team HQ is at <http://localhost:3000/hq>.

`npm run dev` starts two processes:

- The API and file server on port `8787`
- The Vite development server on port `3000`, which proxies `/api` and `/uploads` to the API

Use the team code from your `.env` to sign in. Members only need the team code. Executives check **Sign in as Executive** and enter the executive code.

## Run in production

```bash
npm install
npm run build
npm start
```

The server listens on port `3000` by default (`PORT` changes it) and serves both the built site and the API.

Set these environment variables on the server:

| Variable | Purpose | Default |
| --- | --- | --- |
| `TEAM_CODE` | Team sign-in code. Required. | none |
| `EXEC_CODE` | Executive sign-in code. Required. | none |
| `PORT` | HTTP port. | `3000` |
| `DATA_DIR` | Folder for the database and uploads. | `./data` |
| `SESSION_DAYS` | Sign-in lifetime in days. | `7` |
| `CORS_ORIGIN` | Web origins allowed to call this server from a separately hosted HQ page, comma-separated. Example: `https://yourname.github.io`. | none |

## Run with Docker

```bash
cp .env.example .env
# Fill in TEAM_CODE and EXEC_CODE in .env
docker compose up -d --build
```

Open <http://localhost:3000>. The `peak-data` volume keeps `data/db.json` and uploaded files between restarts.

To back up, copy the volume data or `data/db.json` and `data/uploads`.

If `server/seed.private.json` is in your project folder, the Docker build copies it into the image and the first start uses the full HQ data. Keep that image private and do not push it to a public registry. For a public-only image, add `server/seed.private.json` to `.dockerignore` before you build.

## Host on GitHub Pages (free)

**Already set up:** this repository is live at <https://ftcpeakcircutbreakers.github.io/peak-circuit-breakers/>. GitHub Pages is on and uses **Source: GitHub Actions**. To update the live site, edit the project and push to `main`. The workflow deploys the new version. The steps below explain how to set up a fresh copy.

GitHub Pages can host the public website for free. It only serves static files, so it cannot run the included Node server. On a GitHub Pages site:

- All public pages work, using the content bundled from `src/data/seedPublic.json`.
- Team HQ sign-in and saving do not work. The HQ link shows a page that explains why.
- Alliance strategy boards do not work.
- You can connect a separately hosted HQ server later (see [Connect Team HQ](#connect-team-hq-optional)).

A GitHub Actions workflow (`.github/workflows/deploy-pages.yml`) builds the site and deploys it each time you push to `main` or `master`. It reads the correct subpath from GitHub Pages, so links and images work at `https://YOUR-NAME.github.io/REPO-NAME/`.

### 1. Create the repository

1. Sign in at <https://github.com> (a free account is enough).
2. Click **+** (top right) → **New repository**.
3. Enter a name, for example `peak-circuit-breakers`.
4. Choose **Public**. Free GitHub Pages sites use public repositories. (Private repositories need GitHub Pro; students can get it free with the GitHub Student Developer Pack.)
5. Do not add a README, `.gitignore`, or license. Click **Create repository**.

### 2. Turn on GitHub Pages

In the new repository, open **Settings → Pages**. Under **Build and deployment → Source**, select **GitHub Actions**.

Do this before the first push. If you push first, the workflow fails; after you change the source, open the **Actions** tab, open the failed run, and click **Re-run all jobs**.

### 3. Upload the project

Use one of these methods. Git and GitHub Desktop respect `.gitignore`, so your codes and private data are not uploaded.

**Option A — GitHub Desktop (no commands)**

1. Install GitHub Desktop from <https://desktop.github.com> and sign in.
2. In GitHub Desktop, click **File → Clone repository**, choose the `peak-circuit-breakers` repository you made in step 1, and pick a place on your computer. This makes an empty local folder for the repository.
3. Put the project files inside that local folder. Copy every file and folder from the project, but leave out any `.git` file or folder from another checkout.
4. GitHub Desktop now lists the files. Enter a summary such as `Initial site`, click **Commit to main**, then click **Push origin**.

**Option B — Git commands**

Run these in the project folder. Replace `YOUR-NAME` with your GitHub user name.

```bash
git init -b main
git add .
git commit -m "Initial site"
git remote add origin https://github.com/YOUR-NAME/peak-circuit-breakers.git
git push -u origin main
```

If your project folder already has a `.git` file or folder from another repository (some tools create a `.git` file), do not run `git init` in it. Remove that `.git` file or folder first, or use the GitHub Desktop steps and copy only the project files.

Do not drag files into the GitHub website uploader. It does not respect `.gitignore` and could upload `.env` or private data.

### 4. Open your site

The push starts the **Deploy to GitHub Pages** workflow. Open the repository's **Actions** tab and wait for the run to finish.

Your site address is shown on the workflow run and under **Settings → Pages**:

```text
https://YOUR-NAME.github.io/peak-circuit-breakers/
```

If the repository is named `YOUR-NAME.github.io`, the address is `https://YOUR-NAME.github.io/` instead. GitHub Pages can take a minute to show a new site.

### Update the site

- **Pages, text, styles, layout:** edit files in `src/` or `public/`, then commit and push. The workflow redeploys.
- **Public content** (members, events, build log, journal, gallery, awards, and so on): edit `src/data/seedPublic.json` and push, or edit the content in local Team HQ and run:

  ```bash
  npm run export:public
  ```

  This reads `data/db.json`, writes `src/data/seedPublic.json` and a public-only `server/seed.json`, and copies referenced uploads from `data/uploads/` to `public/uploads/`. It also deletes files from `public/uploads/` that public content no longer uses, so hidden or deleted uploads do not stay online. Commit and push the changed files.
- **Team HQ data** (tasks, meetings, attendance, budget, parts, scouting): stays on your Node server and is not part of the GitHub Pages site.

### Custom domain (optional)

1. Create `public/CNAME` with one line: your domain, for example `www.example.com`.
2. In the repository, open **Settings → Pages → Custom domain**, enter the domain, and follow the DNS instructions GitHub shows.
3. Commit and push. The workflow reads the base path from GitHub Pages, and the custom domain uses the root path `/`.

### Files that never go to GitHub

`.gitignore` excludes these:

- `.env` — your Team Code, Executive Code, and other secrets
- `server/seed.private.json` — the full starter database with the team's private HQ data (tasks, meetings, attendance, budget, parts, full code)
- `data/db.json` and `data/uploads/` — your live local HQ database and uploads
- `.reference/`, `node_modules/`, `dist/`

The committed `server/seed.json` holds public content only. The full starter data stays in `server/seed.private.json` on your computer. Keep a copy of it somewhere safe.

If you want the full starter data in a **private** GitHub repository, remove `server/seed.private.json` from `.gitignore` and add the file with Git. Do not do this in a public repository.

### If something goes wrong

- **The workflow fails at "Setup Pages":** Pages is not on, or its source is not GitHub Actions. Open **Settings → Pages**, set **Source** to **GitHub Actions**, then open the failed run in **Actions** and click **Re-run all jobs**.
- **The workflow did not run:** Check that the files are on the `main` or `master` branch, including `.github/workflows/deploy-pages.yml`.
- **The site has no styles or images:** Open the **Actions** tab and make sure the latest run finished without errors. The workflow sets the subpath for you; do not set `VITE_BASE` yourself.
- **A content change is not on the site:** Push the changed files (including `src/data/seedPublic.json`), then wait for the workflow to finish. You may need to refresh the page without cache.

### Connect Team HQ (optional)

To use Team HQ from your GitHub Pages site, host the included Node server on a computer or a Node hosting service (Render, Railway, Fly.io, a VPS, or a school server), then connect the static site to it:

1. On the server, set `TEAM_CODE`, `EXEC_CODE`, and `CORS_ORIGIN`. Use your Pages origin, for example `CORS_ORIGIN=https://YOUR-NAME.github.io`. Keep `data/` (or `DATA_DIR`) on a persistent disk so HQ edits are not lost.
2. In the GitHub repository, open **Settings → Secrets and variables → Actions → Variables** and click **New repository variable**. Set the name to `VITE_API_URL` and the value to your server address, for example `https://peak-hq.onrender.com` (no `/api` at the end).
3. Open the **Actions** tab, open **Deploy to GitHub Pages**, and click **Re-run all jobs**. A new push also works.
4. Open `https://YOUR-NAME.github.io/peak-circuit-breakers/hq` and sign in.

Without `VITE_API_URL`, the HQ link shows a notice and the public site uses the bundled content. With it, public pages load live content from your server and fall back to the bundled content if the server cannot be reached.

## Other hosting notes

### Full site with Team HQ

Host the Node server on any machine or platform that runs Docker or Node.js. Examples: a VPS, a home server, Render, Railway, Fly.io, or a school server. Point your domain at the server and put HTTPS in front of it.

The server must keep `data/` on a persistent disk, or HQ edits will be lost when the container restarts.

### Static-only hosting

`npm run build` creates a `dist/` folder that you can upload to any static host (Netlify, Cloudflare Pages, S3, Nginx).

- For public-only static builds, run `VITE_STATIC_HOST=true npm run build`. Add `VITE_BASE=/subpath/` if the site is served from a subpath. The GitHub Pages workflow sets both for you.
- `dist/404.html` is a copy of `dist/index.html` for static hosts that use a 404 page (GitHub Pages). `public/_redirects` covers Netlify and `vercel.json` covers Vercel deep links.

Build-time variables used by the GitHub Pages workflow (you normally do not set these by hand):

| Variable | Purpose |
| --- | --- |
| `VITE_BASE` | Subpath for assets and routes, for example `/peak-circuit-breakers/`. GitHub Pages provides it. |
| `VITE_STATIC_HOST` | `true` tells the app it is on a static host. HQ and alliance boards then need `VITE_API_URL`. |
| `VITE_API_URL` | Address of a separately hosted HQ server, for example `https://peak-hq.onrender.com`. |
| `VITE_REPO_URL` | Link to the source repository, used by the HQ notice page. |

## Data and backups

- On first start, `data/db.json` is created from `server/seed.private.json` if that file exists, or from `server/seed.json` (public content only) otherwise.
- To reset all content to the starter data, stop the server, delete `data/db.json` (and `data/uploads` if you want to remove uploaded files), then start it again.
- Existing images are in `public/media/seed/` and are copied into `dist/media/seed/` at build time.
- New HQ uploads are stored in `data/uploads/` and served at `/uploads/...`.
- `npm run export:public` copies the public part of `data/db.json` into `src/data/seedPublic.json` and `server/seed.json`. It copies public uploads into `public/uploads/` and removes files there that public content no longer references. Keep other files out of `public/uploads/`.

## Customize

- **Team and public content:** use Team HQ. Changes save to the server database. For the GitHub Pages site, run `npm run export:public` and push.
- **Static site content without the server:** edit `src/data/seedPublic.json` directly.
- **Colors and fonts:** edit CSS variables in `src/index.css` and the font imports in `src/main.tsx`.
- **Page copy and layout:** edit files in `src/pages/` and `src/components/`. HQ pages are in `src/hq/pages/`.
- **Server routes and permissions:** edit `server/index.mjs`. Public content shaping is in `server/public-content.mjs`.

## Security notes

- `.env` is ignored by git. Never commit real sign-in codes.
- Change the codes before putting the site online.
- Use HTTPS in production so codes and session tokens are encrypted in transit.
- Team HQ is intended for team members. It does not include per-member accounts or fine-grained roles; everyone with the team code can edit team content, and the executive code unlocks the executive sign-in flag.
- Sessions are stored in `data/db.json` and expire after `SESSION_DAYS`.
- Set `CORS_ORIGIN` only to the sites you control. It lets those pages call the HQ API from a browser.
- A public GitHub repository shows every committed file to everyone. Check `git status` before you push. The private starter data, `.env`, and `data/` are ignored by git.

## Project layout

```text
.github/workflows/  GitHub Pages deploy workflow
server/             Express API, auth, uploads, static serving, seed data
src/pages/          Public site pages
src/hq/             Team HQ layout, data providers, shared UI, and HQ pages
src/components/     Public navigation, footer, hero scene, shared pieces
src/data/           Public content types and bundled static content
src/lib/            API client, configuration, and helpers
src/assets/         Bundled logos and page images
public/media/       Local copies of team photos for the seed database
scripts/            Post-build 404 fallback and public content export
data/               Created at runtime: database and uploads (not committed)
```
