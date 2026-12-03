# Graph Report - portfolio  (2026-12-03)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 298 nodes · 607 edges · 13 communities (12 shown, 1 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.77)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d3caec1a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11

## God Nodes (most connected - your core abstractions)
1. `App()` - 18 edges
2. `Notepad()` - 16 edges
3. `DesktopSurface()` - 14 edges
4. `Taskbar()` - 14 edges
5. `create-new-feature.sh script` - 14 edges
6. `Window()` - 13 edges
7. `react` - 13 edges
8. `usePreferences()` - 12 edges
9. `MusicPlayer()` - 12 edges
10. `steps` - 10 edges

## Surprising Connections (you probably didn't know these)
- `LockScreen()` --calls--> `Clock()`  [EXTRACTED]
  src/main.jsx → src/desktop-shell.jsx
- `App()` --calls--> `Desktop()`  [EXTRACTED]
  src/main.jsx → src/desktop-shell.jsx
- `launch()` --calls--> `openApp()`  [EXTRACTED]
  src/desktop-shell.jsx → src/window-manager.jsx
- `DesktopSurface()` --calls--> `MusicPlayer()`  [EXTRACTED]
  src/desktop-shell.jsx → src/music-player.jsx
- `Taskbar()` --calls--> `Avatar()`  [EXTRACTED]
  src/desktop-shell.jsx → src/personalization.jsx

## Import Cycles
- None detected.

## Communities (13 total, 1 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.09
Nodes (40): react, AppIcon(), AppLink(), DocumentIcon(), SettingsIcon(), TerminalIcon(), appRegistry, Notepad (+32 more)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (37): args, inputs, integration, spec, speckit_review_plan_verdict, speckit_review_spec_verdict, default, prompt (+29 more)

### Community 2 - "Community 2"
Cohesion: 0.15
Nodes (25): defaultAppearance, defaultAvatar, defaultPoster, loadAppearance(), openDatabase(), readAsset(), runStorageTransaction(), saveAppearance() (+17 more)

### Community 3 - "Community 3"
Cohesion: 0.12
Nodes (21): inline(), Markdown(), Menu(), Notepad(), close(), edit(), remember(), replay() (+13 more)

### Community 4 - "Community 4"
Cohesion: 0.17
Nodes (21): check-prerequisites.sh script, check_dir(), check_file(), find_specify_root(), format_speckit_command(), get_current_branch(), get_feature_paths(), get_invoke_separator() (+13 more)

### Community 5 - "Community 5"
Cohesion: 0.11
Nodes (8): _anchor(), _link_labels(), _main(), replace_section(), SectionCandidate, SectionDiagnostic, SectionReplacementError, validate_section_selector()

### Community 6 - "Community 6"
Cohesion: 0.20
Nodes (19): isDirectory(), listPath(), resolvePath(), virtualFiles(), Link(), Terminal(), execute(), onKeyDown() (+11 more)

### Community 7 - "Community 7"
Cohesion: 0.11
Nodes (19): dependencies, react@^19.3.1, react-dom@^19.3.1, devDependencies, vite@^8.4.1, @vitejs/plugin-react@^6.3.0, engines, node (+11 more)

### Community 8 - "Community 8"
Cohesion: 0.29
Nodes (10): browserLanguage, dictionary, defaults, labels, themes, visualThemes, wallpapers, Context (+2 more)

### Community 9 - "Community 9"
Cohesion: 0.21
Nodes (11): tracks, signIn(), fitWidgetPosition(), formatTime(), MusicPlayer(), changeTrack(), play(), toggle() (+3 more)

### Community 10 - "Community 10"
Cohesion: 0.41
Nodes (11): branch_byte_count(), clean_branch_name(), contains_non_ascii(), fit_branch_name(), generate_branch_name(), get_highest_from_specs(), is_feature_number_in_range(), create-new-feature.sh script (+3 more)

### Community 11 - "Community 11"
Cohesion: 0.40
Nodes (4): buildCommand, framework, headers, outputDirectory

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Community 0` to `Community 2`, `Community 3`, `Community 6`, `Community 7`, `Community 8`, `Community 9`?**
  _High betweenness centrality (0.134) - this node is a cross-community bridge._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.08944793850454227 - nodes in this community are weakly interconnected._
- **Why does `usePreferences()` connect `Community 0` to `Community 8`, `Community 2`, `Community 6`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.1471264367816092 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.11822660098522167 - nodes in this community are weakly interconnected._
- **Should `Community 5` be split into smaller, more focused modules?**
  _Cohesion score 0.11384615384615385 - nodes in this community are weakly interconnected._