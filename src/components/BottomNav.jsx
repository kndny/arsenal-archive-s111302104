import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import PixelArt, { GunIcon, StarIcon } from "./PixelArt.jsx";
import { logoPixels, rowsToRects } from "../utils/pixels.js";
import { sectionOf } from "./Header.jsx";
import styles from "./BottomNav.module.css";

// 像素圖示（# 是亮的格子）
const homeIcon = rowsToRects(["....#....", "...###...", "..#####..", ".#######.", "#########", ".##...##.", ".##.#.##.", ".##.#.##.", ".#######."]);
const tableIcon = rowsToRects(["#########", "#...#...#", "#########", "#...#...#", "#########", "#...#...#", "#########"]);
const moreIcon = rowsToRects(["##..##..##", "##..##..##"]);

const TABS = [
  { to: "/", key: "home", label: "首頁", icon: <PixelArt rects={homeIcon} w={9} h={9} /> },
  { to: "/catalog", key: "catalog", label: "圖鑑", icon: <GunIcon type="ar" /> },
  { to: "/table", key: "table", label: "比較", icon: <PixelArt rects={tableIcon} w={9} h={7} /> },
  { to: "/games", key: "games", label: "遊戲", icon: <PixelArt rects={logoPixels} w={12} h={12} /> }
];
const MORE = [
  { to: "/calibers", key: "calibers", label: "口徑對照" },
  { to: "/showcase", key: "showcase", label: "3D 展示" },
  { to: "/favorites", key: "favorites", label: "我的收藏" }
];

/* 手機專用的底部分頁列（像手機 App 一樣，拇指好按）。電腦版不顯示，用頁首的導覽。
   比較少用的頁面收在「更多」裡；收藏的數量也顯示在「更多」上。 */
export default function BottomNav() {
  const { pathname } = useLocation();
  const favCount = useSelector((s) => s.favorites.length);
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const current = sectionOf(pathname);
  const inMore = MORE.some((m) => m.key === current);

  // 換頁就收起「更多」；點選單以外的地方也收起
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  return (
    <nav className={styles.bar} aria-label="主選單（手機）" ref={box}>
      {TABS.map((t) => (
        <Link key={t.key} to={t.to} className={styles.tab} aria-current={current === t.key ? "page" : undefined}>
          <span className={styles.icon} aria-hidden="true">{t.icon}</span>
          {t.label}
        </Link>
      ))}
      <button
        type="button"
        className={styles.tab}
        aria-expanded={open}
        aria-current={inMore ? "page" : undefined}
        onClick={() => setOpen(!open)}
      >
        <span className={styles.icon} aria-hidden="true"><PixelArt rects={moreIcon} w={10} h={6} /></span>
        更多
        {favCount > 0 && <span className={styles.badge}>{favCount}</span>}
      </button>
      {open && (
        <ul className={styles.sheet}>
          {MORE.map((m) => (
            <li key={m.key}>
              <Link to={m.to} aria-current={current === m.key ? "page" : undefined}>
                {m.key === "favorites" && <StarIcon on={favCount > 0} />}
                {m.label}
                {m.key === "favorites" && favCount > 0 && <span className={styles.badge}>{favCount}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
