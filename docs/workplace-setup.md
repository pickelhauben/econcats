# Board workplace (econcats.com/workplace)

A private page for the board: open tasks, decisions, the meeting log, member counts, the budget and event reports, read live from the board's Google Sheets.

## How it stays private

- The page itself holds **no club data**. Anyone can load econcats.com/workplace, but all they see is a "Sign in with Google" button and the board links (which only open for people the sheets are shared with).
- After signing in, the browser reads the sheets directly from Google with **that person's own access**. Someone without access to a sheet sees "Your Google account doesn't have access" for that section.
- So **who can see what is decided by sharing in Google Drive**. To give a new board member the workplace, share the Board Tracker and Member Roster with them. Share the Finance Tracker only with those who should see money (President and Treasurer at least).
- It only asks Google for read-only access to Sheets. Nothing is written back, and nothing is stored on the site. The sign-in lasts for the browser tab (about an hour), then you sign in again.
- The page is not in the menu and is hidden from search engines.

Sheet IDs, tabs and ranges live in `src/data/workplace.json`. If a tab is renamed or columns move, update the range there.

## One-time setup: the Google sign-in client

The site needs a Google OAuth client ID (a public value, safe to commit). Make it from the **club Google account** (arizonaeconsociety@gmail.com) so it outlasts any one board.

1. Go to https://console.cloud.google.com/ signed in as the club account, and create a project named **EconCats**.
2. **APIs & Services → Library**: enable **Google Sheets API**.
3. **APIs & Services → OAuth consent screen** (Google Auth Platform):
   - App name: `EconCats Board Workplace`. Support email: the club account.
   - Audience: **External**. Leave it in **Testing**.
   - Under **Test users**, add each board member's Google account (the one the sheets are shared with, usually their arizona.edu address). Up to 100 people.
   - Data access / scopes: add `https://www.googleapis.com/auth/spreadsheets.readonly`.
4. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Type: **Web application**. Name: `econcats.com`.
   - Authorized JavaScript origins: `https://econcats.com`, `https://www.econcats.com`, and `http://localhost:4321` (for testing).
   - No redirect URIs are needed.
5. Copy the **Client ID** (ends in `.apps.googleusercontent.com`) into `src/data/site.json` as `"googleClientId"`, commit and push.

Because the app stays in Testing, Google shows a "Google hasn't verified this app" screen on first sign-in. Board members click **Continue**. Only listed test users can sign in at all, which is an extra lock.

## Each new board

- Add the new members as **test users** in the Google Cloud console (step 3), and remove those who left.
- Share the Board Tracker and Member Roster with them; the Finance Tracker as appropriate. Remove people who left from the sheets too.
