# Drive Explorer for eve2k

* **Author:** longnhx1
* **Status:** Approved design; implementation depends on the Vercel Preview feasibility checks below
* **Date:** 2026-12-10

## Overview

Drive Explorer is a read-only app inside the eve2k desktop. The site owner chooses one Google Drive folder shared as **Anyone with the link → Viewer**. Visitors can browse the folder and its accessible subfolders, preview supported files in the app, and download individual files when Drive permits. Visitors do not need to sign in to Google.

## The Problem

A link that sends visitors to Google Drive takes them out of the portfolio before they can decide what to open or download. The Explorer keeps that browsing experience inside the eve2k desktop. Adding the folder to the desktop also makes it discoverable to visitors who never received the Drive link, so the owner must choose a folder whose contents are intended for that audience.

## Goals

* A visitor signed out of Google can open the Explorer, enter an accessible subfolder, and return to its parent without leaving eve2k. Items that are private or outside the chosen folder are not shown or served by the app.
* Verify on Vercel Preview that images, PDFs, DOCX documents with representative layouts, and videos can be viewed inside the app on desktop and mobile. Video must play and seek. A blank viewer, sign-in prompt, or new tab does not count. If a proposed format fails, the author must approve any scope change before launch.
* Show a download action only when Drive allows it. Compressed archives can be listed and downloaded when allowed; they are not previewed or extracted. A preview failure does not remove an otherwise permitted download.
* Distinguish an empty folder, an unavailable item, and a temporary failure. After closing a preview, return visitors to their place in the folder.

## Non-Goals

* No upload, editing, deletion, or permission management from eve2k.
* No private Drive browsing, Google account connection, multiple roots, Drive shortcuts, or bulk downloads.
* No copying or syncing files to eve2k storage, relaying file contents through Vercel, or building a general-purpose format conversion service.

## Open Questions

* Must a file added or moved in Google Drive appear in the Explorer without a site redeploy?
* What fallback, if any, should the app offer when a required format cannot be previewed inline without a Google sign-in or a change to the file's permissions?
* Can the deployed server list a link-shared folder and its nested folders using only a restricted API key, including links that require a Drive resource key? Can the signed-out browser actually render each required format inside the app?

## Critical User Journeys

### Browse a shared folder

* **Given:** The owner has configured a public test folder with nested folders and more than one page of items, and the visitor is signed out of Google.
* **When:** The visitor opens Drive Explorer, loads another page, enters a subfolder, and goes back.
* **Then:** The app stays inside eve2k, shows only accessible entries under the configured root, and returns the visitor to the previous folder.

### Preview and download a file

* **Given:** The visitor selects an accessible image, video, PDF, or DOCX.
* **When:** The visitor opens its preview and then closes it.
* **Then:** The file renders inside the app if the format passes the signed-out Preview test; closing it restores the previous list position and focus. A separate download action is available only if Drive allows it. A compressed archive has no preview.

### Handle a change in access

* **Given:** A listed file is moved out of the root, made private, or has downloading disabled.
* **When:** The visitor asks Explorer for a new preview or download, including by repeating an earlier app request.
* **Then:** The server checks the current state. It does not return a link for a denied action and does not expose identifying metadata for an out-of-scope or inaccessible item. A preview that remains permitted is assessed separately from downloading.

## Technical Plan

### Where access is checked

**Author decision:** Keep the Google Drive API key in Vercel's server environment. Use a key restricted to Google Drive API, not a Google account token. Keep the configured root folder ID and any resource key needed for the test root on the server. An API key identifies the Google Cloud project and accounts for quota; it must not grant access to private files. The app uses no owner OAuth token or service account with broader access.

```text
eve2k Drive window
  ├─ list / request preview or download ──► Vercel Drive API
  │                                      └─► Google Drive API (metadata only)
  │      ◄── allowed entries or action link ─┘
  └─ load approved preview or download ───► Google (file content)
```

### Components and API

