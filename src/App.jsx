import { useEffect, useRef } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { MotionConfig } from "framer-motion";
import { useArsenal, useEngine } from "./api/arsenal.js";
import { useSystemDark } from "./utils/hooks.js";
import Header from "./components/Header.jsx";
import StatusBar from "./components/StatusBar.jsx";
import CompareTray from "./components/CompareTray.jsx";
import Toast from "./components/Toast.jsx";
import Footer from "./components/Footer.jsx";
import BottomNav from "./components/BottomNav.jsx";
import Home from "./pages/Home.jsx";
import Catalog from "./pages/Catalog.jsx";
import TypePage from "./pages/TypePage.jsx";
import GunDetail from "./pages/GunDetail.jsx";
import TablePage from "./pages/TablePage.jsx";
import Compare from "./pages/Compare.jsx";
import Calibers from "./pages/Calibers.jsx";
import Showcase from "./pages/Showcase.jsx";
import Games from "./pages/Games.jsx";
import Range from "./pages/Range.jsx";
import Favorites from "./pages/Favorites.jsx";
import NotFound from "./pages/NotFound.jsx";

/* 網站的網址（HashRouter，網址長這樣：…/#/gun/ak47）
   /                首頁
   /catalog         槍種圖鑑
   /type/:typeId    單一槍種
   /gun/:gunId      單一槍枝詳細
   /table           篩選比較表
   /compare         並排比較
   /calibers        口徑對照（/calibers/9x19 直接跳到某種子彈）
   /showcase        3D 展示（/showcase/ar 直接看某個槍種）
   /games           遊戲選單
   /range           試射場（/range/ak47 直接拿某把槍）
   /defense         防線
   /favorites       我的檔案夾 */
function AppRoutes() {
  const location = useLocation();
  // key 用網址：換頁時整頁重新建立，進場動畫每次都會播放
  return (
    <Routes location={location} key={location.pathname}>
      <Route path="/" element={<Home />} />
      <Route path="/catalog" element={<Catalog />} />
      <Route path="/type/:typeId" element={<TypePage />} />
      <Route path="/gun/:gunId" element={<GunDetail />} />
      <Route path="/table" element={<TablePage />} />
      <Route path="/compare" element={<Compare />} />
      <Route path="/calibers/:calId?" element={<Calibers />} />
      <Route path="/showcase/:typeId?" element={<Showcase />} />
      <Route path="/games" element={<Games />} />
      <Route path="/range/:gunId?" element={<Range />} />
      <Route path="/defense" element={<Range mode="defense" />} />
      <Route path="/favorites" element={<Favorites />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

// 把 Redux 裡的設定套用到整個網頁（<html> 上的 data-theme、data-motion），引擎的程式也讀得到
function useApplySettings(engineReady) {
  const { theme, motion, sound } = useSelector((s) => s.settings);
  const systemDark = useSystemDark();
  const isDark = theme ? theme === "dark" : systemDark;
  useEffect(() => {
    const root = document.documentElement;
    if (theme) root.dataset.theme = theme; else delete root.dataset.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isDark ? "#0E1B24" : "#17303F");
  }, [theme, isDark]);
  useEffect(() => { document.documentElement.dataset.motion = motion; }, [motion]);
  useEffect(() => { if (engineReady && window.ArsenalSound) window.ArsenalSound.set(sound); }, [sound, engineReady]);
  return motion;
}

export default function App() {
  const location = useLocation();
  const data = useArsenal();                  // react-query：讀取槍枝資料
  const eng = useEngine(data.data);           // 資料到了才載入繪圖引擎
  const ready = !!eng.data;
  const motion = useApplySettings(ready);

  // 換頁：回到頁面最上方，並播放換頁音效（第一次載入不播）
  const first = useRef(true);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (first.current) { first.current = false; return; }
    if (window.ArsenalSound) window.ArsenalSound.nav();
  }, [location.pathname]);

  const failed = data.error || eng.error;
  return (
    <MotionConfig reducedMotion={motion === "off" ? "always" : "never"}>
      {ready && <Header />}
      <main>
        {ready && <StatusBar />}
        {ready && <AppRoutes />}
        {!ready && !failed && <p className="app-loading" role="status">讀取檔案中…</p>}
        {failed && (
          <div className="page-title">
            <h1>資料讀取失敗</h1>
            <p>{String(failed.message || failed)}。請確認網路連線後再試一次。</p>
            <button className="btn btn-primary" type="button" onClick={() => (data.error ? data.refetch() : eng.refetch())}>重新讀取</button>
          </div>
        )}
      </main>
      {ready && <CompareTray />}
      {ready && <BottomNav />}
      <Toast />
      <Footer />
    </MotionConfig>
  );
}
