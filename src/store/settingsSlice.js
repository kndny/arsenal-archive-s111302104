import { createSlice } from "@reduxjs/toolkit";
import { readText } from "./storage.js";

// 使用者設定：深淺色、動態效果、音效。初始值和 index.html 開頭的小程式一致
const theme = readText("arsenal-theme");                 // "light"、"dark"，或 null（跟著系統）
const motion = document.documentElement.dataset.motion === "off" ? "off" : "on";

const settingsSlice = createSlice({
  name: "settings",
  initialState: {
    theme: theme === "light" || theme === "dark" ? theme : null,
    motion,
    motionChosen: readText("arsenal-motion") !== null,   // 使用者自己選過才存檔，否則一直跟著系統
    sound: readText("arsenal-sound") === "1"
  },
  reducers: {
    setTheme(state, action) { state.theme = action.payload; },
    toggleMotion(state) { state.motion = state.motion === "on" ? "off" : "on"; state.motionChosen = true; },
    toggleSound(state) { state.sound = !state.sound; }
  }
});

export const { setTheme, toggleMotion, toggleSound } = settingsSlice.actions;
export default settingsSlice.reducer;
