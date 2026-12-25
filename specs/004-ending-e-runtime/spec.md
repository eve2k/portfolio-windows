# Feature Specification — Ending E Runtime V1

- **Capability** · `ending-e-runtime`
- **Status** · Approved by owner
- **Input** · [Approved Phase 0 decisions](../../docs/designs/ending-e/PHASE_0.md) and [accepted Shell V1](../003-ending-e-shell/verification.md)
- **Dependency** · `ending-e-shell`

## Objective and assumptions

Deliver a renderer-independent TypeScript runtime that accepts input, advances a deterministic 2D simulation, renders its current presentation state, and acquires and releases resources through Shell V1. Future Combat can supply simulation rules, VFX can consume rendering capabilities, and Narrative, Rescue and Audio can eventually react to discrete state changes through their own modules. Prove the runtime with minimal movement, aim and firing fixtures.

Propose a 60 Hz simulation, presentation at the browser's available refresh rate with interpolation where needed, and a 1280×720 logical arena fitted inside the host region with letterboxing. The arena size, quality policy and benchmark budgets below are proposals for review. The renderer and its dependency remain undecided.

## User scenarios and testing

### US1 — Start, suspend, resume and close through the portfolio (P1)

Open Ending E, choose Start and use the runtime surface inside the existing window. Minimize, switch focus or hide the document during movement. Simulation and rendering suspend. Restoring the window leaves the shell paused until explicit Resume. Exit, close during initialization, or reopen rapidly. The shell retains one current session and presents its existing failure recovery if preparation fails.

**Independent test** · Connect a fixture with an instrumented scheduler and renderer. Drive the shipped shell through Start, Pause, Resume, minimize, restore, window blur, document visibility, fullscreen exit, close, retry and rapid reopen. Observe no tick or render after suspension or disposal and exactly one scheduler on resume.

### US2 — Move, aim and fire through window changes (P1)

Use WASD and aim independently across 360 degrees. Hold the primary mouse button to emit fixture shots at a simulation-defined cadence. Resize or maximize the host or enter fullscreen. Aim continues to point to the same world target even as display geometry and DPR change. Escape follows the shell's pause behavior.

**Independent test** · Drive a fixture marker and projectile tracer at different display refresh rates, pointer angles, aspect ratios and DPR values. Switch to Terminal and return while holding input. Held input clears and requires a new press. Verify release outside the arena, pointer cancellation, lost capture and resize while aiming.

### US3 — Compare renderers with reproducible evidence (P1)

Run the same seeded workload in Canvas 2D and PixiJS/WebGL, inspect matching frames and review measurements at four loads. A runner can repeat a scenario from its manifest, inspect resource counts after teardown, and distinguish a supported performance result from a missing hardware metric or software-rendered result.

## Functional requirements and contracts

| ID | Requirement and boundary |
| --- | --- |
| FR-001 — Shell lifecycle | Bind through the existing lazy shell's `prepare` / `PrepareSession` hook after Start. Return a `SessionConsumer` with `resume`, `suspend`, `clearInput`, and `dispose`. Shell owns eligibility, Escape, fullscreen, error UI, focus and close. Runtime uses the supplied arena, session identity, abort signal, `canRun()`, `getEffects()`, and `reportFailure()` as appropriate. Runtime can further suppress updates when the viewport is temporarily invalid. |
| FR-002 — Timing and state | Use one frame scheduler per active consumer. Feed fixed-duration steps from a monotonic timestamp with bounded catch-up and a documented overload policy. Resume with a fresh timing baseline and cleared input, preserving simulation state for the current session. Determinism applies to identical seeds and tick-addressed inputs at equal tick counts. Keep high-frequency state in runtime-owned memory and render without mutating simulation. Future modules can submit simulation behavior and receive discrete events without routing per-frame data through React. |
| FR-003 — Input | Scope gameplay keyboard and pointer events to the eligible arena. Use physical WASD, cancel opposing movement axes, normalize diagonals, separate the movement and aim vectors, and preserve the last valid aim at zero-length aim vectors. Treat left mouse hold as continuous intent sampled on ticks, not a cadence driven by browser event repeat. Capture only the owned pointer when appropriate, and clear input on release, cancellation, loss of capture, suspension or disposal. Ignore controls, editables, other pointer buttons and browser shortcuts. Shell continues to handle Escape and focus changes. |
| FR-004 — Viewport | Maintain an explicit transform between logical coordinates, the CSS display rectangle and the backing buffer. Convert client coordinates using arena position and letterbox offset without applying DPR twice. Letterbox margins cannot initiate fire. Document captured-pointer behavior at the edges and when there is no valid view. Recompute on layout, maximize, fullscreen, and DPR changes. Keep world bounds and state independent of viewport size. Coalesce resize work and handle zero-area views without allocating or advancing. |
| FR-005 — Rendering boundary | Present identical renderer-neutral frames to both candidates. The adapter owns surface creation, viewport resize, resource preparation, presentation and disposal. It can expose supported capabilities and quality limits for later VFX. Simulation cannot depend on Canvas or Pixi types, shader state, renderer clocks, or pixel readback. Verify texture/text handling, additive blending, glow, bursts and trails with lightweight workloads. Evaluate bloom, fragmentation and shader/post-processing headroom without requiring final game effects. |
| FR-006 — Resource ownership and failure | Track runtime-owned frame callbacks, input bindings, pointer capture, resize/DPR observations, buffers and renderer resources. Suspend frame and render work; dispose is idempotent and abort-aware. If async initialization completes after abort, dispose partially or fully created resources and publish no state, focus changes or callbacks to another session. Failures such as renderer initialization, rejected resources or GPU context loss lead to a documented recovery via the shell. A failed preparation cleans up its own allocations before returning or rejecting. |
| FR-007 — Instrumentation and allocation | Provide development-only instrumentation for tick/render counts, frame duration, simulation/render CPU cost where separable, dropped frames, initialization, teardown and owned resources. Keep production overhead bounded. Preallocate or pool frequently recycled instances and buffers where profiling justifies it. Record capacity, overflow behavior and allocation evidence; simulation outcomes must remain reproducible across renderers. |
| FR-008 — Isolation and quality | Keep runtime and benchmark code out of desktop and Simple View cold requests. Starting a normal session loads only its selected rendering path and relevant resources. Benchmark-only code and an unselected adapter may be loaded only when deliberately requested. Read reduced motion/flashing from the shell and demonstrate that optional presentation effects can be reduced while fixture movement and aiming remain readable. Keep the accepted shell data, launcher paths and desktop audio behavior intact. |

