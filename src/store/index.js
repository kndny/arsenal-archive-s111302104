import { configureStore } from "@reduxjs/toolkit";
import favorites from "./favoritesSlice.js";
import compare from "./compareSlice.js";
import settings from "./settingsSlice.js";
import ui from "./uiSlice.js";
import { write } from "./storage.js";

// 前端狀態集中放在 Redux store：收藏、比較、設定、提示
export const store = configureStore({
  reducer: { favorites, compare, settings, ui }
});

// 狀態一改變就存回 localStorage，下次打開網站還在（只在內容真的變了才寫入）
let last = store.getState();
store.subscribe(() => {
  const s = store.getState();
  if (s.favorites !== last.favorites) write("arsenal-favs", s.favorites);
  if (s.compare !== last.compare) write("arsenal-compare", s.compare);
  if (s.settings !== last.settings) {
    if (s.settings.theme) write("arsenal-theme", s.settings.theme);
    if (s.settings.motionChosen) write("arsenal-motion", s.settings.motion);
    write("arsenal-sound", s.settings.sound ? "1" : "0");
  }
  last = s;
});
