# Implementation Plan — Ending E Shell V1

**Status** · Approved by owner
**Date** · 2026-12-12
**Spec** · [Approved Ending E Shell V1](spec.md)
**Checkout** · Plan prepared on `main`

## Summary

Integrate Ending E as a host-managed window with a lazy React shell and one revocable session. The host owns window placement and desktop music. The shell owns entry, focus eligibility, pause, immersive display and exit. Future capabilities consume a typed contract and own their own resources. Use a test fixture to verify the contract before any game runtime is integrated.

## Technical context and constitution

React 19, Vite 8, Motion, scoped CSS, TypeScript for the shell contract, and Vitest. Use the existing package scripts and browser tools. Desktop keyboard and mouse are the combat target. The shell remains operable by keyboard and on touch-only devices. Use the existing VI/EN preference and reduced-motion inputs. Shell settings may be session-local. The shell introduces no progress storage, backend or dependency.

The constitution contains placeholders. Existing Spec Kit conventions and the owner-approved gates apply. The implementation scope ends at shell and host contracts. Combat, rendering, authored dialogue, rescue, effects, adaptive game audio and sacrifice are provider/consumer boundaries for later modules. The renderer comparison remains deferred and the 11-frame reference review remains the recorded visual evidence. Check the actual branch and both Drive feature flag states when measuring regression behavior.

## Project structure and integration

| File or location | Planned work |
| --- | --- |
| `src/apps/registry.ts`, `src/apps/app-icon.jsx` | Add the pinned window entry `ending-e`, title and an original icon using the host's existing icon convention. Use its dynamic import through the existing window route. Start search and Terminal lookup/completion already derive from the registry. |
| `src/desktop-shell.jsx` | At the game window mount, provide a narrow host adapter with status, foreground ID match, maximize state, close action and music lease access. Keep the host loading/error boundary outside the lazy shell so its close affordance survives chunk failure. Keep other app props on their existing path. |
| `src/window-manager.jsx`, `src/window-state.js`, `src/desktop-window.jsx` | Reuse existing frame, resize, maximize, focus and exit paths. The reducer can reopen a closing entry before its animation finishes. Treat the closing transition as the end of the game session even if React retains the window. Exercise this path before considering any host reducer change. Reuse host focus restoration, with an eligible launcher fallback after the closing task button disappears. |
| `src/desktop-music.jsx` | Keep a single media element, fade path and playback intent. Add explicit suspend/release operations and guard asynchronous play, pause and fade completions. Keep taskbar music and desktop music widget on the same player. |
| `src/apps/ending-e/EndingEShell.tsx`, `src/apps/ending-e/shell.css` | Localized ready/loading/paused/failure panels, fullscreen controls, touch-only notice, focus management and reduced-effect controls. Use an application root selector and local tokens. |
| `src/apps/ending-e/session.ts` | Define the lifecycle contract, session identity and transitions independently of React and renderer choice. Keep browser event binding close to its owning view and extract only behavior that needs an independent test. |
| `tests/ending-e-shell.test.ts`, `tests/desktop-music-ownership.test.ts` | Fixture-based lifecycle/ownership tests using fake timers and deferred promises. Reuse the repository's Vitest setup. Add the new game TS/TSX files to the typecheck command through the existing config or a dedicated project if the shared config cannot cover the mixed JSX boundary cleanly. |

`src/main.jsx`, Simple View, Terminal and existing application source are regression surfaces. The planned entry paths require no editing of Simple View or Terminal. Maintain the existing Spec Kit feature directory. Capture relevant design decisions and verification results here and in the later task record.

## Lifecycle contract

The host provides window status (`open`, `minimizing`, `minimized`, `closing`), foreground eligibility and maximize state, plus existing close and desktop audio operations. The shell owns document visibility, browser focus, game DOM focus and fullscreen observation. It combines those inputs with explicit Start/Resume intent. Runtime consumers receive a session ID, abort signal, current eligibility, transition notification, and the arena element when mounted. A consumer can attach once and detach independently. Geometry is read from the arena after layout or resize. A viewport or maximize change alone neither creates a session nor changes the encounter.

| Event | Required transition |
| --- | --- |
| First launch / duplicate open | Mount one window. Start in Ready and windowed. Reopening an open or minimized entry focuses or restores it. Repeated Start or Resume while pending shares the same operation. |
| Start / Resume | Enter the playing boundary only when window is open, foreground, page visible, browser focused and arena has focus. Transfer focus from the action to the arena deliberately. A denied start stays safely in Ready or Paused with actionable feedback. |
| Focus loss / minimizing / hidden / blur | Revoke input and run eligibility, clear held input and release game audio. Show Pause on return. Restore, visible or refocus alone leaves the session paused. Clear held fire on pointer cancellation or capture loss even when the session remains active. |
| Maximize / resize | The host preserves placement and handles layout through the existing window manager. Consumers observe the arena size, including any change caused by immersive mode. The shell retains the current session. |
| Close / sign-out / startup failure | Revoke eligibility and cancel startup immediately. End the session before the close animation. Dispose partial resources. A reopening during animation receives a fresh session ID. A startup failure leaves a closable Retry panel when the host is still present. |

