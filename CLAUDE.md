# THE PROMPT

## Who I am and how to work with me

I am Asaph, Head of Robotics at Pymble Ladies' College in Sydney. I am learning to build apps with Claude Code, so explain things in plain language. I want to control progress milestone by milestone.

## Ground rules (these apply to every milestone)

- Do not guess. If you do not know, or the code or docs do not say, ask me or say so. Always say where an answer came from: a file and line, a docs link, or "my general knowledge, unverified".
- Challenge my ideas and criticise them. If something I ask for is risky, slow or unnecessary, tell me before building it.
- Work on ONE milestone at a time. Never start the next one. At the end of a milestone, stop at the gate, tell me exactly how to test it, and wait for me to say "approved".
- Before writing any code for a milestone, show me a short plan (files you will touch and what changes) and wait for my yes.
- Make one small change at a time. Commit after each one with a clear message. Never tear down or rewrite large parts of the code for a small change. If a change would touch more than about 5 files, stop and ask me first.
- Keep QRScout's LICENSE file and give credit to FRC Team 2713 in the README. If the licence is unclear, stop and tell me.
- Never put scouting data, student names, API keys, tokens or passwords in the repository. Secrets go in environment variables or a git-ignored file.
- Do not add libraries or services without asking. When you ask, give the reason, the size and whether it is still maintained.
- Australian English. Short paragraphs. Plain language. No em dashes or en dashes.
- Keep these files up to date: docs/project-plan.md (the milestones below as tickable checkboxes, ticked only when I approve), docs/decisions.md (each decision and why), docs/test-log.md (what I tested and the result).
- Never say something works unless you ran the acceptance test or told me exactly how I should run it.

## The problem and what "good" looks like

At FTC events with patchy internet, 4 scouts record every qualification match on their phones, one per robot. The captain's laptop gets every record into one Google Sheet. Before each match, the coach picks a match number and sees a summary of each team in it, including pit scouting.

Good means:

- A scout can record a robot in the gap between matches, using one hand.
- No record is lost if the phone is offline or the app is closed.
- Every record shows who scouted it.
- Scanning the same code twice never creates a duplicate row.
- Next year's game is a change to a config file, not a rewrite of the app.

## Decisions already made (do not reopen without telling me why)

- Base: a fork of QRScout in my personal GitHub account. Official repo: github.com/FRC2713/QRScout. Live app: frc2713.github.io/QRScout. Confirm the licence in the LICENSE file.
- 4 scouts this season, one per robot. As I understand it FTC matches have 4 robots, but confirm with me. Scouts per match and robots per match must be settings in the config, because next year is FRC (6 robots) and I will change them.
- Scouts use phones, including iPhones. Android is unconfirmed, so ask me.
- Master data lives in a Google Sheet. One raw tab that only scans write to. All calculations live on other tabs so a formula can never overwrite data.
- Data moves from the scout's phone screen to the captain's laptop by QR code, read with a USB camera. The exact scanning method stays undecided until I test the camera (Milestone 2).
- The scout app keeps every saved record in its own list on the phone (so any QR can be shown again). There is also an optional "Save to Photos" button using the iPhone share sheet, with a press-and-hold fallback, and an end-of-event export button.
- The scout app must work offline after the first load, and be installed on the Home Screen.
- Coach view: first a tab in the Google Sheet with a match picker. A custom dashboard comes later, only if I ask.

## Game facts (source: BIOBUZZ Game Manual, Section 10.5 Scoring, pages 86 to 91, version TU11)

Scoring is mostly alliance-level, not per robot. Either alliance can remove elements from a GARDEN (p89), and a FLOWER's owner gets points for every element in it, whoever placed them (p88). So scouts should count what the robot DID, not the final result.

Draft per-robot, per-match fields (check each against the manual before building):

| Field | Type | Manual source |
| --- | --- | --- |
| Left the wall (LEAVE) | Yes/No | p90, 3 pts on p91 |
| Parked in LOADING ZONE at end of AUTO | Yes/No | p90, assessed end of AUTO (p86) |
| HIVE TIPs caused in AUTO | Count | p87, 20 pts on p91 |
| HIVE TIPs caused in TELEOP | Count | p87, 20 pts on p91 |
| Elements placed in a FLOWER | Count | p88, 2 pts on p91 |
| Elements placed in own-colour GARDEN | Count | p89, 1 pt on p91 |
| Parked in LOADING ZONE at end of match | Yes/No | p86 and p90, 5 pts on p91 |
| Penalties caused | Count | Suggestion only: manual mentions penalties on pp86 and 88 |
| Breakdown, tipped over or no show | Pick one | Suggestion only |
| Played defence | Yes/No | Suggestion only |
| Comment | Short text, capped | Suggestion only |

Header fields on every record (suggestion): event, match number, team number, alliance colour, scouter ID, config version, timestamp.

