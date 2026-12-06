# Decisions

Each decision, why, and who made it.

## D1. Base the app on a fork of QRScout
Fork: github.com/Asaphfirst/QRScout, forked from github.com/FRC2713/QRScout. At 2026-12-02 the fork had 0 commits ahead or behind the official main branch (checked with git).
Decided by: Asaph (brief).

## D2. Licence is MIT, so forking and changing is allowed
The LICENSE file (LICENSE:1-21) is the MIT licence, "Copyright (c) 2022 The Open Alliance". The licence requires the copyright notice and permission text to stay with all copies, so the LICENSE file must not be deleted or edited.
Note for the README: the licence names "The Open Alliance", not FRC Team 2713. The brief asks for credit to FRC Team 2713. The upstream repo is owned by the FRC2713 organisation and its README links to Team 2713's site, so the README credit will name both. Asaph to confirm wording at Milestone 1.
Decided by: Asaph (brief), checked by Claude.

## D3. Project folder is outside OneDrive
Folder: C:\Users\AMrossBecker\Scouting\QRScout. OneDrive syncing node_modules and .git can slow the laptop and risk corrupting the git history, and it would put a personal GitHub project on school storage. Code is backed up by GitHub.
Decided by: Asaph, on Claude's recommendation.

## D4. Node.js LTS installed on the laptop
Needed to run and build the app. Installed through winget by Asaph. Versions seen: Node v26.14.0, npm 11.21.3.
Decided by: Asaph.

## D5. GitHub sign-in
GitHub CLI (gh) is signed in as Asaphfirst using a browser login, not a pasted token. Scopes granted: gist, read:org, repo, workflow.
Decided by: Asaph.

## D6. No data goes to anyone else: Statsig analytics removed
The upstream app sends usage analytics to Team 2713's Statsig account, using a key hardcoded in the deploy workflows. Asaph's rule: nothing goes to anyone else. Removed the three Statsig libraries, the start-up code in src/app.tsx, and the key from both workflows. Commit b4023150. Checked: no "statsig" text remains in the source or the built files.
Decided by: Asaph.

## D7. Saved data must never be wiped by an update
Found in the installed zustand 4.5.7 (middleware.mjs lines 498 to 515): if the stored version differs and there is no migrate function, saved data is discarded. Added a migrate function in src/store/store.ts that keeps the data and first writes a backup under `qrScout.backup.v<old version>`. Commit e9dfd1f0. Tested with a control: old code lost a planted custom config and made no backup; new code kept it and backed it up.
Limits, found while testing:
- Typed form values were never really saved. Each input resets to its default on page load (see StringInput.tsx lines 40 to 42). This is how the upstream app already behaved. The saved-records list in Milestone 4 must be built to survive reloads and must follow rule D7.
- A saved config in the browser overrides a newly deployed config. A phone that has already run an older version keeps showing the older form until "Reset to default config" is used. Needs a plan before Milestone 1 is deployed to phones.
Decided by: Asaph.

## D8. FRC-only features removed for this FTC version
Nothing from The Blue Alliance (FRC only) is used. Removed the TBA fetcher, event picker, the two TBA input types and their types, the match data in the store, the TBA parts of README and CONTRIBUTING, `.env.example`, and the TBA key in the deploy workflow. The two TBA fields in config/2026 became plain number fields (match number keeps "increment" on reset, team number keeps "preserve"). Schema files regenerated with `npm run schema`, then copied by hand because the script's `cp` step does not exist on Windows. Commit 8287668a. This may come back for FRC later (see "Later, not now" in CLAUDE.md), and the commit can be reverted or mined for that.
The old FRC game configs for 2022 to 2025 are left in the config folder: unused and harmless, and leaving them keeps future upstream updates simple.
Decided by: Asaph.

## D9. A match is 4 robots with 4 scouts
Confirmed by Asaph on 2026-12-02. Must still be a setting in the config, because next year is FRC (6 robots).
Decided by: Asaph.

## D10. App icon on the iPhone Home Screen: later
The icon link points to a file that does not exist (index.html line 27). Asaph chose to add one later. Revisit in Milestone 3.
Decided by: Asaph.

## D11. Edit Config screen: not changed
Claude suspected the code editor on the Edit Config screen loads its files from a public CDN (unverified). Asaph decided not to investigate or change it now. Scouts do not need that screen. If the "nothing goes to anyone else" rule is ever audited, check this first.
Decided by: Asaph.

## D12. Milestone 1 thin config
File: config/ftc/config.json (the app loads it from src/store/store.ts line 3). Four fields in this order: Match Number (number, goes up by one on reset), Team Number (number, 0 means not entered, clears on reset), Scouter ID (dropdown S1 to S4), HIVE TIPs in TELEOP (counter from 0). Tab-separated output. Team number 6510 is in the config and shows in the footer.
Scouter ID is asked once and kept when the form is reset, but forgotten when the app is closed or reloaded. Asaph asked for exactly this. It needs no new code, because a dropdown set to "preserve" behaves this way (SelectInput.tsx lines 40 to 42, and inputs reset to their default on page load, see D7). If the phone is only put in the background, the app is not closed, so the scouter ID stays.
The QR title reads the field code `teamNumber` (QRModal.tsx), so field codes in later configs must keep `teamNumber` and `matchNumber`.
Known gap: a team number of 0 still lets Commit work, because 0 counts as filled in. Fix with real validation in Milestone 4.
Known gap for Milestone 4: after Commit, the scout must tap Reset Form and then Yes to start the next record. That is extra taps for a one-handed match screen.
Decided by: Asaph (fields, 6510, dropdown, remember rule). The file layout is Claude's choice.

## D13. Scouts use a mix of iPhone and Android
Said by Asaph on 2026-12-02. Milestone 1 is tested on iPhone only. Android needs its own test of the QR scan, the Home Screen install and offline use (Milestones 1 to 3). The iPhone 7 day storage rule applies to iPhone only. Android devices still need to be listed once Asaph knows them.
Decided by: Asaph.

## D14. README credit to Team 2713 and The Open Alliance: removed from the plan
Claude proposed adding a credit paragraph to the README. Asaph answered "remove it" (the question was about the credit wording). Not added. Two things to note:
- The MIT licence only requires that the copyright notice and permission text stay with copies. The LICENSE file is kept, so the licence is still met (checked in D2).
- CLAUDE.md still says "give credit to FRC Team 2713 in the README". Asaph's newer answer wins, so no README credit is added. CLAUDE.md is left as written, because it is Asaph's own brief; Asaph can edit that line if wanted.
- Confirmed by Asaph on 2026-12-02: "remove it" meant the README credit only. The RedHawk Robotics logo, the heart and 6510 stay in the footer (Footer.tsx lines 10 to 20).
Decided by: Asaph.

## D15. Where the app lives, and how it deploys
Address: https://asaphfirst.github.io/QRScout/ (public, HTTPS enforced). On 2026-12-02, with Asaph's OK, Claude enabled GitHub Actions on the fork and turned on Pages with "GitHub Actions" as the source. Every push to `main` runs the deploy workflow and republishes the site, so only push when it is meant to go live. The deploy shows a harmless warning that some GitHub Actions steps use an older runtime.
Only the app code is public. No scouting data, names or keys are in the repository.
Decided by: Asaph (approved), set up by Claude.

## D16. The master Sheet was created in Asaph's school Google account
On 2026-12-02 Claude created "FTC Scouting 2026" through the Google Drive connector: one tab named `Raw`, headings in A1 to D1, no data. The owner is Asaph's Pymble Google account, not a personal one. It is private by default and was not shared with anyone. The link is not stored in this repository.
The connector can create files but not edit them (no Google Sheets editor connector in this chat), so later changes to the Sheet are done by Asaph, or need that connector turned on.
Open question: whether scouting data should live in a school account. Scouter IDs are S1 to S4, with no student names, but Asaph is checking with IT about scouter IDs and should include this.
Decided by: Asaph asked for the Sheet. Account choice was not discussed.

