# 槍械檔案館 Arsenal Archive

一個用圓點與「檔案終端機」風格整理槍械知識的互動網站。
收錄 **56 把**經典槍械、**6 種**槍種、**18 種**口徑，可以查資料、比規格、轉動 3D 模型，也能在小遊戲裡實際「開槍」。

> 課程：前端工程設計與開發（國立臺北教育大學）
> 作者：吳吉恩

網址：https://kndny.github.io/arsenal-archive-s111302104/

---

## 網站內容

| 網址 | 頁面 | 可以做什麼 |
|---|---|---|
| `#/` | 首頁 | 由圓點組成、會變形的槍（點一下換一把）、世界地圖、槍械簡史、術語說明、資料統計 |
| `#/catalog` | 槍種圖鑑 | 六種槍種：手槍、衝鋒槍、突擊步槍、步槍、機槍、霰彈槍 |
| `#/type/:typeId` | 單一槍種 | 該槍種的全部槍枝卡片 |
| `#/gun/:gunId` | 槍枝檔案 | 規格、生活比喻、歷史、使用紀錄、小知識、相關槍枝 |
| `#/table` | 篩選比較表 | 依槍種、地區、國家、年代、名稱篩選，勾選後可以並排比較 |
| `#/compare` | 並排比較 | 能力雷達圖與規格對照表（最多 3 把） |
| `#/calibers` | 口徑對照 | 圓點子彈並排比大小，旁邊放一枚同比例的 10 元硬幣當對照 |
| `#/showcase` | 3D 展示 | 拖曳旋轉、查看零件、裝上配件、分解、播放射擊循環動畫 |
| `#/games` | 遊戲 | **試射場**（`#/range`）：第一人稱試射；**防線**（`#/defense`）：每一波挑選配件強化槍枝 |
| `#/favorites` | 我的檔案夾 | 收藏的槍 |

## 使用的技術（對照期末要求）

| 要求 | 本專案的做法 |
|---|---|
| Vite 專案 | `npm run dev` 開發、`npm run build` 打包（設定在 `vite.config.js`） |
| 檔案結構與 CSS Module | `src/components`、`src/pages` 每個元件旁邊放自己的 `*.module.css`；全站共用的設計規範放在 `src/styles/global.css` |
| 動態網站 | 記錄使用者的操作（收藏、比較清單、深淺色、動態、音效、遊戲最高分），並從伺服器讀取資料（`public/data/*.json`） |
| RWD | 電腦、平板、手機三種版面；手機首頁區塊可折疊、遊戲有觸控按鈕 |
| React Router | `HashRouter`，12 個網址（見上表），設定在 `src/App.jsx` |
| 動畫 | 換頁淡入、卡片依序浮現、首頁圓點變形、framer-motion 捲動浮現 |
| useState | 篩選比較表的條件、搜尋框、首頁折疊區塊 |
| Redux | `src/store`：收藏、比較、使用者設定、提示訊息四個 slice（Redux Toolkit） |
| react-query | `src/api/arsenal.js`：用 `useQuery` 讀取槍枝資料，處理讀取中、失敗重試、快取 |
| Git | 以 GitHub 管理版本，推送後由 GitHub Actions 自動打包、發布 |
| 加分：Framer Motion 版面動畫 | 收藏頁取消收藏時，卡片淡出、其他卡片用 `layout` 動畫滑動補位 |
| 加分：PWA 離線功能 | `public/manifest.webmanifest` 與 `public/sw.js`：可加到手機主畫面，看過的頁面離線也能開 |

### 互動特色
- 圖鑑卡片的圓點會被游標推開，點一下會整片炸開
- 文字裡的槍械術語滑過去就會顯示解釋
- 全站搜尋（按 `/` 開始輸入）
- 深色模式、音效開關、動態效果開關

## 設計規範

| 項目 | 內容 |
|---|---|
| 色彩（3 色） | 墨藍 `#17303F`、冷白 `#EDF0EE`、訊號黃 `#D9C45A` |
| 字型（3 種） | 標題 Noto Serif TC、內文 Noto Sans TC、點陣字 Doto（只用於英文與數字） |
| 字級（3 種） | 標題 3rem、副標 1.25rem、內文 1rem |
| 風格 | 「檔案終端機」：每把槍是一份檔案，搭配圓點（dot matrix）元素 |

## 檔案結構

```
arsenal-archive/
├─ index.html                 Vite 的入口頁面
├─ package.json               套件清單與指令
├─ vite.config.js             Vite 設定
├─ .github/workflows/deploy.yml   推送後自動打包並發布到 GitHub Pages
├─ src/
│  ├─ main.jsx                啟動 React：Redux、react-query、Router
│  ├─ App.jsx                 版面與所有網址（路由）
│  ├─ api/arsenal.js          讀取資料（react-query）、載入繪圖引擎
│  ├─ store/                  Redux：favorites、compare、settings、ui
│  ├─ components/             Header、StatusBar、TileList、GunCard、Fold、Marquee、CompareTray、Toast…（各自的 .module.css）
│  ├─ pages/                  每一頁一個元件：Home、Catalog、TypePage、GunDetail、TablePage…
│  ├─ utils/                  小工具（像素圖資料、自訂 hooks、PWA）
│  └─ styles/global.css       全站共用的設計規範
└─ public/                    原封不動複製到網站上的檔案
   ├─ data/                   槍枝、槍種、口徑、補充資料、圓點圖（JSON）
   ├─ engine/                 繪圖引擎：地圖、時間軸、詳細頁、3D 展示、試射場、防線（canvas／SVG）
   ├─ images/                 槍枝照片、圓點圖、網站圖示
   ├─ manifest.webmanifest    PWA 設定
   └─ sw.js                   Service Worker（離線功能）
```

React 負責頁面、網址與狀態；canvas 與大型 SVG 的畫面（地圖、3D 展示、遊戲）沿用自己寫的繪圖引擎，
React 把容器交給引擎去畫，引擎透過 `ArsenalBridge` 讀寫同一個 Redux store。

## 怎麼開啟

- **線上：** 打開上方的網站連結
- **本機開發：** 安裝 [Node.js](https://nodejs.org/)（22 版以上）後，在資料夾裡執行
  ```
  npm install
  npm run dev
  ```

## 聲明

本網站為課堂作業，非商業用途。槍枝資料整理自公開的歷史與規格資料。
照片取自網路，僅供學習展示，版權屬原作者所有；如有疑慮，將立即移除。
3D 模型與圓點圖為示意，不代表實際尺寸與構造。
