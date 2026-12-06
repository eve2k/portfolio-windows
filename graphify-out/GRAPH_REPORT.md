# Graph Report - portfolio  (2026-12-06)

## Corpus Check
- 84 files · ~77,857 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 2, .example 1, .zip 1)

## Summary
- 535 nodes · 1098 edges · 23 communities (21 shown, 2 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `65716b42`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- desktop-shell.jsx
- steps
- guestbook.js
- Notepad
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
- music-player.jsx
- MatrixTrail

## God Nodes (most connected - your core abstractions)
1. `react` - 23 edges
2. `App()` - 21 edges
3. `MusicPlayer()` - 20 edges
4. `Notepad()` - 18 edges
5. `usePreferences()` - 18 edges
6. `Taskbar()` - 17 edges
7. `Window()` - 15 edges
8. `DesktopSurface()` - 14 edges
9. `Topography()` - 14 edges
10. `Terminal()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `fetch()` --indirect_call--> `write()`  [INFERRED]
  api/guestbook.js → src/apps/notepad.jsx
- `request()` --calls--> `fetch()`  [EXTRACTED]
  tests/games-api.test.ts → api/games/[game].ts
- `Notepad()` --calls--> `Guestbook()`  [EXTRACTED]
  src/apps/notepad.jsx → src/apps/guestbook.jsx
- `Notepad()` --indirect_call--> `readNotebook()`  [INFERRED]
  src/apps/notepad.jsx → src/apps/notepad-state.js
- `Notepad()` --calls--> `usePreferences()`  [EXTRACTED]
  src/apps/notepad.jsx → src/preferences.jsx

## Import Cycles
- None detected.

## Communities (23 total, 2 thin omitted)

### Community 0 - "desktop-shell.jsx"
Cohesion: 0.08
Nodes (40): AppIcon(), AppLink(), DocumentIcon(), TerminalIcon(), ZzzIcon(), appRegistry, pinnedApps, Calendar() (+32 more)

### Community 1 - "steps"
Cohesion: 0.05
Nodes (37): args, inputs, integration, spec, speckit_review_plan_verdict, speckit_review_spec_verdict, default, prompt (+29 more)

### Community 2 - "guestbook.js"
Cohesion: 0.14
Nodes (26): entries, fetch(), publicEntry(), digest(), isModerator(), json(), readJson(), runScript() (+18 more)

### Community 3 - "Notepad"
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
Nodes (47): Terminal, isDirectory(), listPath(), resolvePath(), virtualFiles(), Link(), Terminal(), execute() (+39 more)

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
Cohesion: 0.11
Nodes (30): react, defaultAppearance, defaultAvatar, defaultPoster, loadAppearance(), openDatabase(), runStorageTransaction(), saveAppearance() (+22 more)

### Community 21 - "music-player.jsx"
Cohesion: 0.14
Nodes (21): AudioSpectrum(), draw(), sample(), disposeSpectrum(), prepareSpectrum(), setMusicGain(), spectra, tracks (+13 more)

### Community 22 - "MatrixTrail"
Cohesion: 0.52
Nodes (6): MatrixTrail(), draw(), drawWordmark(), glyph(), resize(), scheduleReveal()

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `main.jsx` to `desktop-shell.jsx`, `guestbook.js`, `Notepad`, `terminal.jsx`, `package.json`, `profile.jsx`, `liquid-glass.tsx`, `Topography.jsx`, `dependencies`, `music-player.jsx`?**
  _High betweenness centrality (0.302) - this node is a cross-community bridge._
- **Should `desktop-shell.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07966101694915254 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `_lib/zzz.ts` to `devDependencies`, `profile.jsx`, `guestbook.js`, `package.json`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._
- **Why does `usePreferences()` connect `desktop-shell.jsx` to `profile.jsx`, `Notepad`, `main.jsx`, `terminal.jsx`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `guestbook.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1361344537815126 - nodes in this community are weakly interconnected._
- **Should `Notepad` be split into smaller, more focused modules?**
  _Cohesion score 0.11264367816091954 - nodes in this community are weakly interconnected._