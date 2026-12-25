# Graph Report - portfolio  (2026-12-12)

## Corpus Check
- 122 files · ~108,991 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .gz 4, (none) 3, .woff2 3)

## Summary
- 771 nodes · 1499 edges · 22 communities (20 shown, 2 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 43 edges (avg confidence: 0.81)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `12cb32c3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- desktop-shell.jsx
- steps
- guestbook.js
- notepad.jsx
- common.sh
- markdown_sections.py
- terminal.jsx
- main.jsx
- profile.jsx
- liquid-glass.tsx
- runner.ts
- vercel.json
- _lib/zzz.ts
- package.json
- compilerOptions
- prepare.ts
- measure.mjs
- createSession
- manifest.json
- Drive

## God Nodes (most connected - your core abstractions)
1. `react` - 24 edges
2. `Drive()` - 21 edges
3. `usePreferences()` - 20 edges
4. `Notepad()` - 18 edges
5. `Taskbar()` - 18 edges
6. `vitest` - 17 edges
7. `DesktopSurface()` - 16 edges
8. `App()` - 16 edges
9. `Window()` - 15 edges
10. `create-new-feature.sh script` - 14 edges

## Surprising Connections (you probably didn't know these)
- `fetch()` --indirect_call--> `write()`  [INFERRED]
  api/guestbook.js → src/apps/notepad.jsx
- `send()` --indirect_call--> `now()`  [INFERRED]
  src/apps/guestbook.jsx → benchmarks/ending-e/src/runner.ts
- `drive()` --calls--> `fetch()`  [EXTRACTED]
  tests/drive-api.test.js → api/drive.js
- `request()` --calls--> `fetch()`  [EXTRACTED]
  tests/games-api.test.ts → api/games/[game].ts
- `createPixiRenderer()` --calls--> `makeMark()`  [EXTRACTED]
  benchmarks/ending-e/src/pixi-renderer.ts → src/apps/ending-e/runtime/canvas-renderer.ts

## Import Cycles
- None detected.

## Communities (22 total, 2 thin omitted)

### Community 0 - "desktop-shell.jsx"
Cohesion: 0.05
Nodes (58): AppIcon(), AppLink(), DocumentIcon(), EndingEIcon(), ExplorerIcon(), TerminalIcon(), ZzzIcon(), appRegistry (+50 more)

### Community 1 - "steps"
Cohesion: 0.05
Nodes (37): args, inputs, integration, spec, speckit_review_plan_verdict, speckit_review_spec_verdict, default, prompt (+29 more)

### Community 2 - "guestbook.js"
Cohesion: 0.11
Nodes (28): fetch(), entries, fetch(), publicEntry(), digest(), isModerator(), json(), readJson() (+20 more)

### Community 3 - "notepad.jsx"
Cohesion: 0.12
Nodes (21): inline(), Markdown(), Menu(), Notepad(), close(), edit(), remember(), replay() (+13 more)

### Community 4 - "common.sh"
Cohesion: 0.12
Nodes (32): check-prerequisites.sh script, check_dir(), check_file(), find_specify_root(), format_speckit_command(), get_current_branch(), get_feature_paths(), get_invoke_separator() (+24 more)

### Community 5 - "markdown_sections.py"
Cohesion: 0.09
Nodes (12): describe(), main(), passes(), read_json(), _anchor(), _link_labels(), _main(), replace_section() (+4 more)

### Community 6 - "terminal.jsx"
Cohesion: 0.09
Nodes (42): isDirectory(), listPath(), resolvePath(), virtualFiles(), Link(), Terminal(), execute(), onKeyDown() (+34 more)

### Community 7 - "main.jsx"
Cohesion: 0.08
Nodes (39): react, Guestbook(), load(), send(), syncClock(), updateDraft(), labels, readDraft() (+31 more)

### Community 8 - "profile.jsx"
Cohesion: 0.14
Nodes (17): GamePanel(), Games(), Tabs(), themes, discSetEffects(), discSlots, AgentDetail(), Agents() (+9 more)

### Community 9 - "liquid-glass.tsx"
Cohesion: 0.21
Nodes (14): bendFromDepth(), buildFilterSvg(), buildPhiTable(), computeDisplacementData(), DisplacementOptions, FilterOptions, generateDisplacementBlobUrl(), isSafariLike() (+6 more)

### Community 10 - "runner.ts"
Cohesion: 0.06
Nodes (39): manifest, percentile(), summarize(), createPixiRenderer(), Adapter, capture(), init(), memory() (+31 more)

### Community 11 - "vercel.json"
Cohesion: 0.40
Nodes (4): buildCommand, framework, headers, outputDirectory

### Community 13 - "_lib/zzz.ts"
Cohesion: 0.09
Nodes (30): adapters, fallback(), fetch(), adaptZzz(), discStat(), localizedName(), name(), weapon() (+22 more)

### Community 14 - "package.json"
Cohesion: 0.05
Nodes (42): dependencies, clsx@^2.1.1, motion@^15.0.1, react@^19.3.1, react-dom@^19.3.1, tailwind-merge@^3.7.3, devDependencies, tailwindcss@^4.3.5 (+34 more)

### Community 15 - "compilerOptions"
Cohesion: 0.10
Nodes (18): compilerOptions, types, extends, include, compilerOptions, types, extends, include (+10 more)

### Community 16 - "prepare.ts"
Cohesion: 0.05
Nodes (25): labels, prepareRuntime(), Props, createClock(), schedule(), Scheduler, stepMs, createFixture() (+17 more)

### Community 17 - "measure.mjs"
Cohesion: 0.06
Nodes (26): out, quick, dependencies, pixi.js@8.23.0, devDependencies, playwright-core@1.66.0, typescript@7.0.2, vite@8.4.1 (+18 more)

### Community 18 - "createSession"
Cohesion: 0.22
Nodes (12): EndingEShell(), fullscreenChanged(), handleEscape(), pause(), pointerChanged(), releaseAudio(), start(), createSession() (+4 more)

### Community 19 - "manifest.json"
Cohesion: 0.12
Nodes (15): burstPeriod, captureTick, dprs, durationMs, labels, loads, repetitions, rotatingEntities (+7 more)

### Community 21 - "Drive"
Cohesion: 0.11
Nodes (29): Artwork(), askDrive(), columns, Drive(), activate(), clearSelection(), closeMenu(), closePreview() (+21 more)

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `main.jsx` to `desktop-shell.jsx`, `notepad.jsx`, `terminal.jsx`, `profile.jsx`, `liquid-glass.tsx`, `package.json`, `prepare.ts`, `Drive`?**
  _High betweenness centrality (0.233) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Taskbar()` (e.g. with `dismiss()` and `handleOutsidePointer()`) actually correct?**
  _`Taskbar()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `desktop-shell.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05359831376091539 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `_lib/zzz.ts` to `desktop-shell.jsx`, `guestbook.js`, `profile.jsx`, `runner.ts`, `package.json`, `prepare.ts`, `Drive`?**
  _High betweenness centrality (0.193) - this node is a cross-community bridge._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._
- **Why does `usePreferences()` connect `main.jsx` to `desktop-shell.jsx`, `notepad.jsx`, `terminal.jsx`, `profile.jsx`, `Drive`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `guestbook.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11033681765389082 - nodes in this community are weakly interconnected._