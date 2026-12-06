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

## Clean-up after Milestone 0 (2026-12-02), run by Claude

| Check | Result | Evidence |
| --- | --- | --- |
| Statsig removed | Pass | Build passes. Search finds no "statsig" in the source or the built files. |
| Saved config survives a version change | Pass | Planted a version 3 save with a marker in the config. After reload the marker was on screen, the stored version was 4, and a backup key `qrScout.backup.v3` held the marker. |
| Control: same test on the old code | Wiped, as predicted | Marker gone, heading back to default, no backup made. Confirms the problem was real. |
| Typed form values saved across reload | No (existing behaviour) | Planted values in a version 4 save were reset on reload, with no version change. Not caused by these changes. See D7. |
| FRC and Blue Alliance removed | Pass | Build and type check pass. Search finds no TBA, Blue Alliance, matchData, eventData or Statsig text outside the docs. |
| App with clean browser storage | Pass | Form loads, match and team are plain number inputs, no "Prefill Match Data" button, no "Invalid input" message. |
| Outside network requests | None seen | Every request in the browser's network list went to localhost. |
| QR code path | Pass | With a small three-field config: entered AB, match 12, team 6510. Commit opened a QR code titled "6510 - M12" with data AB, 12, 6510. |
| Full 2026 form, all 9 required fields filled | NOT TESTED | Dropdowns are awkward to fill by script. Asaph can try it. |
| Service worker and offline | NOT VERIFIED | Same pane limitation as before. |

## Milestone 1, local tests before deploying (2026-12-02), run by Claude

| Check | Result | Evidence |
| --- | --- | --- |
| Build with the thin config | Pass | Build and type check pass |
| Form shows the four fields | Pass | Match Number 1, Team Number 0, Scouter ID dropdown, HIVE TIPs counter at 0, Commit button |
| Scouter dropdown | Pass | Options S1 to S4, S2 selected |
| Counter | Pass | Three taps on plus gave 3 |
| Commit makes a QR | Pass | QR shown, title "6510 - M1", preview lines 1, 6510, S2, 3 in that order |
| QR payload and tabs | Partly checked | Saved delimiter is a real tab and the payload is built in QRModal.tsx lines 41 to 47. The QR image itself was NOT decoded, because this browser has no QR decoder and no library was added. Needs the iPhone scan. |
| Reset Form | Pass | Asks "Are you sure?". After Yes: match 1 became 2, team back to 0, counter back to 0, scouter S3 kept |
| Reload (stands in for closing the app) | Pass | Scouter blank again, match 1, team 0, counter 0 |
| Deploy to GitHub Pages | Pass | Workflow run 46809942787 succeeded (Node 22, build, upload, deploy) |
| Live address over HTTPS | Pass | https://asaphfirst.github.io/QRScout/ loads the thin form over HTTPS. Footer shows the RedHawk logo and 6510. |
| Outside requests on the live site | None seen | The only host contacted was asaphfirst.github.io |
| Service worker on the live site | Registers, but slow to finish | Registered with scope /QRScout/. Still installing after about 1 minute: 92 files cached, then about 4 more per second (134 at 5 s, 278 at 40 s). The build lists 1527 files, so a full install is likely 6 to 7 minutes on this connection (extrapolated, not watched to the end). Until it finishes, the app cannot work offline. |
| Offline | NOT VERIFIED | Needs Asaph's iPhone test. Wait for the install to finish first (see docs/google-sheet-setup.md). |

## Milestone 1, Asaph's iPhone test (2026-12-02), reported by Asaph in chat

Phone: iPhone 16 Pro, latest iOS (version number not given).

| Step | Result | Notes |
| --- | --- | --- |
| 1. Fill four fields, Commit, QR appears | Pass (reported) | Asaph had the QR open on the phone |
| 2. Camera or reader decodes it, four values in order | Pass (reported) | Decoded from a QR code. Text reported as: 1, 6510, S1, 5 (match, team, scouter, TIPs), in the right order. Whether the camera offered a Copy option was not reported. |
| 3. Paste into the Sheet fills four columns | Pass (reported, then confirmed by Claude) | Asaph reported four cells. Claude read the Sheet: range A1:D2, row 2 holds 1, 6510, S1, 5 in separate cells, so the tab separators survived. Which way the text was copied (camera banner or Copy Data button) was not reported. Row 2 is a test row, delete it before real scouting. |
| 4. Offline in airplane mode | Partly works, reload fails (reported) | With the page already open, Asaph could still fill the form and make a QR showing the entered data while offline. That only needs the page already running, not the offline cache. After refreshing the page while offline, "everything is gone". Follow-up from Asaph: after the reload offline, a black "no internet access" page appeared, so the page itself was not served from the phone (not just an empty form). Correction from Asaph, later the same day: Asaph DID wait more than 10 minutes online on the page before turning the internet off. So the offline install did not work on the iPhone even after more than 10 minutes. An earlier note in this log said the wait was not done. That was a misreading of an unclear answer and is wrong. |
| One-handed use | Not reported | |

Still open for Milestone 1: one-handed comments. Tabs survive (step 3), so tab-separated output stays. Step 4 is report only, per the brief, and is not fixed here.

Claude's check of the live site (2026-12-02, after Asaph's offline report), in the embedded browser: the precache holds 1237 of 1529 listed files and there is no service worker registered, so no worker ever became active. 40 of the 292 missing files were fetched on purpose and all returned HTTP 200, so no single file is broken. The install appears to stop partway. The cause is not known (could be the browser stopping a long install, or a limit of that browser pane). This matches Asaph's iPhone result and supports finding F1 (decisions.md): about 1,500 files is too many to install reliably. Fix belongs to Milestone 3.

Not yet tested by Asaph, for Milestone 0: nothing outstanding. Milestone 0 acceptance: "the app runs locally, and I have a plain-language map of the code plus a yes or no on offline".

## Milestone 1B, step 0: Apps Script proof (2026-12-02), run by Claude

Proof script deployed by Asaph in the school Google account (Web app, Execute as Me, Anyone). Web address not stored in the repo. Throwaway test passcode used.

