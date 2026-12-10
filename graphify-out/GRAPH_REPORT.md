# Graph Report - portfolio-drive-explorer  (2026-12-10)

## Corpus Check
- 80 files · ~74,465 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .example 1, .ico 1)

## Summary
- 508 nodes · 1021 edges · 21 communities (19 shown, 2 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.79)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cb4fed32`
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
- package.json
- react
- liquid-glass.tsx
- _lib/drive.js
- vercel.json
- _lib/zzz.ts
- dependencies
- compilerOptions
- devDependencies
- check-api.mjs
- vite
- scripts
- Drive

## God Nodes (most connected - your core abstractions)
1. `usePreferences()` - 20 edges
2. `react` - 20 edges
3. `Drive()` - 19 edges
4. `Taskbar()` - 18 edges
5. `Notepad()` - 18 edges
6. `Window()` - 15 edges
7. `Terminal()` - 14 edges
8. `App()` - 14 edges
9. `create-new-feature.sh script` - 14 edges
10. `DesktopSurface()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `fetch()` --indirect_call--> `write()`  [INFERRED]
  api/guestbook.js → src/apps/notepad.jsx
- `request()` --calls--> `fetch()`  [EXTRACTED]
  tests/games-api.test.ts → api/games/[game].ts
- `drive()` --calls--> `fetch()`  [EXTRACTED]
  tests/drive-api.test.js → api/drive.js
- `Terminal()` --calls--> `usePreferences()`  [EXTRACTED]
  src/apps/terminal.jsx → src/preferences.jsx
- `choose()` --calls--> `openApp()`  [EXTRACTED]
  src/desktop-shell.jsx → src/window-manager.jsx

## Import Cycles
- None detected.

## Communities (21 total, 2 thin omitted)

### Community 0 - "desktop-shell.jsx"
Cohesion: 0.07
Nodes (46): AppIcon(), AppLink(), Calendar(), GlassSurface(), dictionary, Clock(), Desktop(), DesktopContextMenu() (+38 more)

### Community 1 - "steps"
Cohesion: 0.05
Nodes (37): args, inputs, integration, spec, speckit_review_plan_verdict, speckit_review_spec_verdict, default, prompt (+29 more)

### Community 2 - "guestbook.js"
Cohesion: 0.11
Nodes (29): fetch(), entries, fetch(), publicEntry(), digest(), isModerator(), json(), readJson() (+21 more)

### Community 3 - "notepad.jsx"
Cohesion: 0.08
Nodes (31): DocumentIcon(), TerminalIcon(), ZzzIcon(), inline(), Markdown(), Menu(), Notepad(), close() (+23 more)

### Community 4 - "common.sh"
Cohesion: 0.12
Nodes (32): check-prerequisites.sh script, check_dir(), check_file(), find_specify_root(), format_speckit_command(), get_current_branch(), get_feature_paths(), get_invoke_separator() (+24 more)

### Community 5 - "markdown_sections.py"
Cohesion: 0.11
Nodes (8): _anchor(), _link_labels(), _main(), replace_section(), SectionCandidate, SectionDiagnostic, SectionReplacementError, validate_section_selector()

### Community 6 - "terminal.jsx"
Cohesion: 0.09
Nodes (42): isDirectory(), listPath(), resolvePath(), virtualFiles(), Link(), Terminal(), execute(), onKeyDown() (+34 more)

### Community 7 - "package.json"
Cohesion: 0.22
Nodes (8): engines, node, name, private, registries, @react-bits, type, version

### Community 8 - "react"
Cohesion: 0.10
Nodes (24): react, GamePanel(), Games(), Tabs(), themes, discSetEffects(), discSlots, AgentDetail() (+16 more)

### Community 9 - "liquid-glass.tsx"
Cohesion: 0.21
Nodes (14): bendFromDepth(), buildFilterSvg(), buildPhiTable(), computeDisplacementData(), DisplacementOptions, FilterOptions, generateDisplacementBlobUrl(), isSafariLike() (+6 more)

### Community 10 - "_lib/drive.js"
Cohesion: 0.21
Nodes (13): createDrive(), current(), decode(), read(), denied(), downloadUrl(), DriveError, googleUrl() (+5 more)

### Community 11 - "vercel.json"
Cohesion: 0.40
Nodes (4): buildCommand, framework, headers, outputDirectory

### Community 13 - "_lib/zzz.ts"
Cohesion: 0.09
Nodes (30): adapters, fallback(), fetch(), adaptZzz(), discStat(), localizedName(), name(), weapon() (+22 more)

### Community 14 - "dependencies"
Cohesion: 0.20
Nodes (10): dependencies, clsx@^2.1.1, motion@^15.0.1, react@^19.3.1, react-dom@^19.3.1, tailwind-merge@^3.7.3, clsx, motion (+2 more)

### Community 15 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, jsx, lib, module, moduleResolution, noEmit, skipLibCheck, strict (+2 more)

### Community 16 - "devDependencies"
Cohesion: 0.20
Nodes (10): devDependencies, tailwindcss@^4.3.5, @types/react@^19.3.3, @types/react-dom@^19.3.0, typescript@^7.0.2, vitest@^4.1.12, tailwindcss, @types/react (+2 more)

### Community 18 - "vite"
Cohesion: 0.29
Nodes (6): @tailwindcss/vite@^4.3.5, vite@^8.4.1, @vitejs/plugin-react@^6.3.0, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 19 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, check:api, dev, preview, test, typecheck

### Community 21 - "Drive"
Cohesion: 0.19
Nodes (19): Artwork(), askDrive(), Drive(), activate(), clearSelection(), closeMenu(), closePreview(), goBack() (+11 more)

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `desktop-shell.jsx`, `guestbook.js`, `notepad.jsx`, `terminal.jsx`, `package.json`, `liquid-glass.tsx`, `dependencies`, `Drive`?**
  _High betweenness centrality (0.251) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Taskbar()` (e.g. with `dismiss()` and `handleOutsidePointer()`) actually correct?**
  _`Taskbar()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `desktop-shell.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06873706004140787 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `_lib/zzz.ts` to `devDependencies`, `react`, `guestbook.js`, `package.json`?**
  _High betweenness centrality (0.112) - this node is a cross-community bridge._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._
- **Why does `usePreferences()` connect `desktop-shell.jsx` to `react`, `notepad.jsx`, `Drive`, `terminal.jsx`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `guestbook.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11463414634146342 - nodes in this community are weakly interconnected._