# Google Sheet setup (Milestone 1)

This is the simple, manual version. A scanner and automatic sending come in later milestones.

## 1. Make the Sheet and the Raw tab

Claude already made one on 2026-12-02: a Sheet called "FTC Scouting 2026" in Asaph's Google Drive, with a tab named `Raw` and the four headings in A1 to D1. Its link is deliberately not stored in this repository. If you use that one, skip to section 2. To make your own instead, follow the steps below.

1. Go to sheets.google.com and make a new blank spreadsheet. Name it something like "FTC Scouting 2026".
2. Rename the first tab (bottom left, right-click, Rename) to exactly: `Raw`.
3. In row 1, type these four headings, one per column, in this order:

| A | B | C | D |
| --- | --- | --- | --- |
| Match Number | Team Number | Scouter ID | HIVE TIPs in TELEOP |

The order must match the form in the app. You can also tap "Copy Column Names" in the app and paste it into cell A1. It pastes all four headings across row 1.

Rule for the whole project: only scanned data goes into the `Raw` tab. Any calculations go on other tabs, so a formula can never overwrite your data.

Do not put scouting data or student names into the GitHub repository. Keep them in the Sheet only.

## 2. Paste a scanned row

1. On the phone, make a QR code in the app (fill in the fields, press Commit).
2. Point a second phone's camera at it. It shows the four values.
3. Copy that text (see "Getting the text across" below) and paste it into cell A2 of the Raw tab.
4. Check that the four values filled columns A to D.

If all four values landed in column A as one piece of text, the tab characters were lost on the way. The data is not damaged. Fix it like this:

- Select the cell, then go to Data, then "Split text to columns".
- In the small box that appears, choose Tab if it is offered. If the values are separated by spaces instead, choose Space. Both work for this four-field version because none of the values contain spaces.

Tell Claude which one you needed. It decides whether we keep tab-separated output.

## Getting the text across

How each phone passes the text on is not verified yet. This is what to try, and what to report.

- **iPhone camera:** point at the QR code, tap the yellow banner or the text, and look for a Copy option. Report whether it offers Copy.
- **Android camera or Google Lens:** same idea. Report what you see.
- **Moving it to the laptop:** send the copied text to yourself (email, a notes app or a message), then copy it again on the laptop. Some apps change tab characters into spaces, which is why the "Split text to columns" fix above exists.

## Test checklist for Milestone 1

Run these on an iPhone, then tell Claude the result of each.

Address: https://asaphfirst.github.io/QRScout/

Before step 4: the first load downloads about 1,500 small files so the app can work offline. Claude measured about 4 files a second, so this likely takes 6 to 7 minutes or more. Stay on the page with the screen on, on Wi-Fi, for at least 10 minutes before you turn on airplane mode. Otherwise a failure at step 4 only tells us the download was not finished.

1. Open the app address. Fill in Match Number, Team Number, Scouter ID and HIVE TIPs, then press Commit. A QR code appears.
2. A phone camera or QR reader decodes it and shows the four values in order.
3. Pasting the decoded text into A2 of the Raw tab fills four columns.
4. After the first load, turn on airplane mode and repeat step 1. Just report whether it works. Do not try to fix it.

Also report: which phone and iOS version, and whether anything felt slow or awkward with one hand.
