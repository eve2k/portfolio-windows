# Graph Report - portfolio  (2026-12-11)

## Corpus Check
- 84 files · ~80,616 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .woff2 3, (none) 2, .example 1)

## Summary
- 529 nodes · 1055 edges · 17 communities (16 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.78)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b330dbc5`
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
- guestbook.jsx
- profile.jsx
- liquid-glass.tsx
- vercel.json
- _lib/zzz.ts
- package.json
- compilerOptions
- check-api.mjs
- Drive

## God Nodes (most connected - your core abstractions)
1. `react` - 21 edges
2. `Drive()` - 21 edges
3. `usePreferences()` - 20 edges
4. `Notepad()` - 18 edges
5. `Taskbar()` - 18 edges
6. `Window()` - 15 edges
7. `App()` - 15 edges
8. `create-new-feature.sh script` - 14 edges
9. `Terminal()` - 14 edges
10. `DesktopSurface()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `fetch()` --indirect_call--> `write()`  [INFERRED]
  api/guestbook.js → src/apps/notepad.jsx
- `drive()` --calls--> `fetch()`  [EXTRACTED]
  tests/drive-api.test.js → api/drive.js
- `request()` --calls--> `fetch()`  [EXTRACTED]
  tests/games-api.test.ts → api/games/[game].ts
- `Drive()` --calls--> `usePreferences()`  [EXTRACTED]
  src/apps/drive.jsx → src/preferences.jsx
- `Games()` --calls--> `usePreferences()`  [EXTRACTED]
  src/apps/games.jsx → src/preferences.jsx

## Import Cycles
- None detected.

## Communities (17 total, 1 thin omitted)

### Community 0 - "desktop-shell.jsx"
Cohesion: 0.05
Nodes (62): react, AppIcon(), AppLink(), DocumentIcon(), ExplorerIcon(), TerminalIcon(), ZzzIcon(), appRegistry (+54 more)

### Community 1 - "steps"
Cohesion: 0.05
Nodes (37): args, inputs, integration, spec, speckit_review_plan_verdict, speckit_review_spec_verdict, default, prompt (+29 more)

### Community 2 - "guestbook.js"
Cohesion: 0.11
Nodes (29): fetch(), entries, fetch(), publicEntry(), digest(), isModerator(), json(), readJson() (+21 more)

### Community 3 - "notepad.jsx"
Cohesion: 0.12
Nodes (21): inline(), Markdown(), Menu(), Notepad(), close(), edit(), remember(), replay() (+13 more)

### Community 4 - "common.sh"
Cohesion: 0.12
Nodes (32): check-prerequisites.sh script, check_dir(), check_file(), find_specify_root(), format_speckit_command(), get_current_branch(), get_feature_paths(), get_invoke_separator() (+24 more)

### Community 5 - "markdown_sections.py"
Cohesion: 0.11
Nodes (8): _anchor(), _link_labels(), _main(), replace_section(), SectionCandidate, SectionDiagnostic, SectionReplacementError, validate_section_selector()

### Community 6 - "terminal.jsx"
Cohesion: 0.09
Nodes (42): isDirectory(), listPath(), resolvePath(), virtualFiles(), Link(), Terminal(), execute(), onKeyDown() (+34 more)

### Community 7 - "guestbook.jsx"
Cohesion: 0.23
Nodes (13): Guestbook(), load(), send(), syncClock(), updateDraft(), labels, readDraft(), requestGuestbook() (+5 more)

### Community 8 - "profile.jsx"
Cohesion: 0.12
Nodes (19): GamePanel(), Games(), Tabs(), themes, discSetEffects(), discSlots, AgentDetail(), Agents() (+11 more)

### Community 9 - "liquid-glass.tsx"
Cohesion: 0.19
Nodes (15): GlassSurface(), bendFromDepth(), buildFilterSvg(), buildPhiTable(), computeDisplacementData(), DisplacementOptions, FilterOptions, generateDisplacementBlobUrl() (+7 more)

### Community 11 - "vercel.json"
Cohesion: 0.40
Nodes (4): buildCommand, framework, headers, outputDirectory

### Community 13 - "_lib/zzz.ts"
Cohesion: 0.10
Nodes (29): adapters, fallback(), fetch(), adaptZzz(), discStat(), localizedName(), name(), weapon() (+21 more)

### Community 14 - "package.json"
Cohesion: 0.06
Nodes (42): dependencies, clsx@^2.1.1, motion@^15.0.1, react@^19.3.1, react-dom@^19.3.1, tailwind-merge@^3.7.3, devDependencies, tailwindcss@^4.3.5 (+34 more)

### Community 15 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, jsx, lib, module, moduleResolution, noEmit, skipLibCheck, strict (+2 more)

### Community 17 - "check-api.mjs"
Cohesion: 0.14
Nodes (6): request, contrast(), css, luminance(), pairs, tokens

### Community 21 - "Drive"
Cohesion: 0.11
Nodes (29): Artwork(), askDrive(), columns, Drive(), activate(), clearSelection(), closeMenu(), closePreview() (+21 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `desktop-shell.jsx` to `notepad.jsx`, `terminal.jsx`, `guestbook.jsx`, `profile.jsx`, `liquid-glass.tsx`, `package.json`, `Drive`?**
  _High betweenness centrality (0.251) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Taskbar()` (e.g. with `dismiss()` and `handleOutsidePointer()`) actually correct?**
  _`Taskbar()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `desktop-shell.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.052503052503052504 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `_lib/zzz.ts` to `profile.jsx`, `guestbook.js`, `Drive`, `package.json`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._
- **Why does `usePreferences()` connect `desktop-shell.jsx` to `profile.jsx`, `notepad.jsx`, `Drive`, `terminal.jsx`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `guestbook.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11074197120708748 - nodes in this community are weakly interconnected._