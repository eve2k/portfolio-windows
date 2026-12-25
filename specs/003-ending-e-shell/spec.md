# Feature Specification — Ending E Shell V1


- **Capability** · `ending-e-shell`
- **Status** · Approved by owner
- **Input** · [Phase 0 review and owner decisions](../../docs/designs/ending-e/PHASE_0.md)
- **Dependencies** · Existing portfolio registry, window manager, preferences and desktop music. This is the first Ending E capability.

## Objective and assumptions

Give portfolio visitors a discoverable, native desktop window for entering, suspending and leaving Ending E. Keep the game presentation inside the application and compatible with both Thorn Garden and a future YoRHa retheme. Verify the shell with a test fixture that can request input, emit lifecycle events and simulate audio ownership.

“Ending E” is the working launcher label and `ending-e` is the app ID. V1 combat assumes keyboard and mouse. On touch-only devices the shell offers a localized controls notice and an accessible exit. Use the portfolio's VI/EN preference and existing Motion support for suitable transitions.

The [reference review](../../docs/designs/ending-e/VIDEO_ANALYSIS.md#phase-1-visual-review) informs hierarchy, contrast and focus treatment. Verify transition timing at windowed scale during visual review.

## User scenarios and testing

### US1 — Discover, open and close the game (P1)

**Independent test** · From a clean session, open from the desktop shortcut, Start pinned entry, Start search and Terminal `open ending-e`. Each opens the same window through the existing manager. Repeat the command while the window is open or minimized. There is one instance, which is focused or restored by the host. The first launch opens windowed with a localized ready state and an explicit Start action.

Under throttled loading, the user can still close the window. A rejected load offers a localized recovery action and an exit. Recovery actually makes a fresh attempt where supported and offers a reload path if a stale production chunk prevents retry.

### US2 — Suspend, resume and use fullscreen (P1)

**Independent test** · Start a fixture session, hold input and minimize or move focus to Terminal. The fixture stops issuing updates, active input is cleared and Terminal receives its normal keys. Returning to the window exposes Resume. Pressing Escape in active gameplay presents Pause. A visible, keyboard-operable Pause button provides an equivalent action.

Enter fullscreen by an explicit user gesture. Browser denial or lack of fullscreen support leaves a playable maximized or windowed session. Escape or a browser gesture that exits fullscreen lands in Pause once. A later launch starts windowed.

### US3 — Return to the desktop cleanly (P1)

**Independent test** · Exit from the ready state, pause menu and a fixture finale. Also use the host close button and leave the desktop entirely. Game-owned input, fullscreen, audio and scheduled work are released. The previous eligible window receives focus or the host restores an eligible launcher. Open apps and desktop preferences remain available.

With desktop music initially playing, the fixture can acquire playback ownership, then release it with the desktop track resuming from its latched position if the latest user intent still permits it. With music initially stopped, the same sequence leaves it stopped. A game session that uses silent fallback keeps the desktop's playback behavior intact unless the player explicitly changes it.

## Functional requirements

- **FR-001 — Launch.** Use the registry, pinned app rendering, Start search and Terminal lookup. Register one window app. Opening, focusing, minimizing, restoring and closing follow existing manager behavior.
- **FR-002 — Loading.** Load the shell on first launch. Defer simulation, renderer, game effects and media until needed after Start. The window shell remains closable during loading or failure. A load completing after close, sign-out or replacement has no authority to start a session.
- **FR-003 — Host lifecycle contract.** Provide the active session with window status, foreground eligibility, document visibility, immersive state, close affordance and a revocable indication of whether interaction is permitted. Arena focus further constrains gameplay input. The shell owns explicit Start, Pause, Resume and Exit states. Pause on minimize initiation, focus loss, document hide, browser blur and fullscreen exit. Resume requires a fresh action once eligible. Propagate pointer cancellation and lost capture so held firing can be cleared immediately.
- **FR-004 — Fullscreen.** Opt in from a game control, scope fullscreen to the game surface and respond to browser change/error events. Preserve the pre-immersive window placement. Handle fullscreen resolution racing with close or suspension and exit only fullscreen owned by the game. Keep pause and exit controls visible at all supported sizes.
- **FR-005 — Audio boundary.** Expose reversible, session-scoped playback ownership to the later Audio capability. Desktop playback position, volume and latest user intent survive a handoff. A stale callback or lease release cannot alter a newer session. Game output starts only after playback ownership is granted. When permission or asset loading fails, release ownership and leave the experience playable in silence. If restoration is blocked by autoplay, maintain usable desktop playback controls and accurately report playback state.
- **FR-006 — Accessibility and presentation.** Localize shell UI in VI/EN. Use HTML controls with visible focus and keyboard-operable Start, Pause, Resume, Fullscreen and Exit. Preserve host tab behavior and return focus to a meaningful control after transitions. Follow system reduced motion and desktop Animations for shell transitions, and expose a game reduced-flashing preference to downstream presentation. Scope styles to the game and keep the native title bar/window controls in windowed mode.
- **FR-007 — Isolation.** Preserve the shared app contract for existing windows, the Simple View branch at `/?simple=1`, existing routes, preferences and app data. The shell owns no progress record and performs no progress deletion. Use game session identities so repeated teardown, including React development remounts, is safe.

### Boundary and failure handling

| Provider or consumer | Contract and failure behavior |
| --- | --- |
| Portfolio window host → Shell | Supplies lifecycle and close/focus entry points. The shell treats minimizing, minimized, closing and a disconnected host as ineligible. Cleanup starts at close initiation. |
| Shell → Runtime and Narrative | Publishes eligibility and session transitions. Runtime owns input, timing, aim/resize math and frame disposables. Narrative owns story transitions. A fixture must cover these boundaries before either capability is implemented. |
| Shell ↔ desktop music and Audio | The host arbitrates playback and returns a revocable lease. Audio owns playback, manifests and cues. On pause, mute game playback and relinquish ownership. On eligible Resume, reacquire only if playback is ready and requested. |
| Shell → VFX and Finale | Provides motion/flashing settings and an exit action. VFX owns effect behavior. Finale owns progress and the contents of its confirmation. |

## Measurable acceptance criteria

| ID | Verification |
| --- | --- |
| SC-001 | All four launcher paths pass in a production preview. An open–reopen–minimize–reopen sequence produces one game window and one session. A narrow touch-only viewport provides a readable controls notice and usable exit. |
| SC-002 | Cold loads of ordinary desktop and `/?simple=1` make zero Ending E shell, runtime, renderer or media requests. Opening the game requests its shell. Before Start there are zero requests for its gameplay runtime, renderer and audio assets. Capture production network evidence and baseline entry JS/CSS gzip deltas. |
| SC-003 | On minimize initiation, focus loss, hidden-tab transition and fullscreen exit, the fixture produces zero simulation updates after suspension is delivered, and held input is empty before the next eligible update. Restore alone produces zero updates. Explicit Resume starts one update stream. Test pointer cancel and two consecutive Escape events. |
| SC-004 | After ten open–start–suspend–close cycles, including close during a delayed load, there are zero active game callbacks, listeners, observers or audible sources from closed sessions. No late completion reopens the game or steals focus. Exercise close during a pending fullscreen request and a rejected fullscreen request. |
| SC-005 | The audio handoff matrix passes for desktop playing, stopped, user changing intent, late playback resolve/reject, pause/resume, and close during handoff. There is zero simultaneous audible desktop and game background playback. Restoration uses the saved track position and leaves controls usable when playback fails. |
| SC-006 | Browser verification at 1366×768 and 1920×1080 desktop, 390×844 touch-only, and DPR 1 and 2 shows readable, unclipped controls and reachable exit. Check keyboard focus, VI/EN, reduced motion and reduced flashing. Normal text reaches 4.5:1 and control boundaries/focus indicators reach 3:1 on the app's surfaces. Capture ready, paused, fullscreen and fallback screenshots. |
| SC-007 | Compare baseline and candidate Simple View at matching desktop and mobile viewport, language and preferences. Content, navigation and stable screenshots match. On desktop, smoke-test Start/search, Terminal, Notepad, Games, music and Explorer when enabled. Before-and-after test data for unrelated preferences and app storage remains intact. |

## Verification and boundaries

Use repository Vitest and targeted fixture tests for lifecycle ordering, duplicate launches and audio races. Run browser scenarios against a production preview in Chromium and Firefox where available, and record uncovered browsers and responsive/fullscreen cases. Any added TypeScript/TSX must be covered by `npm run typecheck`.

Commands after implementation approval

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

Implementation order and file-level decisions belong in the plan. This capability establishes the host contracts. Actual simulation, renderer selection and benchmarks, authored combat and dialogue, rescue, adaptive audio content and save sacrifice belong to their dependent capabilities. Shell verification uses synthetic lifecycle/audio fixtures without publishing media or changing portfolio data. Review this specification before planning.
