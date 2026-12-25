# Tasks — Ending E Shell V1

**Status** · Approved and verified
**Inputs** · [Approved specification](spec.md) and [approved implementation plan](plan.md)
**Scope** · Portfolio host integration and test-fixture contracts for `ending-e-shell`. Gameplay and media modules are outside this task list.

Write the relevant automated regression test before the behavior change when the target is testable with Vitest. The future consumer fixture only reports lifecycle, resource and audio events. It uses no combat, renderer, authored narrative, effects or adaptive audio.

## Phase 1 — Setup

- [x] T001 Capture the pre-change portfolio baseline.
  - **Depends on** · None.
  - **Files** · `specs/003-ending-e-shell/tasks.md` for results and baseline comparison notes.
  - **Accept** · Record commit, working-tree context, browser/version, viewport, DPR, language and build flags. Record production entry gzip sizes, desktop and Simple View cold waterfalls, Simple View screenshots/navigation, and baseline checks. Capture the Drive-off and Drive-on build variants. Keep baseline and candidate conditions comparable even if a browser or device is unavailable.
  - **Verify** · Run `npm run build` and `VITE_DRIVE_ENABLED=true npm run build` with separate captures served using `npm run preview -- --host 127.0.0.1`. Run the check commands in T010. Compare clean browser contexts with cache disabled.
  - **Trace** · SC-002, SC-007. Plan § Error recovery and verification.

## Phase 2 — Foundation

- [x] T002 Define and test the revocable shell session contract.
  - **Depends on** · T001.
  - **Files** · `src/apps/ending-e/session.ts`, `tests/ending-e-shell.test.ts`, `tsconfig.liquid-glass.json` (or a dedicated shell TS config and `package.json` if mixed JSX requires it).
  - **Accept** · Fixture can attach once and observe session identity, arena, eligibility, transitions and cancellation. Duplicate Start/Resume requests share one operation. Close invalidates the session before cleanup, including while the host still animates. Rapid reopen gives a fresh identity. Late resolve and reject from the old session leave the new session, audio authority and focus unchanged. Repeated disposal is safe. The game TS/TSX scope is included as UI files land.
  - **Verify** · `npm test -- tests/ending-e-shell.test.ts` and `npm run typecheck`. Use deferred promises, fake notifications and a cleanup counter for repeated start, failed attach, disposal, remount and old/new event order.
  - **Trace** · FR-003, FR-007, SC-003, SC-004. Plan § Lifecycle contract.

## Phase 3 — US1 — Discover, open and close

- [x] T003 [US1] Register the lazy app and mount it through the existing window manager.
  - **Depends on** · T002.
  - **Files** · `src/apps/registry.ts`, `src/apps/app-icon.jsx`, `src/desktop-shell.jsx`, `src/apps/ending-e/EndingEShell.tsx`.
  - **Accept** · Desktop, Start pin, Start search and Terminal `open ending-e` open one host window. A first open starts windowed. Reopen focuses or restores the same window. The adapter supplies status, foreground match, maximize and close authority. Cold desktop and Simple View fetch zero game resources. Opening only fetches shell resources while the game waits for Start.
  - **Verify** · `npm run typecheck`, `npm run build` and production DevTools Network. Launch from all four paths, reopen through Terminal while open and minimized, and compare the cold waterfall with T001.
  - **Trace** · FR-001, FR-002, FR-007, SC-001, SC-002. Plan § Project structure and integration.

- [x] T004 [US1] Keep the window usable through loading and chunk failure.
  - **Depends on** · T003.
  - **Files** · `src/desktop-shell.jsx`, `src/apps/ending-e/EndingEShell.tsx`, `tests/ending-e-shell.test.ts`.
  - **Accept** · Localized loading and failure states retain host Close. Retry invokes a fresh load attempt where supported. A stale deployment chunk has a user-controlled reload path. Closing a pending load, reopening within the close animation and then resolving or rejecting the old load creates no duplicate session, audio request or focus change.
  - **Verify** · `npm test -- tests/ending-e-shell.test.ts`. In preview, defer/block the shell request, restore it for a recoverable retry and separately simulate a persistent stale response. Close while pending and immediately reopen.
  - **Trace** · FR-002, FR-007, SC-001, SC-004. Plan § Error recovery and verification.

