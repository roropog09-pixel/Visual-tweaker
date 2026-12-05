let currentTab = null;
let currentHost = null;

const $ = (id) => document.getElementById(id);

async function init() {
  [currentTab] = await api.tabs.query({ active: true, currentWindow: true });
  if (!currentTab?.url || !currentTab.url.startsWith("http")) {
    $("domain").textContent = "Недоступно на этой странице";
    document.querySelectorAll("button, textarea").forEach((b) => (b.disabled = true));
    return;
  }
  currentHost = new URL(currentTab.url).hostname;
  $("domain").textContent = currentHost;

  const data = await api.storage.local.get([currentHost]);
  $("css").value = data[currentHost] || "";

  try {
    await api.scripting.executeScript({
      target: { tabId: currentTab.id },
      files: ["content.js"],
    });
  } catch (e) {}
}

async function sendToPage(msg) {
  try {
    return await api.tabs.sendMessage(currentTab.id, msg);
  } catch (e) {
    await api.scripting.executeScript({
      target: { tabId: currentTab.id },
      files: ["content.js"],
    });
    return await api.tabs.sendMessage(currentTab.id, msg);
  }
}

function setStatus(text, ok = true) {
  const s = $("status");
  s.textContent = text;
  s.style.color = ok ? "#8f8" : "#f88";
  clearTimeout(setStatus._t);
  setStatus._t = setTimeout(() => (s.textContent = ""), 2500);
}

$("apply").addEventListener("click", async () => {
  await sendToPage({ type: "APPLY_CSS", css: $("css").value });
  setStatus("Применено (не сохранено)");
});

$("save").addEventListener("click", async () => {
  const css = $("css").value;
  await api.storage.local.set({ [currentHost]: css });
  await sendToPage({ type: "APPLY_CSS", css });
  setStatus("Сохранено для " + currentHost);
});

$("reset").addEventListener("click", async () => {
  await api.storage.local.remove([currentHost]);
  await sendToPage({ type: "APPLY_CSS", css: "" });
  $("css").value = "";
  setStatus("Сброшено");
});

$("paste").addEventListener("click", async () => {
  try {
    const text = await navigator.clipboard.readText();
    const ta = $("css");
    ta.value = (ta.value ? ta.value + "\n" : "") + text;
  } catch (e) {
    setStatus("Нет доступа к буферу", false);
  }
});

init();
