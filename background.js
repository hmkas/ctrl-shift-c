// Copies the active tab's URL to the clipboard and shows an Arc-style toast.

const OFFSCREEN_URL = "offscreen.html";

chrome.commands.onCommand.addListener((command, tab) => {
  if (command === "copy-url") copyUrl(tab);
});

// Clicking the toolbar icon does the same thing.
chrome.action.onClicked.addListener((tab) => copyUrl(tab));

// Chrome won't assign Ctrl+Shift+C automatically because it already uses it
// for DevTools, and extensions can't set shortcuts themselves. So after
// install/update, if the shortcut is missing, open a page that walks the
// user through setting it once.
chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  if (reason !== "install" && reason !== "update") return;
  if (!(await getShortcut())) {
    chrome.tabs.create({ url: chrome.runtime.getURL("welcome.html") });
  }
});

async function getShortcut() {
  const commands = await chrome.commands.getAll();
  return commands.find((c) => c.name === "copy-url")?.shortcut || "";
}

async function copyUrl(tab) {
  if (!tab) {
    [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  }
  const url = tab?.url;
  if (!url) return;

  try {
    await writeToClipboard(url);
  } catch (err) {
    console.warn("Offscreen copy failed, trying in the page:", err);
    try {
      await copyInPage(tab.id, url);
    } catch (err2) {
      console.error("Copy failed:", err2);
      flashBadge("!", "#d93025");
      return;
    }
  }

  // Show a toast in the page; on pages where scripts can't run
  // (chrome://, the Web Store, PDFs, ...) fall back to a badge.
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: showToast,
    });
  } catch {
    flashBadge("✓", "#188038");
  }
}

// Service workers have no DOM/clipboard, so copy from an offscreen document.
async function writeToClipboard(text) {
  const existing = await chrome.runtime.getContexts({
    contextTypes: ["OFFSCREEN_DOCUMENT"],
    documentUrls: [chrome.runtime.getURL(OFFSCREEN_URL)],
  });
  if (existing.length === 0) {
    await chrome.offscreen.createDocument({
      url: OFFSCREEN_URL,
      reasons: ["CLIPBOARD"],
      justification: "Write the current tab URL to the clipboard",
    });
  }
  const response = await chrome.runtime.sendMessage({
    target: "offscreen",
    type: "copy",
    text,
  });
  if (!response?.ok) throw new Error(response?.error || "unknown error");
}

// Fallback: copy from inside the page, which has focus right after the
// shortcut is pressed. Doesn't work on chrome:// pages.
async function copyInPage(tabId, text) {
  const [{ result } = {}] = await chrome.scripting.executeScript({
    target: { tabId },
    args: [text],
    func: async (value) => {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch {
        const el = document.createElement("textarea");
        el.value = value;
        el.style.cssText = "position:fixed;top:-1000px;opacity:0;";
        document.documentElement.appendChild(el);
        el.select();
        const ok = document.execCommand("copy");
        el.remove();
        return ok;
      }
    },
  });
  if (!result) throw new Error("in-page copy failed");
}

function flashBadge(text, color) {
  chrome.action.setBadgeBackgroundColor({ color });
  chrome.action.setBadgeText({ text });
  setTimeout(() => chrome.action.setBadgeText({ text: "" }), 1500);
}

// Runs inside the page.
function showToast() {
  const ID = "__ctrl-shift-c-toast__";
  document.getElementById(ID)?.remove();

  const host = document.createElement("div");
  host.id = ID;
  host.style.cssText =
    "all:initial;position:fixed;z-index:2147483647;bottom:24px;left:50%;transform:translateX(-50%);pointer-events:none;";
  const root = host.attachShadow({ mode: "closed" });
  root.innerHTML = `
    <style>
      .toast {
        display: flex; align-items: center; gap: 8px;
        padding: 10px 16px; border-radius: 10px;
        background: rgba(28, 28, 30, 0.92); color: #fff;
        font: 500 14px/1.2 system-ui, -apple-system, "Segoe UI", sans-serif;
        box-shadow: 0 6px 24px rgba(0, 0, 0, 0.25);
        backdrop-filter: blur(8px);
        opacity: 0; transform: translateY(8px) scale(0.98);
        transition: opacity 160ms ease, transform 160ms ease;
      }
      .toast.show { opacity: 1; transform: none; }
      svg { width: 16px; height: 16px; flex: none; }
    </style>
    <div class="toast">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
           stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
      <span>Copied URL to clipboard</span>
    </div>`;
  (document.body || document.documentElement).appendChild(host);

  const toast = root.querySelector(".toast");
  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => host.remove(), 200);
  }, 1600);
}
