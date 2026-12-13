# Ctrl+Shift+C — Copy URL

A tiny Chrome and Safari extension that copies the current tab's URL with **Ctrl+Shift+C** (**Cmd+Shift+C** on macOS), just like Arc browser did. A small "Copied URL to clipboard" toast confirms the copy.

## Install

### Chrome

1. Download **[ctrl-shift-c.zip](https://github.com/hmkas/ctrl-shift-c/releases/latest/download/ctrl-shift-c.zip)** from the [latest release](https://github.com/hmkas/ctrl-shift-c/releases/latest) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the unzipped `ctrl-shift-c` folder.
4. A setup page opens: follow it to assign the Ctrl+Shift+C shortcut (see below).

Works in any Chromium browser (Chrome, Edge, Brave, Vivaldi, ...).

### Safari on macOS

The `safari/` folder contains an Xcode project that packages the same extension for Safari (Safari 16.4 or later). It references the files in the repo root, so changes to the extension apply directly.

1. Open `safari/Copy URL/Copy URL.xcodeproj` in Xcode.
2. Select the **Copy URL** and **Copy URL Extension** targets and pick your team under **Signing & Capabilities** (or **Sign to Run Locally** with no team).
3. Run the app once, then open **Safari → Settings → Extensions** and enable **Copy URL**.
4. Press <kbd>⌘</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd> on any page. Safari doesn't use that shortcut for the Web Inspector, so it works without any extra setup.

Clicking the Copy URL button in Safari's toolbar copies the URL too.

The project references the extension files in the repo root, so changes to `background.js`, `welcome.*`, and the icons are picked up on the next Xcode build. The `manifest.json` shortcut already maps macOS to Cmd+Shift+C:

```json
"commands": {
  "copy-url": {
    "suggested_key": {
      "default": "Ctrl+Shift+C",
      "mac": "Command+Shift+C"
    }
  }
}
```

If you change the manifest structure, regenerate the project with `xcrun safari-web-extension-converter`, then set the app target's bundle identifier to `com.hmkas.ctrlshiftc` so it matches the `com.hmkas.ctrlshiftc.Extension` target. Safari ignores the `offscreen` permission and API, so the extension copies from inside the page there.

## Shortcut

Chrome already uses Ctrl+Shift+C to open DevTools in inspect mode, so it won't assign that shortcut to an extension automatically, and extensions can't set shortcuts themselves. After installing, a setup page opens that walks you through setting it once:

1. Go to `chrome://extensions/shortcuts` (the setup page has a button for this).
2. Find **Ctrl+Shift+C — Copy URL**, click the pencil icon and press Ctrl+Shift+C (or any other key you like).

A shortcut you set yourself takes precedence over DevTools.

Clicking the toolbar icon copies the URL too.

## How it works

- `chrome.commands` listens for the shortcut.
- The URL is written to the clipboard from an [offscreen document](https://developer.chrome.com/docs/extensions/reference/api/offscreen), so it works on every page, including `chrome://` pages. Safari has no offscreen documents, so there the URL is copied from inside the page.
- A toast is injected into the page (in a closed shadow root, so page styles don't leak in). On pages where extensions can't run scripts, a ✓ badge on the toolbar icon is shown instead.

Permissions: `activeTab` (read the URL of the tab you're on when you press the shortcut), `scripting` (show the toast), `offscreen` and `clipboardWrite` (write to the clipboard). No data leaves your browser.

## License

MIT
