# Implementation Plan — Ending E Runtime V1

- **Status** · Approved by owner
- **Date** · 2026-12-12
- **Spec** · [Approved Ending E Runtime V1](spec.md)
- **Prerequisite** · [Accepted Shell V1](../003-ending-e-shell/verification.md)

## Summary and technical context

Build a TypeScript runtime under the accepted Shell with a fixed simulation clock, viewport transform, arena-scoped input, and disposable renderer adapters. Run a shared fixture in Canvas 2D and in a separate PixiJS/WebGL benchmark build. Keep the normal portfolio and Simple View entry graphs free of benchmark code. Canvas 2D will exercise the normal lazy runtime path as the provisional baseline in local production-mode verification. The final production renderer remains a separate owner decision.

Use the current Vite, React, and Vitest stack with the Ending E typecheck project. The runtime owns mutable simulation state and uses the browser scheduler outside React. It has no persistent storage or service. The [constitution](../../.specify/memory/constitution.md) contains placeholders. Apply the repository's Spec Kit review gates and preserve the existing shell evidence. None of the benchmark thresholds have been measured for this runtime.

## Project structure and contracts

| Location | Responsibility |
| --- | --- |
| `src/apps/ending-e/EndingEShell.tsx` and scoped `shell.css` if needed | Wire the default preparation path to a Start-time dynamic import. Keep the existing injectable `prepare` contract, arena focus and shell-controlled Ready/Pause/Failure UI. Mount the runtime surface inside the arena. |
| `src/apps/ending-e/runtime/prepare.ts` | Compose the clock, input, viewport, simulation fixture and chosen renderer into one `SessionConsumer`. Own all per-session lifetimes. |
| `src/apps/ending-e/runtime/clock.ts` | Pure accumulator and frame scheduling contract. Accept an injectable frame scheduler for tests. |
| `src/apps/ending-e/runtime/input.ts`, `viewport.ts` | Normalize held input and expose world-space snapshots. Compute CSS-space and backing-space geometry and own resize/DPR observation. Keep math independently testable. |
| `src/apps/ending-e/runtime/frame.ts`, `canvas-renderer.ts` | Define a renderer-neutral frame view and adapter boundary. Implement the Canvas baseline behind that boundary. |
| `src/apps/ending-e/runtime/fixture.ts` | Minimal marker, independent aim and tracer firing to verify the actual runtime path. Provide only the shared primitives needed by the comparison fixture. |
| `benchmarks/ending-e/` | Standalone typed entry, Vite config, package manifest and lockfile, PixiJS/WebGL adapter, replay manifest and metrics collector. Import the shared runtime pieces and Canvas adapter from the repo. Keep benchmark scripts, dependencies and scenes rooted here. |
| `tests/ending-e-runtime-*.test.ts`, `tsconfig.ending-e.json` | Vitest coverage of the clock, viewport, input and ownership boundaries. Existing TypeScript include patterns cover the new runtime sources. Typecheck the isolated benchmark with its own config. |

Implement only interfaces exercised by the fixture or adapters. Combat, production effects, Narrative, Rescue, Audio and Finale stay outside this module. The existing registry, desktop audio owner, window reducer and Simple View require no changes for the planned runtime wiring.

## Clock, input and renderer-neutral frames

**Clock.** Schedule one pending animation frame per runnable consumer, using monotonic frame timestamps. The first frame after start, resume or size recovery establishes a new baseline. Accumulate delta, advance at 1/60 second per tick, run at most five ticks per animation frame, count and discard excess whole ticks, retain the fractional remainder and bound interpolation to the interval between previous and current states. Use an integer tick index for replay and firing. Keep interpolation render-only. Reset accumulator and timestamps when suspended and ignore paused wall time. Validate equal-tick determinism separately from overload and debt drops.

**Input.** Bind physical WASD and mouse events to the eligible arena. Read an input snapshot per tick. Opposite directions cancel, diagonal movement is normalized, and the last valid aim survives a zero-length aim vector. Bind primary-pointer capture only after a press inside the logical play field. Letterbox movement projects the cursor into logical space for aiming. A captured valid hold may continue outside the play field. Release, lost capture, cancellation and the shell's `clearInput()` remove held state. A held key's auto-repeat cannot rearm movement after Resume, and a mouse hold requires a new eligible press. Leave Escape, focus restoration and window controls with Shell. The canvas remains a render surface within the existing named arena.

**Coordinates.** Compute the centered 1280×720 fit using the current arena client rectangle and one uniform CSS scale. Apply the inverse using client-space offsets for pointer mapping. Derive the backing buffer from the actual CSS render dimensions and effective DPR and apply raster scaling only in the renderer. Report device DPR and effective DPR separately. Refresh layout after resize, maximize, fullscreen and DPR changes, and read position offsets when mapping pointer events so a moved window remains accurate. Coalesce backing-buffer changes and suspend scheduling for zero area. A usable viewport may restart scheduling only while the existing shell session remains eligible.

