# Milestone 1B, step 1: replace the proof script with the real one

About 10 minutes. The web address stays the same, so Claude does not need a new one.

## 1. Clear the test data first

1. In the Sheet, open the **Raw** tab and delete row 2 (the test row 1, 6510, S1, 5). Keep row 1.
2. Optional: delete the **ProofTest** tab. Claude has finished with it.

## 2. Paste the real script

1. Extensions, then Apps Script.
2. Delete everything in Code.gs. Open `docs/apps-script/Code.gs`, copy all of it, paste it in.
3. Click the disk icon (Save).

## 3. Write the column headings (once)

1. In the toolbar, use the dropdown next to Debug to pick **setup**.
2. Click **Run**. Google may ask you to authorise again (the script now edits the Raw tab). Click Review permissions, choose your account, Advanced, Go to the project, Allow.
3. Check the Raw tab: row 1 should now have 13 headings, ending in Received At, Status, Source.

If it says the Raw tab already has data rows, delete them and run it again. That check is there so setup can never wipe scouting data.

## 4. Passcode

Leave the passcode as `password` for now so Claude can test. Before real scouting we change it to a proper one, and then Claude will not know it.

## 5. Publish the new version (same address)

1. Deploy, then **Manage deployments**.
2. Click the pencil (edit) on the existing deployment.
3. Under Version choose **New version**, then **Deploy**.

Do not use New deployment here, that would make a new address.

## 6. Tell Claude "done"

Claude then runs the tests: good record, repeat, correction, retry, bad records, wrong passcode.