## D17. Phones send records to the Sheet over the internet (new milestone 1B)
Asked for by Asaph on 2026-12-02: records go to the Sheet over the internet, the QR code stays as a backup, and the captain's scanner comes later using the same Sheet entry point.
Agreed order: finish Milestone 1 first, then Milestone 1B, then the captain scanner (Milestone 2, which still needs Asaph's camera test).
How it works, agreed by Asaph:
- Commit saves the record on the phone. The scout cannot close that screen without the match being saved. A separate Send button sends it. (Claude's reading of "don't allow them to close it without saving the match". Asaph to correct if it meant something else.)
- Unsent records wait on the phone and are retried when there is internet.
Why Apps Script: a web page cannot write into a Google Sheet on its own, so something must sit in between. Apps Script is Google's own tool inside the Sheet, so no third party sees the data, and it can check a passcode, stop duplicates and reject bad rows. A Google Form was rejected as the main route (no duplicate or passcode checks, anyone with the link can add rows). A third-party service was rejected because of the "nothing goes to anyone else" rule (D6). Direct Sheets access from each phone was rejected (every phone would need a Google login).
Risks recorded: the app is public, so a password inside it would not be secret (so a team passcode is typed once per phone and never stored in the repository). The school Google account may block an Apps Script web address (to be tested first with one fake row). Confirmation from Google may not be readable by the browser (general knowledge, unverified), so every record needs a unique ID and the phone retries until sure. The Sheets editor connector is not available in this chat, so Asaph pastes and deploys the script by hand with Claude's steps.
Decided by: Asaph.

## D21. Milestone 1B plan approved on 2026-12-02
Asaph answered: (1) the Save and Send behaviour is as described: the Commit screen has Save and Send, Send saves first, and the screen cannot be closed without saving. (2) The script address may go in the public config, and the passcode stays out of the repository. (3) A scout marks a correction with a "this replaces an earlier record" switch on the Commit screen. (4) The event is "FTC National" (the date is 5 and 6 December). (6) The plan is approved, including more than 5 files in total across separate commits.
Asaph asked for step 0 (the Apps Script deploy) to be explained again before agreeing to do it. The files for it are in docs/apps-script/.
Decided by: Asaph.

## F1. Finding to fix in Milestone 3: the offline download is about 1,500 files
The build precaches 1527 files (1.7 MB), mostly tiny icon files that the app loads on demand (DynamicIcon). On the live site the service worker downloaded about 4 files a second, so "offline ready" takes minutes, and the app is not offline-capable until it finishes. On slow venue Wi-Fi it could take much longer, and an interrupted install may start again. The two font files are also not in the cache list. Candidate fixes: cache only the icons the config uses, or the fonts and main files only. Not fixed now, because the Milestone 1 brief says to report offline behaviour only.
Update after Asaph's iPhone test: reloading the page offline fails, so the offline install is not completing in practice. In Claude's check no service worker was active, and the cache stopped at 1237 of 1529 files, with the missing ones all downloadable. So this is no longer just "slow": it is not working. Must be fixed in Milestone 3, and any later milestone that depends on offline use should not assume the app works offline until then.
Confirmed by Asaph later on 2026-12-02: the phone was left online on the page for more than 10 minutes before going offline, and the reload still failed with a "no internet access" page. So waiting longer is not the answer, and the cause is in how the app installs for offline use, not in the wait. The exact cause is still not known and is to be found in Milestone 3 by testing on the phone. Do not assume the install finishes with more time.
Requirement for Milestone 3, from Asaph on 2026-12-02: the venue internet may be patchy, so waiting 10 minutes for the offline download is too risky and is not acceptable. The app must become usable offline within seconds of the first load. Design direction (Claude's, to be planned in Milestone 3): cache only the few files the form needs first, so "offline ready" comes quickly, and show a clear "offline ready" sign only when it is true. Anything bigger or optional must never block that, and a dropped connection must not undo what was already saved. The "offline ready" indicator in the Milestone 3 brief must reflect the real state.
Source: Claude's measurements on the live site, and Asaph's iPhone report, see docs/test-log.md.

## D18. First event
Asaph said the first event is "FTC National" and that it runs on 5 and 6 December 2026 (a Saturday and Sunday). The exact event name as it should appear in records is still needed.
Today is 2026-12-02, so the event is 3 days away. See D20.
Decided by: Asaph.

## D19. Repeat records are ignored, unless the scout marks it as a correction
Asaph's rule on 2026-12-02: if the same record (same event, match, team and scouter) arrives twice, the repeat is ignored, unless they need to overwrite it. So there must be a deliberate way to overwrite, for example a "this is a correction" action. How that works, and who may use it, is still to be designed.
Decided by: Asaph.

## D20. The plan does not change because of the event date
On 2026-12-02 Claude pointed out the event is 3 days away and suggested a smaller event-ready path first. Asaph decided against it: the milestone order stays as written (finish Milestone 1, then 1B, then the rest in order), and the date does not change it. Whatever is not finished and approved by the event will not be in use at the event. Claude does not reorder or cut milestones to meet the date unless Asaph asks.
Decided by: Asaph.

## Open questions (not decided yet)
- The exact event name for records (the date is 5 and 6 December 2026).
- How a scout marks a record as a correction that overwrites an earlier one (D19).
- First event name and date.
- Which Android phones will scouts use (D13)?
- Which event type applies for the ranking point thresholds?
- Do scouter IDs need Pymble approval (Asaph is checking with IT)?
- How a changed config reaches phones that already have the app (see D7).

## D22. Commit saves the record on the phone straight away (Milestone 1B, step 2)

Asaph asked for a screen that cannot be closed until the match is saved. Decision (approved 2026-12-02): save at the moment Commit is pressed, before the QR screen appears. Then closing the screen can never lose anything, and there is no Save button to forget. After saving, the app reads the phone's storage back. If the phone refused the write, a red NOT SAVED warning shows and the QR and Copy Data stay available as backups. The list is stored under its own name (qrScout.records) with the same never-wipe protection as D7.

If the same event, match, team and scouter is already saved on the phone, Commit asks first: "Replace the earlier record" (saved as a correction) or "Do not save, go back". This is the one case where the screen closes without saving, because the scout chose it.

## D23. Save QR to Photos is a button that opens the share sheet

Asaph asked for the QR picture to be saved in the phone's Photos when the data is saved. A web page cannot write to Photos silently (general knowledge, unverified for each phone). So: a "Save QR to Photos" button on the QR screen opens the phone's share sheet (Web Share with a PNG file) and the scout taps Save Image. If the phone does not offer file sharing, the screen says to press and hold the QR picture. The QR is drawn as a normal picture so press and hold works. Known risk from CLAUDE.md sources: iOS 16.2 and later has had share sheet "Save Image" problems (WebKit bug 255544). Not yet tested on a real phone.

## D24. Event, config version and app version are constants for now

They live in src/store/records.ts (EVENT_NAME "FTC National", CONFIG_VERSION "thin-1", app version from package.json). Reason: putting them in the config would mean changing the config format and schema files, which is more than this step needs. Change EVENT_NAME for another competition. Change CONFIG_VERSION whenever the form fields change. Revisit in Milestone 4 when the config grows.

## F2. Existing QRScout behaviour: the page crashes if the phone blocks all storage writes

Found while testing step 2. If every localStorage write fails, changing any form field throws and the page goes blank (the form's own saved settings throw). Not caused by step 2 and not fixed. Blocking only the records list is handled (D22). Real cases are rare (storage completely full). Look at it in Milestone 3.

## Note for step 3: field code mapping

The form's field for TIPs has the code hiveTipsTeleop, but the Apps Script expects hiveTips. Step 3 maps the names when sending. The QR order already matches the Raw tab columns.

## F3. A phone that already ran the app keeps showing the OLD version after an update

Found 2026-12-02 after pushing step 2. The live server serves the new code, but a browser that already has the app's offline copy keeps showing the old page. In the browser pane, after a reload, the old version was still active and the new copy was still installing (about 1,500 files). So an update only appears after the new copy has finished installing and the app has been fully closed and reopened. On a phone with patchy internet this could take a long time. This is the same cause as F1 and the fix belongs in Milestone 3 (small first download, and a clear "new version ready, tap to update" message). For testing now: a Private Browsing tab skips the old copy.

## D25. Pymble Ladies' College colours, Red Hawk logo removed (2026-12-02, requested by Asaph)

Colours come from the Pymble design system tokens (navy #002F67 main, coral #FD605B accent used for the focus ring, scarlet #B31217 for Reset Form and warnings, ink #2B3A52 for text, lilac #EEEEFF and #F7F7FB for pale panels). All flat colours, no gradients. The dark theme uses deep navy grounds with coral as the button colour, because navy buttons would vanish on a navy ground. The Home Screen colours in public/manifest.json were changed to match (theme navy, background white).

The colours are set in two places that must stay in step: src/index.css (used before the app loads) and the default theme in src/components/inputs/BaseInputProps.ts (applied by the app).

The app now ignores the theme saved inside a phone's saved config and always uses the theme shipped with the app (bundledTheme in src/store/store.ts). Reason: tested in a browser that had the old saved config, which kept the red theme even after the new colours were built. Without this change, every phone that had already run the app would keep the old colours. Side effect: a theme typed into Edit Config no longer takes effect.

The Red Hawk Robotics logo is removed from the footer, and its file and component are deleted. This replaces the part of D14 that said the footer logo stays. The footer still shows a heart and the team number 6510.

Not changed, for Asaph to decide: the headings use the "SF Sports Night" font, which is the Red Hawk team's font. The Pymble fonts (Libre Caslon Text and Inter) are loaded from Google Fonts in the design system. That would make the app contact an outside server and might not work offline, so it was not done. The Home Screen and tab icons (public/favicon files and the icons folder) were not checked or changed. No Pymble logo was added: only the colours were requested.

Scope note: the Pymble design system skill says tools that store data should use the Pymble app kit (pymble-coders, cc-ui). This app is Asaph's personal fork on his own GitHub account, and only the colour values were borrowed. It does not use the Pymble kit, sign-in or data gateway.

## F4. A phone's saved config also blocks any config change (more than colours)

The theme finding above is one case of a wider problem. A phone that has already run the app keeps its saved config (D7) and ignores a newer one, so new or changed form fields in Milestone 4 would also not appear on phones that ran an older version. Milestone 4 needs a config version check: when the app's config version differs from the saved one, replace the saved config, and keep the saved records list untouched.

## D26. Send happens automatically after Commit once there is internet (2026-12-02)

Asaph chose automatic sending. Claude had recommended a tap on a Send button, because automatic sending can hide failures when the signal is patchy. So the design keeps failures visible: a saved matches list shows Sent, Waiting or Not accepted for every record, and a Send now button retries on demand. The QR code stays as the backup.

## D27. How sending works on the phone (Milestone 1B, step 3)

- Commit saves first (D22), then sends in the background. Nothing is ever deleted from the phone's list.
- Only records with status "waiting" are sent. Records saved before sending existed have no status and are never sent.
- The Sheet's answers: ok means Sent. A repeat of a match the Sheet has means "Already in the Sheet", with a button that sends a correction. A bad record means Not accepted, never retried. No internet, a busy Sheet or a Sheet-side problem means the record stays Waiting.
- Sending is tried after Commit, when the phone reports it is back online, when the app returns to the front, when the app opens, and every 30 seconds while anything is waiting. Send now does the same on demand.
- The passcode is typed once per phone and kept in that phone's storage under qrScout.passcode. It is not in the code. The Apps Script address is in the code (src/store/send.ts). It is not a secret, the passcode protects the Sheet.
- Risk accepted: anyone who finds the address can still send junk requests, but cannot add rows without the passcode.
- The passcode sits in plain text in the phone's storage. Anyone with the unlocked phone and the browser tools could read it. Fine for this use, but change it after the event.

## D28. Update reliability brought forward from Milestone 3 (Asaph's decision, 2026-12-02)

- Why: finding F3. Every push left phones on the old version, which blocked testing and would hit every scout.
- Cause (from vite.config.ts and the built sw.js): the app listed about 1,528 files to download before an update could finish, because every icon is its own file. Nothing checked for updates after the page opened, and nothing told the scout.
- Change 1: the up-front download is now 18 files (about 950 KiB), the app itself. The icon files are no longer downloaded up front. Only the optional action tracker input loads them, and our form does not use it.
- Change 2: the app checks for a new version every 60 seconds and whenever it returns to the front.
- Change 3: when a new version is downloaded, a banner says "A new version is ready" with a Tap to reload button. It never reloads by itself, so a scout is never cut off mid form. Saved matches are not touched by a reload.
- Not changed: the offline-on-first-load work, install to Home Screen checks and the 8-day test stay in Milestone 3.
- Still true: a device that already holds the OLD copy cannot get this banner until it loads this version once (incognito or clear site data). After that, updates should arrive by themselves.

## D29. Keep the add-a-row, mark-old-as-Replaced behaviour for corrections (Asaph's decision, 2026-12-02)

- Asaph saw that a correction adds a new row instead of overwriting, and chose to keep it. Reason: nothing is ever deleted, and the later summary tabs count only rows marked Current.
- Possible later addition: a filter on the Raw tab that hides Replaced rows.

## D30. Match screen design mock-up published beside the app (Asaph's request, 2026-12-03)

- The mock-up (public/mockup/index.html) is plain HTML with no app code, no data and no names. It is served at /QRScout/mockup/ on the same GitHub Pages site so Asaph can share it with a student for feedback. Anyone with the link can open it.
- vite.config.ts keeps it out of the offline cache and stops the app's own page replacing it on phones that have the service worker.
- Design agreed so far (not built yet): sections Match, Auto, Teleop, End game. Alliance colour changes the app colour (Red = scarlet #B31217, Blue = navy #002F67). Starting position choices depend on the alliance, from the scouting team's view. Selections are dark grey with a tick. Launched is every launch and Missed is the launches that missed (accuracy worked out in the Sheet). Fouls are counters. FLOWER and GARDEN placement are left out for now, a reminder to review once the app is final.
- Open: Blue's "Bottom" (maybe "Bottom left"), breakdown pick and comment box, and a check that refuses Commit when missed is higher than launched.
- Remove public/mockup once the real screen is built.

## D31. Team dropdown fed by the master Sheet (Asaph's decision, 2026-12-03)

- The Team field is a dropdown. The teams come from the "List of teams" tab of the master Sheet (team number in column A, name in column B, no heading). To take a team out, Asaph deletes its row.
- The Apps Script has a new job, "teams", behind the same passcode as sending. It only reads the tab. The phone downloads the list when the app opens, when it comes back online, when it returns to the front, and every 5 minutes. It keeps the last good copy, so the dropdown works offline.
- Passcode first: a phone with no passcode shows the passcode box at the top of the main screen, because it cannot download the list without it.
- Typed fallback: if a phone has never loaded the list, a typed team number box shows instead so a scout is never stuck. Once the list is there, only listed teams can be picked.
- The saved value is just the team number, so the Sheet columns are unchanged. The Team field now starts empty (it used to start at 0), so Commit stays off until a team is chosen.
- Config version is now thin-2. Store version is 5. A phone with an older saved form now switches to the new form on update, and a backup of its old saved data is written first (this fixes finding F4 for this change). To change the form again: change config/ftc/config.json, CONFIG_VERSION in records.ts, and raise the store version in store.ts.
- Risks: a phone that stays offline keeps the old list until it reconnects. The tab must keep the name "List of teams". The first load needs internet and the passcode.
- Asaph still has to paste the new Code.gs into Apps Script and redeploy (docs/apps-script/step-teams-steps.md). Until then phones show the typed fallback.

## D32. Comment box at the end of the match form (student feedback, Asaph's request, 2026-12-03)

- Added to the design mock-up after a student's feedback: an optional comment box at the end, shown with a counter. The 140 character limit is my suggestion and Asaph has not confirmed it.
- Not built in the real app yet. It belongs with the full match form (Milestone 4). A comment must be stored safely: a QR code has a size limit, and the Sheet must treat it as text, not a formula (the script already does that for text).

## D33. Full match form, Step A: fields only (Asaph approved the mock-up and the plan, 2026-12-03)

- The thin 4-field form is replaced by the 21 fields from the approved mock-up, using the buttons the app already had (counter, tick switch, select, text). The look of the mock-up (alliance colours, ticks, grey selections) comes in Steps B and C.
- Starting position is a plain list of all six positions for now. Step B makes it follow the alliance. Defaults I used for open questions, not yet confirmed by Asaph: Blue's "Bottom" stays as written, no breakdown pick, Commit blocked when missed is more than launched (Step D), comment limit 140 characters.
- Config version is now full-1 and the store version is 6. The migration keeps saved matches and writes a backup first (D28 rules unchanged).
- A tab in a comment is turned into a space, because a tab separates the QR cells.
- Apps Script: 21 form columns plus the existing ones (27 in all), and a new optional text type for the comment. Yes or no fields are sent as true or false and shown as yes or no in the Sheet.

## D34. Full match form, Steps B and C: alliance colour and the mock-up look (Asaph approved building them together, 2026-12-03)

- Choosing Red or Blue sets a page attribute (data-alliance). index.css then replaces the main colour with Pymble scarlet (#B31217) or navy (#002F67). The colour rules use !important because the theme writes its colours directly onto the page and would otherwise win.
- Scouter, alliance and starting position are now a new input type, "button-select": big buttons, one chosen, shown grey (#4A4A4A) with a white tick. Starting position lists Red: Top, Top left, Bottom left, Bottom right; Blue: Top, Top right, Bottom right, Bottom. When the alliance changes, a starting position that is no longer on offer is cleared, so Commit is blocked until a new one is chosen.
- Tick fields (switch before) are now big tick buttons that show Yes or No, grey with a tick when on. Counters have big minus and plus buttons.
- The form is one column, at most about 28 rem wide, on every screen, because scouts use phones. This is my choice, not Asaph's. It makes a laptop show a narrow column.
- Config version full-2, store version 7 (saved matches kept, backup v6 written).
- Not done yet (Step D): the Commit checks (missed more than launched), and removing the mock-up page.

## D35. Starting position buttons laid out by position (Asaph request, 2026-12-03)

- The four buttons fill a two by two grid in list order, so the list order is the layout. Red: Top left, Top / Bottom left, Bottom right. Blue: Top, Top right / Bottom, Bottom right. Left names sit on the left, right names on the right, bottom names at the bottom, and Bottom right is always the bottom right button.
- This is my reading of "keep the bottom right at the bottom right". A two by two grid cannot show a true field diagram, so Top (Red) and Top (Blue) sit in the top row beside their neighbour. Asaph can correct it.
- Stored values did not change, so the config version stays full-2. Store version raised to 8 so phones pick up the new order.

## D36. Commit checks and mock-up removed (Asaph, 2026-12-03)

- Commit is blocked, with a red message, when Missed is more than Launched in Auto or in Teleop, or when Missed because of defence is more than Missed. Asaph said "go ahead" to my proposed defaults. The rules are in CommitAndResetSection.tsx and use the field codes autoMissed, autoLaunched, teleMissed, teleLaunched and teleMissedDefence, so renaming those codes in the config would need the rules updated too.
- The comment limit stays at 140 characters (set in the config and the Sheet script).
- Breakdown pick (working, broke down, tipped over, no-show) was NOT added. The comment box covers it.
- The mock-up page (public/mockup) is removed, as planned in D30. The link https://asaphfirst.github.io/QRScout/mockup/ stops working once this is pushed.
- Asaph chose to leave FLOWER and GARDEN placement as it is for now.
- Not built, noted for Asaph: an end-of-event export button (one file with all records). Each match has a Copy Data button and the Sheet holds the sent records. Asaph approved Milestone 4 on 2026-12-03 before this was raised, so the plan keeps it as a later item.

## D37. Typed scouter name, and FLOWER ticks that follow the alliance (Asaph, 2026-12-03)

- Scouter is now a typed name (one line box, up to 30 characters, spaces trimmed from both ends), replacing the S1 to S4 buttons. Asaph chose not to remember the name on the phone, so a scout types it again after the app is reopened. It stays filled between matches in the same session. The Sheet column is now called "Scouter Name".
- Privacy note given to Asaph: typed names put student names into the Sheet and onto phones. Until now the S1 to S4 codes kept names out. The open item about checking scouter IDs with Pymble IT still applies. Different spellings of one name count as different scouters in the duplicate check.
- Intake from FLOWER now depends on the alliance. Red shows Left and Top. Blue shows Bottom and Right. Nothing shows until an alliance is chosen. A hidden option is reset to off, so a tick cannot stay behind when the alliance changes. New config property: showWhenAlliance.
- New column: Auto Intake Top, after Auto Intake Left. Config version full-3 and store version 9. The Sheet needs the new Code.gs and `setup` run again, with no data rows in Raw (Asaph cleared them).
- Picture and file names: the QR picture file name replaces odd characters in a name with an underscore.

## D38. Red starting positions corrected (Asaph, 2026-12-03)

- Red now offers Top left, Top, Bottom left, Bottom. Bottom right was removed for Red. Blue is unchanged: Top, Top right, Bottom, Bottom right. This follows the latest message from Asaph and replaces the Red list in D35 and the earlier Red list in D34 (which had Bottom right).
- Stored values did not change, and the Sheet script already accepts every choice, so the Sheet needs no change. Store version is now 10 so phones pick up the new list.

## D39. Teleop missed counts are separate (Asaph, 2026-12-03)

- "Missed" in Teleop now means launches that missed for any reason other than defence. "Missed because of defence" is counted separately. Together they can reach Launched but not pass it, so a robot that launches 4 and misses all 4 because of defence is allowed. This replaces the Teleop part of D36 (Missed more than Launched, and defence more than Missed). The Auto rule is unchanged: Missed cannot be more than Launched.
- Commit is still blocked, with a red message, when the total passes Launched. Asaph said "I need a warning". I kept blocking because Asaph approved the blocking default earlier, and I have asked whether a non-blocking warning is wanted instead.
- Config version full-4 (the meaning of the Teleop Missed column changed) and store version 11. Sheet column names did not change, so no Apps Script change is needed. Any rows recorded before this change used the earlier meaning.

## D40. Successful and failed launches instead of launched and missed (Asaph, 2026-12-03)

- Scouters now tap once for each launch: "Successful launches" or "Failed launches". Teleop also has "Failed because of defence", counted separately. Total launches is Successful plus Failed (plus Failed because of defence in Teleop) and is worked out by the dashboard, not recorded. Accuracy is Successful divided by Successful plus Failed. Whether Failed because of defence counts in accuracy is for Asaph to decide when the coach dashboard is built.
- This replaces D36 and D39 (the Commit checks). The checks are removed, because two separate counters cannot contradict each other and a scout is never blocked by these numbers.
- Field codes and Sheet columns renamed: autoSuccessful, autoFailed, teleSuccessful, teleFailed, teleFailedDefence (headings "Auto Successful Launches", "Auto Failed Launches", "Teleop Successful Launches", "Teleop Failed Launches", "Teleop Failed Due To Defence").
- Config version full-5, store version 12. The Sheet needs the new Code.gs, a redeploy and `setup`. Raw must be empty first, because the old columns meant something different. Asaph said Raw is clean.
- Wording of a successful launch for the scouts: one that was successful. The (i) help text says to tap once for each launch. Asaph was asked whether successful means "went into the scoring area" and has not given a definition yet.

## D41. Coach page (Asaph, 2026-12-03). Replaces the Sheet-tab idea in Milestone 8

- A web page inside the same app, at https://asaphfirst.github.io/QRScout/#coach. The scouting form is the page without #coach. No extra hosting, and the service worker is unchanged. The page holds no data. It asks the Sheet's script (action 'stats') for totals, using the scouts' passcode.
- Asaph's choices: same passcode as the scouts (so any scout with the passcode could open the page and read the stats and comments), laptop first, accuracy shown both ways, average and best for every number.
- Layout: four quadrants, each with a team list in the middle until a team is chosen. Tabs: All, Auto, Teleop and End game, Fouls. The chosen teams and the tab are remembered in this browser.
- Numbers: the script sends totals, best single match, how many matches a tick was on, and the last 3 comments per team. The page works out averages (total divided by matches scouted). Accuracy is worked out from totals: Successful divided by Successful plus Failed. In Teleop it is shown with defence failures left out and counted. There is no "best accuracy", because one lucky launch would read 100%. For fouls the best-match number is labelled "most".
- Rows marked Replaced are left out. Scouter names are never sent. Comments are sent without names, but a scout may have typed a name in a comment.
- Freshness (Asaph's request): the page shows the latest record in the Sheet (match, team, the time the Sheet received it), the highest match with data, how many records there are, and when this computer last loaded the numbers. It turns amber when the copy is 3 minutes old or a refresh failed. The last numbers stay on screen with no internet. The page refreshes every minute and has a Refresh now button.
- The latest record is the last row of Raw, because rows are only ever added at the bottom. The received time is the Sheet's own clock in Sydney time.
- Asked for but not built yet: choosing a match number to fill the four teams (needs the match schedule, Milestone 6).

## D42. Coach page: compact tables and the red against blue bar (Asaph, 2026-12-03)

- Too much information at once, so each quadrant is now a compact table per category (Auto, Teleop and End game, Fouls) with columns Avg and Best (Most for fouls). Only the key rows show. A Show more button on each category reveals the rest. Show more is shared by all four quadrants so rows line up. Comments sit behind Show latest comments.
- Key rows (Asaph approved my suggestion). Auto: successful launches, accuracy, left the wall. Teleop and End game: successful launches, accuracy (defence failures left out), parked at the end. Fouls: fouls in total. Everything else is under Show more.
- Left column is the red alliance and right column is blue (Asaph). Quadrant order: top left red, top right blue, bottom left red, bottom right blue.
- Estimate bar at the top: red against blue, worked out from averages only. Per team: average successful launches (Auto plus Teleop) x 2.5, plus leave rate x 3, plus auto park rate x 5, plus end park rate x 5. An alliance adds its teams. Sources: BIOBUZZ manual TU11 Table 10-2 p91 for 3 and 5, and Asaph's rule that 8 successful launches tip a HIVE worth 20 points, so 20 / 8 = 2.5 points per launch. HIVE TIPs are not recorded separately, so this proportion is used.
- Too close to call when the two totals differ by less than 10% of the combined total. This 10% is my choice, not from the manual, and is one constant (TOO_CLOSE_SHARE) to change.
- Left out of the estimate: FLOWER and GARDEN points, defence, penalties, how the alliances affect each other. It is a rough guide. The page says so, and notes teams with no data or one match.

## D43. Coach page: winner highlight and no repeated team name (Asaph, 2026-12-03)

- The team name under the picker is removed. The picker already shows number and name.
- In each row, the alliance that is ahead gets solid alliance-colour cells (red or blue) with white bold numbers in every quadrant on that side. Option A of the two offered. The per-period mini bar was not built.
- The comparison is alliance against alliance, not team against team. Counts and rates are added across the side's picked teams that have data. Accuracy is pooled (all successful over all launches). Lower is better for failed launches, failed because of defence and fouls (fouls compared per match). Equal values, and rows with no clear better (FLOWER intake, played defence), get no highlight. Nothing is highlighted unless both sides have a team with data.

## D44. Coach page freshness line leads with the highest match number (Asaph, 2026-12-03)

- Asaph's Sheet had match 1 of team 18360 as the last row received, so the line said "match 1". What matters is the match number, so the line now says "Latest match with data: 6" (the highest match number in the Sheet). The last record received (its time, match and team) stays after it, because the time still shows how fresh the data is. Page change only. The Sheet script is unchanged.

## D45. Coach page colours (Asaph, 2026-12-03)

- Too much red and blue. Red and blue now appear only on the alliance line and label at the top of each quadrant, the estimate bar, and the winner highlight. The period title bars (Auto, Teleop and End game, Fouls) are slate grey with white text in every quadrant, and table rows alternate light grey.
- Winner highlight changed from a solid fill to a light tint of the alliance colour with bold coloured text (Asaph: "Go ahead"). Replaces the solid fill in D43.

## D46. Coach page All view fits one laptop screen (Asaph, 2026-12-03)

- Asaph's screenshot at 1920 wide showed the All view needing a scroll to see all four teams. In the All view, each quadrant now shows Auto, Teleop and End game, and Fouls as three small tables side by side, with shorter labels (for example Launches, Missed, End park, Accuracy (no def.)), tighter rows and smaller text. "Matches scouted" moved up beside the alliance name. The page, status line, estimate bar and quadrants use less padding and the page uses the full screen width.
- The Auto, Teleop and End game, and Fouls tabs are unchanged and keep the full wording.
- Measured with made-up data in the browser pane: all four quadrants end about 750 pixels down the page. That fits a 1080 tall screen (Asaph's browser showed about 950 pixels of page). It does not fit a 1366 by 768 screen (about 600 pixels of page). Opening Show more adds height.

## D47. Winner highlight is green (Asaph, 2026-12-03)

- Cells that are ahead in a row are light green with bold dark green numbers, the same green on both sides. Everything else is plain. Replaces the red and blue tint in D45. Ahead still means the better alliance in that row (lower for failed launches and fouls), as in D43.

## D48. Field picture in the Starting position (i) pop-up (Asaph, 2026-12-03)

- Asaph's field diagram (top, bottom, left, right labels, red and blue alliance areas) is saved as public/field-map.png (148 KB) and shown in the (i) pop-up of Starting position, under the existing text.
- A new optional "image" setting on any config field names a file in the public folder, so other fields can get a picture later. Only Starting position uses it now.
- The picture is cached with the app, so it opens offline (png files are in the precache list). Download for a new phone grows by about 150 KB.
- Config version full-6 and store version 13 (config changed). Saved matches are kept by the usual migration. The Sheet is unaffected.

## D49. The form clears itself when the Sheet confirms the match (Asaph, 2026-12-03)

- After Commit the match is saved on the phone first, then sent. When the Sheet answers ok, the form clears by itself and the dialog says "Form cleared for the next match". Only the scouter name stays. The match number is cleared too (Asaph chose this over counting up by one), so Commit stays locked until the match number and team are typed.
- It clears only if the form is unchanged since Commit. A scout who has already started the next match is not wiped when a late confirmation arrives.
- With no internet (or no answer) the form stays filled and the dialog shows NOT SENT YET. A button "Clear anyway, it is saved on this phone and will send when internet is back" lets the scout move on. This choice was Asaph's.
- If the Sheet says it already has the match or refuses it, nothing clears by itself. The message stays and the scout decides.
- Sending itself is unchanged: every waiting match is sent oldest first when internet returns, when the app comes to the front, and every 30 seconds. Matches already marked sent are never sent again.
- Config version full-7, store version 14. The number field can now have a blank default ("").

## D50. Pit scouting is a separate app (Asaph, 2026-12-03)

- Pit scouting lives in its own repository (Asaphfirst/pit-scouting) and web address. It uses this Sheet script through new actions (pit, pitPhoto, pitTeams), a separate passcode (Script property PIT_PASSCODE) and the Pit Scouting tab. Match scouting and the coach page are unchanged.
- Code.gs gained a "Pit scouting" section at the bottom, and validate_ now takes the list of fields to check (it still defaults to the match list). The new actions need Drive permission for photos, which Google asks for when the new version is deployed.
- Full decisions and tests are in the pit-scouting repository docs.

## D51. Pit scouting on the coach page, in the Auto view (Asaph, 2026-12-03)
In the Auto view of each team box, under the Auto numbers, the coach sees what the team told the pit scout about its auto (leave, park, launches claimed), buttons for each auto path (with the pit scout's label) and each robot photo, and the picture itself when tapped. The All, Teleop and Fouls views are unchanged.
- The pictures are in the private "Pit photos" Drive folder, so the Sheet script reads one picture at a time and hands it to the coach page (actions pitView and pitPicture, read only). Nobody needs access to the Drive folder.
- These use the scouts' passcode, the same as the coach stats, so anyone who can open the coach page can see pit answers and pictures. The scout's name is never sent. Only the Current record for a team is shown.
- The script only hands out files named team<number>_..., that are JPEG, for the team asked for.
- Pictures load when tapped, so nothing heavy loads for teams nobody opens. Nothing is kept after the page closes.

## D52. Pit scouting tab on the coach page (Asaph, 2026-12-03)
A fifth tab, Pit scouting, next to All, Auto, Teleop and Fouls. The coach picks one team (its own picker, separate from the four boxes) and sees everything the pit scout collected: the answers in groups (Drivetrain, Launcher, Intake, Possession, Auto, Teleop), the comment, the auto paths with their labels and the robot photos. The pictures start minimised. A click on a picture's title expands it and only then is it fetched. It uses the same read-only script actions as D51, so no script change. The scout's name is still not shown. The chosen team is remembered on the computer. The Auto view still has its own short pit block (D51).

## D53. Pit scouted teams in green on the coach Pit scouting tab (Asaph, 2026-12-03)
In the team list of the Pit scouting tab, teams that already have a pit record are shown in green with "(scouted)" after the name, and a line under the list says how many (for example 2 of 3). The Sheet script's stats reply now carries pitScouted, a list of team numbers only (no names, no answers). The coach page already refreshes stats every minute, so the list updates itself. This needs the new Code.gs pasted and a new version deployed. With the old script nothing turns green and nothing breaks. If the pit lookup fails, the script sends an empty list.

## D54. Defence tab on the coach page (Asaph, 2026-12-03)
A sixth tab, Defence. The coach picks a team from a list of only the teams a scout ticked Played Defence for (taken from the stats already on the page, so no script change for the list). The page then shows, for each match that team played defence, the robots on the other alliance, found from the Alliance column in the same match. For each opponent: its usual successful auto and teleop launches (average of its other matches, so this match is not compared with itself), what it scored in that match, the teleop change, and the "Teleop Failed Due To Defence" count the scout recorded. A summary at the top gives the average change across all opponents and the average launches lost to defence.
- The form only records that a robot played defence, not against whom, so both opponents are listed and nothing is guessed. The page says a drop in score is a pointer, not proof.
- An opponent with no other scouted match has no average and shows a dash. An opponent nobody scouted in that match is not listed. Replaced rows are ignored.
- New read-only script action defenceView, with the scouts' passcode, same as the coach stats. The scout's name is never sent. Needs the new Code.gs deployed. The pit view and stats are unchanged.
- Chosen team is remembered on the computer.

## D55. Ranking tab on the coach page (Asaph, 2026-12-03)
A seventh tab, Ranking: one table with a row per team, worked out from the stats the page already has (no script change, no redeploy). Columns: matches, Overall (successful launches per match, auto and teleop together, each launch counting equally), Auto, Teleop, Best teleop match, Fouls per match (and over-possession, pinning, other), Defence (share of matches a scout ticked Played Defence), Lost to defence, Leave, End park, Accuracy and Pit scouted. Click a heading to sort, click again to reverse. It opens sorted by Overall, highest first.
- Accuracy is a plain column only. Asaph said successful launches matter more, so nothing is ranked by it.
- Filters: search by team number or name, minimum matches to rank (2 to begin with, can be changed), played defence only, pit scouted yes or no. Teams below the minimum are greyed and always sit under the ranked teams, with no rank number.
- Fouls per match of 1 or more show in red.
- Pit answers such as launcher type are not columns, because the page does not have pit answers for every team. That would need a script change.

## D56. Points chart on the Ranking tab (Asaph, 2026-12-03)
Above the Ranking table, a vertical stacked bar per team in expected points per match, split into Auto (blue), Teleop (orange) and End game (green), so the coach can see where each team is strong. It uses the same point values as the red against blue estimate (store/prediction.ts, one place to change): Auto is successful launches x 2.5 plus LEAVE 3 and auto PARK 5 (averaged per match), Teleop is successful launches x 2.5, End game is the end PARK 5 x how often the team parked. Asaph confirmed that the end game is only parking and that FLOWER and GARDEN points are left out because they are not scouted.
- Bars follow the table's sort and filters. Teams below the minimum matches are left off.
- Hover or tap a bar for the numbers. The chart scrolls sideways when there are many teams.
- The table's own Auto and Teleop columns are launches per match, not points, so sorting by them can differ slightly from the bar heights.

## D57. Shooting tiles on the coach page (Asaph, 2026-12-04)
The pit app now records which field tiles a team shoots from (pit-scouting D14). The coach sees them the same way as the auto paths: in the Pit scouting tab, a "Shooting tiles" heading with the tile list ("Shoots from: B3, C4") and the picture folded until clicked, and in the Auto view's pit block as a "Shooting tiles" button next to the Path and Photo buttons. The picture is handed over by the existing read-only pitPicture action (which is now "tiles"), and pitView now carries the tile list and whether a picture exists. Needs the new Code.gs deployed. The Ranking, Defence and stats tabs are unchanged.

## D58. Auto paths side by side in the Pit scouting tab (Asaph, 2026-12-04)
The auto paths of a team now sit next to each other instead of in one column: two across on a medium screen and three across on a wide one (one column on a phone). Each path still starts folded and opens on a click. Two buttons, Show all paths and Minimise all, open or fold every path at once when a team has more than one. The Auto view's pit block is unchanged (it shows one picture at a time under its Path buttons, because the team boxes are narrow).

## D59. Starting position is one highlighted field tile (Asaph, 2026-12-04)
Starting position in the match form is no longer a list of word buttons. The scout sees the field with its 6 by 6 tiles and taps the tile the robot started on. The chosen tile is filled in the alliance colour (red or blue), so the alliance must be chosen first, as before. Only ONE tile can be chosen: tapping another tile moves the choice, it never adds a second.
- Only the outer ring of 20 tiles can be chosen (first and last column, first and last row). The 16 inner tiles are greyed out and ignore taps. Asaph chose this. Which tiles each alliance may start on is not set separately, so a Red robot can pick a tile on the Blue side. Say if that needs a per alliance list (the config has an allowedTiles list ready for it).
- Tile names: columns A to F from the left, rows 1 to 6 from the top, as the field picture is drawn. The saved value is the tile name, for example C1, in the same Starting Position column.
- New input type, tile-select (config/ftc/config.json, TileSelectInput.tsx). The generated schema.json files were regenerated, which also brought them up to date with earlier changes.
- Sheet script: Starting Position accepts the 20 tile names. The six old words (Top, Top left and so on) are still accepted so a match saved on a phone before the change still sends. Old rows in the Sheet keep their words.
- Config version full-8, store version 15 (phones pick up the new form, the old saved state is backed up first).
- Nothing on the coach page used the starting position, so nothing there changed.

## D60. Coach page shows the preferred shooting tile (Asaph, 2026-12-04)
On the Pit scouting tab the line "Shoots from: ..." now ends with "Prefers: B3" in orange when the pit scout chose a preferred tile. The tiles picture shows it in orange. The Sheet script stores it in the Shooting Tiles cell ("Tiles B3,F6 preferred B3: link") and the coach view returns it as preferredTile. No new column. Needs the new Code.gs pasted and redeployed.

## D61. Black page until an alliance is chosen (Madeleine King, 2026-12-04)
On the match scouting form the page is black with white text until Red or Blue is picked, as a visual reminder. Picking an alliance switches to its colour as before. The coach page is not affected. Done in app.tsx (data-alliance="none") and index.css.

## D62. Opening one auto path opens them all (Asaph, 2026-12-04)
On the coach Pit scouting tab, clicking a path to expand or minimise it now does the same to every auto path for that team. Show all paths and Minimise all still work. The tiles and robot photo boxes still open on their own.

## D63. Shooting positions tab on the coach page (Asaph, 2026-12-04)
A new tab, Shooting positions, sits between All and Auto. It uses the same four team boxes as the other tabs, so the teams picked in All stay picked. Each box shows the pit scout's shooting tiles picture (yellow tiles, orange preferred tile) straight away, with the tile names and "Prefers: X" above it. A team with no pit record, or no tiles marked, says so. The match stats tables and the win estimate bar are not shown on this tab. It needs no script change, it reads the same pit view as the Pit scouting tab.

## D64. Shooting positions pictures fit four on one screen (Asaph, 2026-12-04)
On a wide screen the four team boxes on the Shooting positions tab sit in one row instead of two by two, and each picture is capped so it cannot be taller than the window minus the top of the page. All four pictures are on screen without scrolling. On a narrow window it goes back to two columns.

## D65. Red left, blue right on the Shooting positions tab (Asaph, 2026-12-04)
In the one-row layout the boxes are shown red, red, blue, blue from the left (the two red teams are quadrants 1 and 3, the two blue are 2 and 4). The team pickers keep their quadrant numbers. On a narrow window the usual two by two layout is unchanged.

## D66. Ties are grey in the comparison tables (Asaph, 2026-12-04)
Where red and blue have the same value in a row of the Auto, Teleop and End game and Fouls tables, both cells now turn light grey. Before, a tie showed no colour at all. The green for the side that is ahead is unchanged. Rows that are not compared (such as FLOWER intake) stay plain. Two sides that both have 0 fouls count as a tie too.

## D67. Start tiles depend on the alliance (Asaph, 2026-12-04)
This answers the question left open in D59. Red can only start on the left half of the field (columns A, B, C) and Blue on the right half (D, E, F). On the outer ring that is 10 tiles each: Red A1 to A6, B1, C1, B6, C6. Blue D1, E1, F1 to F6, D6, E6. The other tiles are grey and ignore taps. If the scout changes the alliance after choosing a tile, a tile on the other side is cleared so a wrong tile can never be sent. The Sheet script still accepts any of the 20 ring tiles and does not check the alliance, so an old or hand typed row is not refused.

## D68. Practice matches (Asaph, 2026-12-04)
The match form has a new Practice match tick right under Match number (config code practice, off for every new match). In the Sheet it is saved in a new last column on Raw, Practice ("yes" for a practice match, empty for a real one). It is last so no column moves and old rows are untouched (they count as real matches). The script adds the heading itself the first time a record arrives.
- A practice match 1 and a real match 1 for the same team and scouter are different, so one does not block the other. Sending the same practice match twice is still ignored, as is a repeat real match.
- Coach page: a tick box, Include practice matches, in the bar under the tabs. It is off by default and the choice is remembered on that computer. Ticking it asks the Sheet for the numbers again with or without practice rows, and every tab (All, Auto, Teleop, Fouls, Defence, Ranking, the win estimate) follows. Pit scouting and Shooting positions have no practice data.
- Defence tab: practice and real matches with the same number are kept apart, listed real first and titled Practice match N.
- Config version full-9, store version 16 (phones pick up the new form, the old saved state is backed up first). Needs the new Code.gs pasted and redeployed.
- The Latest match with data line and the Records in the Sheet count still include practice rows.

## D69. A +4 button on the successful launches counters (Asaph, 2026-12-04)
The Successful launches counter in Auto and in Teleop now has a second plus button, +4, after the ordinary +. It adds 4 at a time, for fast launches. The - button still takes away 1. Failed launches counters are unchanged. It is a counter setting, bigStep, in config/ftc/config.json, so any counter can get one. It respects the same minimum and maximum. Config version full-10, store version 17 (phones pick up the new form, the old saved state is backed up first). No Sheet script change.

## D70. Two taped tiles are not legal starts (Asaph, 2026-12-04)
The tile with the taped box is not a legal starting position: A2 for Red and F5 for Blue (the boxes outlined in each alliance colour on the field picture). They are now greyed out and ignore taps, so Red has 9 start tiles (A1, B1, C1, A3, A4, A5, A6, B6, C6) and Blue has 9 (D1, E1, F1, F2, F3, F4, D6, E6, F6). Changing the alliance clears a chosen tile that is not legal for the new alliance. This builds on D67. The Sheet script still accepts any ring tile, so an old row with A2 or F5 is not refused. Which tile is which is read from the field picture, so say if one is wrong.

## D71. Drivetrains tab on the coach page (Asaph, 2026-12-04)
A new read only tab, Drivetrains, after Pit scouting. It changes no data and uses the Sheet script exactly as it is (no Code.gs change): it asks for the pit view of each team that already has a pit record (the list comes from the stats the page already loads) and reads Drivetrain, Drive Ratio and Drive Motors.
- Four boxes, one per group: Swerve top left, Mecanum top right, Tank bottom left, anything else (Other, or not stated) bottom right. The order of the groups is the order Asaph asked for.
- Inside a box the fastest drivetrain is first. A lower ratio is faster, so 1:1 comes before 19:1. The ratio is read from what the pit scout typed: 5:1, 5.2:1, 19/1, 20 to 1 or just 19 (meaning 19:1). Anything that cannot be read goes last. Equal ratios: more motors first, then lower team number.
- Each line shows the rank in its box, team number and name, the ratio as typed, and the number of motors. For Other the scout's description is shown under the name.
- Each box scrolls on its own and is sized so all four fit on a laptop screen.
- Teams with no pit record yet are not listed. Teams are asked for four at a time so the Sheet is not flooded. A Reload button asks again.
- Ratio ties and the meaning of a ratio such as 1:19 (read as 0.05, so very fast) follow the simple rule above: first figure divided by the second.

## D72. Drivetrains tab: no Other box, Mecanum gets the right side (Asaph, 2026-12-04)
The Other and not stated box is gone and Mecanum now fills the whole right side (the top right and bottom right quadrants), because most teams have mecanum. Swerve stays top left and Tank bottom left. Teams with another drivetrain or none stated are not listed; a small line above the boxes says how many are hidden. The rest of D71 is unchanged.

## D73. Drivetrains tab: ratios the Sheet turned into times (Asaph, 2026-12-05)
Google Sheets converts a typed ratio that looks like a time (5:1, 19:1, 13:2:1) into a time of day, and the Sheet script passes it on as date text such as "Sun Dec 31 1899 13:02:01 GMT+1000 (...)". The Sheet script is not changed. The Drivetrains tab now spots that text and rebuilds hours:minutes (and seconds) from it, adding 24 hours for each day after 30 Dec 1899, so 5:1 shows as 5:1 and ranks as 5. These ratios are marked with a star and a note says they were rebuilt and may not be what was typed. A ratio with three parts (like 37:2:1) is shown but cannot be ranked, so it goes last in its box. Ratios that were typed with other text (Gobilda 19.2:1) are unchanged. The real fix is still to save the ratio as text in the script, which would stop new ones being converted.

## D74. Comments tab on the coach page (Asaph, 2026-12-05)
A new tab, Comments, between Teleop and End game and Fouls. It uses the same four team boxes as the other tabs, so the teams picked in All stay picked. Each box lists the comments the match scouts wrote about that team, one line per comment, sorted by match ("Match 7: Slow intake"). If there are none the box says "No comments made". Two scouts commenting on the same match each get their own line. The win estimate bar is hidden on this tab. Comments from practice matches only appear when Include practice matches is ticked. Scouter names are not sent or shown.
- The stats the page already loads only held the latest 3 comments per team. COMMENTS_PER_TEAM in Code.gs is now 30, a one line change, so every match shows. Until the new Code.gs is pasted and redeployed the tab shows only the latest 3. The other tabs use the same list for their Show latest comments button, which now shows more.

## D75. Comments tab cannot pick or clear teams (Asaph, 2026-12-05)
On the Comments tab the team lists and Clear buttons are gone. Each box shows the team picked in All as plain text, and an empty box says "No team chosen. Choose teams in the All tab." Only All picks teams.

## D76. Ranking "Overall" is total expected points (Asaph, 2026-12-05)
The Overall column, the default sort and the order of the Expected points per match chart now use total expected points per match (Auto + Teleop + End game, same values as the red against blue bar). Before it was successful launches per match, so the chart bars were not in order of their totals.

## D77. Auto intake counts, columns AG to AL (Asaph, 2026-12-06)
New counters in the Auto section, shown by alliance. Blue: Top garden, Right flower, Bottom. Red: Bottom garden, Left flower, Top flower. The old yes/no FLOWER intake ticks stay (their data and the coach page use them).
- Raw gets six new columns after Practice, so no older column moves and no data is touched: AG Auto Intake Blue Top Garden, AH Auto Intake Blue Right Flower, AI Auto Intake Blue Bottom, AJ Auto Intake Red Bottom Garden, AK Auto Intake Red Left Flower, AL Auto Intake Red Top Flower.
- A scout only has their own alliance's three. The other three are left blank, not 0, so a blank means "not that alliance". A 0 means the scout saw none. Records saved before this (or from an old app) leave all six blank.
- Code.gs: LATE_FIELDS list, an optional whole number 0 to 50 (anything else is refused and nothing is written). It adds empty columns at the right edge if the tab is short, and fills a late heading only if that cell is empty, so headings Asaph types by hand are kept. Old columns, the duplicate check and the stats are unchanged.
- Config version full-11, store version 18. Only the Raw tab columns were asked for. The coach page does not show these counts yet.
- "Bottom" for Blue is named exactly as asked (not "Bottom flower"), so nothing is assumed.

## D78. Old FLOWER intake ticks removed from the form (Asaph, 2026-12-06)
The four yes/no ticks (Intake from FLOWER: Left, Top, Bottom, Right) are no longer on the form, because the intake counts (D77) replace them. Config full-12, store version 19.
- The four Raw columns (Auto Intake Left, Top, Bottom, Right) stay, and old rows keep their values. New records save "no" in them, because the phone still sends the four ticks as false.
- Known effect: the coach Auto tab still shows "Intake L/T/B/R" as a share of matches. New matches count as "no", so those shares fall. They are only accurate for matches scouted before this change. The fix is to show the new counts there, which needs a Code.gs change and was not asked for yet.

## D79. "Tried to intake" ticks, columns AM to AR (Asaph, 2026-12-06)
A tick box under each intake counter, to say the robot tried to intake from that spot even if the count is 0. Blue: Top garden, Right flower, Bottom. Red: Bottom garden, Left flower, Top flower. Shown by alliance like the counters. Config full-13, store version 20.
- Raw columns after AL: AM Auto Intake Attempt Blue Top Garden, AN Auto Intake Attempt Blue Right Flower, AO Auto Intake Attempt Blue Bottom, AP Auto Intake Attempt Red Bottom Garden, AQ Auto Intake Attempt Red Left Flower, AR Auto Intake Attempt Red Top Flower.
- Values are yes or no for the scout's own alliance and blank for the other alliance (and for records from an older app). The tick and the count are independent: the form does not tick the box when the count goes up, and a count above 0 with the box off is saved as it is.
- Code.gs: six more LATE_FIELDS of a new type, optYesNo (empty, yes or no, anything else is refused). The older columns, AG to AL and AC to AF included, are unchanged.

## D80. "Tried" tick beside the intake counter (Asaph, 2026-12-06)
The tick from D79 now sits on the same row as its counter, in the same card, as a short "Tried" button after the + button. This replaces the separate card under each counter, so the Auto section is shorter. Nothing changes in the Sheet: the same columns AM to AR and the same values.
- New config property besideCode (on the tick, set to the counter's code). The form draws that tick inside the counter's card. Any input can use it. If the counter is hidden (the other alliance), the tick is hidden with it.
- Config full-14, store version 21. The tick keeps its full name for screen readers ("Tried to intake: Left flower").

## D81. Coach Auto tab shows the new intake data only (Asaph, 2026-12-06)
The four rows "Intake L/T/B/R" (0 of 3) are replaced by rows built only from the new columns (AG to AR). The old yes/no FLOWER ticks and the new counts were collected in different ways (a tick per flower against a count and a Tried tick per spot, with different spots), so they are not mixed.
- A spot is listed only if the robot tried it: the Tried tick was on, or the count was above 0, in at least one match. Spots with no tick and a count of 0 are left out. Each row reads "Intake: Top garden (Blue)  tried 1 of 2, took 3": matches tried, out of matches where that spot was recorded, and the total taken.
- The "of N" counts only matches that have the new data. A blank in the new columns (every match scouted before the change, and any record from an old app) is not a 0, so older matches cannot make a robot look like it did not try. The old columns and old rows are not used or changed.
- If a team has no new data yet the row says "No intake data yet". With data but no spot tried it says "None tried". If the Sheet's script is the old one, "Needs the new script".
- Code.gs: stats now carry intake {seen, tried, count} per spot per team (INTAKE_SPOTS) and read the late columns (as far as the tab has them). Coach page: stats.ts keeps the new intake field, TeamQuadrant shows it under Show more in Auto. Needs the new Code.gs pasted and redeployed.

## D82. Pick a match in the coach All tab (Asaph, 2026-12-06)
A "Pick a match" list above the four team boxes in the All tab. It lists only the matches that have Pymble Kids (18359), Pymble Pride (18360), Pymble Bees (23636) or Rice (18363), for example "Match 14: Pymble Kids, Pymble Pride". Picking one fills the four boxes. The layout is unchanged, and the four teams can still be chosen or cleared by hand.
- Positions: red on the left (quadrants 1 and 3), blue on the right (2 and 4). In each alliance the better team goes on top, so the top row is the best of each side. Better means the higher expected points per match (the Overall pts column on the Ranking tab). A team with no scouted matches goes below one with data, and equal teams keep the schedule order. With no stats loaded the schedule order is used, and it re-orders when stats arrive, as long as the boxes have not been changed by hand.
- If a team is changed by hand afterwards, the list goes back to "Kids, Pride, Bees or Rice matches", because the boxes no longer match that match.
- The schedule is copied from the official site (ftc-events.firstinspires.org/2026/AUCMP/qualifications) into src/data/schedule.ts and ships with the app, so it also works with no internet. The browser blocks the app from reading the official site directly, and FTCScout could not be reached. The first two teams in each row are red and the last two blue, which matches the alliance colours the scouts recorded.
- Limit: it holds qualification matches 1 to 33, which is what the official site had on 6 Dec 2026 (it had 26 earlier the same day and 29 later, so it adds matches as the event goes on). It has no playoff matches. When more are published the list needs updating and pushing.
Update (2026-12-06): matches 30 to 33 added (31 has Pymble Kids, 33 has Pymble Bees). Matches 1 to 29 were checked against the official site again and had not changed. The official site had no playoff schedule yet.
Update (2026-12-06, later): the schedule now holds all 63 qualification matches, copied from the PDF of the official page that Asaph saved (the live page had only 33 published when I read it first, which was my mistake: I used the live page when the PDF had more). Each match now has its official start time, shown in the list, for example "Match 36 (Sun 9:43 AM): Pymble Kids, Rice". Times are approximate and move with the event. The list has 19 matches (6 for each of our four teams, one shared). Matches 1 to 33 were identical to the earlier copy. The earlier "Limit" above (1 to 33) no longer applies. Still no playoff matches.

## D83. Option to hide the Fouls table in the coach All tab (Asaph, 2026-12-06)
A "Show fouls" tick box sits at the right of the "Pick a match" row in the All tab. Ticked (the default) shows Auto, Teleop and Fouls as before. Unticked hides the Fouls table in all four team boxes, and Auto and Teleop then share the width in two columns, so the numbers are larger and easier to compare.
- It only affects the All tab. The separate Fouls tab is unchanged.
- The choice is remembered on the device with the other coach settings (hideFouls in the coach store). Old saved settings have no value, which counts as "show".

## D84. Scouted matches shown in green in the match list (Asaph, 2026-12-06)
In the All tab's "Pick a match" list, a match whose four robots are all scouted has a green background and "(scouted)" after it. A match with some robots scouted says, for example, "(2 of 4 scouted)" and is not green. Matches with none scouted look as before.
- Scouted means a current record exists in Raw for that match number and team (replaced rows are left out; practice rows only count when "Include practice matches" is ticked, same as the rest of the page).
- Code.gs now also sends matchTeams (the team numbers scouted in each match). It needs the new Code.gs pasted and redeployed. With the old script nothing is coloured and the list works as before.
- It goes by the match number typed on the scouting form, so a mis-numbered record (see the 7 known ones) marks the wrong match until it is corrected.

## D85. Last 3 matches in the Ranking tab (Asaph, 2026-12-06)
A "Matches counted" list on the Ranking tab: "All matches" (as before) or "Last 3 matches". The table, the ranking order and the chart then use only each team's last 3 scouted matches, to show how they are doing now.
- "Last" goes by MATCH NUMBER, the order matches are played in, not the order records were entered or received. A team's last 3 are its 3 highest scouted match numbers. A record scanned late or sent in the wrong order still sits in its right place.
- A team with fewer than 3 scouted matches uses what it has (the Matches column shows how many). The "Minimum matches to rank" box still applies (default 2).
- If a match has two records for the same robot (two scouts), both count, the same as in the all-matches totals.
- Code.gs now also sends perMatch (one entry per record: match number, the numbers and ticks). It needs pasting and redeploying. With the old script the page says "Needs the new script" for this option and All matches still works.
- Only the Ranking tab has it. Other tabs, the match list and the red against blue bar still use all matches.
- A wrongly numbered record is treated as that match number until the Sheet is corrected. With "Include practice matches" ticked, practice and real matches share numbers, so "last" can mix them.

## D86. Last 3, 2 or 1 matches, and ignore best or worst match (Asaph, 2026-12-06)
The Ranking tab's "Matches counted" list now has All matches, Last 3, Last 2 and Last 1. Two tick boxes, "Ignore best match" and "Ignore worst match", can be used with any of them and with each other. Needs the same new Code.gs as D85 (no further script change).
- Order of working: first pick the last N matches by match number (D85), then leave out the best and/or worst of those.
- Best and worst are judged by the points the match was worth: launches (2.5 each), LEAVE 3, auto park 5, end park 5, the same values as the Overall pts column. A match with two records for the robot (two scouts) is judged on their average and both records go together.
- A team never loses its only remaining match. With 1 match nothing is dropped, with 2 only one can be, so Last 1 or Last 2 with both boxes ticked still leaves a match. On a tie the earlier match is the one left out.
- Best is dropped first, then the worst of what is left.
- Judging by points means a match with a bad result for a reason outside the robot's control (broke down, defended) is not told apart from a weak one. It is a simple rule, not a reason.

## D87. Click a team number to see each of its matches (Asaph, 2026-12-06)
On the Ranking tab, clicking a team number (under a bar in the chart, or in the table) swaps the chart for that team's own matches: one bar per scouted match in match number order, split into Auto, Teleop and End game points with the same values as the ranking chart. "Back to all teams" returns to the normal chart.
- Hover or tap a bar for the points per phase and the launches in auto and teleop. A match with two records for the robot shows their average.
- All of the team's scouted matches are shown. Matches that the "Matches counted" choice (last N, ignore best or worst) leaves out are faded, so the bars you see are the ones behind the table numbers.
- Needs the same Code.gs as D85 (perMatch). With the old script it says "Needs the new script".

## D88. Pick the final alliances in the coach All tab (Asaph, 2026-12-06)
Under the "Pick a match" list in the All tab there are two lists, "Red alliance (left)" and "Blue alliance (right)". Each lists the 8 final alliances as "Alliance 2: 23636 - Pymble Bees, 14380 - Blue BotBuilders". Picking one fills that column's two boxes, the better team (expected points per match) on top. Choosing one alliance for red and another for blue lets two alliances be compared side by side. The other column is left as it is, and any box can still be changed by hand.
- The alliances (seeds 1 to 8, captain and Round 1 pick) are copied from the alliance table Asaph shared and ship with the app in src/data/alliances.ts, with the names from that table. They are not read from the official site, so a change (a team declining, a third robot) means updating that file and pushing.
- If the boxes are changed by hand, the list goes back to "Pick an alliance".

## D89. Alliances tab: alliance strength ranking (Asaph, 2026-12-06)
A new "Alliances" tab ranks the 8 final alliances (src/data/alliances.ts) by strength, in expected points per match.
- Strength = Auto + Teleop + End game. Auto uses only the BETTER auto of the alliance's two robots; the other robot's auto is not used for anything. Teleop and End game add both robots together.
- A robot's points are the same as on the Ranking tab (Overall pts split into auto, teleop and end game), from all its scouted matches. A robot with no scouted matches counts as 0 and is listed in a red note.
- The tab shows a stacked chart (Auto, Teleop, End game) and a table with the alliance number, both teams as "number - name", the Auto points and which robot they came from, Teleop, End game, Strength and the matches scouted for each robot. Strongest first, ties in seed order.
- Not included: the Matches counted options (last 3, ignore best or worst) from the Ranking tab. It always uses all matches. It adds no script change.
- Limit: it adds the robots' averages, so it does not know about robots that get in each other's way, defence, or who scores the shared elements.

## D90. "Matches counted" applies to every coach tab (Asaph, 2026-12-06)
The "Matches counted" choice (All matches, Last 3, 2 or 1, ignore best, ignore worst) moved from the Ranking tab to a bar under the status line, so it works on the All tab and the other number tabs too: team boxes, the red against blue estimate, the match and alliance pickers (which team is on top), Ranking, Alliances, Comments, Fouls, Auto, Teleop and Shooting positions. It is hidden on Pit scouting, Drivetrains and Defence, which do not use it. The choice is saved on the device.
- It uses the same rules as D85 and D86 and the same Code.gs. With the old script it says "Needs the new script" and shows all matches.
- The one thing it cannot narrow is the AUTO intake rows (tried 1 of 2, took 3). The Sheet sends intake only as totals, so those still cover all matches. A note on the bar says so.
- Comments only show the ones from the counted matches. Practice matches follow the "Include practice matches" box as before.
- The Ranking tab's one-team chart (D87) still shows all of that team's matches, with the left-out ones faded.
- The "Matches scouted" figures in the team boxes now count only the matches that are counted.