* Register a lazy-loaded Drive window in [`src/apps/registry.ts`](src/apps/registry.ts). Reuse the window flow in [`src/desktop-shell.jsx`](src/desktop-shell.jsx); do not add a separate page or change existing routes. Load one page of the current folder at a time. Request the preview only when the visitor opens it.
* Add a Vercel route under `/api/drive` backed by a small server-side Drive adapter. The list operation accepts an optional folder reference and page cursor; without a folder reference it lists the configured root. Return only the fields the Explorer needs, such as an item reference, display name, type, and a next-page cursor. A page cursor is valid only for the folder and listing it belongs to. Do not return raw Google API responses.
* The same route handles requests for a preview or download. For an item supplied by the browser, verify current membership under the configured root, signed-out access using the intended Google access path, and eligibility for the requested action. Do not follow shortcuts. Do not trust an item ID, a cached list entry, or a prior grant as proof. When access cannot be confirmed, deny the action without returning file contents, a link, or identifying details for inaccessible items.
* Return only Google-hosted action links verified for the requested use. Try Google-hosted previews first. For video, check playback and seeking; for DOCX, check that representative documents render legibly and preserve the layout needed by visitors. Do not use raw file access to work around a download restriction. If Google-hosted preview fails, test browser-native rendering only when anonymous access to the original bytes is allowed. A required format that still fails goes back to the author for a scope decision.

### Limits and release checks

* Start without a shared listing cache, persistent content cache, or background crawl. Keep access-dependent responses outside the immutable `/assets/` rule in [`vercel.json`](vercel.json). Record operation, outcome, latency, and an opaque request ID; omit file names, Drive IDs, resource keys, credentials, and full URLs from logs. Bound retries and distinguish temporary failures from denials.
* Use an owner-approved test folder on Vercel Preview. First prove listing with the same server key and resource-key handling planned for launch; then test actual rendering, downloads, and revoked or moved files in a signed-out desktop and mobile browser. Include a browser with third-party cookies blocked. A loaded iframe alone is not a successful preview. Verify that file content goes from Google to the browser, not through Vercel.
* Disabling the feature must disable its launcher and API operations without affecting the rest of the portfolio. An already disclosed direct Google link remains governed by Google, and Explorer cannot recall a copy already downloaded.

## Alternatives Considered

