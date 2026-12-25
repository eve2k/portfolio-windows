# Ending E Shell V1 — Implementation and verification

**Result** · Owner accepted Shell V1 and all ten task results. See the [task list](tasks.md), [approved spec](spec.md) and [approved plan](plan.md). This release boundary contains the shell and its host contracts.

## Changes and architecture

| Files | Change |
| --- | --- |
| `src/apps/registry.ts`, `src/apps/app-icon.jsx`, `src/desktop-shell.jsx` | Added the pinned and separately loaded Ending E window. Registry-backed desktop, Start and Terminal paths share a host instance. A window-local boundary handles pending imports, retry and reload. |
| `src/window-state.js` | A close followed by reopen advances the mount version even when React batches both transitions. Minimize/restore retains the existing session. Ending E consumes the mount version. |
| `src/apps/ending-e/EndingEShell.tsx`, `session.ts`, `shell.css` | Localized window and fullscreen controls, focus and visibility handling, a revocable consumer session, an arena reference and app-scoped styling. Runtime consumers receive the session ID, abort signal, focus/eligibility, effects settings, audio lease callback and failure callback. Resume and suspend retain the prepared consumer, while close and retry create fresh authority. |
| `src/desktop-music.jsx`, `src/desktop-music-ownership.js` | Kept playback control in the desktop player. A lease gates desktop output before game audio starts. It silences the game before restoring the same desktop player according to the latest user intent. Initialization failures and sign-out release their authority. |
| `tests/ending-e-shell.test.ts`, `tests/desktop-music-ownership.test.ts`, `tsconfig.ending-e.json`, `package.json` | Added targeted regressions and included the shell's TypeScript graph in the normal typecheck command. |
| `graphify-out/`, `specs/003-ending-e-shell/` | Updated the code graph and recorded acceptance evidence. |

## Acceptance and browser evidence

Linux x86-64. Chrome 158.0.8127.107 via Playwright and Firefox 154 via WebDriver. Baseline was `12cb32c` before source changes. Builds used Node 26.13.1 and Vite 8.4.1, with Explorer both disabled and enabled. The browser runs used isolated contexts. Chromium covered 1366×768, 1920×1080 and 390×844 at DPR 1 and 2, including VI touch emulation. Firefox covered the desktop flow.

| Criteria | Result |
| --- | --- |
| SC-001 launch | Chromium opened the same window from desktop, Start pinned entry, Start search and Terminal. Rapid reopen, duplicate requests and the VI touch-only notice and exit worked. Firefox verified the desktop launch. |
| SC-002 lazy isolation | Chrome and Firefox made zero Ending E requests on desktop and Simple View cold visits. Opening fetched the shell JS and CSS. The shell has no gameplay chunks or game media at this phase. |
| SC-003 lifecycle | Chromium verified Escape pause, explicit Resume, minimize/restore and maximize. Chrome and Firefox entered and exited actual browser fullscreen. A fixture verified visibility-event pause, zero updates while suspended and one stream on explicit Resume. |
| SC-004 teardown and failures | Chromium exercised ten ordinary cycles and ten fixture cycles. The fixture released its listener, ResizeObserver, interval and animation frame and reported zero live resources after each close. Batched close/reopen mounted a fresh shell. Deferred startup and fullscreen completion could not revive a closed session or steal focus. The error panel kept Close and recovered via reload in a deliberately blocked-chunk scenario. |
| SC-005 ownership | Chromium used the actual desktop media element and a silent fixture for the game lease. Checks covered a playing and a stopped desktop, both changes in playback intent during the lease, startup rollback after acquire, and rejected restoration. The fixture could emit only after desktop media paused. The desktop Play control remained usable after rejection. |
| SC-006 accessibility | Tested focused Escape/Resume, host focus return, localized EN and VI touch UI and reduced-motion/flashing controls. From the declared shell colors, text/paper is 11.22:1 and rule/paper is 4.42:1. Windowed, paused, fullscreen and touch screenshots were captured. Fullscreen denial and late completion cases were exercised through injected browser failures. |
| SC-007 regression | Chromium Simple View screenshots were byte-identical before and after at 1366×768 and 390×844, with matching text and link targets. Firefox text and links matched. Chromium checked Projects hash navigation, desktop Start/search, Terminal, Notepad, Games, the music player, and opening/closing Explorer in the enabled build. Seeded unrelated storage and the observed preferences snapshot survived the exit test. |

The visibility test dispatched `visibilitychange` with Chromium's hidden state overridden, distinct from background-tab throttling behavior. Browser fullscreen exit was exercised through the real API and the fullscreen Exit control. Physical browser Escape interception, Safari and physical touch hardware were outside the observed matrix. Fixture browser probes injected a consumer into the lazy shell in the local test session. They did not ship as a runtime or audio track.

## Outstanding verification

- **Safari** · Unverified.
- **Physical touch hardware** · Unverified. Chromium touch emulation covered the controls notice and exit.
- **Browser-level Escape interception** · Unverified. Focused Escape and fullscreen exit through the browser API and app controls were verified separately.

## Builds, performance and resources

- `npm test` passed 37 tests across eight files. `npm run typecheck`, `npm run build`, `VITE_DRIVE_ENABLED=true npm run build`, `npm run check:api`, `npm run check:contrast` and `git diff --check` passed. The API check exercised the expected live-profile fallback. `graphify update .` completed.
- Comparing gzip-compressed build files, the ordinary entry JS grew from 98,760 to 99,685 bytes (+925 B). Entry CSS stayed at 10,406 B. With Explorer enabled, entry JS grew from 99,156 to 100,016 B (+860 B). Opening the game pulls about 3.46 kB gzip across the separate shell JS and CSS.
- The ten-cycle fixture probe measured active resource counts. Renderer frame-time, GPU use and projectile capacity belong to the runtime/renderer verification. A chunk URL cached as failed by the browser can require the user-controlled Reload action.

## Screenshots

| View | Evidence |
| --- | --- |
| Desktop | [Before](evidence/before-desktop-desktop.webp) · [After](evidence/after-desktop-desktop.webp) |
| Simple View | [Before](evidence/before-desktop-simple.webp) · [After](evidence/after-desktop-simple.webp) |
| Ending E | [Windowed](evidence/ending-e-ready.webp) · [Paused](evidence/ending-e-paused.webp) · [Chrome fullscreen](evidence/ending-e-fullscreen.webp) · [Firefox fullscreen](evidence/ending-e-firefox-fullscreen.webp) · [VI touch notice](evidence/ending-e-touch-vi.webp) |

The checked-in screenshots are resized WebP copies. The byte-for-byte assertions used the original PNG captures.

## Runtime readiness

Ready for the `ending-e-runtime` specification. Its consumer should attach through `PrepareSession`, observe the arena size, stop frame and input work on suspend/dispose and ignore asynchronous work after its abort signal. The shell already handles host eligibility, Window and Fullscreen state, error and exit paths, and the playback handoff boundary. No deployment or push was made.
