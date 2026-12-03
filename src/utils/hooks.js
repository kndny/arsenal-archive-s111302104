import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

// 設定網頁標題（瀏覽器分頁上的字）
export function useTitle(part) {
  useEffect(() => {
    document.title = (part ? part + "｜" : "") + "槍械檔案館 Arsenal Archive";
  }, [part]);
}

// 系統目前是不是深色模式（使用者沒手動選時，網站跟著系統）
export function useSystemDark() {
  const mq = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const [dark, setDark] = useState(mq ? mq.matches : false);
  useEffect(() => {
    if (!mq || !mq.addEventListener) return undefined;
    const on = () => setDark(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return dark;
}

// 捲到才浮現（framer-motion 的 whileInView）。動態效果關閉時不做動畫
export function useReveal(delay = 0) {
  const motion = useSelector((s) => s.settings.motion);
  if (motion === "off") return {};
  return {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.12 },
    transition: { duration: 0.6, ease: "easeOut", delay }
  };
}
