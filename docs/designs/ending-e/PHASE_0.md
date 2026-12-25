# Ending E — Phase 0 review

**Status** · Approved with the owner decisions below. Source baseline `main` at `12cb32c`.

## Repository and references

The live application is React 19, Vite 8, mixed JavaScript and TypeScript, CSS/Tailwind 4, Motion and Vitest. The desktop uses the Thorn Garden wallpaper and Camellya music. The Ending E art direction can live within the game window on this baseline. The working tree already contained two deleted Explorer documents, an untracked design draft and the untracked Ending E design packet. They were preserved.

All seven Ending E design documents were available and reviewed. The reference video and Repomix snapshot cited by the packet were unavailable in the session and repository inventory. VIDEO_ANALYSIS provides an indirect account of the emotional sequence. Timing, shot composition and audio cues remain unverified. Owner-provided audio and cue metadata can arrive after silent gameplay works.

Graphify located the launcher, window, audio and Simple View dependencies. Live source confirmed the integration details below. The constitution is an unfilled template. The visual foundation and Thorn Garden specifications establish focus, legibility, reduced-motion and regression precedents. The repository uses `specs/<feature>/spec.md`, `plan.md` and `tasks.md`. The installed Spec Kit workflow gates spec and plan. The explicit project workflow and spec-driven-development skill also require review of this capability map and of tasks before implementation.

## Host integration

| Existing system | Proposed use |
| --- | --- |
| [Registry](../../../src/apps/registry.ts), [desktop and Start](../../../src/desktop-shell.jsx), [Terminal](../../../src/apps/terminal.jsx) | Register a single lazy window app with ID `ending-e`. Pin it to expose the desktop shortcut and Start entry. Start search and Terminal lookup/completion already use the registry. Load the game shell on open and defer combat runtime and media until needed. Keep loading and error UI in a closable window. |
| [Main entry](../../../src/main.jsx) | Keep the existing `/?simple=1` branch. The registry is reachable from the shared entry, so verify the production network waterfall for both Simple View and an ordinary desktop visit. |
| [Window manager](../../../src/window-manager.jsx), [window state](../../../src/window-state.js), [window component](../../../src/desktop-window.jsx) | Pass explicit host lifecycle and close controls to the game. Current app props are `request` and `openApp`. Content stays mounted through minimization, and closing can animate. Suspend when the entry stops being open, loses focus or the document becomes hidden. Track arena DOM focus as well as the foreground window ID. Clear held keys and pointer capture on focus loss/cancel. Restore focus through the host, including a launcher fallback when no prior window remains. |
| [Desktop music](../../../src/desktop-music.jsx) | Coordinate game audio through a reversible playback handoff. The player already has fades, playback intent and async requests, but the exposed playback operation is a toggle. Extend that boundary narrowly. Preserve position and latest user intent, cancel stale operations and prevent both tracks from playing at once. |
| [Preferences](../../../src/preferences.jsx), [reduced motion](../../../src/personalization.jsx) and Motion | Reuse VI/EN, system reduced motion, the desktop animation preference and applicable sound settings. Keep the HUD, dialogue, controls, confirmation and focus management in HTML. Scope presentation to the app. Add independent reduced flashing and game volume controls. |

