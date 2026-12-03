import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import { engine, useGuns, useGunTypes } from "../api/arsenal.js";
import { useReveal, useTitle } from "../utils/hooks.js";
import { logoPixels } from "../utils/pixels.js";
import { two } from "../utils/gun.js";
import Page from "../components/Page.jsx";
import Fold from "../components/Fold.jsx";
import Marquee from "../components/Marquee.jsx";
import TileList from "../components/TileList.jsx";
import PixelArt, { GunIcon } from "../components/PixelArt.jsx";

export default function Home() {
  useTitle("");
  const guns = useGuns();
  const gunTypes = useGunTypes();
  const navigate = useNavigate();
  const motionSetting = useSelector((s) => s.settings.motion);
  const reveal = useReveal();

  // 首頁主視覺：圓點組成的槍（engine/hero.js）。動態設定改變時重新掛載一次
  useEffect(() => window.mountHero(), [motionSetting]);

  // 世界地圖、時間軸、術語、統計：由繪圖引擎畫進下面的容器
  useEffect(() => {
    const E = engine();
    E.renderMap();
    E.renderFacts();
    E.renderTerms();
    E.renderTimeline();
    E.setupTimelineNav();
    E.updateTimelineNav();
  }, []);

  const randomGun = () => navigate("/gun/" + guns[Math.floor(Math.random() * guns.length)].id);

  const quick = [
    { to: "/catalog", icon: <GunIcon type="ar" />, code: "CATALOG", name: "槍種圖鑑", desc: "依六大槍種瀏覽，了解每把槍的簡介與歷史背景。", extra: "共 " + guns.length + " 把" },
    { to: "/showcase", icon: <GunIcon type="rf" />, code: "SHOWCASE", name: "3D 展示", desc: "旋轉圓點模型，看零件、裝配件、播放射擊循環。", extra: "六種模型" },
    { to: "/table", icon: <GunIcon type="smg" />, code: "TABLE", name: "篩選比較表", desc: "依槍種、國家與年代篩選，並排比較多把槍的差異。", extra: "最多比較 3 把" },
    { to: "/range", icon: <PixelArt rects={logoPixels} w={12} h={12} />, narrow: true, code: "RANGE", name: "試射場", desc: "實際試射，感受每把槍不同的後座力吧。", extra: "六種槍種" },
    { to: "/defense", icon: <GunIcon type="mg" />, code: "DEFENSE", name: "防線", desc: "用槍械守住防線，每一波挑選配件強化自己吧。", extra: "無盡模式" }
  ];

  return (
    <Page name="home">
      <div className="hero">
        <div className="hero-top">
          <p className="wordmark" aria-hidden="true">ARSENAL<br />ARCHIVE</p>
          <ul className="stats" aria-label="收錄數量">
            <li><span className="num">{two(guns.length)}</span>槍枝</li>
            <li><span className="num">{two(gunTypes.length)}</span>槍種</li>
          </ul>
        </div>
        <div className="hero-art" id="hero-art">
          <canvas className="hero-dots" id="hero-dots" role="img" aria-label="圓點組成的槍。點一下換下一把槍。" />
          <div className="hero-art-bar">
            <p className="hero-art-label" id="hero-art-label" />
            <button className="btn" id="hero-next" type="button">換一把</button>
          </div>
        </div>
        <h1>槍械檔案館</h1>
        <p>整理六大槍種的經典槍械，可依槍種、國家或口徑瀏覽與比較。</p>
        <div className="actions">
          <Link className="btn btn-primary" to="/catalog">瀏覽槍種圖鑑</Link>
          <Link className="btn" to="/table">篩選比較表</Link>
          <button className="btn" type="button" onClick={randomGun}>隨機看一把</button>
        </div>
      </div>

      <Marquee />

      <motion.div className="home-section" {...reveal}>
        <h2>從這裡開始</h2>
        <TileList items={quick} quick label="快速入口" />
      </motion.div>

      <Fold title="世界地圖">
        <p className="map-hint">亮起的點是此網站有收錄槍枝的國家，點一下即可查看該國家的槍。地圖可以拖曳移動。</p>
        <div className="map-stage">
          <div className="world-map" id="world-map" />
          <div className="map-panel" id="map-panel" aria-live="polite" />
        </div>
        <div className="map-time">
          <button className="map-chip" id="map-play" type="button">播放</button>
          <label className="map-time-label" htmlFor="map-year">年份</label>
          <input id="map-year" type="range" min="1870" max="2026" step="1" defaultValue="2026" />
          <output id="map-year-out" htmlFor="map-year">全部</output>
          <button className="map-chip" id="map-all" type="button">顯示全部</button>
          <p className="map-time-info" id="map-year-info" />
        </div>
        <details className="map-countries">
          <summary id="map-chips-title">國家列表</summary>
          <div className="map-chips" id="map-chips" />
        </details>
      </Fold>

      <Fold
        title="槍械簡史"
        className="timeline-section"
        aside={
          <div className="timeline-nav">
            <button className="pixel-btn" id="tl-prev" type="button" aria-label="往前看" />
            <button className="pixel-btn" id="tl-next" type="button" aria-label="往後看" />
          </div>
        }
      >
        <div className="timeline-viewport" id="timeline-viewport" tabIndex={0} aria-label="槍械簡史，可左右捲動">
          <ol className="timeline" id="timeline" />
        </div>
      </Fold>

      <Fold title="術語說明">
        <div className="terms" id="terms" />
      </Fold>

      <Fold title="資料統計">
        <div className="stats-row" id="facts" />
      </Fold>

      <motion.div className="intro" {...reveal}>
        <h2>關於這個網站</h2>
        <p className="lead">身在台灣，我們很少有機會接觸真實的槍械。這個網站整理了各種經典槍械的資訊，希望讓對槍械有興趣的人，更容易看懂它們的差異與特色。</p>
      </motion.div>
    </Page>
  );
}