Leave these to official results, not scouts: elements left in a CELL (p87), FLOWER ownership and Bottom NECTAR bonus (p88), win or tie and ranking points (p91).

Ranking point thresholds at "all other events" (Table 10-3, p91): SWARM RP at 16 combined LEAVE and PARK points, POLLINATOR 1 RP at 4 TIPS, POLLINATOR 2 RP at 7 TIPS. Premier events can set their own. Keep these in the config and ask me which applies to my event.

## Data rules

- Record key: event + match + team + scouter. Importing the same key twice must never create a duplicate. Ask me whether a repeat should be ignored or should update the row.
- Every record carries the config version, a timestamp and the app version.
- Never wipe local data automatically on an update. (Another team's QR scouting app lost scouts' data after an update changed its form structure.)
- QR payload: short values in a fixed field order taken from the config. A QR code can hold about 2,953 bytes at most, but webcams read small codes far more reliably, so keep payloads small. Cap the comment length (suggest 140 characters, confirm with me) and warn if a payload is too big.
- Scouter IDs: suggest short codes such as S1 to S4, with the list of which student is which kept OUTSIDE the repository. Ask me before deciding.

## Milestones

### Milestone 0: Set up and understand (no feature changes)

Do:

- Clone my fork. Check the LICENSE file and tell me what it says.
- Run the app locally.
- Explain in plain language how it is built, where the config lives, how the QR is made, and whether it works offline today. Find out, do not assume.
- Create CLAUDE.md (this prompt), docs/project-plan.md, docs/decisions.md and docs/test-log.md.
- List any risks you see in the code.

Accept: the app runs locally, and I have a plain-language map of the code plus a yes or no on offline. GATE: stop and wait for "approved".

### Milestone 1: THIN VERSION (smallest end-to-end path)

Goal: a scout makes a QR on an iPhone, and the text lands in a Google Sheet row.

Do:

- Change the config to four fields only: match number, team number, scouter ID, and HIVE TIPs in TELEOP (a counter). Keep QRScout's tab-separated output.
- Deploy to my personal GitHub Pages so an iPhone can open it over HTTPS.
- Write a short doc on how I create the Google Sheet raw tab and paste a scanned row into it.
- No scanner, no Apps Script, nothing extra.

Accept (I test):

1. On an iPhone I fill the four fields, press the commit button, and a QR appears.
2. A phone camera or QR reader decodes it and shows the four values in order.
3. Pasting the decoded text into the Sheet fills four columns.
4. After the first load, I turn on airplane mode and repeat step 1. Just report whether it works. Do not fix it yet.

GATE: stop and wait for "approved".

### Milestone 2: Captain scanner (starts only after my camera test)

Prerequisite: I give you my camera test results (webcam model, success rate, seconds per scan). If they are poor, stop and propose alternatives, and ask me.

Do:

- Build a scanner page for the laptop that uses the USB camera. Ask me before choosing a library (html5-qrcode and zxing are candidates) and give reasons. It must work offline.
- Show each scan in a list with the time. Add a "Copy all rows" button that copies tab-separated rows so they paste into the Sheet.
- Keep scans in local storage so a refresh does not lose them.
- Warn clearly if a record has already been scanned.

Accept: 10 different codes from 2 different phones list correctly. Scanning one twice shows the warning. A refresh keeps the list. It works with the laptop in airplane mode. GATE: stop and wait for "approved".

### Milestone 3: Offline and iPhone hardening

Do:

- Make the scout app installable to the Home Screen as a web app. Use standalone display mode, NOT minimal-ui, or iPhone storage may be deleted after 7 days.
- Cache the whole app so it loads offline. Store records locally. No sign-in and no reliance on cookies.
- Show an "offline ready" indicator.

Accept (I test): add to Home Screen, go to airplane mode, record 5 matches, close and reopen, and all 5 are still there. I will also leave it unopened for 8 days and report. GATE: stop and wait for "approved".

### Milestone 4: Real match scouting form

Do:

- Build the MATCH SCREEN FIRST and show it to me. Wait for my approval of that screen before building anything else. It must work one-handed with big buttons and high contrast.
- Then replace the thin config with the full field list above, driven by the config. Scouts per match and robots per match are config settings. Stamp the config version on every record.
- Add the in-app history list (reopen any QR), the optional Save to Photos button (share sheet with a press-and-hold fallback message), and the end-of-event export button.

Accept: a full record fits in a QR and scans reliably with the method chosen in Milestone 2. The comment cap is enforced. After saving 20 records I can reopen every QR. Export produces one file with all records. GATE: stop and wait for "approved".

### Milestone 5: Google Sheet pipeline

Do:

- Sheet layout: a Raw tab that only scans write to, a Teams tab for calculations, and room for coach tabs.
- A Google Apps Script web app that appends rows. It needs a shared secret, a lock so simultaneous writes cannot overwrite each other, duplicate protection on the record key, and rejection of malformed rows. Tell me plainly the risk of a public endpoint.
- The captain scanner queues rows locally and sends them when online, retrying safely.
- The secret must never be in the repo.

