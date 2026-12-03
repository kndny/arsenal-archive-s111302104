import { createSlice } from "@reduxjs/toolkit";
import { readJSON } from "./storage.js";

// 收藏：一串槍的代號，例如 ["ak47", "mp5"]。存在瀏覽器的 localStorage（arsenal-favs）
const initial = readJSON("arsenal-favs", []);

const favoritesSlice = createSlice({
  name: "favorites",
  initialState: Array.isArray(initial) ? initial : [],
  reducers: {
    toggleFavorite(state, action) {
      const id = action.payload;
      return state.includes(id) ? state.filter((x) => x !== id) : [...state, id];
    }
  }
});

export const { toggleFavorite } = favoritesSlice.actions;
export default favoritesSlice.reducer;
