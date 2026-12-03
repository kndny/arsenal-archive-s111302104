// PWA：註冊 Service Worker，讓網站可以「加到主畫面」，看過的頁面離線也能打開。
// 只在正式版（npm run build 之後）啟用；開發時（npm run dev）不啟用，避免看到舊的快取。
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  // 第一次造訪時，頁面在 Service Worker 啟動前就已經載入了一批檔案（JS、CSS、資料、引擎）。
  // 把這些網址交給 Service Worker 存起來，下次離線也能打開。
  const send = () => {
    navigator.serviceWorker.ready.then((reg) => {
      const urls = performance.getEntriesByType("resource")
        .map((e) => e.name)
        .filter((u) => u.startsWith(location.origin));
      urls.push(location.href.split("#")[0]);
      if (reg.active) reg.active.postMessage({ type: "CACHE_URLS", urls });
    });
  };
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(import.meta.env.BASE_URL + "sw.js").then(send).catch(() => { /* 不支援就算了 */ });
  });
  // 資料與繪圖引擎載入完成後再送一次（它們比 load 事件晚）
  window.addEventListener("arsenal:ready", send);
}
