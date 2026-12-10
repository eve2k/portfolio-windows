# Drive Explorer for eve2k

* **Author:** longnhx1
* **Date:** 2026-12-10
* **Status:** Draft for author review after seven Goldfish reviews. No live Drive behavior has been verified.

## Overview

Give visitors a file explorer inside the eve2k desktop. The site owner configures one Google Drive folder shared as **Anyone with the link → Viewer**. Visitors can browse that folder and its accessible subfolders without signing in, preview supported files inside the window, and download individual files when Drive allows it. Google remains the source of the files. Publishing the folder in the Explorer makes it discoverable by anyone who visits eve2k, even if they never received the original link.

## Analysis

- **Prove listing and previews separately.** A folder that opens in a signed-out Google Drive tab may not support listing through the intended API, especially for links that require an extra access key. Likewise, a file that opens in its own tab may fail inside an embedded viewer. First test paginated listing with a restricted API key and no Google account credentials. Separately test Google-hosted previews on the deployed site. An embedded frame loading is not proof that the file rendered.
- **Keep Google in charge of access and delivery.** Prefer letting Google render previews and serve downloads directly. Do not use owner credentials to make private files available to visitors. Explorer-controlled operations must verify that the requested item is still under the configured root, available to a signed-out visitor, and allowed for the requested action. A caller-supplied ID or an earlier listing is not proof. Show no metadata or file contents for denied direct requests. Do not use original file bytes as a workaround for download restrictions. A direct Google link already shared can still work while Google allows it; disabling Explorer cannot revoke that link or recall a downloaded copy.
- **Treat preview support as a measured promise.** Test images, video start and seeking, PDF, and DOCX with representative layouts on desktop and mobile, including browsers that block third-party cookies. Use Google-hosted previews where they pass. If one fails, test direct browser rendering only where anonymous access to the original bytes is allowed. For DOCX, any custom rendering would also have to limit file size and decompression, isolate document content, and block remote resources. A blank frame, Google sign-in prompt, or opening a new tab does not count as an inline preview.
- **Keep browsing usable even when preview fails.** Separate Preview and Download. For archives, offer Download only when allowed. If the app knows the owner disabled downloads, explain that instead of showing a dead button. Distinguish empty folders, unavailable files, unsupported previews, and temporary errors; offer Retry for temporary errors. Support pointer, keyboard, and touch. On phones, show the list or preview one at a time. Closing a preview returns the visitor to the same folder, scroll position, and item. Do not report a download as completed if the app only started it.
- **Limit operating cost and failure impact.** Load one page of one folder at a time, and load previews only on selection. No recursive crawl, background indexing, or relay of file bytes through Vercel. Start without a persistent content cache or shared cache for access-dependent listings. Estimate metadata calls from folder opens × pages loaded, including checks and retries; confirm the actual Google and Vercel plan limits before launch. Bound concurrency and retry only temporary failures. Log operation, outcome, latency, and an opaque request ID, not file names, Drive IDs, access keys, or source URLs. Measure preview success with signed-out browser checks rather than counting link clicks.
- **Fit the existing desktop.** The existing app registry and lazy-loading window flow (`src/apps/registry.ts`, `src/desktop-shell.jsx`) can host a window without changing the portfolio's existing routes. Keep Drive details in one small adapter rather than in individual UI components. Keep list and access-dependent responses outside the immutable `/assets/` rule in `vercel.json`. Use a separate test folder in Preview, and verify that disabling Explorer disables its endpoints as well as removing its launcher without affecting other apps.

## Goals vs. Non-Goals

* **In scope:** One configured root; browse accessible real subfolders; no Google login; inline images, video, PDF and DOCX as proposed launch formats, subject to the proof gate; permitted per-file downloads; compressed archives listed without preview or extraction.
* **Out of scope:** Upload, edit, delete, sync, private or account-specific folders, multiple roots, following Drive shortcuts, bulk download, and copying files into eve2k storage. No general-purpose conversion service or file relay in the first proposal.

## Alternatives Weighed

| Approach | Trade-off |
| --- | --- |
| Open the Drive folder in a new tab | Smallest option. Preserves Google's own viewer and permissions but does not meet the goal of staying inside the desktop. |
| Maintain a curated list of public file links | Can power an Explorer without live API listing. Needs updating when files move or are renamed, and cannot by itself prove current root membership or access. Only reconsider if the owner accepts a manually maintained catalog. |
| Discover live entries and use Google-hosted file delivery | Best fit if anonymous folder listing and embedded previews pass. Depends on Google's access rules, quotas, and browser behavior. |
| Serve or convert files through Vercel | Adds bandwidth, size and streaming limits, security work, and potentially a second copy of the data. Not proposed for the first release. |

## Key Decisions & Staging for Next Steps

1. **Confirm scope with the author.** Use an owner-approved test folder containing only files intended for public display. Confirm whether adding or moving files must appear without redeployment, and whether there is any acceptable fallback for a format that fails inline preview.
2. **Run a time-boxed feasibility test on a Vercel Preview deployment.** In a signed-out browser, test a paginated folder and nested folders, a link requiring a resource key, a restricted descendant, an out-of-root item and shortcut, a moved or revoked item, and a file that can be viewed but not downloaded. Verify the four preview formats, video seeking, permitted individual download, and archive download-only behavior. Check the browser network to confirm file bytes are not relayed by eve2k.
3. **Use results to decide what ships.** Pass means the anonymous visitor can browse permitted folders, preview each required format and download allowed files without leaving the app to view them. Failures must be understandable and cannot bypass Drive restrictions. If live listing or a required format fails, return to the author to agree on a narrower scope or a different approach. Do not silently change what “inline” means.
4. **Before Production, test permission changes and rollback.** Check saved Explorer URLs after revocation, move-out, or disabling downloads; verify app-controlled responses fail closed and record how long stale metadata remains visible. Rehearse disabling the launcher and affected endpoints, and confirm the rest of the portfolio continues working.
