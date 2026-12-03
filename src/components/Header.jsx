import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useGuns, useGunTypes } from "../api/arsenal.js";
import { setTheme, toggleMotion, toggleSound } from "../store/settingsSlice.js";
import { useSystemDark } from "../utils/hooks.js";
import PixelArt from "./PixelArt.jsx";
import { logoPixels } from "../utils/pixels.js";
import styles from "./Header.module.css";

const LINKS = [
  { to: "/", key: "home", label: "首頁" },
  { to: "/catalog", key: "catalog", label: "槍種圖鑑" },
  { to: "/table", key: "table", label: "篩選比較表" },
  { to: "/calibers", key: "calibers", label: "口徑對照" },
  { to: "/showcase", key: "showcase", label: "3D 展示" },
  { to: "/games", key: "games", label: "遊戲" },
  { to: "/favorites", key: "favorites", label: "收藏" }
];

// 導覽列要標示哪一個：詳細頁算在圖鑑底下、試射場與防線算在遊戲底下、並排比較算在比較表底下
export function sectionOf(pathname) {
  const first = pathname.split("/")[1] || "home";
  if (first === "gun" || first === "type") return "catalog";
  if (first === "range" || first === "defense") return "games";
  if (first === "compare") return "table";
  return first;
}

/* ---------- 全站搜尋：輸入槍名、國家、口徑、年份 ---------- */
function SearchBox() {
  const guns = useGuns();
  const gunTypes = useGunTypes();
  const navigate = useNavigate();
  const location = useLocation();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const input = useRef(null);
  const box = useRef(null);

  const typeName = (id) => (gunTypes.find((t) => t.id === id) || {}).name || "";
  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const out = [];
    gunTypes.forEach((t) => {
      if (t.name.toLowerCase().includes(s) || t.code.toLowerCase() === s)
        out.push({ to: "/type/" + t.id, title: t.name, sub: "槍種・" + guns.filter((g) => g.type === t.id).length + " 把", score: 5 });
    });
    guns.forEach((g) => {
      let n = 0;
      if (g.name.toLowerCase().includes(s) || g.id.includes(s)) n = g.name.toLowerCase().startsWith(s) ? 6 : 4;
      else if (g.country.toLowerCase().includes(s)) n = 2;
      else if (g.caliber.toLowerCase().includes(s) || g.action.toLowerCase().includes(s)) n = 2;
      else if (String(g.year) === s) n = 2;
      else if (typeName(g.type).includes(s)) n = 1;
      if (n) out.push({ to: "/gun/" + g.id, title: g.name, sub: typeName(g.type) + "・" + g.country + "・" + g.year, score: n });
    });
    return out.sort((a, b) => b.score - a.score).slice(0, 8);
  }, [q, guns, gunTypes]);

  const close = () => { setOpen(false); setActive(-1); };
  const go = (to) => { navigate(to); setQ(""); close(); };

  // 點搜尋框以外的地方就關閉；按 / 直接開始搜尋（遊戲頁不搶這個鍵）
  useEffect(() => {
    const onClick = (e) => { if (box.current && !box.current.contains(e.target)) close(); };
    const onKey = (e) => {
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      const inGame = /^\/(range|defense)/.test(location.pathname);
      if (e.key === "/" && !/INPUT|SELECT|TEXTAREA/.test(tag) && !inGame) { e.preventDefault(); input.current.focus(); }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); };
  }, [location.pathname]);

  const onKeyDown = (e) => {
    const n = items.length;
    if (e.key === "ArrowDown" && n) { e.preventDefault(); setActive((active + 1) % n); }
    else if (e.key === "ArrowUp" && n) { e.preventDefault(); setActive((active - 1 + n) % n); }
    else if (e.key === "Enter" && n) { e.preventDefault(); go(items[active >= 0 ? active : 0].to); input.current.blur(); }
    else if (e.key === "Escape") { setQ(""); close(); input.current.blur(); }
  };
  const show = open && q.trim() !== "";

  return (
    <div className={styles.search} role="search" ref={box}>
      <input
        ref={input}
        id="site-q"
        type="search"
        placeholder="搜尋槍名、國家、口徑　按 / 開始"
        aria-label="搜尋全站的槍"
        autoComplete="off"
        aria-controls="search-results"
        aria-expanded={show}
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }}
        onKeyDown={onKeyDown}
      />
      <ul id="search-results" className={styles.results} role="listbox" hidden={!show}>
        {show && items.length === 0 && <li className="none">找不到「{q.trim()}」</li>}
        {show && items.map((it, i) => (
          <li key={it.to} role="option" aria-selected={i === active}>
            <Link to={it.to} className={i === active ? styles.on : undefined} onClick={() => { setQ(""); close(); }}>
              <b>{it.title}</b><span>{it.sub}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- 頁首 ---------- */
export default function Header() {
  const location = useLocation();
  const dispatch = useDispatch();
  const favCount = useSelector((s) => s.favorites.length);
  const { theme, motion, sound } = useSelector((s) => s.settings);
  const systemDark = useSystemDark();
  const isDark = theme ? theme === "dark" : systemDark;
  const current = sectionOf(location.pathname);

  return (
    <header className={styles.header}>
      <Link className={styles.brand} to="/">
        <span className={styles.logo} aria-hidden="true"><PixelArt rects={logoPixels} w={12} h={12} /></span>
        槍械檔案館
      </Link>
      <SearchBox />
      <nav aria-label="主選單">
        {LINKS.map((l) => (
          <Link key={l.key} to={l.to} aria-current={current === l.key ? "page" : undefined}>
            {l.label}
            {l.key === "favorites" && <span className={styles.badge} hidden={favCount === 0}>{favCount}</span>}
          </Link>
        ))}
      </nav>
      {/* 「開／關」放在 span 裡：手機空間不夠時只顯示「動態」「音效」，用按鈕底色表示開或關 */}
      <button
        type="button"
        className={styles.toggle + " " + styles.motion}
        aria-pressed={motion === "on"}
        title="切換動畫與特效（預設跟著電腦的「減少動態」設定）"
        onClick={() => dispatch(toggleMotion())}
      >
        動態<span className={styles.state}>{motion === "on" ? " 開" : " 關"}</span>
      </button>
      <button
        type="button"
        data-sound-toggle=""
        className={styles.toggle + " " + styles.sound}
        aria-pressed={sound}
        onClick={() => dispatch(toggleSound())}
      >
        音效<span className={styles.state}>{sound ? " 開" : " 關"}</span>
      </button>
      <button
        type="button"
        className={styles.toggle}
        aria-label={isDark ? "切換成淺色模式" : "切換成深色模式"}
        onClick={() => dispatch(setTheme(isDark ? "light" : "dark"))}
      >
        {isDark ? "淺色" : "深色"}
      </button>
    </header>
  );
}
