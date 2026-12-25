# Tasks — Ending E Runtime V1

- **Status** · Approved · implementation and verification in progress
- **Inputs** · [Approved specification](spec.md), [approved implementation plan](plan.md), [accepted Shell V1 evidence](../003-ending-e-shell/verification.md)
- **Scope** · Runtime infrastructure, minimal input fixture and isolated renderer evaluation.

Paths below are relative to the repository root. Use the normal portfolio build for integrated runtime and regression measurements. Use the standalone production-mode benchmark for the isolated renderer comparison. Keep both result sets labeled. Write automated regression tests alongside the relevant runtime behavior.

## Phase 1 — Setup

- [x] T001 Record the accepted Shell baseline and measurement environment.
  - **Depends on** · None.
  - **Files** · `specs/004-ending-e-runtime/verification.md` for results.
  - **Accept** · Record the source revision and worktree state, entry/shell transfer sizes, cold requests, and existing window, Simple View and audio paths before source changes. Record actual CPU, GPU, RAM, OS, browser/version, acceleration or software fallback, resolution, measured refresh cadence, device/effective DPR, and power conditions. Identify emulated modes and unsupported or untested environments. Preserve the accepted Shell evidence, including outstanding Safari, physical touch and browser-level Escape checks.
  - **Verify** · Run `npm run build` and serve with `npm run preview -- --host 127.0.0.1`. Capture cold desktop, Simple View and open shell Network traces and matching screenshots; record system and browser diagnostics and idle frame cadence.
  - **Trace** · FR-007, FR-008, SC-005, SC-006. Plan § Benchmark protocol and measurement.

## Phase 2 — Foundation

- [x] T002 Implement the fixed-step clock and single-frame scheduler.
  - **Depends on** · T001.
  - **Files** · `src/apps/ending-e/runtime/clock.ts`, `tests/ending-e-runtime-clock.test.ts`.
  - **Accept** · Use 60 Hz integer ticks and one outstanding animation frame. At 30, 60, 120 and 144 Hz fake presentation, produce equal tick counts at equivalent elapsed time under no overload. Cap a long frame at five ticks, count discarded whole-step debt, retain fractional credit and keep interpolation in bounds. Repeated start, suspend, dispose, stale callbacks and a long pause produce no duplicate loop or catch-up from paused time.
  - **Verify** · `npm test -- tests/ending-e-runtime-clock.test.ts` and `npm run typecheck`. Inject stalled, paused and canceled fake frame sequences.
  - **Trace** · FR-002, FR-006, SC-001, SC-004. Plan § Clock, input and renderer-neutral frames.

- [x] T003 Implement the viewport transform and geometry observation.
  - **Depends on** · T002.
  - **Files** · `src/apps/ending-e/runtime/viewport.ts`, `tests/ending-e-runtime-viewport.test.ts`.
  - **Accept** · Preserve the 1280×720 logical arena in letterboxed CSS space. Size backing resources from CSS dimensions and effective DPR independently of logical resolution. Map round trips within one logical pixel at DPR 1 and 2 and fractional scales. Window movement, container offsets, maximize, fullscreen and DPR changes use current geometry. Invalid or zero-size views report ineligibility without buffer allocation. Coalesce redundant notifications and release resize/DPR subscriptions.
  - **Verify** · `npm test -- tests/ending-e-runtime-viewport.test.ts`. Exercise CSS/backing round trips, multiple DPR notifications, wide/tall fits, invalid sizes and restoration. Verify with the actual window in T007–T008.
  - **Trace** · FR-004, FR-006, SC-003, SC-004. Plan § Clock, input and renderer-neutral frames.

- [x] T004 Implement arena-scoped keyboard and pointer input.
  - **Depends on** · T003.
  - **Files** · `src/apps/ending-e/runtime/input.ts`, `tests/ending-e-runtime-input.test.ts`.
  - **Accept** · Physical WASD cancels opposing axes and normalizes diagonals. One-second unobstructed cardinal and diagonal motion differs by at most 0.1%. Eight aim directions deviate by at most 1° at the specified test distance, and zero-length aim retains its last direction. Letterbox motion can aim but a press there cannot start firing. A valid left-button capture continues outside until release or cancellation. Blur, suspension, lost capture and disposal clear input, and repeats or held buttons cannot rearm it after Resume. Escape, editable targets, other buttons and other pointers retain separate handling.
  - **Verify** · `npm test -- tests/ending-e-runtime-input.test.ts`. Exercise shifted geometry, multi-pointer cancellation, release outside, repeat after Resume and denied capture. Verify actual event routing in T007–T008.
  - **Trace** · FR-001, FR-003, FR-004, SC-002, SC-003, SC-004. Plan § Clock, input and renderer-neutral frames.

