(() => {
  const api = globalThis.browser || globalThis.chrome;
  const host = location.hostname;
  const styleId = "__visual_tweaker_style__";

  function applyCss(css) {
    let el = document.getElementById(styleId);
    if (!el) {
      el = document.createElement("style");
      el.id = styleId;
      (document.head || document.documentElement).appendChild(el);
    }
    el.textContent = css || "";
  }

  api.storage.local.get([host], (data) => {
    if (data && data[host]) applyCss(data[host]);
  });

  api.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === "APPLY_CSS") {
      applyCss(msg.css);
      sendResponse({ ok: true });
    }
    if (msg.type === "GET_CURRENT") {
      const el = document.getElementById(styleId);
      sendResponse({ css: el ? el.textContent : "" });
    }
    return true;
  });
})();
