import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { hideToast } from "../store/uiSlice.js";
import styles from "./Toast.module.css";

// 底部的小提示，出現 1.8 秒後自動消失
export default function Toast() {
  const toast = useSelector((s) => s.ui.toast);
  const dispatch = useDispatch();
  const lastText = useRef("");          // 消失時文字先留著，淡出動畫才看得到
  if (toast) lastText.current = toast.text;
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => dispatch(hideToast()), 1800);
    return () => clearTimeout(t);
  }, [toast, dispatch]);
  return <div className={styles.toast + (toast ? " " + styles.on : "")} role="status">{lastText.current}</div>;
}