## Phase 3 — US2 — Neutral frames and input fixture

- [x] T005 [US2] Define the renderer-neutral frame and deterministic runtime fixture.
  - **Depends on** · T002–T004.
  - **Files** · `src/apps/ending-e/runtime/frame.ts`, `fixture.ts`, `tests/ending-e-runtime-replay.test.ts`.
  - **Accept** · Expose stable frame spans and IDs, tick and interpolation, logical transforms, draw groups and text revision data free of renderer or DOM types. At equal ticks, seeded runs and tick-addressed input produce equal state hashes at different presentation refresh rates. Fixture tracer cadence matches across schedules and stops after held input is cleared. Rendering the same state twice cannot mutate simulation. Recycled fixture instances have a documented bound and deterministic overflow handling.
  - **Verify** · `npm test -- tests/ending-e-runtime-replay.test.ts` and `npm run typecheck`. Compare replays, including movement while aiming, zero-angle preservation, release between ticks and fixture capacity saturation.
  - **Trace** · FR-002, FR-003, FR-005, FR-007, SC-001, SC-002. Plan § Clock, input and renderer-neutral frames.

- [x] T006 [US2] Implement the provisional Canvas 2D adapter.
  - **Depends on** · T003, T005.
  - **Files** · `src/apps/ending-e/runtime/canvas-renderer.ts`, `tests/ending-e-runtime-canvas.test.ts`.
  - **Accept** · Create and resize the surface, draw the neutral groups and dispose idempotently. Verify the neutral operations needed for text, emissive shapes, additive compositing, glow masks, trails and representative bursts. Rendering applies DPR exactly once. Missing context or failed preparation releases partial resources. Reduced effects keep fixture targets and aim readable. This adapter is provisional.
  - **Verify** · `npm test -- tests/ending-e-runtime-canvas.test.ts` and `npm run typecheck`. Assert draw ordering, resize, cache invalidation, failure and teardown with fixtures; inspect equivalent browser captures in T012.
  - **Trace** · FR-004, FR-005, FR-006, FR-008, SC-003, SC-004, SC-005. Plan § Renderer adapters and build isolation.

## Phase 4 — US1 — Shell integration and teardown

- [x] T007 [US1] Wire provisional runtime preparation into the existing Shell.
  - **Depends on** · T006.
  - **Files** · `src/apps/ending-e/EndingEShell.tsx`, `src/apps/ending-e/shell.css` if required, `src/apps/ending-e/runtime/prepare.ts`, `tests/ending-e-runtime-session.test.ts`.
  - **Accept** · Start lazily loads the runtime and mounts one surface in the arena. The only session authority is the existing shell consumer contract. Minimized, hidden, paused or invalid geometry produces zero ticks and draws after suspension. Valid resize preserves state and only resumes an eligible session. Verify explicit Resume, fresh presses, focus transfer to Terminal and fullscreen exit. Keep optional effect settings and existing shell error UI available.
  - **Verify** · `npm test -- tests/ending-e-runtime-session.test.ts`, `npm run typecheck`, `npm run build`. In preview use the real portfolio launcher and test movement, aim and fire while resizing, maximizing, minimizing, switching focus and entering/exiting fullscreen.
  - **Trace** · FR-001, FR-002, FR-003, FR-004, FR-006, FR-008, SC-001, SC-002, SC-003, SC-004, SC-006. Plan § Shell integration and resource lifecycle.

