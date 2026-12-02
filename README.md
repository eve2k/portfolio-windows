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

## Verification

Run npm run build and git diff --check. There is no configured lint command.

For reproducible Lighthouse reports, run the production preview then:

```sh
npx lighthouse http://localhost:4173/?simple=1 --chrome-flags="--headless --no-sandbox" --output=html --output=json --output-path=./lighthouse-simple
npx lighthouse http://localhost:4173/ --chrome-flags="--headless --no-sandbox" --output=html --output=json --output-path=./lighthouse-desktop
```

Targets are Performance 90 and Accessibility 95. Scores must be measured on the deployment or production preview. Test desktop window management, mobile home navigation, keyboard focus/menus, music controls, and storage-disabled behavior.

Local production Lighthouse measurements on 2026-12-02 returned Simple view Performance 100 / Accessibility 100, and the initial desktop entry Performance 100 / Accessibility 98. The desktop entry measurement covers the lock screen, so it does not certify every opened app. The identified skip-link target issue was subsequently fixed. Deployment scores may vary.
