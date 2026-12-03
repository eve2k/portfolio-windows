# Graph Report - portfolio  (2026-12-03)

## Corpus Check
- 65 files · ~61,470 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .ico 1)

## Summary
- 380 nodes · 761 edges · 13 communities (12 shown, 1 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.78)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `feea3e62`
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
- MusicPlayer
- vercel.json
- _lib/zzz.ts

## God Nodes (most connected - your core abstractions)
1. `App()` - 18 edges
2. `Notepad()` - 16 edges
3. `react` - 16 edges
4. `DesktopSurface()` - 14 edges
5. `Taskbar()` - 14 edges
6. `usePreferences()` - 14 edges
7. `create-new-feature.sh script` - 14 edges
8. `Window()` - 13 edges
9. `MusicPlayer()` - 12 edges
10. `adaptZzz()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `launch()` --calls--> `openApp()`  [EXTRACTED]
  src/desktop-shell.jsx → src/window-manager.jsx
- `DesktopSurface()` --calls--> `MusicPlayer()`  [EXTRACTED]
  src/desktop-shell.jsx → src/music-player.jsx
- `DesktopSurface()` --calls--> `usePreferences()`  [EXTRACTED]
  src/desktop-shell.jsx → src/preferences.jsx
- `Taskbar()` --calls--> `Avatar()`  [EXTRACTED]
  src/desktop-shell.jsx → src/personalization.jsx
- `Taskbar()` --calls--> `usePreferences()`  [EXTRACTED]
  src/desktop-shell.jsx → src/preferences.jsx

## Import Cycles
- None detected.

## Communities (13 total, 1 thin omitted)

### Community 0 - "desktop-shell.jsx"
Cohesion: 0.09
Nodes (39): react, AppIcon(), AppLink(), DocumentIcon(), GamesIcon(), SettingsIcon(), TerminalIcon(), appRegistry (+31 more)

### Community 1 - "steps"
Cohesion: 0.05
Nodes (37): args, inputs, integration, spec, speckit_review_plan_verdict, speckit_review_spec_verdict, default, prompt (+29 more)

### Community 2 - "main.jsx"
Cohesion: 0.13
Nodes (30): defaultAppearance, defaultAvatar, defaultPoster, loadAppearance(), openDatabase(), readAsset(), runStorageTransaction(), saveAppearance() (+22 more)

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
Cohesion: 0.13
Nodes (28): isDirectory(), listPath(), resolvePath(), virtualFiles(), Link(), Terminal(), execute(), onKeyDown() (+20 more)

### Community 7 - "package.json"
Cohesion: 0.07
Nodes (23): dependencies, react@^19.3.1, react-dom@^19.3.1, devDependencies, vite@^8.4.1, @vitejs/plugin-react@^6.3.0, vitest@^4.1.12, engines (+15 more)

### Community 8 - "profile.jsx"
Cohesion: 0.13
Nodes (19): GamePanel(), Games(), Tabs(), themes, discSetEffects(), discSlots, AgentDetail(), Agents() (+11 more)

### Community 9 - "MusicPlayer"
Cohesion: 0.24
Nodes (9): tracks, fitWidgetPosition(), formatTime(), MusicPlayer(), changeTrack(), play(), toggle(), PlayerIcon() (+1 more)

### Community 11 - "vercel.json"
Cohesion: 0.40
Nodes (4): buildCommand, framework, headers, outputDirectory

### Community 13 - "_lib/zzz.ts"
Cohesion: 0.09
Nodes (29): adapters, fallback(), fetch(), adaptZzz(), discStat(), localizedName(), name(), weapon() (+21 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `desktop-shell.jsx` to `main.jsx`, `Notepad`, `terminal.jsx`, `package.json`, `profile.jsx`, `MusicPlayer`?**
  _High betweenness centrality (0.224) - this node is a cross-community bridge._
- **Should `desktop-shell.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0899854862119013 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `_lib/zzz.ts` to `profile.jsx`, `package.json`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._
- **Why does `usePreferences()` connect `main.jsx` to `profile.jsx`, `desktop-shell.jsx`, `terminal.jsx`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `main.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12941176470588237 - nodes in this community are weakly interconnected._
- **Should `Notepad` be split into smaller, more focused modules?**
  _Cohesion score 0.11822660098522167 - nodes in this community are weakly interconnected._