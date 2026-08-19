# PhishGuard Chrome Extension

This folder contains a simple Chrome extension that scores the current page URL and shows a verdict banner on the page.

## How it works

- The content script runs on each page.
- It sends the page URL to the FastAPI backend.
- The backend returns a score, verdict, and reasons.
- The extension shows a floating banner with the result.

## Run it

1. Start the FastAPI backend:

```bash
cd phishguard-backend
.venv\Scripts\activate
uvicorn app.main:app --reload
```

2. Open Chrome and go to `chrome://extensions`.
3. Turn on Developer mode.
4. Click Load unpacked.
5. Select the `phishguard-extension` folder.
6. Visit any website and the banner should appear after the page loads.

## Settings

If your backend runs on a different address, open the extension options page and change the backend URL.
