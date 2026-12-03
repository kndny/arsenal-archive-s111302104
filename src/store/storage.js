// localStorage 小工具：瀏覽器關掉 localStorage（例如無痕模式的某些設定）時也不會出錯
export function readJSON(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v === null || v === undefined ? fallback : v;
  } catch (e) {
    return fallback;
  }
}
export function readText(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
export function write(key, value) {
  try { localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value)); } catch (e) { /* 寫不進去就算了 */ }
}
