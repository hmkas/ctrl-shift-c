const api = globalThis.browser ?? globalThis.chrome;
const IS_SAFARI = api.runtime.getURL("").startsWith("safari-web-extension://");

for (const el of document.querySelectorAll("[data-browser]")) {
  el.hidden = el.dataset.browser !== (IS_SAFARI ? "safari" : "chrome");
}

// chrome:// links can't be opened from a page, but the tabs API can open them.
document.getElementById("open")?.addEventListener("click", () => {
  api.tabs.create({ url: "chrome://extensions/shortcuts" });
});

const status = document.getElementById("status");

async function refresh() {
  const commands = await api.commands.getAll();
  const shortcut = commands.find((c) => c.name === "copy-url")?.shortcut;
  if (shortcut) {
    status.className = "status done";
    status.textContent = `✓ All set! Press ${shortcut} on any page to copy its URL.`;
  } else {
    status.className = "status todo";
    status.textContent = IS_SAFARI
      ? "No shortcut assigned — the toolbar button still copies the URL."
      : "Shortcut not set yet.";
  }
}

refresh();
// Re-check when the user comes back from the settings tab.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh();
});
window.addEventListener("focus", refresh);
