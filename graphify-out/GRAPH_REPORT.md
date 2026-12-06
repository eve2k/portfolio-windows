# Graph Report - portfolio  (2026-12-06)

## Corpus Check
- 73 files · ~70,669 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 2, .example 1, .zip 1)

## Summary
- 448 nodes · 881 edges · 16 communities (15 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.75)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1e60fcc5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- desktop-shell.jsx
- steps
- main.jsx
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
- music-player.jsx
- compilerOptions

## God Nodes (most connected - your core abstractions)
1. `react` - 18 edges
2. `App()` - 18 edges
3. `Notepad()` - 16 edges
4. `Taskbar()` - 15 edges
5. `MusicPlayer()` - 15 edges
6. `create-new-feature.sh script` - 14 edges
7. `Topography()` - 14 edges
8. `DesktopSurface()` - 14 edges
9. `Window()` - 14 edges
10. `usePreferences()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `request()` --calls--> `fetch()`  [EXTRACTED]
  tests/games-api.test.ts → api/games/[game].ts
- `updateAppearance()` --calls--> `saveAppearance()`  [EXTRACTED]
  src/main.jsx → src/appearance.js
- `Games()` --calls--> `Tabs()`  [EXTRACTED]
  src/apps/games.jsx → src/apps/games/tabs.jsx
- `loadNotes()` --indirect_call--> `migrateNoteTemplate()`  [INFERRED]
  src/apps/notepad-state.js → src/data/notes.js
- `Notepad()` --indirect_call--> `readNotebook()`  [INFERRED]
  src/apps/notepad.jsx → src/apps/notepad-state.js

## Import Cycles
- None detected.

## Communities (16 total, 1 thin omitted)

### Community 0 - "desktop-shell.jsx"
Cohesion: 0.09
Nodes (40): react, AppIcon(), AppLink(), DocumentIcon(), TerminalIcon(), ZzzIcon(), appRegistry, Notepad (+32 more)

### Community 1 - "steps"
Cohesion: 0.05
Nodes (37): args, inputs, integration, spec, speckit_review_plan_verdict, speckit_review_spec_verdict, default, prompt (+29 more)

### Community 2 - "main.jsx"
Cohesion: 0.09
Nodes (36): defaultAppearance, defaultAvatar, defaultPoster, loadAppearance(), openDatabase(), runStorageTransaction(), saveAppearance(), GamePanel() (+28 more)

### Community 3 - "Notepad"
Cohesion: 0.12
Nodes (21): inline(), Markdown(), Menu(), Notepad(), close(), edit(), remember(), replay() (+13 more)

### Community 4 - "common.sh"
Cohesion: 0.12
Nodes (32): check-prerequisites.sh script, check_dir(), check_file(), find_specify_root(), format_speckit_command(), get_current_branch(), get_feature_paths(), get_invoke_separator() (+24 more)

### Community 5 - "markdown_sections.py"
Cohesion: 0.11
Nodes (8): _anchor(), _link_labels(), _main(), replace_section(), SectionCandidate, SectionDiagnostic, SectionReplacementError, validate_section_selector()

### Community 6 - "terminal.jsx"
Cohesion: 0.21
Nodes (18): isDirectory(), listPath(), resolvePath(), virtualFiles(), Link(), Terminal(), execute(), onKeyDown() (+10 more)

### Community 7 - "package.json"
Cohesion: 0.06
Nodes (31): devDependencies, tailwindcss@^4.3.5, @tailwindcss/vite@^4.3.5, @types/react@^19.3.3, @types/react-dom@^19.3.0, typescript@^7.0.2, vite@^8.4.1, @vitejs/plugin-react@^6.3.0 (+23 more)

### Community 8 - "profile.jsx"
Cohesion: 0.18
Nodes (13): Tabs(), discSetEffects(), discSlots, AgentDetail(), Agents(), DriveDiscs(), localized(), Overview() (+5 more)

### Community 9 - "liquid-glass.tsx"
Cohesion: 0.11
Nodes (25): dependencies, clsx@^2.1.1, motion@^15.0.1, react@^19.3.1, react-dom@^19.3.1, tailwind-merge@^3.7.3, clsx, motion (+17 more)

### Community 10 - "Topography.jsx"
Cohesion: 0.17
Nodes (21): clamp(), compile(), corner(), DIRECTIONS, fineDetail(), HOVER_EFFECTS, lattice(), lens() (+13 more)

### Community 11 - "vercel.json"
Cohesion: 0.40
Nodes (4): buildCommand, framework, headers, outputDirectory

### Community 13 - "_lib/zzz.ts"
Cohesion: 0.09
Nodes (31): adapters, fallback(), fetch(), adaptZzz(), discStat(), localizedName(), name(), weapon() (+23 more)

### Community 14 - "music-player.jsx"
Cohesion: 0.20
Nodes (12): tracks, signIn(), fitWidgetPosition(), formatTime(), MusicPlayer(), changeTrack(), play(), skipTrack() (+4 more)

### Community 15 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, jsx, lib, module, moduleResolution, noEmit, skipLibCheck, strict (+2 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `desktop-shell.jsx` to `main.jsx`, `Notepad`, `terminal.jsx`, `package.json`, `profile.jsx`, `liquid-glass.tsx`, `Topography.jsx`, `music-player.jsx`?**
  _High betweenness centrality (0.288) - this node is a cross-community bridge._
- **Should `desktop-shell.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08754208754208755 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `_lib/zzz.ts` to `profile.jsx`, `package.json`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._
- **Should `main.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09131205673758866 - nodes in this community are weakly interconnected._
- **Should `Notepad` be split into smaller, more focused modules?**
  _Cohesion score 0.11822660098522167 - nodes in this community are weakly interconnected._
- **Should `common.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.1241565452091768 - nodes in this community are weakly interconnected._