### Shipped Shell interface

The existing [session contract](../../src/apps/ending-e/session.ts) invokes preparation before the consumer can run. A prepared consumer may resolve while the shell is paused; it must remain idle until `resume()` arrives. The shell aborts before disposal and may call `clearInput()`, `suspend()` and `dispose()` in succession. These calls must tolerate repeated cleanup. Runtime uses the [arena element](../../src/apps/ending-e/EndingEShell.tsx) as its input and surface boundary and leaves the shell's focus and Escape handlers in control. The Audio lease is reserved for the later Audio capability.

## Renderer evaluation

Use a single versioned fixture definition and tick-addressed input replay shared by Canvas 2D and PixiJS with WebGL. Define fixed seed, tick rate, primitive dimensions, entity counts and motion, shared assets/font, text update cadence, burst schedule, blend modes, effect radii and trails. Compare equal visible composition and target quality. Record any visual or feature mismatch explicitly and report an optional reduced-quality comparison independently.

| Scenario | Shared workload |
| --- | --- |
| Routine | 500 simultaneous moving projectiles with rotating entities, dynamic text, periodic additive glow, trails and particle bursts |
| Escalation | 1,000 projectiles with the same non-projectile workload |
| Primary target | 2,000 projectiles with the same entities, text and effects throughout the measured interval |
| Stress | 5,000 projectiles. Record how each renderer scales, which budgets it exceeds and its failure or degradation behavior. |

- Run production builds, with identical seeds, tick timelines, arena dimensions, effective DPR and quality per comparison. Use 1366×768 and 1920×1080 at DPR 1 and 2 where supported. Include narrow resize and fullscreen geometry checks separately. Reuse the same scene while varying refresh rate in deterministic tests.
- Propose a 10-second warm-up and 30-second sample per run, with three measured runs per renderer/load/display configuration and alternating renderer order. Report each run and the median across runs. Record hardware, CPU/GPU, acceleration state, OS, browser/version, refresh rate, viewport, arena size, device and effective DPR, build revision and power conditions. Label software rendering, emulated DPR, unavailable metrics and backgrounded runs.
- Record average FPS, median/p95/p99 frame interval, missed display opportunities relative to measured refresh cadence, tick/render CPU timings, and CPU/GPU utilization where tooling supports it. Record initialization from Start to first presented frame, teardown from close to resource release, memory/peak delta where measurable, and compressed transfer size by entry/shell/runtime/adapter. Repeat open and close to detect accumulating resources.
- Capture equivalent seeded frames for visual inspection of emissive projectiles, additive glow/bloom, trails, text, text fragmentation and burst readability. Record the feasibility and cost of shader/post-processing effects, adapter maintenance, browser compatibility and context-loss recovery. Judge renderer suitability across visual fidelity, consistency, scalability, resource use and implementation complexity. A measured recommendation and any PixiJS dependency approval are review decisions.

## Measurable acceptance criteria