| Check | Result | Evidence |
| --- | --- | --- |
| School account allows "Anyone" web app | Pass | Deployment succeeded. Address opened with no sign-in returned {"status":"ok"} |
| Laptop POST with right passcode | Pass | Reply {"status":"ok"}, row appeared in ProofTest tab |
| Wrong passcode refused | Pass | Reply {"status":"error","reason":"wrong passcode"}, no row added (from laptop and from the live site) |
| POST from the live app's address (https://asaphfirst.github.io) | Pass | fetch with text/plain content type: reply was readable (status 200, {"status":"ok"}), row appeared |
| no-cors send | Pass | Row appeared even though the reply cannot be read, so a send that cannot read the reply still saves |
| Rows in the ProofTest tab | Pass | 3 rows, no row for the wrong passcode |
| Time zone | Found | Script stamped 12/1/2026 21:17 for what was 2 Dec in Sydney. The script's time zone is not Sydney. Fix in step 1: set the script time zone, or use the phone's time. |
| Tested from a phone | NOT TESTED | Browser pane only. Phone test comes with step 3. |

## Milestone 1B, step 1: real Apps Script (2026-12-02), run by Claude

Same web address as the proof (new version deployed by Asaph). Tests sent from the laptop with a test passcode, results read back from the Raw tab.

| Check | Result | Evidence |
| --- | --- | --- |
| Setup wrote the headings | Pass | Raw row 1 has 13 headings, the last three are Received At, Status, Source |
| Good record | Pass | {"status":"ok"}, row added |
| Same record sent again (retry) | Pass | {"status":"ok","note":"already saved"}, no second row |
| Same match, team, scouter with a new record ID, not marked correction | Pass | {"status":"ignored"}, no row added |
| Same key marked as correction | Pass | New row added as Current, old row changed to Replaced, old row kept |
| Same match and team, different scouter | Pass | Added as its own row |
| Wrong passcode | Pass | {"status":"error","reason":"wrong passcode"}, no row |
| Bad scouter (S9), team 0, tips -1, tips "abc", short record ID | Pass | Each refused with a reason, no row |
| No record at all | Pass | Refused with "no record" |
| Event text starting with "=" | Pass | Stored as the text =1+1, not calculated |
| Time zone | Pass | Received At is Sydney time (16:30 on 2 Dec) |
| Two phones writing at the same moment | NOT TESTED | The lock is in the code, but a simultaneous test has not been run |

Note: the first run of the tests had a mistake in Claude's test helper (a name clash with a PowerShell command), so tests 1 to 11 were rerun. Only the formula test and the "no record" test ran the first time. Four test rows now sit in Raw (event text "TEST FTC National" and a "=1+1" row). Delete them before real scouting. Setup will refuse to run while data rows exist, which is intended.

## Milestone 1B, step 2: save on the phone (2026-12-02), run by Claude in the local build

| Check | Result | Evidence |
| --- | --- | --- |
| Build and type check | Pass | Passed after one fix (the QR library version does not accept a ref on the canvas) |
| Commit saves before the QR shows | Pass | Count line went from 0 to 1, stored list holds one record, version 1 |
| QR has all ten values in order | Pass | 1, 6510, S1, 0, FTC National, time, 2.0.0, thin-1, 36 character record ID, no |
| QR shows as a PNG picture | Pass | The picture source is a PNG data address, so press and hold has a real image |
| Same match, team, scouter again | Pass | Asks first, nothing saved yet |
| Replace the earlier record | Pass | Second record saved with correction yes, count 2, banner says it replaces the earlier record |
| Do not save, go back | Pass | Count stays 2, dialog closed |
| Reload | Pass | Count line shows 2 after reload |
| Store version change keeps data | Pass | Planted version 0, reloaded: still 2 records, version now 1, backup key qrScout.records.backup.v0 holds 2 records |
| Phone refuses to save the record | Pass, after a fix | First try FAILED: cleanup write also threw, so nothing showed. Fixed. Second try: red NOT SAVED warning, QR and Copy Data present, count still 2 |
| All storage blocked | Known gap | Whole page crashes when a field changes. Existing QRScout behaviour, see F2 |
| Save QR to Photos (share sheet) | NOT TESTED | The browser pane has no share sheet. Needs a real iPhone and Android phone |
| Layout on a phone | NOT TESTED | Checked in a wide window only |

## Step 2 follow-up: match and team number in the QR picture (2026-12-02)

Requested by Asaph. The picture (shown on screen, shared and saved to Photos) now has "MATCH <n>   TEAM <n>" in bold text above the QR code, on a white background. The text shrinks to fit.

| Check | Result | Evidence |
| --- | --- | --- |
| Build | Pass | Built with no errors |
| Picture with the largest numbers (match 999, team 99999) | Pass | Screenshot shows MATCH 999 TEAM 99999 above the QR, fully inside the picture, 768 by 864 pixels PNG |
| QR content unchanged | Pass | Still the same ten values |
| Saved to Photos with the caption on a real phone | NOT TESTED | Asaph to check |
| Camera still reads the QR with the caption present | NOT TESTED | The QR itself is unchanged and the same size, but not scanned |

## Colours and logo (2026-12-02), run by Claude in the local build

| Check | Result | Evidence |
| --- | --- | --- |
| Build | Pass | No errors |
| First try showed old red colours | Found a problem | The app applies a theme from the config, and the browser held an old saved config with the red theme. Primary colour on the page stayed 354.44 71.3% 47.9% |
| After the fix, in the same browser with the old saved config | Pass | Primary colour became navy in light theme and coral in dark theme, while the saved config still held the old red |
| Light theme look | Pass (screenshot) | Navy headings and buttons, lilac panels, scarlet Reset Form, white ground |
| Dark theme look | Pass (screenshot) | Deep navy ground, coral buttons and card headers, scarlet Reset Form |
| Logo removed | Pass | Footer shows only the heart and 6510. No file with RedHawk in its name is in the built output |
| Text contrast checked with a tool | NOT DONE | Colours follow the design system tokens. Not measured. The disabled Commit button looks pale in both themes, which is how disabled buttons look |
| Home Screen icon, tab icon, offline cache | NOT TESTED | Icons not reviewed, see D25 |

## Step 2, Asaph's phone test in Chrome on an iPhone (2026-12-02), reported in chat