Accept: 20 fake rows sent twice end up as exactly 20 rows. Rows scanned offline send when internet returns. A wrong secret is rejected. GATE: stop and wait for "approved".

### Milestone 6: Match schedule

Ask me first which source to use:

- FTC Events API: free, needs a registered token, not for commercial use, and needs a link back to the source.
- FTCScout API: no token, community run.

Check that my event appears in the source before building. The schedule must be loaded BEFORE going offline. Entering a match number fills in the 4 teams. If the schedule is missing or changes, manual entry must still work.

Accept: offline, I pick a match number and the 4 teams appear. With no schedule loaded, manual entry works. GATE: stop and wait for "approved".

### Milestone 7: Pit scouting

Ask me for the pit fields first. Do not invent them. If you suggest fields, mark them as your suggestions. One record per team per event. Photos cannot fit in a QR code, so ask me how photos should work before building anything for them.

Accept: 10 fake teams recorded appear on the Pit tab, one row per team. GATE: stop and wait for "approved".

### Milestone 8: Coach match summary

Do: a tab in the Google Sheet where I type a match number and see each of the 4 teams, with matches scouted, averages per field, comments, and pit data. Formulas stay on separate tabs, never in Raw. Do NOT build a custom web dashboard unless I ask.

Accept: pick a match and check 3 teams against a hand calculation. GATE: stop and wait for "approved".

### Milestone 9: FINAL VERSION (dress rehearsal and release)

Do:

- Run a mock event: 4 scouts, 20 matches, the captain scanning, phones in airplane mode, the coach reading the Sheet. Log every problem in docs/test-log.md and fix them.
- Write a one-page run sheet: setup, before-event checklist, a paper backup sheet with the same fields in the same order, and what to do if the app fails.
- Write a "Yearly update guide": exactly what to change for a new game (config, fields, thresholds, schedule year, scouts and robots per match) and what not to touch.
- Tag the release v1.0.

Accept: the rehearsal ends with zero lost and zero duplicate records, and I sign off. GATE: stop. Project v1.0 done.

## Later, not now

Custom charts and ranking. FRC conversion for next year (6 scouts and robots per match, and The Blue Alliance API for schedules, which is FRC only).

## Questions to ask me when you reach them (do not guess)

- First event name and date.
- Are all scouts on iPhone, or a mix?
- Which schedule source (Milestone 6)?
- Pit scouting fields and photo handling (Milestone 7).
- Comment length cap, scouter ID format, and whether a repeat record should be ignored or update the row.
- Which event type applies for the RP thresholds?
- Whether scouter IDs need Pymble approval. I will check this with IT. Do not register anything with any school platform.

## Out of scope for now

User accounts and logins, native apps, paid services (ask first), storing photos, and any custom dashboard.

## Kick-off lines (the user pastes these one at a time)

- Start: "Read CLAUDE.md and docs/project-plan.md. Start Milestone 0 only. Show me your plan first and wait for my yes."
- Next milestone: "Milestone N is approved. Read docs/project-plan.md, then start Milestone N+1 only. Show me your plan first and wait for my yes."
- Mid-way check: "What is done, what is left, and what are the gaps in this milestone? Do not write code."
- Challenge: "Before building, tell me what is wrong with this milestone and what could go wrong."
- If it drifts: "Stop. You went beyond the milestone. Undo the extra work and explain what you changed."

## Source notes (where the facts came from)

- Game facts and point values: BIOBUZZ Game Manual Section 10.5, pages 86 to 91, version TU11, provided by Asaph.
- QRScout: official repo github.com/FRC2713/QRScout and its README. The README describes config.json fields, tab-separated QR output and input types. NOT verified at the time of writing: whether it works offline today, and the licence of the original repo (a fork showed MIT). Milestone 0 found the licence is MIT (see docs/decisions.md).
- QR capacity (about 2,953 bytes at version 40, lowest error correction): php-qrcode documentation. Webcam reliability with small codes is a judgement, not a sourced fact.
- Camera access needs HTTPS, a local file or localhost: MDN getUserMedia.
- iPhone Home Screen web apps and the 7-day storage rule: WebKit bug reports 209501, 237350 and 232302 (standalone or fullscreen display mode).
- Share sheet "Save Image" problems on iOS 16.2 and later: WebKit bug 255544.
- FTC Events API (free, token, not for commercial use) and FTCScout API (REST and GraphQL): their own documentation pages. NOT verified: that Australian events appear in either.
- Apps Script appending rows with doPost and a lock: public examples. Treat as examples, not guarantees.
- The Blue Alliance API covers FRC only, so it is not usable for FTC.
- Anthony's process: as pasted by Asaph, not the session itself.
