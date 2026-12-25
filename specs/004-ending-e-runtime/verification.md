# Ending E Runtime V1 — Implementation and verification

**Status** · Runtime code implemented. Official renderer matrix in progress. The shipping renderer remains an owner decision.

Sources of truth are the [approved spec](spec.md), [implementation plan](plan.md), [task list](tasks.md) and [accepted Shell evidence](../003-ending-e-shell/verification.md). The accepted Shell snapshots and outstanding items remain intact.

## Files and architecture

| Location | Result |
| --- | --- |
| `src/apps/ending-e/runtime/clock.ts`, `viewport.ts`, `input.ts` | Injectable single-frame 60 Hz scheduler with a five-tick cap and counted debt, 1280×720 fit in CSS coordinates, independent backing-buffer size, pointer conversion and capture, physical WASD, and fresh-press rules. |
| `src/apps/ending-e/runtime/frame.ts`, `fixture.ts`, `canvas-renderer.ts` | Read-only neutral presentation records, minimal input-driven marker and tracer fixture with bounded reused slots, and the provisional Canvas 2D surface. Simulation holds no renderer objects and its tick results do not depend on render frequency. |
| `src/apps/ending-e/runtime/prepare.ts`, `EndingEShell.tsx`, `shell.css` | The accepted Shell dynamically imports the runtime on Start and owns session eligibility, pause, fullscreen, and failure UI. The abort-aware consumer owns its renderer, scheduler, input and viewport subscriptions. Renderer allocation after abort is released before attachment. No audio lease is acquired. |
| `benchmarks/ending-e/` | Isolated Vite project and lockfile, PixiJS/WebGL adapter, common seeded fixture, Chrome runner, structured exports, separate end-to-end harness, and report generator. |
| `tests/ending-e-runtime-*.test.ts` | Clock and debt, input/capture, viewport, replay and slot reuse, Canvas, cleanup and stale work, metric calculations. |
| `graphify-out/` and this specification directory | Updated code graph and verification evidence. |

## Repository and browser verification

- `npm test` passed **61 tests** across 15 files. Root typecheck, production build, API check, contrast check and `git diff --check` passed. The API check exercised the expected live-profile fallback. The isolated benchmark lockfile install, typecheck and build passed. `graphify update .` completed.
- Chrome 158.0.8127.107 passed physical-key movement, mouse pointing and firing, capture release outside the arena, focused Escape, minimize/restore, maximize, real fullscreen entry and API exit, close/focus return, rapid reopen, four launch routes, and ten repeated window cycles. The closed canvas was detached and its backing dimensions cleared. Touch emulation in VI verified the controls notice and exit. [Chromium verification log](evidence/portfolio/chromium.txt)
- Firefox 154 passed actual windowed start, minimize/restore, fullscreen and focus restoration. Chrome and Firefox both passed the tested Simple View checks. Chromium screenshots were byte-identical before and after at 1366×768 and 390×844. Text and link targets matched. [Firefox verification log](evidence/portfolio/firefox.txt) · [Simple View capture hashes](evidence/portfolio/simple-view-sha256.txt)
- Fake scheduler tests verify 60 ticks per simulated second at all four tested presentation rates, bounded catch-up and resume without a time jump. Deferred initialization, injected renderer failure and ten instrumented lifecycle cycles were tested. Repeated closure left no active fake frame callback or resize observer. Pointer capture/release and resource cleanup have dedicated unit coverage.
- Safari, physical touch hardware and browser-level Escape interception remain outstanding. Browser fullscreen exit through the app or browser API and focused Escape were exercised. Browser focus and timer results cover the stated environment, with injected failures called out separately.

## Production isolation

The root manifest contains a Start-time runtime preparation chunk separate from the shell. The production entry remained 101.09 kB gzip in Vite's build output. The shell is 2.82 kB JS plus 0.78 kB CSS gzip, and the provisional runtime loads a separate 3.03 kB gzip JS chunk. No benchmark entry or PixiJS adapter appears in the root manifest. Chrome captured zero renderer/runtime requests on desktop and Simple View cold visits or while the shell waited for Start. Starting fetched one preparation chunk. [Root build manifest](evidence/portfolio/production-manifest.json) · [Desktop cold requests](evidence/portfolio/after-desktop-waterfall.json)

The isolated benchmark build includes PixiJS, its extensions and the fixture. Its transfer sizes are recorded independently in the benchmark evidence. None are included in the normal portfolio network path.

## Screenshots

[Chromium runtime fullscreen](evidence/portfolio/ending-e-fullscreen.png) · [Firefox runtime fullscreen](evidence/portfolio/ending-e-firefox-fullscreen.png) · [VI touch-only shell](evidence/portfolio/ending-e-touch-vi.png)

## Benchmark evidence

The actual host is an Intel Core i5-11400H with Intel UHD and NVIDIA RTX 3050 Ti Mobile hardware, approximately 14 GiB usable RAM, Ubuntu 26.04.1 LTS, and a 1920×1080 HDMI display nominally at 59.96 Hz. The benchmark WebGL context reports hardware-accelerated ANGLE on Intel UHD through Mesa. GPU inventory is not evidence that the NVIDIA GPU was used. AC power was online, the battery reported not charging and CPU governor reported powersave. Chrome contexts emulate requested CSS viewport and DPR configurations on this display. Full environment, acceleration and build hashes are exported alongside the runs. Treat this machine as one baseline rather than universal coverage.

The official matrix runs with one headed browser in serial, 10 seconds warm-up and 30 seconds measured per run. The four workloads have fixed counts, effects and seeded state; no run is adjusted to improve threshold results. The preliminary runs that overlapped build/test activity were excluded explicitly and their raw records retained. [Pilot exclusions](evidence/pilot/)

The paired comparison uses shared cached glow masks and effect primitives. The separate visual probe uses fragmented labels in both adapters and a PixiJS blur filter as a shader/post-processing capability sample. It does not establish the quality or cost of final production bloom. JS heap is an estimate and CPU submission timing does not measure asynchronous GPU completion.

## Renderer gate

Recommendation awaits completed paired timing and capture evidence. Canvas remains provisional. PixiJS remains benchmark-only.