Start in a normal window. Offer immersive fullscreen from a user gesture, with maximize as the fallback. Pause on fullscreen exit, including browser-handled Escape. Keep active input scoped to the arena and expose an explicit Resume action. Disposal must stop frame callbacks, pending loads, observers, input listeners and audio, including when leaving the desktop. [Fullscreen API guide](https://developer.mozilla.org/en-US/docs/Web/API/Fullscreen_API/Guide)

## Rendering trade-offs

These are architectural estimates. Bundle sizes and particle throughput depend on the actual build, scene and hardware.

| Approach | Rendering and particles | Shaders | Download, integration and maintenance |
| --- | --- | --- | --- |
| Canvas 2D | Cached text and projectile sprites with grouped draws make a useful baseline. Alpha overdraw and DPR can dominate at high density. | Additive compositing, cached glow, lightweight offscreen passes and sampled distortion effects. Full-screen pixel processing is a risk. | No engine bytes. Broad browser coverage, direct canvas mount under React and a small lifecycle surface. [MDN Canvas optimization](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas) |
| PixiJS v8 with WebGL | GPU batching and ParticleContainer suit dense sprite scenes. Profile text rasterization, render targets and overdraw. | Filters and custom GPU shaders suit bloom and displacement. | Adds a lazy renderer chunk and GPU lifecycle work. Mount imperatively under React. WebGL is the documented production recommendation. Test initialization failure and context loss. [PixiJS rendering](https://pixijs.com/8.x/guides/components/renderers), [PixiJS v8 migration](https://pixijs.com/8.x/guides/migrations/v8) |
| Phaser | GPU sprite batching and particle systems plus built-in scenes, input and sound. Canvas availability supports a broader rendering fallback. | WebGL suits GPU effects, with quality differences on a Canvas fallback. | Adds full framework systems and another lifecycle to coordinate with the desktop. React hosts the engine canvas. Its scene, physics and audio features overlap responsibilities this game needs to control directly. [Phaser documentation](https://phaser.io/oss/docs), [Phaser game configuration](https://www.phaser.io/oss/docs/phaser/concepts/game) |
| Native WebGL | Instanced quads and atlases can sustain high particle counts if buffer updates and overdraw are managed. | Full pipeline control. | No external engine bytes. Highest implementation and maintenance cost for batching, text, resource disposal and context recovery. React can still host it through a canvas ref. [MDN WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) |

**Recommendation** · Use Canvas 2D as the dependency-free baseline and retain PixiJS/WebGL as the preferred GPU candidate. Approve a bounded renderer comparison as a future gated task. Select PixiJS with explicit dependency approval if the representative scene requires GPU throughput or materially better effects at the target budget. Keep rendering downstream of deterministic simulation so the comparison can replay identical state. Phaser and native WebGL have higher integration or maintenance costs for this scope.

## Proposed capability map

All eight proposed IDs fit the current host. Dependencies point to providers. Add a direct VFX dependency on Combat because Combat owns hit, spawn and destruction events. Keep audio driven by cues mapped at the app boundary so it can be tested with fixture events and missing assets. Keep the save adapter private to the game. Finale owns the destructive operation and confirmation. Earlier capabilities consume checkpoint state through the app boundary, preventing a dependency cycle.

| Capability | Depends on | Responsibility and verification |
| --- | --- | --- |
| `ending-e-shell` | — | Lazy registration, window and fullscreen lifecycle, accessible app chrome. Verify all launch paths and an untouched Simple View cold load. |
| `ending-e-runtime` | Shell | Frame scheduling, fixed simulation clock, input and rendering surface. Verify suspension, bounded catch-up, resize/letterboxing, pointer mapping and disposal. |
| `ending-e-narrative` | Shell | Data-driven state machine, original VI/EN dialogue, choices and transitions. Verify transitions with fixture events. |
| `ending-e-combat` | Runtime | Player and enemy projectiles, text targets, telegraphs, collision, wave and checkpoint rules. Verify radial, spiral, aimed, curtain and multilayer patterns through seeded replays. |
| `ending-e-vfx` | Runtime, Combat | Glow, bloom, additive effects, particles, trails, shockwaves, distortion, glitch, RGB separation, fades and fragmentation. Verify readability and reduced motion/flashing under load. |
| `ending-e-rescue` | Combat, Narrative | Death-count offers, curated encouragement, accept/decline and allied firepower. Verify both routes and offline operation. |
| `ending-e-audio` | Runtime, Narrative | Configured cues and layers, volume, crossfading, pause/resume, silent fallback and host playback handoff. Verify blocked, missing and late media. |
| `ending-e-finale` | Rescue, Narrative | Ending, versioned local progress and explicit sacrifice confirmation. Verify keep, cancel, delete, storage failure and in-memory test paths. |

```mermaid
flowchart LR
  Shell --> Runtime & Narrative
  Runtime --> Combat & VFX & Audio
  Narrative --> Audio & Rescue & Finale
  Combat --> VFX & Rescue
  Rescue --> Finale
```

Arrows run from prerequisite to dependent. Build order is Shell → Runtime and Narrative → Combat and Audio → VFX and Rescue → Finale.

## Risks and verification

- **Frame budget and readability.** Use one frame loop, a fixed simulation step with bounded catch-up, seeded patterns, pooled projectiles, cached text/sprites and bounded VFX. Define a stable arena coordinate system and cap render DPR separately. Compare the same seeded 2,000-projectile scene with active text targets, collision and representative VFX. Record hardware/GPU, OS, browser, refresh rate, viewport and DPR. Measure median and p95 frame time against the 16.7 ms budget at 60 Hz, dropped frames, memory across reopen cycles, input responsiveness, lazy chunk transfer and time to playable. Run windowed and immersive at standard and HiDPI sizes on Chromium and Firefox, with Safari coverage recorded separately.
- **Window and sound races.** Test minimization, switching to Terminal or host controls, tab hiding, pointer cancellation, exiting fullscreen and closing during loading or fades. Repeat open/close cycles and inspect callbacks and audio ownership. Measure ordinary desktop and Simple View independently.
- **Save integrity.** Propose a single versioned game progress record for checkpoint/completion. Confirm deletion of that exact key. Preserve the game accessibility and audio settings if stored separately. Test declined confirmation, storage errors, repeated requests, reload after sacrifice and seeded unrelated keys. Use an in-memory save adapter for non-destructive tests.
- **Build coverage.** Current `npm run typecheck` only covers Liquid Glass and its configured files. Include the new TS/TSX game graph in the existing check or a dedicated project invoked by it. Use Vitest for deterministic rules and targeted lifecycle regressions. Verify screenshots, focus, localization, contrast, network requests and production build behavior in the browser. Run all baseline checks and `graphify update .` after code changes.

## Scope and owner decisions

Confirmed requirements include in-portfolio integration, Simple View preservation, WASD and independent 360° mouse aim, original narrative and assets, local rescue, playable silence and isolated confirmed sacrifice. V1 should deliver the full arc from diagnostics and a teaching encounter through solo pressure, retry/encouragement, optional allies, final confrontation, keep/sacrifice and return to desktop. Backend assistance, touch/gamepad combat and a portfolio retheme are proposed outside V1. The current portfolio data and deployment boundaries apply.

1. Approve the capability map, VFX dependency and renderer comparison with Canvas 2D as baseline and PixiJS subject to the measured result and dependency approval.
2. Approve a visible desktop and Start launcher, `open ending-e`, current Thorn Garden host, windowed start and optional immersive fullscreen. Confirm the public display name during specification. Propose desktop keyboard/mouse combat, with instructions and a usable exit on touch-only devices.
3. Approve hold-left-click firing, Escape/pause, retry from the current encounter, encouragement after repeated failures and a rescue offer at a playtested threshold. Keep solo completion viable and allow the player to decline. Tune HP, wave count, duration and threshold through playtests.
4. Approve the save boundary. Keep progress by default, allow checkpoint/completion persistence and require explicit confirmation to sacrifice only that record. Use a memory-backed test mode. Original video access would allow a direct visual review. Authorized music, sound effects and cue metadata remain pending.

## Baseline checks

Node 26.13.1, npm 11.20.0 and Vite 8.4.1. `npm test` passed 29 tests across six files. `npm run typecheck`, `npm run build`, `npm run check:api`, `npm run check:contrast` and `git diff --check` passed. The API check exercised the expected live-profile fallback. Vite reported 100.17 kB gzip for entry JS and 10.48 kB gzip for entry CSS. These are build outputs, and browser runtime baselines and game benchmarks are pending.

Phase 1 begins after approval of this review. Each module then follows the repository's spec, plan and tasks review gates.

## Owner approval

Phase 0 is approved with all eight modules and the Combat → VFX dependency. The game must be independent of Thorn Garden and compatible with a future YoRHa retheme. The approved entry points are the visible desktop shortcut, Start and Terminal, with windowed start and optional fullscreen. Approved play rules include hold-left-click firing, Escape pause, normalized diagonal movement, refresh-independent play, checkpoints, optional rescue and viable solo completion. Rescue must change combat, presentation, narrative and eventually music as part of a finite authored arc. Sacrifice is explicitly confirmed, scoped to the versioned progress record, animated and verifiable using memory-backed storage.

Use Canvas 2D and PixiJS/WebGL for the gated comparison. Evaluate frame time and consistency, measurable CPU/GPU use, 2,000+ projectiles, additive blending and bloom, explosions/trails, text and fragmentation, shader/post-processing capability, visual fidelity, maintainability, bundle size, cleanup, responsive layouts and HiDPI. Renderer choice balances presentation and performance. Audio uses a configurable manifest and silent fallback until authorized assets are supplied.

The first draft is [Ending E Shell V1](../../../specs/003-ending-e-shell/spec.md). It is pending spec review.

The owner later supplied the reference video. See the [Phase 1 visual review](VIDEO_ANALYSIS.md#phase-1-visual-review) for observed frames and remaining verification.
