# Peak Circuit Breakers — self-hosted website and Team HQ

A standalone copy of the Peak Circuit Breakers website (FTC Team #32174). It includes the public site, the private Team HQ tools, the team's content, and local copies of the team's images. It does not use Lovable, Supabase, or any other hosted backend from the original site.

The public website is hosted free on GitHub Pages. Team HQ runs on a hosted API with a database and file storage, so the live site works without a local server. You can also run the included Node server on your own computer.

**Live site:** <https://ftcpeakcircutbreakers.github.io/peak-circuit-breakers/>. GitHub Pages is already enabled for this repository. To update the live site, push changes to `main`.

**Live Team HQ:** <https://ftcpeakcircutbreakers.github.io/peak-circuit-breakers/hq>. Sign in with your Team Code (and Executive Code for executive access). The live GitHub Pages site is connected to the hosted Team HQ server at <https://peak-circuit-breakers-team-hq-hbqq0o.freebuff.site>. No computer is needed.

**Host from a Windows laptop:** double-click `Start-Peak-Hotspot.cmd` to run the site and Team HQ from the laptop for friends on its hotspot. See [Host from a Windows laptop over hotspot](#host-from-a-windows-laptop-over-hotspot).

## What is included

**Public pages**

- Home, Team, Robot, Coding, Past Seasons
- Schedule, Match Record, Build Log, Season Journal and journal posts
- Awards, Gallery, Alumni
- Alliance strategy board at `/alliance/CODE` (uses the Team HQ API)
- Dark and light themes, mobile navigation, a 404 page, and a generated 404 fallback for static hosts

**Team HQ** (sign in at `/hq`; uses the hosted API on the live site, or the Node server locally)

- Dashboard, Tasks, Meeting Journal (notes, tags, attendance), Schedule (events and checkpoints), Match Results, Build Log
- Edit Team, Edit Robot (specs, subsystems, 3D model URL), Code Library
- Edit Home & Story, Awards, Gallery, Journal, Outreach, Alumni
- Alliance Board, Scouting, Telemetry CSV viewer, Judge Q&A
- Parts Inventory, Budget with CSV export, Splat Capture photo bundle

On the live site, HQ changes are saved in the hosted database and uploaded images are saved in hosted file storage. Locally, they are saved in `data/db.json` and `data/uploads/`. Changes appear on the public pages right away when those pages load live content from the API.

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

## Host from a Windows laptop over hotspot

You can run the whole site and Team HQ from a Windows laptop. Friends connect to the laptop's Windows Mobile Hotspot and open the site in a browser. The local site works without internet access once it is running. Windows may still need an active network connection to start the hotspot; see the note below.

### What you need

- A Windows 10 or Windows 11 laptop with Wi-Fi.
- Node.js 20.12 or newer on the laptop. Get the LTS installer from <https://nodejs.org/> and use the default options.
- The project folder on the laptop. Download it from GitHub (**Code -> Download ZIP**) and extract it, or clone the repository.

Keep the laptop plugged in and near your friends. The launcher stops automatic sleep while the site runs, but closing the lid usually still sleeps the laptop. Keep the lid open. Friends must stay within Wi-Fi range of the laptop.

### Start hosting

1. Open the project folder and double-click `Start-Peak-Hotspot.cmd`. In a terminal, `npm run hotspot` does the same thing.
2. Click **Yes** when Windows asks for administrator permission. The launcher needs this to add a firewall rule for the hotspot and to turn on Mobile Hotspot.
3. On the first run, the launcher installs packages. Each run rebuilds the site. The first run needs internet access and can take a minute.
4. If `.env` has no sign-in codes, the launcher asks for the Team Code and Executive Code. Typing is hidden. The codes are saved only in `.env` on that laptop. To skip this, copy your `.env` file into the project folder first.
5. The launcher turns on Windows Mobile Hotspot. If Windows cannot do it automatically, it opens **Settings > Network & internet > Mobile hotspot**. Turn on **Mobile hotspot** there. The launcher waits and then continues by itself.
6. The launcher prints the hotspot name and password (when available) and the address to share. Keep the window open.

Friends then:

1. Join the laptop's Wi-Fi hotspot.
2. Open the address shown in the launcher window in a browser. The default is <http://192.168.137.1:3000>. Team HQ is at <http://192.168.137.1:3000/hq>.

On the laptop, open the same `http://192.168.137.1:3000` address if you want to copy alliance board share links. Links made while the browser is on `localhost` will not work on your friends' devices.

### Stop hosting

Press `Ctrl+C` in the launcher window, or close the window. The site stops. Windows Mobile Hotspot can stay on. Turn it off in **Quick Settings** or **Settings > Network & internet > Mobile hotspot** if you do not need it.

### What happens on the laptop

- The launcher builds the site and runs `node server/index.mjs` on port `3000`. The site, Team HQ, and uploads all use the same address, so no internet connection or CORS setup is needed.
- The hosted live site and the online Team HQ database stay separate. Hosting on the laptop does not change them.
- The launcher adds one Windows Firewall rule: inbound TCP port `3000` from the hotspot subnet (normally `192.168.137.0/24`) only. It replaces that rule on each run. It does not turn off the firewall.
- Team HQ changes and uploads are saved on the laptop in `data/db.json` and `data/uploads/`. They do not sync to the online Team HQ database. To back them up, copy the `data` folder.
- A fresh download from GitHub has public starter content only. To bring your team's full HQ data, copy `data/db.json`, `data/uploads/`, `.env`, and (if you have it) `server/seed.private.json` from your old laptop into the project folder before you start. Do not upload these files to GitHub.
- The local site uses HTTP, not HTTPS. Use it only with people you trust on your hotspot. Keep using the live GitHub Pages site for public or remote access.

### If a friend cannot open the site

- If Windows shows a security warning when you open `Start-Peak-Hotspot.cmd`, choose **More info > Run anyway** (only if you downloaded it from this project's GitHub repository).
- Check that their device is connected to the laptop hotspot. Turn off mobile data on their device if the page does not load.
- Use the exact address from the launcher window, including `http://` and `:3000`.
- On the laptop, open <http://127.0.0.1:3000/api/health>. You should see `{"ok":true,...}`.
- Allow `node.exe` if Windows Firewall or another security program asks. If you use a third-party firewall, allow Node.js on the hotspot network or turn off its network blocking for this session.
- In **Settings > Network & internet > Mobile hotspot**, turn off power saving (the option that turns the hotspot off when no devices are connected) and check that the hotspot is on.
- If Windows will not turn on the hotspot without internet, connect the laptop to any Wi-Fi network or phone hotspot first, then run `Start-Peak-Hotspot.cmd` again. The launcher tries to start an offline hotspot when Windows has a network profile, but some Windows setups block this.
- If the laptop lid is closed or the laptop sleeps, the hotspot and site stop. Keep the lid open and connect the power cable.
- If the window says port `3000` is in use, close the other Peak Circuit Breakers window or the app using that port. For another port, open PowerShell as administrator in the project folder and run `powershell -NoProfile -ExecutionPolicy Bypass -File scripts\start-hotspot.ps1 -Port 3001`.

## Host on GitHub Pages (free)

**Already set up:** this repository is live at <https://ftcpeakcircutbreakers.github.io/peak-circuit-breakers/>. GitHub Pages is on and uses **Source: GitHub Actions**. The live site is connected to the hosted Team HQ API at <https://peak-circuit-breakers-team-hq-hbqq0o.freebuff.site> through the `VITE_API_URL` repository variable. To update the public site, edit the project and push to `main`. The workflow deploys the new version. The steps below explain how to set up a fresh copy.

GitHub Pages can host the public website for free. It only serves static files, so it cannot run the Node server itself. On the live GitHub Pages site:

- All public pages work. They load live content from the hosted Team HQ API and fall back to the bundled content in `src/data/seedPublic.json` if the API cannot be reached.
- Team HQ sign-in, saving, and alliance strategy boards work through the hosted API.
- A fresh copy with no `VITE_API_URL` is public-only: Team HQ and alliance boards show a notice that explains why. See [Hosted Team HQ API](#hosted-team-hq-api).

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
- **Public content** (members, events, build log, journal, gallery, awards, and so on): edit the content in Team HQ on the live site. Public pages load it from the hosted API right away. To update the bundled fallback that is used if the API is unreachable, run:

  ```bash
  npm run export:public
  ```

  This reads `data/db.json` (or `server/seed.private.json` / `server/seed.json`), writes `src/data/seedPublic.json`, `server/seed.json`, and `server/seed-public.mjs`, and copies referenced uploads from `data/uploads/` to `public/uploads/`. It also deletes files from `public/uploads/` that public content no longer uses, so hidden or deleted uploads do not stay online. Commit and push the changed files.
- **Team HQ data** (tasks, meetings, attendance, budget, parts, scouting): saved in the hosted database on the live site. No push is needed. Locally, it stays on the Node server and is not part of the GitHub Pages site.

### Custom domain (optional)

1. Create `public/CNAME` with one line: your domain, for example `www.example.com`.
2. In the repository, open **Settings → Pages → Custom domain**, enter the domain, and follow the DNS instructions GitHub shows.
3. Commit and push. The workflow reads the base path from GitHub Pages, and the custom domain uses the root path `/`.

### Files that never go to GitHub

`.gitignore` excludes these:

- `.env` — your Team Code, Executive Code, and other secrets
- `server/seed.private.json` — the full starter database with the team's private HQ data (tasks, meetings, attendance, budget, parts, full code)
- `data/db.json` and `data/uploads/` — your live local HQ database and uploads
- `.sites-hq.json`, `.wrangler/`, `.dev.vars` — local hosting metadata and development state
- `.reference/`, `node_modules/`, `dist/`

The committed `server/seed.json` holds public content only. The full starter data stays in `server/seed.private.json` on your computer. Keep a copy of it somewhere safe.

If you want the full starter data in a **private** GitHub repository, remove `server/seed.private.json` from `.gitignore` and add the file with Git. Do not do this in a public repository.

### If something goes wrong

- **The workflow fails at "Setup Pages":** Pages is not on, or its source is not GitHub Actions. Open **Settings → Pages**, set **Source** to **GitHub Actions**, then open the failed run in **Actions** and click **Re-run all jobs**.
- **The workflow did not run:** Check that the files are on the `main` or `master` branch, including `.github/workflows/deploy-pages.yml`.
- **The site has no styles or images:** Open the **Actions** tab and make sure the latest run finished without errors. The workflow sets the subpath for you; do not set `VITE_BASE` yourself.
- **A content change is not on the site:** If the hosted API is connected, refresh the page. For changes to bundled content or page code, push the changed files (including `src/data/seedPublic.json`), then wait for the workflow to finish. You may need to refresh the page without cache.

### Hosted Team HQ API

**Already set up:** Team HQ is hosted online at <https://peak-circuit-breakers-team-hq-hbqq0o.freebuff.site>. The live GitHub Pages site is connected to it, so Team HQ sign-in, saving, uploads, and alliance boards work from any phone or computer. No local machine is needed.

The hosted API runs `server/worker.mjs` on Freebuff Sites (Cloudflare Workers). It uses the same routes as the local Express server:

- **Database:** a D1 table stores the Team HQ data as JSON. It persists across deploys and restarts.
- **Uploads:** an R2 bucket stores images added in Team HQ. They are served at `/uploads/...` on the API address.
- **Sign-in codes:** `TEAM_CODE` and `EXEC_CODE` are stored as site secrets, not in this repository. They match the codes in your local `.env`.
- **Browser access:** `CORS_ORIGIN` allows the GitHub Pages origin `https://ftcpeakcircutbreakers.github.io`. To add a new origin (for example a custom domain), update the `CORS_ORIGIN` secret with a comma-separated list.

The starter data was loaded into the hosted database with `npm run sync:hq`. The committed public seed is in `server/seed-public.mjs`; the private starter data stays only on your computer.

**Connect a GitHub Pages copy to the hosted API:** the deploy workflow passes the `VITE_API_URL` repository variable to the build when it is set. This repository's variable points to the hosted API address above. For a different server, or to connect a fresh copy, open **Settings → Secrets and variables → Actions → Variables**, set `VITE_API_URL` to the server address (no `/api` at the end), then push or re-run **Deploy to GitHub Pages**. Without that variable, the build is public-only and Team HQ shows a connection notice. The server's `CORS_ORIGIN` must include the Pages origin.

**Sync local data to the hosted server:** this replaces the online HQ database with your local data. It needs `TEAM_CODE` and `EXEC_CODE` in `.env` and never prints them.

```bash
npm run sync:hq -- https://peak-circuit-breakers-team-hq-hbqq0o.freebuff.site
```

It uses `server/seed.private.json` or `data/db.json`. Pass a backup file as a third argument to use that file instead.

**Test the Worker locally:** the local config uses test codes and local D1/R2 storage in `.wrangler/`.

```bash
npx wrangler dev --config server/worker/wrangler.jsonc --port 8788
```

Without a hosted API connection, the HQ link shows a notice and the public site uses the bundled content. With one, public pages load live content and fall back to the bundled content if the API cannot be reached.

## Other hosting notes

### Full site with Team HQ

Host the Node server on any machine or platform that runs Docker or Node.js. Examples: a VPS, a home server, Render, Railway, Fly.io, or a school server. Point your domain at the server and put HTTPS in front of it.

The server must keep `data/` on a persistent disk, or HQ edits will be lost when the container restarts.

### Static-only hosting

`npm run build` creates a `dist/` folder that you can upload to any static host (Netlify, Cloudflare Pages, S3, Nginx).

- For static builds, run `VITE_STATIC_HOST=true npm run build`. Add `VITE_BASE=/subpath/` if the site is served from a subpath, and set `VITE_API_URL=https://your-hq-server` to connect Team HQ and alliance boards. Without `VITE_API_URL`, the build is public-only. The GitHub Pages workflow sets `VITE_STATIC_HOST` and `VITE_BASE` for you and reads `VITE_API_URL` from the repository variable.
- `dist/404.html` is a copy of `dist/index.html` for static hosts that use a 404 page (GitHub Pages). `public/_redirects` covers Netlify and `vercel.json` covers Vercel deep links.

Build-time variables used by the GitHub Pages workflow (you normally do not set these by hand):

| Variable | Purpose |
| --- | --- |
| `VITE_BASE` | Subpath for assets and routes, for example `/peak-circuit-breakers/`. GitHub Pages provides it. |
| `VITE_STATIC_HOST` | `true` tells the app it is on a static host. HQ and alliance boards then need `VITE_API_URL`. |
| `VITE_API_URL` | Address of a separately hosted HQ server, for example `https://peak-circuit-breakers-team-hq-hbqq0o.freebuff.site`. On GitHub Pages, set it as the `VITE_API_URL` repository variable; without it the build is public-only. |
| `VITE_REPO_URL` | Link to the source repository, used by the HQ notice page. |

## Data and backups

- **Online Team HQ:** data is saved in the hosted D1 database and uploads are saved in the R2 bucket. Both persist across deploys and restarts. Use Team HQ on the live site to edit it.
- **Restore or copy local data online:** `npm run sync:hq -- https://peak-circuit-breakers-team-hq-hbqq0o.freebuff.site` replaces the online database with `server/seed.private.json` or `data/db.json`.
- **Local Node server:** on first start, `data/db.json` is created from `server/seed.private.json` if that file exists, or from `server/seed.json` (public content only) otherwise.
- To reset local content to the starter data, stop the local server, delete `data/db.json` (and `data/uploads` if you want to remove uploaded files), then start it again.
- Existing images are in `public/media/seed/` and are copied into `dist/media/seed/` at build time.
- Local HQ uploads are stored in `data/uploads/` and served at `/uploads/...`.
- `npm run export:public` copies the public part of `data/db.json` into `src/data/seedPublic.json`, `server/seed.json`, and `server/seed-public.mjs`. It copies public uploads into `public/uploads/` and removes files there that public content no longer references. Keep other files out of `public/uploads/`.

## Customize

- **Team and public content:** use Team HQ. On the live site, changes save to the hosted database and appear on public pages that load live content. To update the bundled fallback, run `npm run export:public` and push.
- **Static site content without the server:** edit `src/data/seedPublic.json` (and `server/seed-public.mjs` for the hosted API starter seed) directly.
- **Colors and fonts:** edit CSS variables in `src/index.css` and the font imports in `src/main.tsx`.
- **Page copy and layout:** edit files in `src/pages/` and `src/components/`. HQ pages are in `src/hq/pages/`.
- **Server routes and permissions:** edit `server/index.mjs`. Public content shaping is in `server/public-content.mjs`.

## Security notes

- `.env` is ignored by git. Never commit real sign-in codes. On the hosted API, codes live in site secrets (`TEAM_CODE`, `EXEC_CODE`).
- Change the codes before putting the site online.
- Use HTTPS in production so codes and session tokens are encrypted in transit.
- Team HQ is intended for team members. It does not include per-member accounts or fine-grained roles; everyone with the team code can edit team content, and the executive code unlocks the executive sign-in flag.
- Sessions are stored in the database (hosted D1 online, `data/db.json` locally) and expire after `SESSION_DAYS`.
- Set `CORS_ORIGIN` only to the sites you control. It lets those pages call the HQ API from a browser.
- A public GitHub repository shows every committed file to everyone. Check `git status` before you push. The private starter data, `.env`, and `data/` are ignored by git.

## Project layout

```text
.github/workflows/  GitHub Pages deploy workflow
server/             Express API, auth, uploads, static serving, seed data
server/worker.mjs   Hosted Team HQ API for Freebuff Sites (Cloudflare Workers)
server/worker/      Hosted API manifest and local Wrangler config
src/pages/          Public site pages
src/hq/             Team HQ layout, data providers, shared UI, and HQ pages
src/components/     Public navigation, footer, hero scene, shared pieces
src/data/           Public content types and bundled static content
src/lib/            API client, configuration, and helpers
src/assets/         Bundled logos and page images
public/media/       Local copies of team photos for the seed database
scripts/            Windows hotspot launcher, post-build 404 fallback, public content export, and HQ data sync
data/               Created at runtime: database and uploads (not committed)
```