Asaph first tried a private Safari tab (new version showed, but a closed private tab forgets saved matches, so no repeat warning, as expected) and the normal Safari tab (still showed the old red version, finding F3). Asaph did not want to clear Safari's website data, so tested in Chrome on the iPhone instead, which had no old copy.

Result as reported: "It worked". Asaph did not itemise it. Not confirmed one by one: new colours and no logo, green Saved banner, caption on the picture, Save to Photos, repeat warning, count surviving a reopen. Claude asked for confirmation of each.

Safari normal tab: still serving the old copy. Not fixed, belongs to Milestone 3.

## Milestone 1B, step 3: automatic sending to the Sheet (2026-12-02), run by Claude in the local build

Tested against the real Sheet script from the browser pane, with a throwaway test passcode (not recorded here). Test rows use the event "TEST 3A", except two (see the end).

| Check | Result | Evidence |
| --- | --- | --- |
| Type check and build | Pass | No errors |
| Commit sends by itself | Pass | Through the real screens: match 920 went Waiting to Sent in about 3 seconds |
| No passcode saved | Pass | Match stays Waiting, passcode box appears |
| Wrong passcode | Pass | Box returns with "That passcode was not accepted", match stays Waiting, stored passcode removed |
| Right passcode | Pass | Waiting matches sent, box gone |
| Repeat of a match the Sheet has | Pass | Row shows "Already in the Sheet", nothing added |
| Replace button on that row | Pass | Correction record saved and sent, old Sheet row marked Replaced and kept |
| Bad record (scouter S9) | Pass | Marked Not accepted with the reason, not retried |
| No internet | Pass | Match stays Waiting with "No internet or no answer yet", nothing lost |
| Back online signal | Pass | Waiting match sent within 8 seconds of the online event |
| Retry timer | Pass | With no signal at all, the waiting match was sent by the 30 second timer |
| Reply lost after the Sheet saved the record | Pass | Retry answered "already saved", exactly one row in the Sheet |
| Tap a row to reopen its QR | Pass | QR picture with match and team caption, Save QR to Photos and Copy Data present |
| Records saved before sending existed | By design | No status, never sent (not tested on a phone) |
| Sheet contents | Pass | 17 test rows, 17 different record IDs, no duplicates |

Bugs found by testing and fixed before the commit:
1. A correction used the current event name, not the earlier record's, so the Sheet added it as a new row instead of replacing. Fixed in records.ts. One row from this (match 901, event FTC National) is still in the Sheet.
2. After one failed send, the "skip list" from that run was never cleared, so later runs found nothing to send. A phone that lost signal once would never have retried by itself. Fixed in send.ts and retested (a stuck record was sent, and a record that failed twice was sent when the internet came back).
3. The passcode box was a form inside the app's own form, which is not allowed, and saving reloaded the page. Replaced with a plain box and button.
4. The Replace button text was cut off. Shortened and allowed to wrap.

Not tested:
- Two phones sending at the same moment (the lock is in the script, not tried).
- A real phone, any phone browser, and Android.
- A very long list of matches (the list scrolls, tested with about 17).
- A request that hangs for 20 seconds (the time limit is in the code, not tried).
- Text size and tap size on a phone screen.

Test rows to delete from the Raw tab: every row (all are tests). Two use the event "FTC National": match 901 and match 920. Also delete the ProofTest tab. The throwaway test passcode is still set in the script and must be replaced before real scouting.

## Step 3 fix: send status and passcode box on the QR screen (2026-12-02), run by Claude in the local build

Why: Asaph tested on an iPhone (Safari and Chrome) and a laptop and saw no passcode prompt and no Sheet update. Two causes. First, the passcode box was only on the main screen, hidden behind the QR dialog that opens at Commit. Second, devices that had visited before were still showing an old cached copy (finding F3).

| # | Test | Result |
|---|------|--------|
| 1 | Clean phone state (no passcode saved), commit match 960, team 99960 | Pass. The QR screen shows "Saved on this phone", "Waiting to send to the Sheet" and the passcode box |
| 2 | Enter the test passcode and press Enter | Pass. The box goes, the banner changes to "Sent to the Sheet" on the same screen |
| 3 | Records saved before step 3 | Pass. Still labelled "Saved before sending existed" and not sent |

Not tested: real phones, and the other statuses on the QR screen (already in the Sheet, not accepted).

Extra test row for the Raw tab clean-up: match 960, team 99960.

## Update reliability (D28) (2026-12-02), run by Claude in the local build

| # | Test | Result |
|---|------|--------|
| 1 | Type check and build | Pass |
| 2 | Download list in the built service worker | Pass. 18 files, 949 KiB (was about 1,528 files) |
| 3 | Service worker waits for the reload button instead of taking over by itself | Pass in the built file (it only skips waiting on a SKIP_WAITING message) |
| 4 | Banner shows when a new version is ready, fits a 375 pixel wide phone, no sideways scroll | Pass (state set by hand from the console) |

Not tested (my browser pane cannot register a service worker): the real update flow. Asaph to test on a phone: open the app, wait for the next push, reopen, and the banner should appear within about a minute. Also not tested: tapping the button actually reloads into the new version.

## Step 3, Asaph's phone test after the QR-screen fix (2026-12-02), reported in chat

- "From my phone it works in a private tab." Not itemised: which steps (passcode box, Sent message, row in the Raw tab, repeat or replace, reopening the QR) were checked is not recorded.
- The Raw tab screenshots show a repeat sent as a correction adds a new row and marks the older one Replaced (as designed, see D27). Asaph expected an overwrite in place. Open question: keep (recommended) or overwrite.
- Not yet reported: laptop, normal (non-private) tab, banner test, wrong passcode, Android.

## Clean-up before real scouting (2026-12-03), reported by Asaph in chat

- Asaph reports the clean-up is done: test rows and the ProofTest tab removed from the Sheet, and the real passcode set by Asaph, who is keeping it private.
- Not reported, so not recorded as done: the final test (one record from a phone with the new passcode), scouter ID approval with Pymble IT, and the Android and iPhone list.

## Team list, steps A and B (2026-12-03), run by Claude in the local build