**Frame boundary.** The producer exposes a read-only view of tick index, interpolation fraction, active item spans and ordered draw groups in logical units. Entities carry previous/current transforms, a visual key and style attributes needed by the fixture. Stable IDs enable display reuse. Text carries content/style keys and revision data for caching. Blend modes, glow and trail intents use neutral data or explicit capabilities. The renderer owns resize, draw, capabilities and dispose. Draw views are valid for the callback, and consumers copy only when they need a longer lifetime. Keep simulation free of browser objects, PixiJS types, texture handles and renderer-owned clocks. Start with reusable arrays and free slots for high-churn fixture items. Pool only where reuse is exercised and measure overflow and allocation behavior.

## Shell integration and resource lifecycle

Pass the shell-provided `SessionContext` to runtime preparation. The asynchronous boundary checks its abort signal after import and renderer initialization and before attaching a surface. Runtime preparation either returns one consumer or releases every resource and rejects into the shell Retry path. Prepare may resolve while the shell is paused; keeping its resources dormant preserves later explicit Resume.

- **Resume** starts one scheduler only when `canRun()` and a valid viewport permit it. It clears held input, resets timing and retains current simulation state. Delayed resize or init callbacks must check session authority before scheduling.
- **Suspend** cancels the frame callback and clears held keys and pointer capture. Stop simulation, draws and repeat work while minimized, hidden or paused. A valid ResizeObserver notification can update pending geometry, but GPU resize and draw wait for eligibility.
- **Failure and dispose** use one idempotent release path for frame callbacks, listeners, observers, backing resources, pointer capture and mounted canvas. Release partially initialized resources after delayed abort. An active renderer failure reports to Shell once; lost WebGL context in the benchmark records the failure and uses the same adapter teardown rules. Retry creates a fresh session. Scope abort and generation checks guard old completions from mutating current surface or focus.
- **Verification** instruments scheduled frames, capture, listeners, observations and adapter resources. Run ten start–pause–resume–close cycles plus repeated cleanup, init rejection before/after allocation, rapid reopen, visibility and zero-size restoration. No test fixture acquires desktop audio.

## Renderer adapters and build isolation

Canvas 2D draws from the shared frame with cached text and glow masks, explicit composite pass order, and preallocated/reused fixture objects where justified. PixiJS explicitly selects WebGL for the comparison, updates the same draw groups with reusable sprites or batches, and uses the shared masks and texture/text revision inputs. Run with the runtime or runner as the sole scheduler. Compare neutral operations such as additive trails, glow and bursts under matched quality. Evaluate native filters, text fragmentation, bloom and shader headroom as named capability probes with equivalent source inputs. Report unsupported operations or approximate effects as fidelity differences, and report any unequal quality trial independently of the paired workload.

Use a separate benchmark Vite entry and package under `benchmarks/ending-e/`, with PixiJS version pinned by its lockfile. Configure direct shared-source imports, a separate output directory and no dependency from the root portfolio Vite entry to the runner or alternative adapter. The normal shell dynamically imports provisional Canvas preparation only after Start. Assert from the root build graph and cold Network traces that benchmark modules, PixiJS and benchmark-only assets are absent from normal production outputs/requests. The benchmark build includes only the fixture assets and chosen adapter per measurement run. Keep it local and exclude it from production deploy paths. If PixiJS is later chosen, a separate approved production integration will change the shipping adapter.

## Benchmark protocol and measurement