## Phase 4 — US2 — Suspend, resume and use fullscreen

- [x] T005 [US2] Bind window and input eligibility to the fixture session.
  - **Depends on** · T004.
  - **Files** · `src/apps/ending-e/EndingEShell.tsx`, `src/apps/ending-e/session.ts`, `tests/ending-e-shell.test.ts`.
  - **Accept** · Start and Resume transfer focus deliberately to the arena. Window or DOM focus loss, minimize initiation, browser blur and tab hide stop fixture updates upon suspension and clear held input before the next eligible update. Focus return, restore or tab show alone produces zero updates. Resume yields one stream. Pointer cancel/capture loss clears firing. Maximize/resize keeps the session and updates arena dimensions. Outside the eligible arena, host controls and Terminal retain normal keyboard behavior.
  - **Verify** · `npm test -- tests/ending-e-shell.test.ts`. Browser fixture sequence covers held key/fire, focus Terminal, minimize during animation, restore, switch tabs, resume, then maximize/resize. Check zero background updates and one resumed stream.
  - **Trace** · FR-003, SC-003, SC-004. Plan §§ Lifecycle contract and Window, fullscreen and focus.

- [x] T006 [US2] Implement owned fullscreen and Escape handling.
  - **Depends on** · T005.
  - **Files** · `src/apps/ending-e/EndingEShell.tsx`, `src/apps/ending-e/session.ts`, `tests/ending-e-shell.test.ts`.
  - **Accept** · User gesture enters fullscreen on the game root. Browser exit and game Escape use one idempotent Pause path for either event order. Repeated or modified Escape cannot resume the session. Denied entry leaves working window controls; exit restores the original host frame/maximize state. Close while entry is pending leaves no game-owned fullscreen and does not exit fullscreen owned elsewhere.
  - **Verify** · `npm test -- tests/ending-e-shell.test.ts`. In preview test fullscreen button, browser Escape, app Exit fullscreen, denial, two successive Escape events, and close while the request is pending. Repeat from a maximized host window.
  - **Trace** · FR-003, FR-004, SC-003, SC-004, SC-006. Plan § Window, fullscreen and focus.

- [x] T007 [US2] Validate localized, accessible shell controls and scoped presentation.
  - **Depends on** · T006.
  - **Files** · `src/apps/ending-e/EndingEShell.tsx`, `src/apps/ending-e/shell.css`.
  - **Accept** · Ready, loading, error and pause actions use HTML controls, localized VI/EN labels, visible focus and sensible focus order. Reduced-motion settings suppress decorative transitions and reduced-flashing preference is exposed to consumers. Touch-only mode gives a readable controls notice and reachable exit. Normal text meets 4.5:1 and control boundaries/focus indicators meet 3:1. Styles stay under the game root, using existing host window chrome.
  - **Verify** · `npm run typecheck`, `npm run check:contrast` and manual checks of game-specific contrast pairs. Keyboard and touch emulation at 1366×768, 1920×1080 and 390×844, DPR 1/2. Compare ready, pause, fullscreen and fallback screenshots across VI/EN and reduced-effect settings.
  - **Trace** · FR-006, FR-007, SC-006. Plan § Window, fullscreen and focus.

## Phase 5 — US3 — Return to the desktop cleanly

- [x] T008 [US3] Arbitrate desktop playback through a session-bound lease.
  - **Depends on** · T007.
  - **Files** · `src/desktop-music.jsx`, `src/desktop-shell.jsx`, `src/apps/ending-e/EndingEShell.tsx`, `tests/desktop-music-ownership.test.ts`.
  - **Accept** · Opening or running a silent fixture leaves desktop playback alone. Acquire suspends the active track before the fixture may emit audio. Release silences game output before restoration and restores the same track position when current user intent is Play. A previously paused player stays paused without a later explicit Play. Seek/volume changes survive. Stale leases, pending play/fade events and internal pause events cannot override latest intent or a newer owner. Autoplay denial leaves truthful state and a usable Play control.
  - **Verify** · `npm test -- tests/desktop-music-ownership.test.ts`. Mock deferred play and native media events with fake timers. In preview run playing, stopped, explicit intent change, pause/resume and missing/denied media cases with the controllable consumer.
  - **Trace** · FR-005, SC-005. Plan § Audio ownership and recovery.

