# Ctrl+Shift+C — Copy URL

A tiny Chrome extension that copies the current tab's URL with **Ctrl+Shift+C** (**Cmd+Shift+C** on macOS), just like Arc browser did. A small "Copied URL to clipboard" toast confirms the copy.

## Install

1. Download **[ctrl-shift-c.zip](https://github.com/hmkas/ctrl-shift-c/releases/latest/download/ctrl-shift-c.zip)** from the [latest release](https://github.com/hmkas/ctrl-shift-c/releases/latest) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the unzipped `ctrl-shift-c` folder.
4. A setup page opens: follow it to assign the Ctrl+Shift+C shortcut (see below).

Works in any Chromium browser (Chrome, Edge, Brave, Vivaldi, ...).

## Shortcut

Chrome already uses Ctrl+Shift+C to open DevTools in inspect mode, so it won't assign that shortcut to an extension automatically, and extensions can't set shortcuts themselves. After installing, a setup page opens that walks you through setting it once:

1. Go to `chrome://extensions/shortcuts` (the setup page has a button for this).
2. Find **Ctrl+Shift+C — Copy URL**, click the pencil icon and press Ctrl+Shift+C (or any other key you like).

A shortcut you set yourself takes precedence over DevTools.

Clicking the toolbar icon copies the URL too.

## How it works

- `chrome.commands` listens for the shortcut.
- The URL is written to the clipboard from an [offscreen document](https://developer.chrome.com/docs/extensions/reference/api/offscreen), so it works on every page, including `chrome://` pages.
- A toast is injected into the page (in a closed shadow root, so page styles don't leak in). On pages where extensions can't run scripts, a ✓ badge on the toolbar icon is shown instead.

Permissions: `activeTab` (read the URL of the tab you're on when you press the shortcut), `scripting` (show the toast), `offscreen` and `clipboardWrite` (write to the clipboard). No data leaves your browser.

## License

MIT
