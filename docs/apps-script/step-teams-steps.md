# Step A: let phones ask the Sheet for the list of teams

What this does: the script gets one new job. When a phone sends the passcode and asks for the teams, the script reads the tab called **List of teams** (team number in column A, name in column B) and sends the list back. It only reads. It never changes that tab.

## Do this once

1. Open the "FTC Scouting 2026" Sheet. Click **Extensions**, then **Apps Script**.
2. Click the file called Code (or Code.gs) on the left.
3. Select everything in the editor (Ctrl+A) and delete it.
4. Open `docs/apps-script/Code.gs` from the project, copy all of it, and paste it into the editor.
5. Click the disk icon (Save).
6. Click **Deploy**, then **Manage deployments**.
7. Click the pencil icon on your existing deployment.
8. Under **Version**, choose **New version**. Click **Deploy**.
9. The web app address must stay the same. If it asks you to approve permissions, approve them.

Do not click "New deployment". That would give a new address and the app would stop sending.

## Rules for the tab

- It must be called exactly **List of teams**. Renaming it breaks the dropdown.
- Team number in column A, name in column B, no heading row needed.
- To take a team out, delete its row. Phones pick up the change the next time they open the app with internet.
- Rows where column A is not a whole number are ignored, and a number that appears twice is used once.

## How to check it worked

You cannot test this by opening the address in a browser (it needs the passcode). It is tested through the app in the next steps.

## Full form columns (Milestone 4, Step A)

The new Code.gs has more columns. After pasting it and redeploying (Manage deployments, pencil, New version), run `setup` once from the editor (choose `setup`, click Run). It rewrites the heading row of the Raw tab. It refuses if Raw already has data rows, so it cannot wipe anything. Old and new columns do not match, so clear any test rows first.
