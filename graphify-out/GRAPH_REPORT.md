# Graph Report - portfolio  (2026-12-11)

## Corpus Check
- 86 files · ~81,941 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .woff2 3, (none) 2, .example 1)

## Summary
- 541 nodes · 1072 edges · 17 communities (16 shown, 1 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cade820f`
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
- vercel.json
- _lib/zzz.ts
- package.json
- compilerOptions
- check-api.mjs
- Drive

## God Nodes (most connected - your core abstractions)
1. `react` - 23 edges
2. `Drive()` - 21 edges
3. `usePreferences()` - 20 edges
4. `Taskbar()` - 18 edges
5. `Notepad()` - 18 edges
6. `App()` - 16 edges
7. `Window()` - 15 edges
8. `DesktopSurface()` - 14 edges
9. `Terminal()` - 14 edges
10. `create-new-feature.sh script` - 14 edges

## Surprising Connections (you probably didn't know these)
- `fetch()` --indirect_call--> `write()`  [INFERRED]
  api/guestbook.js → src/apps/notepad.jsx
- `request()` --calls--> `fetch()`  [EXTRACTED]
  tests/games-api.test.ts → api/games/[game].ts
- `drive()` --calls--> `fetch()`  [EXTRACTED]
  tests/drive-api.test.js → api/drive.js
- `BootScreen()` --calls--> `usePreferences()`  [EXTRACTED]
  src/main.jsx → src/preferences.jsx
- `LoginScreen()` --calls--> `Avatar()`  [EXTRACTED]
  src/main.jsx → src/personalization.jsx

## Import Cycles
- None detected.

## Communities (17 total, 1 thin omitted)

### Community 0 - "desktop-shell.jsx"
Cohesion: 0.06
Nodes (55): AppIcon(), AppLink(), DocumentIcon(), ExplorerIcon(), TerminalIcon(), ZzzIcon(), appRegistry, Drive (+47 more)

### Community 1 - "steps"
Cohesion: 0.05
Nodes (37): args, inputs, integration, spec, speckit_review_plan_verdict, speckit_review_spec_verdict, default, prompt (+29 more)

### Community 2 - "guestbook.js"
Cohesion: 0.12
Nodes (26): fetch(), entries, fetch(), publicEntry(), digest(), isModerator(), json(), readJson() (+18 more)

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
Nodes (43): isDirectory(), listPath(), resolvePath(), virtualFiles(), Link(), Terminal(), execute(), onKeyDown() (+35 more)

### Community 7 - "main.jsx"
Cohesion: 0.10
Nodes (26): react, editWindowMs, guestbookLimit, Guestbook(), load(), send(), syncClock(), updateDraft() (+18 more)

### Community 8 - "profile.jsx"
Cohesion: 0.09
Nodes (26): GamePanel(), Games(), Tabs(), themes, discSetEffects(), discSlots, AgentDetail(), Agents() (+18 more)

### Community 9 - "liquid-glass.tsx"
Cohesion: 0.21
Nodes (14): bendFromDepth(), buildFilterSvg(), buildPhiTable(), computeDisplacementData(), DisplacementOptions, FilterOptions, generateDisplacementBlobUrl(), isSafariLike() (+6 more)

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
Cohesion: 0.12
Nodes (28): Artwork(), askDrive(), columns, Drive(), activate(), clearSelection(), closeMenu(), closePreview() (+20 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `main.jsx` to `desktop-shell.jsx`, `notepad.jsx`, `terminal.jsx`, `profile.jsx`, `liquid-glass.tsx`, `package.json`, `Drive`?**
  _High betweenness centrality (0.267) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Taskbar()` (e.g. with `dismiss()` and `handleOutsidePointer()`) actually correct?**
  _`Taskbar()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `desktop-shell.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05627705627705628 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `_lib/zzz.ts` to `profile.jsx`, `guestbook.js`, `Drive`, `package.json`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._
- **Why does `usePreferences()` connect `desktop-shell.jsx` to `notepad.jsx`, `terminal.jsx`, `main.jsx`, `profile.jsx`, `Drive`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `guestbook.js` be split into smaller, more focused modules?**
  _Cohesion score 0.12010796221322537 - nodes in this community are weakly interconnected._