- [x] T008 [US1] Prove ownership, teardown and failure recovery.
  - **Depends on** · T007.
  - **Files** · `src/apps/ending-e/runtime/prepare.ts`, `tests/ending-e-runtime-session.test.ts`, `specs/004-ending-e-runtime/verification.md`.
  - **Accept** · Ten start–pause–resume–close cycles each leave zero owned frames, listeners, observers, captures, surfaces or renderer resources. Initialization failures before and after allocation clean up and reach Shell Retry/Exit. Delayed renderer creation and resize callbacks after rapid reopen cannot draw, steal focus, or fail the replacement session. Double disposal is safe and no audio lease is requested by the fixture.
  - **Verify** · Inject deferred preparation, rejected resource creation, visibility changes and stale resize callbacks in `npm test -- tests/ending-e-runtime-session.test.ts`. Repeat ten cycles in production preview using resource counters. Label injected failures separately.
  - **Trace** · FR-001, FR-006, FR-007, SC-004, SC-006. Plan § Shell integration and resource lifecycle.

## Phase 5 — US3 — Benchmark infrastructure

- [ ] T009 [US3] Establish the isolated benchmark package and PixiJS/WebGL adapter.
  - **Depends on** · T008.
  - **Files** · `benchmarks/ending-e/package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.ts`, `src/pixi-renderer.ts` within that package.
  - **Accept** · Independent locked install, typecheck and production build use WebGL explicitly and reuse the same neutral frame and Canvas baseline from the repo. The adapter has no competing scheduler and releases display objects, textures, filters and context resources. Initialization or context loss reports failure without a silent renderer substitution. Root output excludes the benchmark entry, PixiJS, and benchmark-only assets. No root dependency changes are needed.
  - **Verify** · `npm --prefix benchmarks/ending-e ci`, `npm --prefix benchmarks/ending-e run typecheck`, `npm --prefix benchmarks/ending-e run build`. Inspect the standalone build and both module and request graphs; run an injected failure and teardown probe. Verify `npm run build` excludes the benchmark.
  - **Trace** · FR-005, FR-006, FR-008, SC-004, SC-005, SC-006. Plan § Renderer adapters and build isolation.

- [x] T010 [US3] Author canonical benchmark scenes and the paired visual capture path.
  - **Depends on** · T005, T006, T009.
  - **Files** · `benchmarks/ending-e/src/scenario.ts`, `manifest.ts`, `src/main.ts` within that package, `tests/ending-e-runtime-replay.test.ts`.
  - **Accept** · A versioned manifest fixes seeds, tick inputs, 500/1,000/2,000/5,000 simultaneous projectiles and a common workload of moving and rotating entities, emissive shapes, additive glow/bloom, trails, bursts and dynamic text. Matching fixed-tick captures use equal state hashes, camera/geometry, visible composition and effect complexity. Define separate probes for text fragmentation, renderer-specific bloom, shaders and post-processing. Disclose effect approximations and test unsupported features in the separate probe path rather than silently altering the paired scene.
  - **Verify** · Run `npm test -- tests/ending-e-runtime-replay.test.ts` and the isolated typecheck/build. Export fixture checkpoints through both adapter paths and assert matching hashes, counts, settings and captured dimensions at each load.
  - **Trace** · FR-002, FR-005, FR-007, SC-001, SC-005. Plan §§ Renderer adapters and build isolation and Benchmark protocol and measurement.

- [x] T011 [US3] Implement benchmark instrumentation and raw result export.
  - **Depends on** · T010.
  - **Files** · `benchmarks/ending-e/src/metrics.ts`, `src/runner.ts`, `src/main.ts` within that package, `tests/ending-e-runtime-metrics.test.ts`.
  - **Accept** · The runner records every valid raw interval and fixture hash and exports renderer, build, workload and environment metadata. Benchmark wall-clock sample selection follows the canonical tick timeline independently of renderer throughput. Record skipped presentation frames separately from dropped simulation debt in integrated runs. Compute FPS, p50/p95/p99, and missed opportunities against measured idle cadence. Track startup, teardown, resource counts, compressed bundle impact, and memory/CPU/GPU where supported. Label CPU submission distinct from actual GPU completion. Keep end-to-end runtime and isolated renderer outputs distinguishable and record invalid runs with explicit reasons.
  - **Verify** · `npm test -- tests/ending-e-runtime-metrics.test.ts` and the isolated typecheck/build. Use synthetic cadence gaps and invalid samples to verify denominators, raw export and contamination markers. Dry-run both adapters with captures outside timed intervals.
  - **Trace** · FR-002, FR-007, SC-001, SC-004, SC-005. Plan § Benchmark protocol and measurement.