The [concepts brief](../../concepts_brief.md#alternatives-weighed) compared ways to list and serve files. The author later chose to keep the API key and access checks on Vercel. This choice does not establish that key-only listing or embedded previews work; both still need testing.

| Alternative | Benefit | Why it was not selected |
| --- | --- | --- |
| Open the shared folder in a new Google Drive tab | Simplest to build. Google handles permissions, browsing, and previews. | Does not meet the agreed goal of browsing and previewing files inside the eve2k desktop. |
| Maintain a curated list of public Drive links | Can show a file list without relying on live folder enumeration. | Needs manual updates after moves and renames. The list alone cannot prove that an item is still under the configured root or available to signed-out visitors. Revisit only if live listing fails and the author agrees to a manually maintained catalog with different freshness guarantees. |
| Call Drive API directly from the browser | Removes the Vercel metadata endpoint and its extra network hop. | **Rejected by author:** The key should stay on Vercel so the server can check the configured folder and access before returning entries or action links. |
| Transfer or convert files through Vercel | Gives eve2k more control over how bytes are delivered and rendered. | Outside the agreed first release. It adds bandwidth and file-size constraints, complicates video seeking, and still must not bypass Drive restrictions. |

The selected design uses live Drive metadata checked on Vercel, with Google-hosted previews and downloads where verified. If a required preview fails, a download or an external Drive tab does not count as an inline preview. Any change to that requirement needs the author's approval.

## Detailed Implementation Plan

1. **Prove the chosen access path before implementing the app.** Use a disposable folder approved for public display, not a personal folder. Seed it with nested folders, enough items for pagination, a resource-key example, a shortcut to a file outside the root, and image, video, PDF, DOCX, and archive fixtures. Include a downloadable file and a previewable file with downloads disabled. In a Vercel Preview environment, test Drive API listing using only the restricted server-side key. Then test the intended Google-hosted preview and download surfaces in a signed-out browser on desktop and mobile, with one run blocking third-party cookies. Confirm that video can seek, DOCX preserves the layout visitors need, disabled downloads stay disabled inside the viewer as well as in Explorer, and no file content passes through Vercel. Do not treat a successful request or iframe load as proof of rendering. If listing, reliable access checks, or any required preview fails, record the exact case and stop for an author decision before expanding scope or adding a dependency.
2. **Create [`api/drive.js`](api/drive.js) — validate Explorer requests and keep permissions on the server.** Use a read-only route with three operations: `list` (optional folder reference and cursor), `preview`, and `download` (one item reference each). Return a page of entries with item reference, display name, type and capability hints, or one approved Google action URL. Validate the request method, operation and parameter lengths. Before each operation, apply the feature switch, then verify the current Drive metadata and folder boundary. Never accept a root, API key, host, or action URL supplied by the browser. Distinguish invalid input, unavailable item or action, temporary provider failure, and throttling without revealing restricted entries. Use `Cache-Control: no-store`. Log operation, outcome, latency, and an opaque request ID only.
3. **Create [`api/_lib/drive.js`](api/_lib/drive.js) — contain Google-specific access and delivery rules.** Read the deployment's configured root and API key. List only the current folder with Google pagination; carry resource keys as needed, and validate that a cursor belongs to the current listing before using it. Check access and current ancestry back to the configured root for direct folder and item requests. Reject inaccessible, moved, trashed, out-of-root, or shortcut entries; never resolve shortcut targets. Bound provider requests and stop on invalid ancestry or permission uncertainty. Treat preview and download separately; do not issue an original-byte URL to bypass a restriction. Issue only verified Google-hosted URLs. Do not fetch or relay file contents on the server.
4. **Update [`.env.example`](.env.example) and [`README.md`](README.md) — document separate Preview and Production setup.** Specify `VITE_DRIVE_ENABLED` as the non-secret launcher and API switch (off by default), and document the server-only `GOOGLE_DRIVE_API_KEY`, `GOOGLE_DRIVE_ROOT_ID`, and optional `GOOGLE_DRIVE_ROOT_RESOURCE_KEY`. Configure the public switch for both build and function runtime on the same deployment; keep server secrets out of the browser bundle and logs. Document a disposable Preview root, publication of only owner-approved content, how to turn the feature off and redeploy, and the difference between disabling Explorer and revoking access on Google. Document supported formats and any author-approved fallback after verification.
5. **Update [`src/apps/registry.ts`](src/apps/registry.ts) and [`src/data/i18n.ts`](src/data/i18n.ts) — register the lazy-loaded window and translate its labels.** Add the Drive app only when the switch is on, so existing desktop, Start/search, and Terminal consumers of the registry do not expose it when disabled. Reuse the existing document icon and window manager. Add English and Vietnamese text for browsing, preview and download actions, and error states. Keep existing routes and the Vercel `/assets/` rule unchanged.
6. **Create [`src/apps/drive.jsx`](src/apps/drive.jsx) and [`src/apps/drive.css`](src/apps/drive.css) — implement folder navigation and file actions.** Render each page of the current folder, with visible breadcrumbs and a way to load the next page. Separate preview and download, request action links only on demand, and prevent stale requests from replacing a newer folder or preview. For an allowed archive, offer download but not preview. Distinguish loading, empty, unavailable, unsupported, and retryable failure states; never claim that the browser finished saving a file. Support keyboard, pointer and touch. On a narrow viewport use one view at a time, and restore scroll and focus on preview close. Keep the styles scoped to the Drive window.
7. **Create [`tests/drive-api.test.js`](tests/drive-api.test.js) — verify the server boundary with mock Drive responses.** Cover switch off and missing config; root and nested pagination; cursor used for the wrong folder; file moved or made private after listing; a public ID outside the root; shortcuts; separate preview and download eligibility; blocked archive preview; and upstream timeout or quota errors. Assert no content relay or identifying data on denied requests, no secrets in logs, and no shared-cache headers on access-dependent responses.
8. **Verify the deployed behavior and regenerate the code graph.** Run `npm test`, `npm run typecheck`, `npm run build`, `npm run check:api`, and `git diff --check`. Run `graphify update .` after implementing; include updates to the tracked generated files under [`graphify-out/`](graphify-out/) when they change. Repeat the signed-out Preview checks through the actual Explorer window, including folder back navigation and focus restoration, media seeking, restricted actions, and retry. Disable the feature in Preview and verify the launcher, search and Terminal entry are absent, saved API requests fail closed, and the portfolio still works. Do not promote to Production until the required format and permission checks pass, or the author approves a revised scope.

---

*Drafted with EGM from [the approved concepts brief](../../concepts_brief.md).*
