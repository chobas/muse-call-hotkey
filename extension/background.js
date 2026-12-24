// Pages this extension acts on. Keep in step with manifest.json.
const MATCH = "https://*.muse.ai/*";
const HOME = "https://muse.ai/";

// Exact button labels, lowercase, best match first. Hang-up is checked before
// call. The generic "end" stays last so it only wins if nothing else matches.
const HANGUP = ["end call", "end voice call", "hang up", "hangup", "leave call", "stop call", "disconnect", "end"];
const CALL = ["call"];

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "call-muse") return;
  report("...", "#888888", "Working...");
  try {
    const tab = await getMuseTab();
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: toggleCall,
      args: [HANGUP, CALL],
    });
    if (result.clicked) report("OK", "#1a7f37", `Clicked: ${result.clicked}`);
    else report("ERR", "#cf222e", `No match. Buttons on page:\n${result.seen.join("\n")}`);
  } catch (err) {
    console.error(err);
    report("ERR", "#cf222e", String(err));
  }
});

// Most recently used Muse tab, or a new one.
async function getMuseTab() {
  const tabs = await chrome.tabs.query({ url: MATCH });
  tabs.sort((a, b) => (b.lastAccessed ?? 0) - (a.lastAccessed ?? 0));
  const open = tabs[0];
  if (open && !open.discarded) return open;
  // Browsers unload idle tabs to save memory; wake it first.
  if (open) await chrome.tabs.reload(open.id);
  const tab = open ?? (await chrome.tabs.create({ url: HOME }));
  await waitUntilLoaded(tab.id);
  return tab;
}

async function waitUntilLoaded(tabId) {
  for (let i = 0; i < 80; i++) {
    const tab = await chrome.tabs.get(tabId);
    if (tab.status === "complete" && !tab.discarded) return;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Muse page did not finish loading");
}

// Badge on the icon, details in its hover tooltip.
function report(text, color, title) {
  chrome.action.setBadgeBackgroundColor({ color });
  chrome.action.setBadgeText({ text });
  chrome.action.setTitle({ title });
}

// Runs inside the Muse page. Retries while the UI loads.
async function toggleCall(hangup, call) {
  const labels = (el) =>
    [el.getAttribute("aria-label"), el.innerText, el.title]
      .map((s) => s?.trim()).filter(Boolean);
  let buttons = [];
  for (let i = 0; i < 40; i++) {
    buttons = [...document.querySelectorAll("button, a, [role=button]")]
      .filter((el) => el.getClientRects().length);
    for (const wanted of [...hangup, ...call]) {
      const button = buttons.find((el) =>
        labels(el).some((s) => s.toLowerCase() === wanted));
      if (button) {
        button.click();
        return { clicked: labels(button)[0] };
      }
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  const seen = buttons.map((el) => labels(el)[0] ?? "(no label)")
    .filter((s) => s.length <= 40);
  return { clicked: null, seen: [...new Set(seen)].slice(-30) };
}
