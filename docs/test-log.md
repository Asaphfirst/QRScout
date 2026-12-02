# Test log

What was tested, by whom, and the result. Only Asaph's approval ticks a milestone in docs/project-plan.md.

## Milestone 0 (2026-12-02), run by Claude

| Check | Result | Evidence |
| --- | --- | --- |
| Fork cloned and matches official repo | Pass | git rev-list gave 0 ahead, 0 behind |
| npm install | Pass, with warnings | npm audit reports known vulnerabilities in dependencies, not reviewed yet |
| npm run build (includes TypeScript check) | Pass | "built in 10.53s", 1527 files precached (1689.52 KiB) |
| App served from the built files and loaded | Pass | Page title "QRScout | Rebuilt" loaded at localhost:4173/QRScout/ |
| Service worker registers in the built app | NOT VERIFIED | The embedded browser pane failed to register it ("unknown error when fetching the script") although the server returned sw.js correctly (HTTP 200, 81,936 bytes). Cause is most likely the pane, not the app. Needs a test in a real browser or on an iPhone. |
| Works offline | NOT VERIFIED | Config says it should (see decisions and the report), but no browser test was possible here |
| Statsig analytics in a local build | No data sent | Console shows "Unable to make request without an SDK key" because no key is set locally |

Not yet tested by Asaph: everything. Milestone 0 acceptance: "the app runs locally, and I have a plain-language map of the code plus a yes or no on offline".
