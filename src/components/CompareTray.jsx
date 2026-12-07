import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useGuns } from "../api/arsenal.js";
import { clearCompare, toggleCompare } from "../store/compareSlice.js";
import { showToast } from "../store/uiSlice.js";
import styles from "./CompareTray.module.css";

// 畫面底部的比較匣：選了槍就出現，可以移除、清空或開始比較
export default function CompareTray() {
  const ids = useSelector((s) => s.compare);
  const guns = useGuns();
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const list = ids.map((id) => guns.find((g) => g.id === id)).filter(Boolean);
  // 比較頁本身、試射場與防線（會擋住遊戲畫面）不顯示
  const hidden = list.length === 0 || /^\/(compare|range|defense)/.test(pathname);

  // 比較匣出現時，頁面底部多留一點空間，才不會蓋住內容
  useEffect(() => {
    document.body.classList.toggle("has-tray", !hidden);
    return () => document.body.classList.remove("has-tray");
  }, [hidden]);

  if (hidden) return null;
  const ready = list.length >= 2;
  return (
    <div className={styles.tray} id="compare-tray">
      <span className={styles.title}>比較</span>
      <ul>
        {list.map((g) => (
          <li key={g.id}>
            <span>{g.name}</span>
            <button className="chip-x" type="button" aria-label={"移除 " + g.name} onClick={() => dispatch(toggleCompare(g.id))}>×</button>
          </li>
        ))}
      </ul>
      <Link
        className={"btn btn-primary" + (ready ? "" : " " + styles.disabled)}
        to="/compare"
        onClick={(e) => { if (!ready) { e.preventDefault(); dispatch(showToast("再選一把槍就能比較了")); } }}
      >
        {ready ? "開始比較（" + list.length + "）" : "再選一把"}
      </Link>
      <button className="btn" type="button" onClick={() => dispatch(clearCompare())}>清空</button>
    </div>
  );
}
