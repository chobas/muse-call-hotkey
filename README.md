# Call Hotkey for Muse (Unofficial)

A browser extension that starts or ends a [Muse](https://muse.ai) voice call from any window with one keyboard shortcut.

Not made, endorsed or supported by Meta.

## Install from source

1. Download this repository.
2. Open `chrome://extensions` (or `brave://extensions`, `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and pick the `extension` folder.
4. Sign in at `muse.ai`, make one call by hand, and allow the microphone.

## Use

Keep a Muse tab open and press `Ctrl+Shift+9` to call. Press it again to hang up. The browser can be minimized but must be running.

Change the key at `chrome://extensions/shortcuts`, and keep its scope set to **Global**. The default stays in the `Ctrl+Shift+0` to `9` range because Chrome does not auto-assign other global shortcuts.

The icon badge shows the result:

- `OK`: it clicked a button. Hover over the icon to see which one.
- `ERR`: something went wrong. Hover over the icon for the reason, or for the buttons it found on the page.

## Limits

- It only recognizes English button labels. They are listed at the top of `extension/background.js`.
- A Muse redesign can break it until those labels are updated.

## Package for the Chrome Web Store

```bash
cd extension && zip -r ../muse-call-hotkey.zip .
```

Listing text and the promo image are in `store/`.

## Privacy

It collects nothing. See [PRIVACY.md](PRIVACY.md).
