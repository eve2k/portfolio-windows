# Ending E renderer evaluation

This standalone Vite project imports the shared runtime frame and Canvas adapter. Its pinned PixiJS dependency belongs to the local benchmark build. The root portfolio build has its own entry and dependencies.

```sh
npm --prefix benchmarks/ending-e ci
npm --prefix benchmarks/ending-e run typecheck
npm --prefix benchmarks/ending-e run build
npm --prefix benchmarks/ending-e run preview -- --host 127.0.0.1 --port 4183
```

In a separate terminal, run the matrix on an otherwise idle desktop with installed Chrome. The runner uses a single headed browser and fresh foreground contexts in serial so the renderers do not compete for the same device. The CSS viewport and browser DPR are emulated at each requested setting. Physical display mode and the WebGL driver are recorded independently.

```sh
ENDING_E_RESULTS=/absolute/path/to/evidence npm --prefix benchmarks/ending-e run measure
```

The full run is approximately 66 minutes plus capture and transition time. A smoke run uses the same 2,000-projectile scene with shortened timings, so keep it in a separate evidence directory.

```sh
ENDING_E_RESULTS=/tmp/ending-e-smoke npm --prefix benchmarks/ending-e run measure -- --smoke
```

The runner writes the fixture manifest, environment, build chunk hashes, paired images and capture hashes, per-run gzip JSON records, and an incrementally updated summary. Frame intervals come from animation-frame timestamps. The export distinguishes frame-production CPU time and renderer submission CPU time. Those times omit asynchronous GPU completion. The Chrome heap estimate covers JS heap only. Document visibility or viewport changes during the interval invalidate the run. The driver watchdog records a timed-out configuration as invalid. Keep threshold misses and all valid raw runs.

The paired workload uses shared projectile textures, motion, text content, rotation, and additive bursts and trails. The separate visual probe fragments a text label in both candidates and adds a shader blur pass in PixiJS. It is a post-processing capability sample. The matched comparison uses shared cached glow masks. Neither comparison claims a finalized production bloom implementation. Results of the browser-host integration harness belong in a separate end-to-end report.
