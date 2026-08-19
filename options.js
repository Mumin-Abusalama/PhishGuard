const backendInput = document.getElementById("backendUrl");
const status = document.getElementById("status");
const saveButton = document.getElementById("save");

chrome.storage.sync.get(["backendUrl"], (result) => {
  backendInput.value = result.backendUrl || "http://127.0.0.1:8000";
});

saveButton.addEventListener("click", () => {
  const backendUrl = backendInput.value.trim() || "http://127.0.0.1:8000";
  chrome.storage.sync.set({ backendUrl }, () => {
    status.textContent = "Saved.";
    window.setTimeout(() => {
      status.textContent = "";
    }, 1500);
  });
});