| ID | Measure and verification |
| --- | --- |
| SC-001 — Timing | Automated fake-clock and seeded-replay tests produce the same state at equal tick counts for 30, 60, 120 and 144 Hz presentation schedules without overload. With the proposed 60 Hz tick, a long frame advances at most five simulation ticks and excess whole-step debt is dropped and counted. Resume adds zero paused-time ticks. Verify one outstanding frame request at most. |
| SC-002 — Controls | In a no-obstacle fixture, one second of cardinal and normalized diagonal movement differs in distance by at most 0.1%. Each of eight evenly spaced aim directions maps within 1° for a target at least 64 logical units from the origin of aim. Holding the primary button yields identical tick-addressed fixture firing under different refresh schedules. After release/focus loss/cancel, zero additional shots occur unless the user presses again. |
| SC-003 — Viewport | Transform round trips are accurate within one logical pixel at DPR 1 and 2, with letterboxed, maximized and fullscreen geometries. Zero-size views produce zero simulation and rendering work while invalid. Restoring a valid view preserves existing state without a catch-up burst. Verify pointer mapping after resize, container offset changes and display-scale changes. |
| SC-004 — Lifecycle and rollback | Instrument ten start–pause–resume–close cycles. Each closed session leaves zero runtime-owned frames, listeners, active observers, captures or renderer resources. Minimize, hidden state and pause yield zero ticks and zero draws after suspend. Failure injection before and after renderer creation exercises the shell Retry/Exit path. A delayed init/resize completion cannot attach to, update or fail a newer session. |
| SC-005 — Benchmark evidence | Publish the complete four-load comparison with reproducible inputs, measurements and visual captures, or identify blocked configurations and unsupported metrics explicitly. On representative hardware at 60 Hz, propose success at the primary load as at least 59 FPS average, p95 at most 17.5 ms, p99 at most two nominal refresh intervals and fewer than 1% missed refresh opportunities. Report each run against the threshold even if it misses. The 5,000-projectile case is a stress test. Benchmark data and owner review precede any 60 FPS performance claim. |
| SC-006 — Integration | Production network captures show zero runtime and renderer requests during desktop and Simple View cold visits or before Start in the open shell. Confirm only the requested adapter loads, touch-only exit remains usable, and shell controls, window focus, music and Simple View match the accepted baseline behavior. |

## Verification strategy

- **Unit and deterministic fixtures** · Vitest covers clock accumulation and overload, normalized motion, firing intent, viewport math, input cancellation, seeded replay, allocation bounds and exactly-once cleanup with instrumented adapters.
- **Integration and browser** · Use the normal production-preview entry point. Verify Chrome and Firefox windowed, resized, maximized and fullscreen behavior, startup/teardown races, context failure where injectable, DPR, reduced effects and cold request isolation. Carry forward Safari, physical touch and browser-level Escape interception as outstanding until separately observed. Record when visibility or context loss is injected rather than triggered by the browser.
- **Repository checks** · After implementation run `npm test`, `npm run typecheck`, `npm run build`, `npm run check:api`, `npm run check:contrast`, `git diff --check`, production preview using `npm run preview -- --host 127.0.0.1`, and `graphify update .` after source changes. Use the existing Ending E TypeScript check for runtime modules.

## Scope and owner decisions

Runtime includes timing, input, viewport, resource contracts and the renderer benchmark foundation. Production collisions/combat, enemy waves and bullet patterns, narrative, rescue, VFX, adaptive music, sacrifice and backend services remain with their respective capabilities. The minimal fixture fires visible tracer instances solely to verify input and benchmark behavior. Preserve the portfolio and Simple View.

1. Approve or revise the proposed 60 Hz tick, five-step catch-up cap and 1280×720 letterboxed arena. Approve the proposed pointer rule: movement over letterbox can continue aiming toward the cursor via its projected direction, while a press originating there cannot start firing. Captured valid holds continue until release or cancellation.
2. Confirm a representative hardware profile, including CPU/GPU and operating system, or allow the available desktop to be the first measured baseline with any target-device gaps recorded. Approve the proposed frame-budget thresholds, workload protocol and paired DPR comparison. Record tested effective DPR and leave final quality limits to measured review.
3. Approve a scoped PixiJS/WebGL benchmark dependency or isolated build at the planning gate. Review the measured renderer recommendation independently before making PixiJS a shipped runtime dependency.

Phase 2 planning follows owner approval of this specification.

## Owner approval record

FR-001–FR-008 and SC-001–SC-006 are approved. The tick, catch-up cap, logical arena and pointer rules are fixed as written above. Keep the logical arena independent from physical backing resolution, and preserve simulation behavior across viewport, DPR and refresh changes. Use the available desktop for the first measured baseline and report its actual hardware, RAM, software, acceleration, display, DPR, power conditions and build revision. Report untested environments explicitly. The paired benchmark protocol and all primary thresholds in SC-005 are approved. The 5,000-projectile case remains a stress test. PixiJS/WebGL is authorized for a separate benchmark build. Shipping it requires a separate decision supported by equivalent captures and measured evidence.
