# Ctrl+Shift+C — Copy URL

A tiny Chrome extension that copies the current tab's URL with **Ctrl+Shift+C** (**Cmd+Shift+C** on macOS), just like Arc browser did. A small "Copied URL to clipboard" toast confirms the copy.

## Install

1. Clone or [download](../../archive/refs/heads/main.zip) this repo.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the repo folder.

Works in any Chromium browser (Chrome, Edge, Brave, Vivaldi, ...).

## Shortcut

Chrome normally uses Ctrl+Shift+C to open DevTools in inspect mode. The extension takes over that shortcut once it's installed. If it doesn't, or you want a different key:

1. Go to `chrome://extensions/shortcuts`.
2. Find **Ctrl+Shift+C — Copy URL** and set the shortcut to Ctrl+Shift+C (or anything else).

Clicking the toolbar icon copies the URL too.

## How it works

- `chrome.commands` listens for the shortcut.
- The URL is written to the clipboard from an [offscreen document](https://developer.chrome.com/docs/extensions/reference/api/offscreen), so it works on every page, including `chrome://` pages.
- A toast is injected into the page (in a closed shadow root, so page styles don't leak in). On pages where extensions can't run scripts, a ✓ badge on the toolbar icon is shown instead.

Permissions: `activeTab` (read the URL of the tab you're on when you press the shortcut), `scripting` (show the toast) and `offscreen` (clipboard access). No data leaves your browser.

## License

MIT