Treat lifecycle transitions as idempotent. Invalidate the session before releasing resources so delayed imports, fullscreen promises and media callbacks cannot reattach. Game bindings use the current session signal or an explicit cleanup. Stop game output before releasing desktop audio. Request owned fullscreen exit during teardown and listen for late completion only long enough to clean it up. The shell has no running simulation or animation timer of its own beyond UI transitions. Future consumers must cancel loops, timers, capture and I/O on pause/dispose as applicable. Test mount/cleanup/remount and ten full open/close cycles.

## Window, fullscreen and focus

Keep native host chrome and an ordinary game content surface. Request browser fullscreen on the game root during the user's fullscreen button gesture. Derive actual mode from `document.fullscreenElement` and `fullscreenchange`. Keep host frame and maximize state as they were when entering. If the request fails, keep the current window playable and leave the host Maximize available. On rejection, show brief localized feedback without moving focus outside the app.

For windowed game Escape, consume an unmodified, non-repeat Escape only within the active game input scope and dispatch Pause. In owned fullscreen, let a browser exit event dispatch the same idempotent Pause. If a browser delivers Escape while remaining in fullscreen, the game may show Pause there without toggling back to gameplay. Test both event orders. Nested modal controls handle Escape locally and visible controls provide Pause, Resume, Exit fullscreen and Exit game. Close only the fullscreen element owned by the game.

Put gameplay focus on a dedicated named arena. Future WASD and pointer handlers attach there, preserve browser/host shortcuts outside it and ignore editable or interactive targets. Capture only the active gameplay pointer and release it on cancel, loss of capture, suspend or disposal. Keep focus within an active app modal when appropriate. Preserve the host tab order outside it. Restore focus to the relevant trigger or prior eligible window with a host fallback. Provide localized status/error text, visible focus, reduced motion/flashing, contrast as specified, and usable controls at narrow widths and high DPR. Retheme compatibility comes from app-local styling and using host window mechanics as the shared boundary.

## Audio ownership and recovery

Use the existing desktop player as the sole authority for desktop playback. Establish a revocable lease bound to the game session. Opening or preparing the window does not acquire a lease. Future game audio requests one only when ready to play from an eligible session. Acquire gates desktop output immediately, cancels any pending fade/play work, pauses the same element at its current position and confirms ownership before the game may emit sound. Keep explicit user intent separate from actual playback and internal handoff pauses. The existing native pause handler resets intent, so internal pauses and stale media events must be accounted for at this boundary.

Release first silences game output, then permits desktop restoration only for a current lease on a live desktop, using the latest playback intent and the same track and position. A previously paused player remains paused in the absence of a later explicit Play request. If the visitor uses desktop controls while a lease is active, record the latest control intent and defer desktop playback until release. Retain current volume and deliberate seek changes. Use the existing request generation guard, and ensure media events from stale requests cannot clear current intent or leave the element audible during a lease. If a resume call is denied, accurate paused/error state and the normal desktop Play button remain available.

Game load failure, an initialization error after acquire, denied playback, pause, close and sign-out all release or revoke ownership. Sign-out disposes the player instead of resuming it. A silent session leaves desktop playback as it was. The shell needs no actual game audio files.

## Error recovery and verification

Keep the lazy load boundary window-local, with a localized loading status, exit and failure panel. Retry re-creates the lazy load attempt where supported instead of remounting the same rejected lazy promise. If the built module URL remains stale, explain the need for a page reload and leave that choice with the visitor. Runtime startup failures can retry with a new token and cleared resources. Keep the game shell in a usable state if fullscreen, input capture or audio is denied.

| Verification layer | What to prove |
| --- | --- |
| Unit | Map fixture events to lifecycle and eligibility, including non-repeat Escape, lost capture, close/reopen and stale resolution. Verify lease ordering, internal media events, playing versus paused restore, explicit intent changes and autoplay rejection with mocked media. |
| Integration | Use the actual window manager and lazy entry with a controllable consumer. Verify the existing input and close paths, minimize at animation start, maximize without restart, stale import/error paths and repeated launch/close. Exercise playback failures and unmount with pending ownership. |
| Browser | Verify SC-001–SC-007 in production preview. Check desktop, Start and Terminal launch with Chromium and Firefox where available. Test 1366×768, 1920×1080 and 390×844, DPR 1/2, VI/EN, reduced effects, focus order, immersive exit and denied fullscreen. Capture ready, paused, fullscreen and fallback screenshots and document gaps by browser/device. |
| Regression and resource checks | Compare cold network waterfalls and entry gzip sizes with the same baseline and env flags. No Ending E requests before launch and no gameplay/audio requests before Start. Compare Simple View content, navigation and stable screenshots. Smoke-test desktop controls and existing apps including enabled Explorer. Check stored fixture values remain intact. Count owned resources after each repeated fixture cycle. |

Run `npm test`, `npm run typecheck`, `npm run build`, `npm run check:api`, `npm run check:contrast` and `git diff --check`. Serve the build with `npm run preview -- --host 127.0.0.1`. Run `graphify update .` after code changes. Record results against the approved spec and preserve existing working-tree changes.

## Implementation order and review

Establish session and host contracts first. Integrate the lazy window and presentation against a fixture, then verify window, focus and immersive lifecycle. Connect and test the reversible audio lease before running end-to-end and regression checks. Review this plan before generating tasks. Task review precedes implementation.
