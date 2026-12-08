chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.target !== "offscreen" || msg.type !== "copy") return;
  try {
    const buffer = document.getElementById("buffer");
    buffer.value = msg.text;
    buffer.select();
    // navigator.clipboard needs document focus, which offscreen documents
    // don't have; execCommand still works here.
    const ok = document.execCommand("copy");
    sendResponse(ok ? { ok: true } : { ok: false, error: "execCommand returned false" });
  } catch (err) {
    sendResponse({ ok: false, error: String(err) });
  }
});
