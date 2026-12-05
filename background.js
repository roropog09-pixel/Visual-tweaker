const b = globalThis.browser || globalThis.chrome;

b.runtime.onInstalled.addListener(() => {
  console.log("Visual Tweaker установлен");
});