- [x] T009 [US3] Verify rollback, full disposal and focus restoration.
  - **Depends on** · T008.
  - **Files** · `src/apps/ending-e/EndingEShell.tsx`, `src/apps/ending-e/session.ts`, `src/desktop-shell.jsx`, `tests/ending-e-shell.test.ts`, `tests/desktop-music-ownership.test.ts`.
  - **Accept** · Exit from Ready, Pause and the completion fixture, host Close, startup failure after partial allocation/acquire and desktop sign-out all revoke authority before disposal. Initialization failure releases audio and offers Retry with a fresh token if the window remains. Sign-out disposes the desktop player. Across ten repeated launch/start/suspend/close cycles, closed sessions retain zero owned callbacks, listeners, observers, timers, animation frames, pointer captures and active audio sources. Focus returns to the eligible prior window or a host fallback after task-button removal. Late completions leave focus and playback unchanged, including during rapid close/reopen.
  - **Verify** · `npm test -- tests/ending-e-shell.test.ts tests/desktop-music-ownership.test.ts`. Inject startup failure before and after acquiring audio. Exercise normal and reduced-motion host close, including animated reopen, fixture completion, sign-out and repeated cycles with counters in the browser.
  - **Trace** · FR-002, FR-003, FR-005, FR-006, FR-007, SC-004, SC-005, SC-006. Plan §§ Lifecycle contract, Audio ownership and recovery, and Error recovery and verification.

## Phase 6 — Verification and results

- [x] T010 Run the production verification matrix and record results.
  - **Depends on** · T009 and the T001 baseline.
  - **Files** · `specs/003-ending-e-shell/tasks.md` for evidence, and the repository Graphify output after the required update.
  - **Accept** · Record results for SC-001 through SC-007, including browser/version and any unavailable cases. Baseline and candidate Simple View content, navigation and stable screenshots match. Desktop Start/search, Terminal, Notepad, Games, music and Explorer with its flag enabled pass smoke checks. Seeded unrelated data survives each exit path. Production waterfalls confirm shell and gameplay/media loading gates and report gzip deltas. Applicable package checks pass and Graphify is updated after the code changes.
  - **Verify** · Execute the matrix below in Chromium and Firefox where available. Compare screenshots and Network traces to T001. Run the same check commands against the final candidate.
  - **Trace** · FR-007, SC-001–SC-007. Plan § Error recovery and verification.

### Verification matrix

| Area | Primary evidence |
| --- | --- |
| Close/reopen, late callbacks, startup rollback, duplicate runtime | T002, T004 and T009 deferred-promise tests and repeated browser fixture cycles |
| Minimize/restore, focus loss, visibility and pointer | T005 tests and production-window sequence |
| Fullscreen, maximize and Escape | T005–T006 browser scenarios and event-order tests |
| Playback intent, release and user-facing recovery | T008–T009 media-event tests and browser handoff matrix |
| Accessibility and focus restoration | T007 and T009 keyboard, contrast, localization and touch-only checks |
| Simple View, lazy load and unrelated data | T001 baseline, T003 waterfall and T010 production comparison |

```sh
npm test
npm run typecheck
npm run build
npm run check:api
npm run check:contrast
git diff --check
npm run preview -- --host 127.0.0.1
graphify update .
```

Run Graphify after implementation, and run the Drive-enabled build separately with `VITE_DRIVE_ENABLED=true npm run build`. A browser or device that is unavailable remains explicitly unverified.

## Dependency order and review gate

T001 → T002 → T003 → T004 → T005 → T006 → T007 → T008 → T009 → T010. Tasks intentionally run in sequence because they share the host, lifecycle fixture and acceptance evidence. Review this list before starting implementation. During implementation, check off a task only after its stated verification succeeds.

## Results

See the [implementation and verification report](verification.md) for T001–T010 results, browser evidence and screenshots.
