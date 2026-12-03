import { Link } from "react-router-dom";
import styles from "./TileList.module.css";

/* 大磚列表：首頁快速入口、槍種圖鑑、遊戲選單共用。
   items：[{ to, icon, narrow, code, name, desc, extra }] */
export default function TileList({ items, quick = false, label }) {
  return (
    <ul className={styles.list + (quick ? " " + styles.quick : "")} aria-label={label}>
      {items.map((t, i) => (
        <li key={t.to} style={{ "--i": i }}>
          <Link to={t.to}>
            <span className={"icon " + styles.icon + (t.narrow ? " " + styles.narrow : "")}>{t.icon}</span>
            <span className={styles.code}>{t.code}</span>
            <span className={styles.name}>{t.name}</span>
            <span className={styles.desc}>{t.desc}</span>
            {t.extra && <span className={styles.examples}>{t.extra}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
