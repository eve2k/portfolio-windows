# Drive Explorer: Preview feasibility check

**Date:** 2026-12-10

This is a feasibility check, not a release of [Drive Explorer](drive-explorer.md). The test deployments were protected Vercel Previews. The browser sessions were signed out of Google. Google file contents were not relayed through Vercel.

| Check | Result |
| --- | --- |
| Root listing, pagination, and a real subfolder | Passed on Vercel Preview with the Google Drive API key only. Consecutive pages returned distinct items. |
| Image, PDF, and DOCX in a Google-hosted frame | The sample image rendered, PDF page images loaded, and the sample DOCX rendered on a canvas in Chrome at desktop and phone viewport sizes. This is not a full fidelity check of all DOCX layouts or a test on physical phones. |
| Video in a Google-hosted frame | Retested `home/MOV_0010.mp4` by exact name and tested a separate MP4 in the root. Both showed a poster and loaded Google's nested player. Neither player became ready in the tested browser sessions; playback and seek were not verified in either viewport. |
| Direct Drive viewer for `MOV_0010.mp4` | The owner's screenshot shows successful playback on Google Drive. The direct `/view` page was also tested in our signed-out Chrome session and its player did not become ready there either. This comparison does not isolate an embedding problem or prove that Google requires sign-in. |
| Direct Drive viewer for `camellya.mp4` in Firefox Private Browsing | The owner showed the video playing at 0:02 of 0:10 on the shared Google Drive folder page, with no Google sign-in. This confirms anonymous playback on Drive for that sample in the owner's browser; it does not verify the eve2k embed. |
| Embedded `camellya.mp4` in the owner's browser | The owner reported that the player controls worked in the [protected Vercel Preview demo](https://eve2k-pd92jsawy-longnhx1s-projects.vercel.app/api/drive-probe?demo=camellya) and approved building V1. Automated Chrome playback and seeking remain unverified. |
| Direct video in the browser | Tried the Google-provided download links for both samples that Drive marked downloadable. Chrome reported media error 4 for both. The tests do not establish that the codec was the cause or that all videos fail. |
| Downloads, moved or revoked files, and rollout | No release sign-off. The author waived the live test with a file whose download is disabled; this does not let the app override Google restrictions. |

## First release candidate

The [protected V1 Preview](https://eve2k-1g1v04bsm-longnhx1s-projects.vercel.app/) passed browser checks for opening Explorer from the desktop, entering `home`, exposing previews for PDF, DOCX, and video, keeping archives download-only, attaching the Google preview frame, returning focus to the original item, requesting a Google download link, and showing a preview in place of the list at a phone-size viewport. Automated tests cover moved and revoked entries, including the anonymous Drive API case where a direct metadata lookup omits the parents field. These checks do not claim that downloads completed or that every browser can play every video.

Production was not changed. Temporary Vercel automation bypass secrets were revoked after testing.
