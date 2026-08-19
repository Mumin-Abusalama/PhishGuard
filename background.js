const DEFAULT_BACKEND_URL = "http://127.0.0.1:8000";

async function getBackendUrl() {
  const stored = await chrome.storage.sync.get(["backendUrl"]);
  return stored.backendUrl || DEFAULT_BACKEND_URL;
}

async function scanUrl(url) {
  const backendUrl = await getBackendUrl();
  const response = await fetch(`${backendUrl}/scan`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) {
    throw new Error(`Scan request failed with status ${response.status}`);
  }

  return response.json();
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "SCAN_URL") {
    return false;
  }

  scanUrl(message.url)
    .then((result) => sendResponse({ ok: true, result }))
    .catch((error) => sendResponse({ ok: false, error: error.message }));

  return true;
});
