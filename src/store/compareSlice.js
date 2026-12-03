import { createSlice } from "@reduxjs/toolkit";
import { readJSON } from "./storage.js";
import { showToast } from "./uiSlice.js";

export const CMP_MAX = 3;
const initial = readJSON("arsenal-compare", []);

// 並排比較：最多三把
const compareSlice = createSlice({
  name: "compare",
  initialState: Array.isArray(initial) ? initial.slice(0, CMP_MAX) : [],
  reducers: {
    toggleCompare(state, action) {
      const id = action.payload;
      if (state.includes(id)) return state.filter((x) => x !== id);
      if (state.length >= CMP_MAX) return state;
      return [...state, id];
    },
    setCompare(state, action) {
      return action.payload.slice(0, CMP_MAX);
    },
    clearCompare() {
      return [];
    }
  }
});

export const { toggleCompare, setCompare, clearCompare } = compareSlice.actions;

// 加入比較前先檢查數量：滿了就跳出提示，不加入（thunk：可以讀目前的 state 再決定要 dispatch 什麼）
export const toggleCompareChecked = (id) => (dispatch, getState) => {
  const list = getState().compare;
  if (!list.includes(id) && list.length >= CMP_MAX) {
    dispatch(showToast("最多同時比較 " + CMP_MAX + " 把，先移除一把"));
    return;
  }
  dispatch(toggleCompare(id));
};

export default compareSlice.reducer;
