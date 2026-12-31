# Public Viewer for Instagram

A small Chrome extension for viewing public Instagram profiles and posts without the login popup getting in the way.

It only shows what Instagram already serves to logged-out visitors. It does not give access to private accounts.

## Features

- Hides the login popup on public pages and keeps the page scrollable.
- Keeps your scroll position when Instagram tries to move the page to the top.
- Opens clicked posts and reels in their public embed view.
- Adds an "Open public view" button when a profile or post redirects to the login page.
- Toolbar popup: enter a username or paste a profile, post or reel link to open its public view.
- Leaves Instagram pages unchanged while you are logged in.

## Install

1. Download or clone this repository.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the project folder.

To update, pull the latest version, click the reload icon on the extension's card and reopen your Instagram tabs.

## Limitations

- Private accounts, stories and other content that requires a login are not available.
- The public profile view shows only a few recent posts, and is empty for accounts that have disabled embedding.
- Instagram's cookie prompt is left for you to answer.
- Instagram adds hidden popups during long scrolling. Reload the page if it becomes slow.
- Changes to Instagram's site can break the extension.

## Privacy

The extension collects no data and contacts no servers of its own. It runs only on `www.instagram.com` and uses the `activeTab` permission to prefill the toolbar popup with the current page's address.

## Files

| File | Purpose |
|---|---|
| `manifest.json` | Extension configuration (Manifest V3) |
| `content.js`, `content.css` | Popup hiding, scroll handling and post links |
| `lib.js` | Converts usernames and links to public view addresses |
| `popup.html`, `popup.js` | Toolbar popup |

## Disclaimer

This is an unofficial project, not affiliated with or endorsed by Instagram or Meta. Using it may conflict with Instagram's terms of use.
