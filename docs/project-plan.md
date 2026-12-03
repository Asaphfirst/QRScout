# Project plan

Boxes are ticked only when Asaph says "approved" at the gate. Full detail for each milestone is in CLAUDE.md.

- [x] Milestone 0: Set up and understand. Approved by Asaph on 2026-12-02.
  - Clean-up requested by Asaph after the Milestone 0 report, approved with it:
    - [x] Remove Statsig analytics (commit b4023150)
    - [x] Keep saved data on version changes (commit e9dfd1f0)
    - [x] Remove FRC and Blue Alliance features (commit 8287668a)
    - Later, by choice: app icon for the iPhone Home Screen (D10)
- [x] Milestone 1: Thin version (four fields, QR to a Google Sheet row, iPhone over HTTPS). Approved by Asaph on 2026-12-02, with offline noted as failing (fix in Milestone 3).
  - [x] Thin config, loaded by the app (commit 34183f62), tested locally
  - [x] Deploy workflow uses Node 22 (commit 985f99b9)
  - [x] Google Sheet guide: docs/google-sheet-setup.md
  - [x] README credit: dropped by Asaph, footer logo stays, see D14
  - [x] Push, enable GitHub Actions and Pages on the fork, check the live address (https://asaphfirst.github.io/QRScout/)
  - [x] Asaph's iPhone test (checklist in docs/google-sheet-setup.md): steps 1 to 3 passed, step 4 (offline) reported as failing on reload
- [ ] Milestone 1B (steps 0 to 3 approved; Sheet clean-up and real passcode reported done by Asaph 2026-12-03; final phone test, scouter ID approval and phone list still open): Phone sends to the Sheet over the internet (added at Asaph's request on 2026-12-02; starts only after Milestone 1 is approved)
  - Proof first: one fake row from the live app to the Sheet, to find out whether the school Google account allows an Apps Script web address
  - [x] Step 2, save on the phone (Commit saves first, repeat warning, QR picture with match and team, Save QR to Photos). Approved by Asaph on 2026-12-02 after a phone test in Chrome. Send button and queue come in step 3 (D22, D23).
  - [x] Step 3, automatic sending, saved matches list, passcode, replace in Sheet (D26, D27, D28, D29). Approved by Asaph on 2026-12-03 after phone tests in a private tab (send, update banner). Not yet tested on a real phone: airplane-mode send, Android.
  - Records wait in a queue on the phone and are retried when there is internet
  - Passcode typed once on each phone, never stored in the repository
  - Duplicate protection by record key, and rejection of bad rows
  - Each record also carries a record ID, event, time and app version
- [ ] Milestone 1C (added 2026-12-03 at Asaph request): team dropdown from the Sheet. Built and tested locally (D31). Waiting for Asaph to paste the new Code.gs, redeploy, and test on a phone.
- [ ] Milestone 2: Captain scanner (starts only after the camera test; it will use the same Sheet entry point as Milestone 1B, and the old Milestone 5 work is now part of 1B)
- [ ] Milestone 3: Offline and iPhone hardening
- [x] Milestone 4: Real match scouting form. Approved by Asaph on 2026-12-03. Done: mock-up screen, full fields, alliance colours, Commit checks, history list, Save QR to Photos. Not built: end-of-event export button (see D36). Not tested: real phone for Steps B to D.
- [ ] Milestone 5: Google Sheet pipeline (Apps Script, shared secret, lock, duplicate protection)
- [ ] Milestone 6: Match schedule (source to be chosen)
- [ ] Milestone 7: Pit scouting (fields and photo handling to be decided)
- [ ] Milestone 8: Coach match summary. Changed at Asaph request (D41) from a Sheet tab to a coach page at #coach. Built and tested with made-up data. Waiting for the new Code.gs to be deployed and a test on the real Sheet. Table layout with Show more and red against blue estimate bar added (D42), tested with made-up data. Not built: pick a match number (needs Milestone 6).
- [ ] Milestone 9: Final version (dress rehearsal, run sheet, yearly update guide, tag v1.0)

Later, not now: custom charts and ranking, FRC conversion for next year.
