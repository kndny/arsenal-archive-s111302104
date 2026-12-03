import { useState } from "react";
import { motion } from "framer-motion";
import { useReveal } from "../utils/hooks.js";
import styles from "./Fold.module.css";

/* 首頁的區塊：手機上（720px 以下）預設收起，點標題展開；電腦版一律展開（收起的樣式只在手機生效）。
   捲到這個區塊時，用 framer-motion 淡入上移。
   aside：標題旁邊的東西（例如時間軸的左右按鈕），有的話標題外面會多包一層 .timeline-head */
export default function Fold({ title, className = "home-section", aside, children }) {
  const [open, setOpen] = useState(false);
  const reveal = useReveal();
  const toggle = () => {
    setOpen(!open);
    // 展開後讓地圖、時間軸重新量一次寬度
    setTimeout(() => window.dispatchEvent(new Event("resize")), 0);
  };
  const heading = (
    <h2 className={aside ? undefined : styles.head}>
      <button type="button" className={styles.toggle} aria-expanded={open} onClick={toggle}>
        {title}<span className={styles.sign} aria-hidden="true" />
      </button>
    </h2>
  );
  return (
    <motion.div className={className + " " + styles.fold + (open ? " " + styles.open : "")} {...reveal}>
      {aside ? <div className={"timeline-head " + styles.head}>{heading}{aside}</div> : heading}
      {children}
    </motion.div>
  );
}