## Phase 6 — Benchmark execution and production verification

- [ ] T012 [US3] Execute the paired workload matrix and record the complete evidence.
  - **Depends on** · T011 and T001 environment record.
  - **Files** · `specs/004-ending-e-runtime/verification.md` and `specs/004-ending-e-runtime/evidence/` for manifests, raw runs and captures.
  - **Accept** · Run four loads at 1366×768 and 1920×1080 and DPR 1/2 where supported, with 10 s warm-up, 30 s measurement, three runs per configuration and alternating renderer order. Record every valid run and median across runs, hardware and acceleration, actual cadence, effective DPR, and reasons for invalid or blocked runs. Retain threshold misses. Matching fixed-tick images and hashes establish the paired input. Report renderer-specific probes separately. Verify the 2,000-projectile threshold against ≥59 FPS, p95 ≤17.5 ms, p99 ≤two nominal intervals and fewer than 1% missed opportunities on the 60 Hz baseline. Report 5,000 as stress.
  - **Verify** · Serve the isolated production build as specified by the runner. Export and inspect every run record and compare fixed-tick captures. Measure the real provisional runtime path separately, including Shell startup/teardown, with labels stating that it is not an isolated-renderer run. Document software rendering, scheduling interference and unavailable metrics distinctly.
  - **Trace** · FR-005, FR-007, SC-005. Plan § Benchmark protocol and measurement.

- [ ] T013 Verify portfolio isolation, regressions and repository checks.
  - **Depends on** · T008, T011, T012.
  - **Files** · `specs/004-ending-e-runtime/verification.md` and the updated `graphify-out/`.
  - **Accept** · Production output and cold requests exclude the benchmark and PixiJS. Desktop and Simple View load no runtime. The ready shell loads no runtime before Start. Starting loads the provisional Canvas path only. Verify accepted Shell launch, window behavior, keyboard focus, touch-only exit, reduced effects, desktop music and matching Simple View content/navigation/screenshots. Review all SC-001–SC-006 evidence. Record untested browser/hardware cases without overwriting Shell results.
  - **Verify** · Run the repository checks below and isolated benchmark build/typecheck. Test Chrome and Firefox where available with windowed, maximized, fullscreen and HiDPI conditions. Compare baseline and candidate production Network traces and screenshots. Confirm the real portfolio retains exactly one active scheduler and releases it on close.
  - **Trace** · FR-001, FR-006, FR-008, SC-001, SC-002, SC-003, SC-004, SC-005, SC-006. Plan §§ Verification matrix and Order, risks and review gates.

## Phase 7 — Renderer recommendation and owner review

- [ ] T014 Present the measured renderer recommendation.
  - **Depends on** · T012, T013.
  - **Files** · `specs/004-ending-e-runtime/verification.md`, linked paired captures and raw benchmark evidence.
  - **Accept** · Explain trade-offs in consistency, scalability, visual fidelity, glow/bloom, particles/trails, dynamic text/fragmentation, shaders/post-processing, memory, disposal, bundle size, compatibility and maintenance. Cite every valid 2,000-projectile threshold result, any stress limit and coverage gaps. Keep tested quality levels and measured timings traceable to run IDs. State the proposed production choice and hold it for owner review. Canvas remains provisional and PixiJS remains benchmark-only until that decision.
  - **Verify** · Cross-check claims against raw runs and same-tick captures. Verify normal build isolation still passes. Present the recommendation, alternatives and unresolved questions at the owner gate.
  - **Trace** · FR-005, FR-007, FR-008, SC-005, SC-006. Plan § Order, risks and review gates.

## Checks and dependency order

```sh
npm test
npm run typecheck
npm run build
npm run check:api
npm run check:contrast
git diff --check
npm run preview -- --host 127.0.0.1
npm --prefix benchmarks/ending-e run typecheck
npm --prefix benchmarks/ending-e run build
graphify update .
```

Run T001 → T002 → T003 → T004 → T005 → T006 → T007 → T008 → T009 → T010 → T011 → T012 → T013 → T014. Shared fixtures and evidence releases keep this initial sequence explicit. Owner review of this task list precedes implementation. The renderer recommendation has its own owner gate. Production Combat, VFX, Narrative, Rescue, Audio and Finale remain outside the task list.