1. Write a versioned manifest with seeded initial state, tick-addressed inputs, projectile counts of 500, 1,000, 2,000 and 5,000, moving/rotating entities, glow/additive settings, text cadence, trail lengths and burst counts. Lock visible sizes, blend order, fonts/assets and target RGB color across adapters. Store the manifest, seeds and fixed-tick visual checkpoints with results.
2. Use the same canonical fixture tick sequence and frame-state hashes for both adapters. In the timed comparison, map each presentation opportunity to the canonical tick timeline independently of adapter throughput, so slow runs can skip presentations without reducing entity counts or effect complexity. Record skipped samples and capped simulation debt separately. Validate normal runtime scheduling independently through fake-clock tests and browser fixtures. Capture both adapters at the same exact tick with measurement capture disabled during timed samples.
3. Run on the available desktop using production-mode builds. Record CPU, GPU, RAM, OS, browser/version, actual hardware acceleration and software fallback, display resolution and observed refresh cadence, CSS viewport, device/effective DPR, power mode/source and build revision. Use 1366×768 and 1920×1080 and DPR 1 and 2 where supported. Record when dimensions or DPR are emulated. Test one visible foreground tab with developer tools closed for timing, and label any profiler or instrumented validation runs separately.
4. Measure idle animation-frame cadence before each paired group. Use its median interval as the nominal period. Estimate missed opportunities by rounding each timestamp gap to the nearest nominal interval and counting periods beyond the delivered frame. Report the sum divided by delivered plus missed opportunities. Publish raw intervals and the measured period, and mark variable or unstable cadence separately so scheduling jitter is visible. Report renderer work time, simulation work and browser scheduling signals independently. Distinguish CPU submission timing from asynchronous GPU completion. Collect memory, CPU/GPU utilization, long tasks and resource deltas only where supported, with tool/method and gaps recorded.
5. Alternate renderer order, warm up for 10 seconds, sample 30 seconds, and repeat three times for each renderer/load/display/DPR combination. Report every run and the median of the three. Include average FPS, median/p95/p99 frame interval, missed refresh percentage, startup to first frame, teardown to zero owned resources and gzip size deltas. Abort and repeat an invalid run only for documented contamination such as tab hiding or a changed display mode. Keep valid runs that miss the target. Report 5,000 as stress capacity, not a production requirement.
6. At the approved 2,000-projectile 60 Hz target, assess **≥59 average FPS**, **p95 ≤17.5 ms**, **p99 ≤2 nominal intervals**, and **<1% missed opportunities**. Higher or variable refresh runs retain their observed cadence and separate interpretation. Publish raw results and paired screenshots with evidence on fidelity, scaling, glow/bloom, trails/bursts, text/fragmentation, shader flexibility, resource ownership, download size, compatibility and maintenance. Document untested hardware and browsers.

## Verification matrix

| Layer | Evidence |
| --- | --- |
| Unit and replay | Fake scheduler at 30, 60, 120 and 144 Hz; equal state/tick hashes; five-step cap and recorded debt; one active frame request; aim angles, movement tolerance, cadence and coordinate round trips; retirement of pooled slots and bounded allocation. |
| Integration | Accepted shell consumer fixture through Start, Pause, Resume, rapid close/reopen and Retry. Verify resize and DPR updates, held capture release, no repeated keys on resume, zero work when hidden/minimized/invalid, and ten-cycle disposal counters. |
| Browser and regression | Use Chrome and Firefox where available. Verify windowed, resized, maximized/fullscreen, focus/Terminal, reduced effects and touch-only exit. Check network isolation for desktop and Simple View and before Start, and preserve desktop audio behavior. Compare Simple View to the accepted shell baseline. Carry forward Safari, physical touch hardware and browser-level Escape interception as outstanding until observed. |
| Repository | Run `npm test`, `npm run typecheck`, `npm run build`, `npm run check:api`, `npm run check:contrast`, and `git diff --check`. Run a normal `npm run preview -- --host 127.0.0.1`, the isolated benchmark build/typecheck, and `graphify update .` after code changes. Map results back to SC-001–SC-006. |

## Order, risks and review gates

1. Capture the accepted Shell baseline and hardware/software context. Establish the frame/clock contract and pure viewport/input math with tests.
2. Wire the Canvas adapter and minimal fixture through the shell's lazy preparation. Verify lifecycle, pointer, failure recovery and production isolation before expanding benchmark work.
3. Build the standalone fixture runner with allocation counters, deterministic replay and result export, then implement PixiJS/WebGL. Compare same-tick captures before taking timing samples.
4. Run paired measurements, browser regressions and resource checks. Package the recommendation and coverage record for owner review.

| Risk | Mitigation |
| --- | --- |
| Hidden tabs, high-refresh schedules or resize changes distort timing | Guard frame eligibility, reset the clock at suspension or invalid geometry, record actual cadence and reject contaminated runs explicitly. |
| DPR inflation or different effects bias the result | Share dimensions and effect inputs, record backing-buffer size, lock matched quality, and show the pixel-level differences alongside measurements. |
| Canvas approximation and Pixi GPU filters differ | Mark the visual mismatch, keep paired core workload constant, and run named capability probes for production-quality headroom. |
| GPU resources or module imports outlive the session | Verify abort-aware creation and release with injectable late/failing adapters and inspect resource counts across cycles. Verify package graph and network boundaries for PixiJS and fixture assets. |
| One desktop obscures device/browser trade-offs | Publish hardware acceleration and coverage, retain failing runs, and record remaining target devices rather than extrapolating a guarantee. |

**Review gates** · Owner review of this plan precedes task generation. Task review precedes implementation. The benchmark-only PixiJS approval stands during implementation. Before a final shipping decision, present the paired captures, thresholds, resource/bundle observations, compatibility gaps and renderer recommendation for a separate owner review.
