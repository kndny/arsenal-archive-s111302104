import { createSlice } from "@reduxjs/toolkit";

// 畫面上的暫時狀態：底部的小提示（toast）
const uiSlice = createSlice({
  name: "ui",
  initialState: { toast: null },
  reducers: {
    showToast: {
      reducer(state, action) { state.toast = action.payload; },
      prepare(text) { return { payload: { text, id: Date.now() } }; }
    },
    hideToast(state) { state.toast = null; }
  }
});

export const { showToast, hideToast } = uiSlice.actions;
export default uiSlice.reducer;
