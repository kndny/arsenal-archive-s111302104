import { useQuery } from "@tanstack/react-query";
import { store } from "../store/index.js";
import { createBridge, syncEngine } from "../store/bridge.js";

// 版本號：更新 public 裡的資料或引擎檔時改一下，瀏覽器才會重新下載（打包後的 JS 本身有雜湊檔名，不用管）
export const VERSION = "20261204b";
const BASE = import.meta.env.BASE_URL;

async function getJSON(name) {
  const res = await fetch(BASE + "data/" + name + "?v=" + VERSION);
  if (!res.ok) throw new Error("讀不到 " + name + "（" + res.status + "）");
  return res.json();
}

// 從「後端」（這裡是 public/data 底下的 JSON 檔，部署後就是伺服器上的檔案）讀取全部資料
export async function fetchArsenal() {
  const [guns, gunTypes, gunExtra, calibers, dots] = await Promise.all([
    getJSON("guns.json"), getJSON("types.json"), getJSON("extra.json"), getJSON("calibers.json"), getJSON("dots.json")
  ]);
  return { guns, gunTypes, gunExtra, calibers, dots };
}

// react-query：負責「後端資料」的狀態（讀取中、失敗、快取）。同一個 queryKey 全站只會真的下載一次
export function useArsenal() {
  return useQuery({ queryKey: ["arsenal"], queryFn: fetchArsenal });
}
// 只取需要的部分（select），元件拿到的就是槍的清單或槍種清單
export function useGuns() {
  return useQuery({ queryKey: ["arsenal"], queryFn: fetchArsenal, select: (d) => d.guns }).data || [];
}
export function useGunTypes() {
  return useQuery({ queryKey: ["arsenal"], queryFn: fetchArsenal, select: (d) => d.gunTypes }).data || [];
}
export function useCalibers() {
  return useQuery({ queryKey: ["arsenal"], queryFn: fetchArsenal, select: (d) => d.calibers }).data || [];
}

/* ---------- 繪圖引擎 ----------
   地圖、時間軸、詳細頁、口徑、3D 展示、試射場、防線這些 canvas／SVG 畫面，
   沿用原本寫好的程式（public/engine），資料讀完之後依序載入。 */
const ENGINE_FILES = ["data.js", "defense.js", "showcase.js", "core.js", "hero.js", "feel.js"];
let enginePromise = null;

function addScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.onload = resolve;
    s.onerror = () => reject(new Error("載入失敗：" + src));
    document.body.appendChild(s);
  });
}

export function loadEngine(data) {
  if (!enginePromise) {
    window.ARSENAL = data;
    window.ArsenalBridge = createBridge(store);
    enginePromise = ENGINE_FILES
      .reduce((p, f) => p.then(() => addScript(BASE + "engine/" + f + "?v=" + VERSION)), Promise.resolve())
      .then(() => {
        syncEngine(store);
        window.dispatchEvent(new Event("arsenal:ready"));
        return true;
      });
    enginePromise.catch(() => { enginePromise = null; });
  }
  return enginePromise;
}

// 引擎也用 react-query 管理載入狀態：資料到了（enabled）才開始載入
export function useEngine(data) {
  return useQuery({ queryKey: ["engine"], queryFn: () => loadEngine(data), enabled: !!data, staleTime: Infinity, retry: 0 });
}

// 給頁面用：取得引擎提供的函式（renderGun、renderMap…）
export const engine = () => window.ArsenalEngine;
