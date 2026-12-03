# Graph Report - portfolio  (2026-12-03)

## Corpus Check
- 57 files · ~58,043 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .ico 1)

## Summary
- 346 nodes · 703 edges · 14 communities (13 shown, 1 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.76)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f75b22ad`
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
- preferences.jsx
- MusicPlayer
- create-new-feature.sh script
- vercel.json
- _lib/zzz.ts

## God Nodes (most connected - your core abstractions)
1. `App()` - 18 edges
2. `Notepad()` - 16 edges
3. `create-new-feature.sh script` - 14 edges
4. `react` - 14 edges
5. `Taskbar()` - 14 edges
6. `DesktopSurface()` - 14 edges
7. `usePreferences()` - 14 edges
8. `Window()` - 13 edges
9. `MusicPlayer()` - 12 edges
10. `steps` - 10 edges

## Surprising Connections (you probably didn't know these)
- `request()` --calls--> `fetch()`  [EXTRACTED]
  tests/games-api.test.ts → api/games/[game].ts
- `create-new-feature.sh script` --calls--> `get_repo_root()`  [EXTRACTED]
  .specify/scripts/bash/create-new-feature.sh → .specify/scripts/bash/common.sh
- `create-new-feature.sh script` --calls--> `_persist_feature_json()`  [EXTRACTED]
  .specify/scripts/bash/create-new-feature.sh → .specify/scripts/bash/common.sh
- `create-new-feature.sh script` --calls--> `json_escape()`  [EXTRACTED]
  .specify/scripts/bash/create-new-feature.sh → .specify/scripts/bash/common.sh
- `create-new-feature.sh script` --calls--> `resolve_template_content()`  [EXTRACTED]
  .specify/scripts/bash/create-new-feature.sh → .specify/scripts/bash/common.sh

## Import Cycles
- None detected.

## Communities (14 total, 1 thin omitted)

### Community 0 - "desktop-shell.jsx"
Cohesion: 0.09
Nodes (37): react, AppIcon(), AppLink(), DocumentIcon(), GamesIcon(), SettingsIcon(), TerminalIcon(), appRegistry (+29 more)

### Community 1 - "steps"
Cohesion: 0.05
Nodes (37): args, inputs, integration, spec, speckit_review_plan_verdict, speckit_review_spec_verdict, default, prompt (+29 more)

### Community 2 - "main.jsx"
Cohesion: 0.13
Nodes (29): defaultAppearance, defaultAvatar, defaultPoster, loadAppearance(), openDatabase(), readAsset(), runStorageTransaction(), saveAppearance() (+21 more)

### Community 3 - "Notepad"
Cohesion: 0.15
Nodes (17): inline(), Markdown(), Menu(), Notepad(), close(), edit(), remember(), replay() (+9 more)

### Community 4 - "common.sh"
Cohesion: 0.17
Nodes (21): check-prerequisites.sh script, check_dir(), check_file(), find_specify_root(), format_speckit_command(), get_current_branch(), get_feature_paths(), get_invoke_separator() (+13 more)

### Community 5 - "markdown_sections.py"
Cohesion: 0.11
Nodes (8): _anchor(), _link_labels(), _main(), replace_section(), SectionCandidate, SectionDiagnostic, SectionReplacementError, validate_section_selector()

### Community 6 - "terminal.jsx"
Cohesion: 0.14
Nodes (23): isDirectory(), listPath(), resolvePath(), virtualFiles(), Link(), Terminal(), execute(), onKeyDown() (+15 more)

### Community 7 - "package.json"
Cohesion: 0.10
Nodes (21): dependencies, react@^19.3.1, react-dom@^19.3.1, devDependencies, vite@^8.4.1, @vitejs/plugin-react@^6.3.0, vitest@^4.1.12, engines (+13 more)

### Community 8 - "preferences.jsx"
Cohesion: 0.13
Nodes (20): Builds(), enabledGames, GamePanel(), Games(), Gear(), Roster(), sections, Tabs() (+12 more)

### Community 9 - "MusicPlayer"
Cohesion: 0.21
Nodes (11): tracks, signIn(), fitWidgetPosition(), formatTime(), MusicPlayer(), changeTrack(), play(), toggle() (+3 more)

### Community 10 - "create-new-feature.sh script"
Cohesion: 0.41
Nodes (11): branch_byte_count(), clean_branch_name(), contains_non_ascii(), fit_branch_name(), generate_branch_name(), get_highest_from_specs(), is_feature_number_in_range(), create-new-feature.sh script (+3 more)

### Community 11 - "vercel.json"
Cohesion: 0.40
Nodes (4): buildCommand, framework, headers, outputDirectory

### Community 13 - "_lib/zzz.ts"
Cohesion: 0.12
Nodes (23): adapters, fallback(), fetch(), adaptZzz(), name(), weapon(), integer(), loadZzz() (+15 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `desktop-shell.jsx` to `main.jsx`, `Notepad`, `terminal.jsx`, `package.json`, `preferences.jsx`, `MusicPlayer`?**
  _High betweenness centrality (0.156) - this node is a cross-community bridge._
- **Should `desktop-shell.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09411764705882353 - nodes in this community are weakly interconnected._
- **Why does `usePreferences()` connect `main.jsx` to `preferences.jsx`, `desktop-shell.jsx`, `terminal.jsx`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._
- **Should `main.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13368983957219252 - nodes in this community are weakly interconnected._
- **Should `markdown_sections.py` be split into smaller, more focused modules?**
  _Cohesion score 0.11384615384615385 - nodes in this community are weakly interconnected._
- **Should `terminal.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14022988505747128 - nodes in this community are weakly interconnected._