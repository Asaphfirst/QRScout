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

## Open questions (not decided yet)
- First event name and date.
- Are all scouts on iPhone, or a mix? Is Android used at all?
- Is the FTC match really 4 robots, 4 scouts?
- Which event type applies for the ranking point thresholds?
- Do scouter IDs need Pymble approval (Asaph is checking with IT)?
- Statsig analytics: keep or remove (see risks in the Milestone 0 report and docs/test-log.md). Needs Asaph's decision before the first deploy at Milestone 1.