Step A (Apps Script reads the "List of teams" tab): function tested with a stand-in for the Sheet. Pass: sorted by number, blank, text, zero, too-big and repeated numbers skipped, names trimmed, a missing tab gives a clear error. Not yet run for real: Asaph must paste the new Code.gs and redeploy (docs/apps-script/step-teams-steps.md).

Step B (the app downloads and keeps the list), tested against a fake Sheet and a made-up passcode, nothing sent to the real Sheet:

| # | Test | Result |
|---|------|--------|
| 1 | No passcode saved | Pass. Nothing sent, the passcode box is asked for with a message |
| 2 | Good answer | Pass. List saved on the phone, sorted by number |
| 3 | No internet | Pass. Copy kept, message "Could not reach the Sheet yet" |
| 4 | Sheet answers with an empty list | Pass. Copy kept |
| 5 | Old script (not redeployed yet) | Pass. Copy kept, message shown |
| 6 | Tab missing in the Sheet | Pass. Copy kept, clear message |
| 7 | Next good answer | Pass. Message cleared |
| 8 | Wrong passcode | Pass. Passcode cleared, asks again, copy kept |
| 9 | Reload the page | Pass. List still there (kept in the phone's storage) |

Not tested: the real Sheet (needs Asaph's redeploy), a real phone, the dropdown (step C).

## Team dropdown, step C (2026-12-03), run by Claude in the local build

Tested in a browser with a fake Sheet (a stand-in answered, nothing went to the real Sheet) and a made-up passcode.

| # | Test | Result |
|---|------|--------|
| 1 | A phone holding the OLD saved form (typed team number, store version 4) opens the new app | Pass. It switches to the new form (dropdown), saved store version becomes 5, a backup of the old data is written, and all 19 saved matches are untouched (F4 fixed for this change) |
| 2 | No passcode saved | Pass. Passcode box at the top of the main screen with a message |
| 3 | Enter a passcode | Pass. The box goes away and the team list loads |
| 4 | Dropdown | Pass. Teams shown as number and name, sorted by number |
| 5 | Commit stays off until a team is chosen | Pass (Commit is greyed out with the team empty) |
| 6 | Pick a team, scouter, Commit | Pass. Record saved with team 18359 and config version thin-2, the QR shows MATCH 1 TEAM 18359, and the sent record carried team 18359 |
| 7 | No list on the phone | Pass. A typed number box shows with a message, so a scout is never stuck |

Not tested: the real Sheet and the redeployed script (waiting for Asaph), a real phone, a dropdown of 42 teams (tested with 3), and what a scout sees if the list loads while the dropdown is open.

Note found while testing: the form inputs start again from their defaults every time the app opens (match number back to 1, scouter empty). This was already so and is not caused by this change. Matches are saved at Commit, so nothing committed is lost.

## Milestone 4, Step A: full fields (local test, 2026-12-03)

| Check | Result |
| --- | --- |
| Type check and build | Pass. 18 files precached |
| Form shows all 21 fields in four sections | Pass |
| Commit a test match (team 18360, Red, Top, auto launched 2, missed 1, leave, intake bottom, comment) | Pass. Saved with config full-1, status waiting, 27 QR cells (21 fields plus 6 extra) |
| Old saved matches kept after the store version change | Pass. Count went from 20 to 21 and backups v4 and v5 exist |
| Every Sheet column has a matching value in what the app sends, in the same order as the form | Pass (checked by script) |

Not tested: sending to the real Sheet (needs the new Code.gs deployed and `setup` run), a real phone, Android.

## Milestone 4, Steps B and C: alliance colour and look (local test on a 375 px wide screen, 2026-12-03)

| Check | Result |
| --- | --- |
| Type check and build | Pass |
| Pick Red | Pass. Section bars, headings and buttons turn scarlet, Blue stays navy outline |
| Starting position before an alliance is chosen | Pass. Shows "Pick the alliance colour first" |
| Red positions | Pass. Top, Top left, Bottom left, Bottom right |
| Pick Bottom left, then Blue | Pass. Positions become Top, Top right, Bottom right, Bottom and the old choice is cleared |
| Selected buttons and ticks | Pass. Grey with a white tick |
| Commit a Blue match (team 18359, Top right, leave ticked, auto launched) | Pass. Saved with config full-2, values correct, backup v6 written, QR opens |
| Old saved matches kept after store version 7 | Pass |

Not tested: a real iPhone or Android phone, dark mode colours, sending the new version to the Sheet (the columns did not change since Step A).

## Starting position layout (local test, 375 px wide screen, 2026-12-03)

| Check | Result |
| --- | --- |
| Red grid | Pass. Top left, Top / Bottom left, Bottom right |
| Blue grid | Pass. Top, Top right / Bottom, Bottom right |
| Bottom right in the bottom right cell for both | Pass (measured button positions) |

Not tested: a real phone.

## Commit checks (local test, 2026-12-03)

| Check | Result |
| --- | --- |
| All required fields filled | Pass. Commit enabled |
| Auto Missed 1, Launched 0 | Pass. Commit blocked, message "In Auto, Missed is more than Launched" |
| Auto Launched raised to 1 | Pass. Message gone, Commit enabled |
| Teleop Missed because of defence 1, Missed 0 | Pass. Commit blocked, message shown |
| Build has no mockup folder | See commit notes |

Not tested: a real phone.

## Typed name and alliance-dependent FLOWER ticks (local test, 2026-12-03)

| Check | Result |
| --- | --- |
| Type check, build | Pass |
| Form order matches the Sheet script column order (22 fields) | Pass (checked by script) |
| No alliance chosen | Pass. No FLOWER tick shows |
| Red | Pass. Left and Top |
| Blue | Pass. Bottom and Right |
| Tick Red Top, then switch to Blue | Pass. Top was reset to false in the record |
| Name typed as "  Emma Lee  " | Pass. Saved as "Emma Lee" |
| Commit enabled with all required fields | Pass. 28 QR cells (22 fields plus 6) |

Not tested: sending to the Sheet with the new columns (needs the new Code.gs, redeploy and setup), a real phone.

## Teleop missed rule corrected (local test, 2026-12-03)

| Check | Result |
| --- | --- |
| Launched 4, Missed 1, Missed because of defence 3 (Asaph's screenshot case) | Pass. Commit enabled, no message |
| Same, defence raised to 4 (total 5 is more than 4) | Pass. Commit blocked, message shown |
| Defence lowered to 3 again | Pass. Message gone, Commit enabled |

Not tested: a real phone.

## Successful and failed launches (local test, 2026-12-03)

| Check | Result |
| --- | --- |
| Type check and build | Pass |
| Form order matches the Sheet script columns (22 fields), every column has a value in what the app sends | Pass (checked by script) |
| Labels | Pass. Successful launches, Failed launches (Auto and Teleop), Failed because of defence (Teleop) |
| Auto 2 successful and 1 failed, Teleop 3 successful, 1 failed, 4 failed because of defence | Pass. No message, Commit enabled, saved with the new field names and config full-5, 28 QR cells |

Not tested: sending to the Sheet with the new columns (needs the new Code.gs, redeploy and setup), a real phone.

## Coach page (local test with made-up data, 2026-12-03)

The Sheet script's new action was tested with made-up rows on my computer (17 checks, all passed): replaced rows left out, totals and best match, tick counts, last 3 comments, latest record, highest match, a date cell turned into text, a bad row skipped, no scouter field in the output, empty Sheet. The page was tested in a browser with made-up numbers, with no network and no real passcode.

| Check | Result |
| --- | --- |
| Opening #coach shows the coach page, no #coach shows the scouting form | Pass |
| Latest data line (match, team, received time, highest match, record count, loaded time) | Pass |
| Four quadrants, team list in the middle until a team is chosen | Pass |
| Picking a team shows its numbers. 6 successful and 2 failed in Auto gives 75%. 15 and 4 in Teleop gives 79% (defence left out) and 68% with 3 defence failures counted (2 matches case) | Pass |
| Tabs All, Auto, Teleop and End game, Fouls swap the view for every quadrant | Pass |
| Chosen teams and the tab remembered after a reload | Pass |
| Numbers kept after a reload with no passcode and no network | Pass |
| Copy loaded 12 minutes ago | Pass. Amber, shows "12 minutes ago" |

Not tested: the real Sheet (needs the new Code.gs pasted and a new version deployed), the team names list loading with real data, a real laptop screen, what a very large Raw tab does to speed.

## Coach page: compact tables and estimate bar (2026-12-03, made-up data, laptop size 1280x800, no real passcode)

| Check | Result |
| --- | --- |
| 11 maths checks on the estimate (node script: points per team, alliance sums, close, none, red, blue, no data, one match) | Pass |
| Bar showed red 25.5 against blue 38.3 (40% / 60%), "Blue is favoured", matching a hand calculation | Pass |
| Show more on Auto expands all quadrants together, Show less collapses | Pass |
| Tabs All, Auto, Teleop and End game, Fouls show the right tables | Pass |
| Clearing the red team gives "Pick at least one team with data on each side", 3 empty quadrants with pickers | Pass |
| No console errors. Type check and build pass | Pass |

Not tested: both sides with two teams each on screen, the real Sheet, a phone.

## Winner highlight (2026-12-03, made-up data, 1280x900)

| Check | Result |
| --- | --- |
| Team name no longer shown twice | Pass |
| Four teams: the better side's cells fill red or blue in Auto and Teleop rows (accuracy, launches, left the wall, parked) | Pass |
| Type check and build | Pass |

Not tested: lower-is-better rows in the browser (failed launches and fouls under Show more), one-sided picks, real Sheet.

## Field picture in the (i) pop-up (2026-12-03, phone size 375 wide, browser pane)

| Check | Result |
| --- | --- |
| Tap (i) on Starting position shows the text and the field picture, fitted to the width | Pass |
| Picture file is in the build (dist/field-map.png) and is in the offline cache list | Pass (listed). Airplane mode not tested on a phone |
| Type check and build | Pass |

Not tested: a real phone, airplane mode with the picture, the other fields still showing text only (not opened).

## Clear the form after the Sheet confirms (2026-12-03, browser pane at phone size, fake network, fake passcode, nothing sent to the real Sheet)

| Check | Result |
| --- | --- |
| No internet: Commit saves, dialog says NOT SENT YET, form stays filled | Pass |
| Clear anyway: match and team blank, scouter name kept, Commit locked | Pass |
| Three matches committed with no internet (1, 2, 3) all stay waiting | Pass |
| Internet back (online event): all three sent oldest first (1, 2, 3), none twice, form cleared by itself | Pass |
| Commit with internet: Sent, form cleared by itself | Pass |
| Commit with no internet, close dialog, start typing next match, internet returns: record is sent, form NOT wiped | Pass |
| Type check and build | Pass |

Not tested: a real phone, the real Sheet, a real airplane mode, a wrong passcode on a phone, the Sheet saying ignored or rejected (not run in this test).

## Pit scouting in the coach Auto view (2026-12-03)
Sheet script, node with a pretend Sheet and Drive: 61 pit checks pass (new 17: the coach view finds the Current record, the scouter name never appears in the reply, name and record id and team number left out, answers and comment present, picture counts and path labels listed with no picture data, the pit passcode is refused for the coach actions, an unscouted team says not found, a bad team is refused, path 1, path 2 and photo 1 come back exactly as saved, a missing picture and a bad kind are refused, a Drive file that is not a team picture is refused, and after a rescout only the new Current record is shown). 17 match stats checks still pass.
Browser pane, coach page in the Auto view, pretend script and fake passcode, nothing sent to the real Sheet: the pit block shows under the Auto numbers with Path 1, Path 2 and Photo 1 buttons, the path label, the three auto answers, and the picture loads when tapped; tapping Path 2 and Photo 1 loads each; a team with no pit record says so; Reload works. Type check and build pass.
Not tested: the real Sheet and Drive, a real laptop with real pictures, how large the pictures look on the coach's screen.

## Pit scouting tab on the coach page (2026-12-03)
Browser pane, coach page, pretend script and fake passcode, nothing sent to the real Sheet: the Pit scouting tab appears, the chosen team loads, the answers show in six groups with yes in green and an empty "other" description hidden, the comment shows, and the auto paths and robot photos are listed folded (no picture fetched). Opening Path 1 fetches only that picture and shows it with its label, minimising hides it, opening again does not fetch again. Type check and build pass. No script change.
Not tested: the real Sheet and Drive with real pictures, a laptop screen at real size with five pictures open.

## Green pit scouted teams in the coach list (2026-12-03)
Sheet script, node with a pretend Sheet: 64 pit checks pass (new: the stats reply carries pitScouted, lists each team with a Current pit record once, and has no scouter name). 17 match stats checks pass.
Browser pane, coach page, pretend script and fake passcode, nothing sent to the real Sheet: with two of three teams in pitScouted, the dropdown shows those two in green with "(scouted)" and the third plain, and the line says 2 of 3. Type check and build pass.
Not tested: the real Sheet, a long real team list.

## Defence tab on the coach page (2026-12-03)
Sheet script, node with pretend rows: 15 new defence checks pass (defence matches in order; opponents are the other alliance only; opponent averages leave out the defended match and ignore Replaced rows; an opponent with no other match has no average; summary counts and average changes worked out by hand; a team that never played defence gives an empty list; a bad team is refused; no scouter name). 64 pit checks and 17 match stats checks still pass.
Browser pane, coach page, pretend script and fake passcode, nothing sent to the real Sheet: the Defence tab lists only the two teams with Played Defence ticked, picking team 100 shows its two matches, the opponents table with usual and this-match numbers, the change (-4), the summary (auto -1, teleop -4, 1.5 lost to defence) and a note when no opponents were scouted. Type check and build pass.
Not tested: the real Sheet with real match data, an old script (the page shows an error asking for the new Code.gs).

## Ranking tab on the coach page (2026-12-03)
Browser pane, coach page, pretend stats for four teams and fake passcode, nothing sent to the real Sheet: opens sorted by Overall (100, 200, 400) with the one-match team greyed last and unranked; Fouls sorts both ways and shows 1.25 per match in red; Defence sorts and "played defence only" leaves one team; pit scouted filter leaves the one pit scouted team; setting the minimum to 1 ranks the greyed team and Overall puts it first; search "40" leaves team 400. Type check and build pass.
Not tested: the real Sheet with a full event of teams, a very long list on a phone (the table scrolls sideways).

## Points chart on the Ranking tab (2026-12-03)
Browser pane, pretend stats for four teams, fake passcode, nothing sent to the real Sheet: three bars for the three ranked teams (the one-match team is left off), in table order. Values match a hand calculation: team 100 auto 10.5, teleop 30, end game 2.5, total 43; team 200 8, 25, 5, total 38; team 400 3.7, 12.5, 0, total 16.2. The bar colours and legend show as blue, orange, green. Type check and build pass.
Not tested: a full event of teams (the chart scrolls sideways), real data.

## Shooting tiles on the coach page (2026-12-04)
Browser pane, coach page, pretend script and fake passcode, nothing sent to the real Sheet: in the Auto view the pit block shows a Shooting tiles button, and tapping it fetches only that picture and shows it; in the Pit scouting tab the heading says (3) and "Shoots from: A1, B3, E5", and the picture starts folded and opens on a click (it came from the cache, so it was not fetched twice). Type check and build pass. Script tests are listed in the pit-scouting test log.
Not tested: the real Sheet and Drive, a laptop screen at real size.

## Auto paths side by side (2026-12-04)
Browser pane, coach Pit scouting tab, pretend script with three paths and fake passcode: at 1024 pixels wide the paths sit two across, at 1440 three across. Show all paths opens all three and fetches each picture once (path 1, 2, 3), Minimise all folds them again. Type check and build pass. The pictures in this test were 1 pixel fakes, so the real picture size across three columns is not checked.
Not tested: real pictures on a real laptop screen.

## Starting position as a field tile (2026-12-04)
Sheet script, node: 11 new checks pass (20 outer tiles plus the 6 old words, the inner tiles B3 and E4 are not on offer, C1, F4, A6 and the old "Top left" are accepted, B3, G1, A7, empty and lower case c1 are refused). 74 pit checks, 17 match stats checks and 15 defence checks still pass.
Browser pane, match form, fake nothing sent: before an alliance is chosen it says to pick the alliance colour first; after Red there are 36 tiles, 16 of them greyed; tapping A1 chooses it, tapping the inner B3 changes nothing, tapping F6 moves the choice to F6 so exactly one tile is highlighted; the highlight is #B31217 for Red and turns #002F67 when the alliance is switched to Blue. Type check and build pass.
Not tested: Commit and the QR or send with a tile (the existing required check should block an empty tile), a real finger on an iPhone, the real Sheet.

## Preferred tile on the coach page (2026-12-04)
Sheet script, node: 80 pit checks pass including preferred tile saving, validation and the coach view. Type check and build pass. The coach page display was not opened in a browser with a fake pitView in this test.
Not tested: the real Sheet after redeploy.

## Shooting positions tab (2026-12-04)
Browser pane, pretend network and passcode, nothing sent to the real Sheet: the tab appears between All and Auto. With teams 1111 and 2222 picked, 1111 (tiles B3, C4, preferred C4) showed "Shoots from: B3, C4. Prefers: C4 (orange)" and its picture loaded by itself; 2222 (no tiles) said no shooting positions were marked. Type check and build pass.
Not tested: the real Sheet after redeploy, a real laptop screen layout of four pictures.

## Grey for ties (2026-12-04)
Node check of the comparison code: equal values give "tie", 5 against 3 launches gives red, an unknown row gives nothing. Type check passes. Not looked at in a browser.

## Start tiles by alliance (2026-12-04)
Browser pane, match form: Red enables A1 to A6, B1, C1, B6, C6 and nothing else, and tapping F3 does nothing while tapping A6 chooses it. Switching to Blue clears A6 and enables D1, E1, F1 to F6, D6, E6. F3 can then be chosen, and switching back to Red clears it. Type check and build pass. Not tested: the Sheet with an alliance and tile saved together.

## Practice matches (2026-12-04)
Sheet script, node with a pretend Sheet: 14 new checks pass. The Practice heading is added to an older Raw tab. A practice match 1 is saved next to a real match 1 for the same team and scouter, a repeat of either is ignored, stats leave practice out by default and include it when asked, and the Defence report keeps practice and real match 1 apart. The earlier stats, defence, start tile and pit tests still pass.
Browser pane: the form shows Practice match (No) under Match number. On the coach page the tick box is off at first, ticking it asks for stats with practice on and unticking asks without, and the choice is remembered. Type check and build pass.
Not tested: a real phone saving a practice record to the real Sheet, how the numbers look with real practice data.

## +4 button (2026-12-04)
Browser pane, match form: both Successful launches counters show +, then +4. In Auto, +4 twice then + gave 9; in Teleop, +4 once gave 4. The three buttons fit inside the card at the test width (1024 pixel window). Type check and build pass. Not tested: on a narrow phone screen (the row is three buttons wide plus the number).

## Taped start tiles disabled (2026-12-04)
Browser pane, match form: Red enables A1, B1, C1, A3, A4, A5, A6, B6, C6 and tapping A2 does nothing, A3 can be chosen. Blue enables D1, E1, F1, F2, F3, F4, D6, E6, F6, tapping F5 does nothing and F4 can be chosen. Type check and build pass.

## Drivetrains tab (2026-12-04)
Browser pane, pretend network and 14 fake teams, nothing sent to the real Sheet: Swerve showed 1:1, 5:1 (8 motors), 5:1 (4 motors), 19:1, then the team with no ratio last. Mecanum 1:1, 3.5:1, 12:1. Tank 5:1, 5.2:1, 19:1, then "20 to 1". Other showed its description. Each line had rank, team and name, ratio and motors. Type check and build pass.
Not tested: the real Sheet (how long 30 or more teams take to load), a real laptop screen.

## Drivetrains tab layout (2026-12-04)
Browser pane, fake teams: three boxes, Swerve top left, Tank below it and Mecanum on the right at twice the height (504 against 252 pixels). Two fake teams with Other or no drivetrain were left out and counted in the note. Type check and build pass.

## Drivetrain ratios converted to times (2026-12-05)
Node check of the new code: "Sat Dec 30 1899 19:01:00 GMT+1000 (...)" gives 19:1 (ranked 19), "...05:01:00" gives 5:1, "Sun Dec 31 1899 13:02:01 ..." gives 37:2:1 (not ranked), "Mon Jan 01 1900 02:00:00 ..." gives 50:0. Normal ratios (19:1, 5.2:1, 20 to 1, 1:1, 19) and text like "Gobilda 19.2:1" or "4;30" are unchanged. Type check passes. Not looked at in a browser, and not run against the real Sheet.

## Comments tab (2026-12-05)
Script, node: the stats test now expects all 4 comments kept (the old limit of 3 is 30), and all 17 stats checks pass. Browser pane, fake stats: the tab sits between Teleop and End game and Fouls. A team with three comments showed them in match order (Match 2 twice, then Match 7), and teams with none showed "No comments made". Type check and build pass.
Not tested: the real Sheet, a team with 30 or more comments.

## Auto intake counts (2026-12-06)
Script, node, pretend Sheet with 32 columns (as the real Raw tab is now): 18 new checks pass. Blue counts land in AG to AI, Red in AJ to AL, the other alliance is blank, an old-app record leaves all six blank, 6 empty columns are added at the right edge, a heading typed by hand is kept, a negative, text or over 50 count is refused and writes nothing, stats still read the wider rows, repeats still ignored. Older tests still pass (stats 17, defence 15, start 11, pit 80, practice 14), after adding the two new Sheet methods to their pretend Sheet.
Browser pane: Red shows Bottom garden, Left flower, Top flower; Blue shows Top garden, Right flower, Bottom. Blue record with counts 2, 0 and 3: the phone sent Blue 2, 0, 3 and Red empty, config full-11. Type check and build pass.
Not tested: the real Sheet and a Red record in the form (the Red path is the same code, tested in the script).

## Old intake ticks removed (2026-12-06)
Browser pane: Blue shows only Top garden, Right flower, Bottom counters. Red shows only Bottom garden, Left flower, Top flower. The four old ticks are gone. Type check and build pass. Not tested: the real Sheet.

## Tried to intake ticks (2026-12-06)
Script, node: 25 checks pass in the late-columns test (now 44 columns: 12 empty columns added to a 32 column tab, AM to AR headings filled, Blue and Red attempt values land in the right columns with the other alliance blank, a wrong value is refused, old-app records leave AM to AR blank). Older tests still pass (stats 17, defence 15, start 11, pit 80, practice 14).
Browser pane, Red: each tick sits under its counter. A Red record with the Left flower tick on sent Red attempts false, true, false and Blue empty, config full-13. Type check and build pass.
Not tested: the real Sheet. (In the browser test two very fast taps counted as one, because both ran before the page redrew. A person tapping is slower and earlier tests counted correctly.)

## Tick beside the counter (2026-12-06)
Browser pane at phone width (375 px): the Tried tick sits to the right of each counter inside the same card, nothing runs off the screen (tick right edge 326 px inside a card ending at 334 px), no sideways scrolling. Tapping Tried turns it on. Switching to Blue shows the Blue ticks all off, and switching back to Red shows the Red ticks all off (a tick does not carry over). Type check and build pass. Not tested: a real phone.

## Coach intake rows (2026-12-06)
Script, node: 7 new stats checks pass, all in a 4 match team where match 1 is an old style record: the old match is not counted in "seen", a count of 2 with no tick counts as tried, a tick with a count of 0 counts as tried, no tick and 0 is seen but not tried, a team with only old style data has seen 0 everywhere. Older tests pass (stats 17, defence 15, start 11, pit 80, practice 14) and the late column tests (25).
Browser pane, fake stats: team 111 listed only the three tried spots ("tried 1 of 2, took 3" and so on) and left out the spot with no tick and 0. A team with spots recorded but none tried showed "None tried". A team with no new data showed "No intake data yet". A team from an old script showed "Needs the new script". First attempt showed "Needs the new script" for everyone because the page's own check dropped the intake field; fixed in parseStats. Type check and build pass.
Not tested: the real Sheet.

## Pick a match (2026-12-06)
Ordering and schedule, node (bundled with esbuild): 10 checks pass. The schedule is matches 1 to 29 with four different teams each. The list holds exactly the matches with Kids, Pride, Bees or Rice: 3, 7, 12, 14, 16, 22 and 29. Better red goes top left and better blue top right. A better second blue team takes the top. A team with no data goes below. No stats gives schedule order. Equal teams keep schedule order.
Browser pane, fake stats: the list showed those 7 matches with the right team names. Picking match 14 put 18359 (top left, better red), 12993 (top right, better blue), 29550 (bottom left) and 18360 (bottom right). Clearing a team by hand reset the list to its placeholder. Type check and build pass.
Not tested: the real Sheet's stats, and matches added to the official schedule later.

## Schedule update to match 33 (2026-12-06)
Official qualification page re-read: 33 matches. Matches 1 to 29 identical to the copy in the app, 30 to 33 added. Ordering test re-run with 33 matches: all pass. Playoffs: the official site reported none yet. Type check and build pass.

## Schedule from the PDF, 63 matches (2026-12-06)
Copied from Asaph's saved PDF of the official page (7 pages). Checks that pass: 63 matches in order, four different teams in each, 42 teams, each team plays exactly 6 matches (63 x 4 = 252 = 42 x 6, which also guards against a mistyped team number), every match has a start time, each of Pymble Kids, Pymble Pride, Pymble Bees and Rice is in 6 listed matches (19 matches in the list), and the earlier ordering checks. Matches 1 to 33 are identical to the earlier copy. Type check and build pass. Not checked in the browser again: the picker only gained the start time in each label.

## Hide fouls in coach All tab (2026-12-06)
Browser pane, fake stats for teams 111 and 222: with "Show fouls" ticked each box had 3 tables (Auto, Teleop, Fouls). Unticking it left 2 tables, the grid became two columns, and hideFouls true was saved in the stored coach settings. Ticking it again brought the Fouls table back. Type check and build pass. Test storage cleared afterwards.

## Scouted matches in green (2026-12-06)
Code.gs test (vm): matchTeams lists each scouted team once per match and leaves out bad match numbers (stats test 18 checks, others unchanged and pass). Browser pane, fake stats: match 3 with all four robots scouted had a green background and "(scouted)"; match 7 with 2 robots said "(2 of 4 scouted)" with no colour; others unchanged. Type check and build pass. Not tested: the real Sheet (needs the new script).

## Last 3 matches in Ranking (2026-12-06)
Logic test (esbuild bundle, 7 checks): records entered in the order 9, 5, 1, 7, 2 give last 3 = matches 9, 7, 5 (not the last entered 2, 7, 1); sum, best, end park and comments only from those; a team with one match keeps it; old script data gives null. Code.gs test: perMatch has one entry per current record, replaced rows left out; all older script tests pass. Browser pane, fake stats for team 111: All matches showed 5 matches, 4.8 teleop launches, 12 overall pts; Last 3 showed 3 matches, 7 launches, 17.5 pts (9, 7 and 5). Type check and build pass. Not tested: the real Sheet (needs the new script).

## Last 1/2/3, ignore best/worst (2026-12-06)
Logic test (16 checks, esbuild bundle): records entered out of order 9, 5, 1, 7, 2 give last 3 = 5, 7, 9; last 2 = 7, 9; last 1 = 9; ignore best drops 9; ignore worst drops 1; both drop 9 and 1; last 3 with ignore best = 5, 7; last 3 with both = 7; last 1 drops nothing; a one-match team keeps it; two records of one match go together; old script gives null. Browser pane, fake stats for team 111 (launches per match 9, 5, 1, 7, 2): all 5 matches 4.8 launches; last 3 7; last 2 8; last 1 9; ignore best 3.8 (4 matches); ignore best and worst 4.7 (3 matches); last 3 with both 7 (1 match). All match hand sums. Type check and build pass. Not tested: the real Sheet.

## Team matches chart (2026-12-06)
Browser pane, fake stats (team 111 with matches 9, 5, 1, 7, 2 entered in that order, 1 auto launch and leave each, teleop launches equal to the match number): clicking 111 under its bar showed 5 bars in match order M1, M2, M5, M7, M9 with totals 8, 10.5, 18, 23, 28 (hand sums match). With Last 2 chosen, M1, M2 and M5 were faded and M7 and M9 full. Back to all teams restored the normal chart. Type check and build pass. Not tested: the real Sheet.

## Alliance pickers in the All tab (2026-12-06)
Browser pane, fake stats (14380 better than 23636, 26000 with data, 11146 none): the list showed 8 alliances in the form "Alliance 1: 26000 - Theseus, 11146 - Barker Redbacks". Red set to Alliance 2 put 14380 (better) on top and 23636 below in the left column. Blue set to Alliance 1 put 26000 on top and 11146 below in the right column, leaving the red column alone. Both lists then showed their alliance. Type check and build pass. Not tested: with the real Sheet's stats.

## Alliances tab (2026-12-06)
Browser pane, fake stats: Alliance 1 (26000: 4 auto and 5 teleop launches a match; 11146: 2 auto, 4 teleop, end park 2 of 2): Auto 10 from 26000 (11146's auto left out), Teleop 12.5 + 10 = 22.5, End game 5, Strength 37.5, which matches the hand sum. Alliance 3 (18359 and 11143): Auto 7.5 from 11143, Teleop 7.5, End game 2.5, Strength 17.5, correct. Alliances with no data show 0 and are listed in the red note, ordered by seed after the others. Ranked 1, 2, 3 by strength. Type check and build pass. Not tested: the real Sheet's stats.

## Matches counted on every coach tab (2026-12-06)
Browser pane, fake stats for team 111 (matches 9, 5, 1, 7, 2 entered in that order, teleop launches equal to the match number): in the All tab the team box said 5 matches with All, 3 with Last 3 and 1 with Last 1. With Last 3 the Teleop table showed average 7 and best 9 (matches 9, 7, 5). The Ranking tab used the same choice (3 matches, 7 launches) with only one control on the page. The bar is hidden on Pit scouting. The choice was saved in the stored coach settings and the note appeared. Logic tests unchanged and pass. Type check and build pass. Not tested: the real Sheet.
