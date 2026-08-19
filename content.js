const BANNER_ID = "phishguard-banner";
const SCAN_DELAY_MS = 1200;

let lastUrl = window.location.href;
let scanTimer = null;

function createBanner() {
  let banner = document.getElementById(BANNER_ID);
  if (banner) {
    return banner;
  }

  banner = document.createElement("aside");
  banner.id = BANNER_ID;
  banner.style.cssText = [
    "position: fixed",
    "top: 16px",
    "right: 16px",
    "z-index: 2147483647",
    "width: 320px",
    "padding: 16px",
    "border-radius: 18px",
    "background: rgba(7, 12, 25, 0.96)",
    "color: #e5eefc",
    "font: 14px/1.5 Arial, sans-serif",
    "box-shadow: 0 24px 80px rgba(0, 0, 0, 0.35)",
    "border: 1px solid rgba(148, 163, 184, 0.2)",
  ].join(";");

  banner.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
      <strong style="font-size:15px;letter-spacing:-0.01em;">PhishGuard</strong>
      <button id="phishguard-close" style="border:0;background:transparent;color:#9db0d0;font-size:18px;cursor:pointer;">×</button>
    </div>
    <div id="phishguard-body" style="margin-top:10px;color:#9db0d0;">Scanning this page...</div>
  `;

  document.documentElement.appendChild(banner);

  banner.querySelector("#phishguard-close")?.addEventListener("click", () => {
    banner.remove();
  });

  return banner;
}

function renderResult(result) {
  const banner = createBanner();
  const body = banner.querySelector("#phishguard-body");
  if (!body) {
    return;
  }

  const verdict = String(result.verdict || "unknown");
  const score = typeof result.score === "number" ? result.score.toFixed(1) : "0.0";
  const color = verdict === "safe" ? "#60a5fa" : verdict === "suspicious" ? "#f59e0b" : "#f97316";
  const reasons = Array.isArray(result.reasons) ? result.reasons : [];

  body.innerHTML = `
    <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;">
      <span style="font-size:22px;font-weight:700;color:${color};text-transform:capitalize;">${verdict}</span>
      <span style="font-family:monospace;color:#e5eefc;">Score ${score}</span>
    </div>
    <p style="margin:10px 0 8px;">${verdict === "safe" ? "This page looks safe." : "This page has phishing risk signals."}</p>
    <ul style="margin:0;padding-left:18px;max-height:160px;overflow:auto;">
      ${reasons.length > 0 ? reasons.map((reason) => `<li>${reason}</li>`).join("") : "<li>No red flags triggered.</li>"}
    </ul>
  `;
}

function renderError(message) {
  const banner = createBanner();
  const body = banner.querySelector("#phishguard-body");
  if (body) {
    body.textContent = message;
  }
}

async function scanPage() {
  try {
    const response = await chrome.runtime.sendMessage({ type: "SCAN_URL", url: window.location.href });
    if (!response?.ok) {
      renderError(response?.error || "Could not scan this page.");
      return;
    }

    renderResult(response.result);
  } catch {
    renderError("PhishGuard could not reach the backend.");
  }
}

function scheduleScan() {
  if (scanTimer) {
    clearTimeout(scanTimer);
  }

  scanTimer = window.setTimeout(() => {
    if (window.location.href !== lastUrl) {
      lastUrl = window.location.href;
    }

    void scanPage();
  }, SCAN_DELAY_MS);
}

scheduleScan();

setInterval(() => {
  if (window.location.href !== lastUrl) {
    lastUrl = window.location.href;
    scheduleScan();
  }
}, 1000);
