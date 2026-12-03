import { toggleFavorite } from "./favoritesSlice.js";
import { toggleCompareChecked } from "./compareSlice.js";
import { showToast } from "./uiSlice.js";

// 繪圖引擎（public/engine/*.js）不是 React 寫的，它透過這個「橋」讀寫 Redux store：
// 例如詳細頁的「收藏」按鈕是引擎畫的，按下去時呼叫 ArsenalBridge.toggleFav，狀態仍然只存在 store 裡。
export function createBridge(store) {
  return {
    getState: () => store.getState(),
    toggleFav: (id) => store.dispatch(toggleFavorite(id)),
    toggleCompare: (id) => store.dispatch(toggleCompareChecked(id)),
    toast: (text) => store.dispatch(showToast(text))
  };
}

// store 改變時，通知引擎更新它畫的按鈕
export function syncEngine(store) {
  let last = null;
  const run = () => {
    const s = store.getState();
    if (last && s.favorites === last.favorites && s.compare === last.compare) return;
    last = s;
    if (window.ArsenalEngine) window.ArsenalEngine.engineSync(s);
  };
  run();
  return store.subscribe(run);
}
