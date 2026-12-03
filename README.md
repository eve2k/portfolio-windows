# eve2k Portfolio

React and Vite portfolio with desktop windows, a mobile home screen and a recruiter-friendly Simple view.

## Setup

Use Node 22.12 or later.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Visit /?simple=1 for the scrolling portfolio.

## Edit content

- src/data/content.ts holds profile, projects, timeline, skills, contact and terminal text.
- Put MP3 files in `public/audio/music/` and add their metadata and URLs in `src/data/tracks.ts`.
- src/data/wallpapers.ts holds wallpaper presets.
- src/data/i18n.ts and settings.ts hold language and settings labels.
- Add apps to src/apps/registry.ts.

Settings and player preferences use localStorage with in-memory fallback. Uploaded personalization assets use IndexedDB.

## Images

`public/wallpapers/` holds wallpaper images and video, `public/images/` holds the avatar and social preview, and `public/icons/` holds favicons and app icons.

The supplied wallpaper is already WebP. Install Pillow in a Python environment and run:

```sh
python3 scripts/prepare-images.py
```

This creates 640px and 1024px responsive WebP copies, an original 1200x630 preview, and the favicon set. Responsive wallpapers use srcset. Only the initial main wallpaper is preloaded. Custom uploaded wallpapers use their original object URLs.

## Deploy with Vercel

Import this repository into Vercel, choose Vite and deploy. vercel.json sets the build command and dist output. Both / and /?simple=1 use the same entry point. Set the social metadata image URL in index.html to an absolute production URL when the deployment domain is known. Confirm asset permissions and complete CREDITS.md before publication.

## Games

The desktop's **Games** app and the Vercel function use the same game list in `shared/games.ts`. Each game shows its manual profile immediately and checks `/api/games/{game}` for a live showcase. If the server is unconfigured or a source is unavailable, the manual profile stays visible.

- **Local:** copy `.env.example` to the ignored `.env.local`, set `ZZZ_UID` there, then run `vercel dev` from the project root. `npm run dev` only serves Vite; use it to preview the manual profile. Do not use a `VITE_` prefix for this setting.
- **Vercel:** go to **Settings → Environment Variables**, add `ZZZ_UID` to the environment you deploy to, then **Redeploy**. Only the function reads the value. Do not commit it or put it in screenshots, test data, links, or logs.
- **Manual profile:** edit `shared/profiles/zzz.ts`. Replace the `[TÊN]` examples and set `updatedAt` to an ISO date if known. Use local keys such as `character-1`, never an account or item identifier. Everything in this file is public.

The ZZZ adapter uses the documented [Enka showcase format and catalogue](https://github.com/EnkaNetwork/API-docs/blob/master/docs/zzz/api.md). It resolves public catalogue names and rarities server-side. A live profile describes the public showcase, not the full account roster. An unlisted name or rarity appears as unknown; derived combat stats are not calculated. The update time is when the portfolio fetched the showcase. Nicknames stay hidden unless `showNickname` is explicitly enabled for that game; signatures are never included.

### Add another game

1. **Adapter:** add a file under `api/_lib/` and register it by key in `api/games/[game].ts`. Explicitly map only intended public fields into `GameProfile`, e.g. return `{ profile: { gameId: game.id, displayName: game.name, level, characters, updatedAt, source: 'api' }, ttl }`. Assign your own character keys rather than copying account or item keys.
2. **Configuration:** add the game to `shared/games.ts` with its adapter key, name, badge, accent, server environment variable name, and `enabled` flag. Games generates the tab automatically.
3. **Environment variable:** add the server variable locally and on Vercel; leave its value blank in `.env.example`.
4. **Fallback:** add a manual profile under `shared/profiles/`, connect it in `shared/games.ts`, and test that it stays visible when the source fails.

## Verification

Run `npm run build`, `npm test` (Vitest), `npm run check:api`, and `git diff --check`. There is no configured lint command.

`npm run check:api` transpiles the API and shared TypeScript without bundling, then runs the emitted handler in Node ESM with synthetic Enka data. It verifies that imports resolve, the response excludes upstream identifiers, and a missing adapter returns `{ "fallback": true }`. Use explicit `.js` extensions on relative imports in `api/` and its shared dependencies, including when the source file is `.ts`.

For reproducible Lighthouse reports, run the production preview then:

```sh
npx lighthouse http://localhost:4173/?simple=1 --chrome-flags="--headless --no-sandbox" --output=html --output=json --output-path=./lighthouse-simple
npx lighthouse http://localhost:4173/ --chrome-flags="--headless --no-sandbox" --output=html --output=json --output-path=./lighthouse-desktop
```

Targets are Performance 90 and Accessibility 95. Scores must be measured on the deployment or production preview. Test desktop window management, mobile home navigation, keyboard focus/menus, music controls, and storage-disabled behavior.

Local production Lighthouse measurements on 2026-12-02 returned Simple view Performance 100 / Accessibility 100, and the initial desktop entry Performance 100 / Accessibility 98. The desktop entry measurement covers the lock screen, so it does not certify every opened app. The identified skip-link target issue was subsequently fixed. Deployment scores may vary.
