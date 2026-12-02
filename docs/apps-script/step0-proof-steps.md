# Milestone 1B, step 0: the proof script (click by click)

About 10 minutes. This only proves that your school Google account lets a web address add a row to your Sheet. It writes to a new tab called `ProofTest`, never to `Raw`.

## 1. Open the script editor from your Sheet

1. Open the Sheet "FTC Scouting 2026".
2. Click **Extensions**, then **Apps Script**. A new tab opens with a file called Code.gs.

If **Apps Script** is missing or greyed out, stop and tell Claude. That is a useful result.

## 2. Paste the script

1. Delete everything in Code.gs.
2. Open `docs/apps-script/ProofTest.gs` and copy all of it.
3. Paste it into Code.gs, then click the disk icon (Save).

## 3. Set a temporary test passcode

1. On the left, click the gear icon (**Project Settings**).
2. Scroll to **Script properties** and click **Add script property**.
3. Property name: `PASSCODE`. Value: any throwaway word you make up now, for example a random word. Do not use a real password. Real passcodes come later.
4. Click **Save script properties**.

## 4. Deploy it as a web app

1. Click **Deploy** (top right), then **New deployment**.
2. Click the gear next to "Select type" and choose **Web app**.
3. Set **Execute as** to **Me**.
4. Set **Who has access** to **Anyone**.
5. Click **Deploy**.

If **Anyone** is missing or greyed out, your school account has blocked it. Stop and tell Claude exactly what you see. That answers the question we are testing.

## 5. Allow it, then copy the address

1. Google asks you to authorise the script. Click **Authorize access**, choose your account, then **Advanced** and **Go to (project name)** if it shows a warning, then **Allow**. This lets your own script edit your own Sheet.
2. When it finishes, copy the **Web app URL**. It ends in `/exec`.

## 6. Tell Claude

Send Claude:

- the Web app URL,
- your throwaway test passcode (it is a test one and will be thrown away),
- anything unusual you saw.

Claude then sends test rows from the laptop and from the live app, and checks the `ProofTest` tab.

## Turning it off

To stop it any time: **Deploy**, **Manage deployments**, then the archive icon. You can also delete the `ProofTest` tab.
