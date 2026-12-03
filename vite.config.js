import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base: "./" 讓打包後的檔案用相對路徑，放在 GitHub Pages 的子資料夾
// （kndny.github.io/arsenal-archive-s111302104/）也能正常讀取
export default defineConfig({
  plugins: [react()],
  base: "./",
  css: {
    modules: {
      // CSS Module 的 class 名稱：開發時看得出是哪個元件，例如 Header_nav__a1b2c
      generateScopedName: "[name]_[local]__[hash:base64:5]"
    }
  }
});
