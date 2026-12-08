// chrome:// links can't be opened from a page, but the tabs API can open them.
document.getElementById("open").addEventListener("click", () => {
  chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
});

const status = document.getElementById("status");

async function refresh() {
  const commands = await chrome.commands.getAll();
  const shortcut = commands.find((c) => c.name === "copy-url")?.shortcut;
  if (shortcut) {
    status.className = "status done";
    status.textContent = `✓ All set! Press ${shortcut} on any page to copy its URL.`;
  } else {
    status.className = "status todo";
    status.textContent = "Shortcut not set yet.";
  }
}

refresh();
// Re-check when the user comes back from the settings tab.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh();
});
window.addEventListener("focus", refresh);
