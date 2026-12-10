# eve2k

A personal site built with React and Vite. The Windows-inspired desktop includes a Terminal, Notepad, music player, and a Zenless Zone Zero showcase. A simpler scrolling view includes projects, skills, and contact details.

- [Desktop](https://eve2k.vercel.app/)
- [Simple view](https://eve2k.vercel.app/?simple=1)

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

- `src/data/content.ts` holds the profile, projects, skills, and contact details shared by the desktop and Simple view.
- The top-right desktop player (or the taskbar music icon on mobile) plays `public/audio/music/camellya-story-ost.m4a` on demand.
- `src/data/i18n.ts` and `src/data/settings.ts` hold translations and desktop defaults.
- Add apps to src/apps/registry.ts.

Desktop preferences use localStorage with in-memory fallback. Thorn Garden uses a static wallpaper; falling petals respect Animations and the system's reduced-motion preference.

## Images

`public/wallpapers/` holds responsive wallpaper images, `public/images/` holds the avatar and social preview, and `public/icons/` holds favicons and app icons.

To regenerate assets, put the owner-approved `KiriyumeBun-1860645899892056497-1.jpg` (see [source credit](CREDITS.md)) at `assets-src/wallpapers/thorn-garden-source.jpg`. This local input is ignored by Git. Install Pillow in a Python environment and run:

```sh
python3 scripts/prepare-images.py
```

This creates Thorn Garden WebP images at 640, 1024, 1600 and 2560 pixels wide, an original 1200×630 preview, and the favicon set.

## Deploy with Vercel

### Drive Explorer

Drive Explorer starts disabled. For Preview, set `VITE_DRIVE_ENABLED=true` at build and runtime, and set `GOOGLE_DRIVE_API_KEY` (restricted to Google Drive API), `GOOGLE_DRIVE_ROOT_ID`, and, if the shared URL requires one, `GOOGLE_DRIVE_ROOT_RESOURCE_KEY` as server-side variables. Use a folder shared as **Anyone with the link → Viewer** that contains only files approved for website visitors. No Google user credentials are used.

Open **Explorer** from the desktop or Start. Switch between list and grid, and search the entries already loaded in the current folder. Use the file's action menu for preview, download, or a Google Drive link when available. Images, PDF, DOCX and videos use Google's embedded viewer when supported; archives are not previewed, and Google Docs opens in Drive. If an embedded viewer cannot play a file in a visitor's browser, the visitor can go back or download it if allowed. Preview manually with a signed-out Google session before enabling on Production. Turn the feature off by removing the flag or setting it to `false` and redeploying; disabling Explorer does not revoke a Google link already shared.

Push to `main` to deploy Production through the Vercel Git integration. `vercel.json` sets the Vite build command and `dist` output. Both `/` and `/?simple=1` use the same entry point. Social metadata is in `index.html`, and the installed app name is in `public/site.webmanifest`. See [asset credits](CREDITS.md) before reusing site artwork.

### Guestbook and visit counter

Connect an Upstash Redis database and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Vercel. To enable moderation, also set `GUESTBOOK_MODERATOR_TOKEN` to a long random secret. Keep all three variables server-side (no `VITE_` prefix). For local testing with the API, set these variables in `.env.local` and run `vercel dev`. Production and Preview use different Redis key prefixes; use a separate database for local development if it should not share Preview data.

Notepad → **File → Guestbook** publishes only the separate guestbook draft. Authors can edit or withdraw for 15 minutes from the browser where they posted. To hide a message, open **Moderation**, enter the token, and choose **Hide** on the message. **Total visitors** accumulates one visit per browser profile using a random ID in local storage. It does not reset at midnight. Different devices or clearing site data can count again. The old daily tab-session counts cannot be converted into unique visitors.

## Zenless Zone Zero

Open **Zenless Zone Zero** from the desktop or Start menu to view the profile and Agent builds. The app shows its manual profile immediately, then checks `/api/games/zzz` for the live showcase. If the server is unconfigured or the source is unavailable, the manual profile stays visible.

The launcher icon is in `public/icons/zenless-zone-zero.webp`. The Agent cards use local WebP portraits from `public/images/zzz/`; Agent details use separate splash art. Agents without artwork fall back to a letter.

- **Local:** copy `.env.example` to the ignored `.env.local`, set `ZZZ_UID` there, then run `vercel dev` from the project root. `npm run dev` only serves Vite; use it to preview the manual profile. Do not use a `VITE_` prefix for this setting.
- **Vercel:** go to **Settings → Environment Variables**, add `ZZZ_UID` to the environment you deploy to, then **Redeploy**. Only the function reads the value. Do not commit it or put it in screenshots, test data, links, or logs.
- **Manual profile:** edit `shared/profiles/zzz.ts`. Replace the clearly labeled examples and set `updatedAt` to an ISO date if known. Use local keys such as `character-1`, never an account or item identifier. Everything in this file is public; don't store private names or signatures there.

The ZZZ adapter uses the documented [Enka showcase format and catalogue](https://github.com/EnkaNetwork/API-docs/blob/master/docs/zzz/api.md). It returns the public showcase: Inter-Knot level, title, documented badge types, and showcased Agents with promotion, Mindscape, skills, W-Engines, and Drive Discs. The update time is when the portfolio fetched the showcase. Catalogue names use Vietnamese when available, with English as a fallback. Optional fields are omitted when Enka or its catalogue cannot supply them.

Drive Disc main stats use Enka's approximate rarity formula (`base + base × level × scale`, S/A/B: `0.20/0.25/0.30`); substats use `base × rolls`. The UI counts distinct equipped slots and displays the highest active two- or four-piece threshold per set. No total combat stats are calculated.

`showNickname` and `showStatusMessage` in `shared/games.ts` independently opt into Enka's profile nickname and signature. Both default to `false`; the API uses the game name as the display name when the nickname is hidden. The adapter also rejects account-like numeric text in those opt-in fields. An explicitly approved public name can be configured separately in `src/data/games.ts` for display in the frontend.

### Add another game

1. **Adapter:** add a file under `api/_lib/` and register it by key in `api/games/[game].ts`. Explicitly map only intended public fields into `GameProfile`, e.g. return `{ profile: { gameId: game.id, displayName: game.name, level, characters, updatedAt, source: 'api' }, ttl }`. Assign your own character keys rather than copying account or item keys.
2. **Configuration and theme:** add the game to `shared/games.ts` with its adapter key, name, badge, `themeId`, server environment variable name, and `enabled` flag. `src/data/games.ts` exposes the enabled entries to the browser. Register the new theme's profile component and root class under its `themeId` in `src/apps/games.jsx`; scope its stylesheet to that class. The Games app reuses its loading and fallback flow for the new profile.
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
