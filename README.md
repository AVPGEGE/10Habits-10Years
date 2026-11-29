# G-D-E Personal Habit Tracker

A static, client-side habit tracker built with HTML, CSS, and vanilla JavaScript. Designed to be hosted using GitHub Pages.

## Features
- 10 daily habit checkboxes, with one completed habit = one activity frequency.
- Daily completion score and current streak.
- 14-day line chart, monthly analytics, per-habit statistics.
- Calendar, weekly review, and 12 G-D-E journal prompts.
- Local browser storage (`localStorage`).
- CSV export **and import** for backup/restore and track-record portability.

## Run locally
Open `index.html` in a modern browser. For a more reliable local development server, use VS Code Live Server.

## Publish with GitHub Pages
1. Create a new GitHub repository, e.g. `gde-habit-tracker`.
2. Upload `index.html`, `style.css`, `app.js`, and this `README.md` to the repository root.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then click **Save**.
6. Wait for GitHub Pages to publish. Your site URL will look like `https://YOUR-USERNAME.github.io/gde-habit-tracker/`.

## How the CSV track record works
- Click **Export CSV** to download a spreadsheet-compatible record containing one row per tracked date, all 10 habit values (`1` = completed, `0` = not completed), frequency, completion percentage, habit note, and all journal answers.
- Click **Import CSV** to restore or merge a previously exported tracker CSV. Matching dates are updated by the imported row.
- Open the downloaded CSV with Excel. If Excel displays garbled characters, import the file using **Data → From Text/CSV** and choose UTF-8.

## Important data limitation
GitHub Pages hosts static files; it does not provide a private database. This version stores live data in the browser's localStorage on the device/browser being used. The CSV is the portable backup/restore and analysis file; it is **not** automatically written back to GitHub or synced between devices. Export backups regularly. Import the CSV on another device to restore the records there.

For multi-device automatic synchronization, add a backend database and authentication in a later version. Do not commit personal journal exports to a public GitHub repository.
