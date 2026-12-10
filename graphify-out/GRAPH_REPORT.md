# Graph Report - portfolio-drive-explorer  (2026-12-10)

## Corpus Check
- 89 files · ~86,957 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .example 1, .ico 1)

## Summary
- 582 nodes · 1197 edges · 24 communities (22 shown, 2 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b452e917`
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
- profile.jsx
- liquid-glass.tsx
- Topography.jsx
- vercel.json
- _lib/zzz.ts
- dependencies
- compilerOptions
- devDependencies
- check-api.mjs
- vite
- scripts
- main.jsx
- Drive
- MatrixTrail
- music-player.jsx

## God Nodes (most connected - your core abstractions)
1. `react` - 24 edges
2. `App()` - 21 edges
3. `usePreferences()` - 20 edges
4. `MusicPlayer()` - 20 edges
5. `Drive()` - 19 edges
6. `Notepad()` - 18 edges
7. `Taskbar()` - 17 edges
8. `Window()` - 15 edges
9. `DesktopSurface()` - 14 edges
10. `Topography()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `fetch()` --indirect_call--> `write()`  [INFERRED]
  api/guestbook.js → src/apps/notepad.jsx
- `request()` --calls--> `fetch()`  [EXTRACTED]
  tests/games-api.test.ts → api/games/[game].ts
- `drive()` --calls--> `fetch()`  [EXTRACTED]
  tests/drive-api.test.js → api/drive.js
- `GlassSurface()` --calls--> `LiquidGlass()`  [EXTRACTED]
  src/components/ui/glass-surface.tsx → src/components/ui/liquid-glass.tsx
- `MusicPlayer()` --calls--> `GlassSurface()`  [EXTRACTED]
  src/music-player.jsx → src/components/ui/glass-surface.tsx

## Import Cycles
- None detected.

## Communities (24 total, 2 thin omitted)

### Community 0 - "desktop-shell.jsx"
Cohesion: 0.08
Nodes (42): AppIcon(), AppLink(), DocumentIcon(), TerminalIcon(), ZzzIcon(), appRegistry, driveApp, pinnedApps (+34 more)

### Community 1 - "steps"
Cohesion: 0.05
Nodes (37): args, inputs, integration, spec, speckit_review_plan_verdict, speckit_review_spec_verdict, default, prompt (+29 more)

### Community 2 - "guestbook.js"
Cohesion: 0.11
Nodes (29): fetch(), entries, fetch(), publicEntry(), digest(), isModerator(), json(), readJson() (+21 more)

### Community 3 - "notepad.jsx"
Cohesion: 0.11
Nodes (22): inline(), Markdown(), Menu(), Notepad(), close(), edit(), remember(), replay() (+14 more)

### Community 4 - "common.sh"
Cohesion: 0.12
Nodes (32): check-prerequisites.sh script, check_dir(), check_file(), find_specify_root(), format_speckit_command(), get_current_branch(), get_feature_paths(), get_invoke_separator() (+24 more)

### Community 5 - "markdown_sections.py"
Cohesion: 0.11
Nodes (8): _anchor(), _link_labels(), _main(), replace_section(), SectionCandidate, SectionDiagnostic, SectionReplacementError, validate_section_selector()

### Community 6 - "terminal.jsx"
Cohesion: 0.08
Nodes (46): isDirectory(), listPath(), resolvePath(), virtualFiles(), Link(), Terminal(), execute(), onKeyDown() (+38 more)

### Community 7 - "package.json"
Cohesion: 0.22
Nodes (8): engines, node, name, private, registries, @react-bits, type, version

### Community 8 - "profile.jsx"
Cohesion: 0.13
Nodes (18): GamePanel(), Games(), Tabs(), themes, discSetEffects(), discSlots, AgentDetail(), Agents() (+10 more)

### Community 9 - "liquid-glass.tsx"
Cohesion: 0.21
Nodes (14): bendFromDepth(), buildFilterSvg(), buildPhiTable(), computeDisplacementData(), DisplacementOptions, FilterOptions, generateDisplacementBlobUrl(), isSafariLike() (+6 more)

### Community 10 - "Topography.jsx"
Cohesion: 0.17
Nodes (21): clamp(), compile(), corner(), DIRECTIONS, fineDetail(), HOVER_EFFECTS, lattice(), lens() (+13 more)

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

### Community 20 - "main.jsx"
Cohesion: 0.08
Nodes (44): react, defaultAppearance, defaultAvatar, defaultPoster, loadAppearance(), openDatabase(), runStorageTransaction(), saveAppearance() (+36 more)

### Community 21 - "Drive"
Cohesion: 0.17
Nodes (21): Artwork(), askDrive(), Drive(), activate(), clearSelection(), closeMenu(), closePreview(), goBack() (+13 more)

### Community 22 - "MatrixTrail"
Cohesion: 0.52
Nodes (6): MatrixTrail(), draw(), drawWordmark(), glyph(), resize(), scheduleReveal()

### Community 23 - "music-player.jsx"
Cohesion: 0.15
Nodes (20): AudioSpectrum(), draw(), sample(), disposeSpectrum(), prepareSpectrum(), setMusicGain(), spectra, tracks (+12 more)

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `main.jsx` to `desktop-shell.jsx`, `notepad.jsx`, `terminal.jsx`, `package.json`, `profile.jsx`, `liquid-glass.tsx`, `Topography.jsx`, `dependencies`, `Drive`, `music-player.jsx`?**
  _High betweenness centrality (0.308) - this node is a cross-community bridge._
- **Should `desktop-shell.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07562136435748282 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `_lib/zzz.ts` to `devDependencies`, `profile.jsx`, `guestbook.js`, `package.json`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._
- **Why does `usePreferences()` connect `desktop-shell.jsx` to `notepad.jsx`, `terminal.jsx`, `profile.jsx`, `main.jsx`, `Drive`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `guestbook.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11074197120708748 - nodes in this community are weakly interconnected._
- **Should `notepad.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11264367816091954 - nodes in this community are weakly interconnected._