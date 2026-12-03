import { useEffect, useRef } from "react";
import styles from "./Marquee.module.css";

const TEXT = "HG　SMG　AR　RF　MG　SG　".repeat(10);

/* 點陣跑馬燈：可以用手指（或滑鼠拖曳、觸控板）自己左右滑，沒人碰的時候自動慢慢往左跑。
   手機碰一下會停住，放開 1.5 秒後自己繼續。 */
export default function Marquee() {
  const boxRef = useRef(null);
  const aRef = useRef(null);

  useEffect(() => {
    const box = boxRef.current, a = aRef.current;
    let holdUntil = 0, hover = false, last = 0, acc = 0, drag = null, raf = 0;
    const reduced = () => document.documentElement.dataset.motion === "off";
    const hold = (ms) => { holdUntil = performance.now() + ms; };
    const loopW = () => a.offsetWidth || 1;   // 兩段一模一樣的文字，捲過一段就跳回來，看起來是無限循環
    const onScroll = () => {
      const w = loopW();
      if (box.scrollLeft >= w) box.scrollLeft -= w;
      else if (box.scrollLeft <= 0) box.scrollLeft += w;
    };
    const onTouchStart = () => hold(1e9);
    const onTouchEnd = () => hold(1500);
    const onWheel = () => hold(1500);
    const onEnter = () => { hover = true; };
    const onLeave = () => { hover = false; drag = null; };
    const onDown = (e) => {
      if (e.pointerType !== "mouse") return;
      drag = { x: e.clientX, left: box.scrollLeft };
      box.classList.add(styles.dragging);
    };
    const onMove = (e) => { if (drag) box.scrollLeft = drag.left - (e.clientX - drag.x); };
    const onUp = () => { if (drag) { drag = null; box.classList.remove(styles.dragging); hold(800); } };
    const step = (now) => {
      const dt = last ? Math.min(50, now - last) : 0; last = now;
      if (!reduced() && !hover && !drag && now > holdUntil && box.offsetParent !== null) {
        acc += dt * loopW() / 40000;            // 40 秒跑完一段
        if (acc >= 1) { const n = Math.floor(acc); acc -= n; box.scrollLeft += n; }
      }
      raf = requestAnimationFrame(step);
    };
    box.addEventListener("scroll", onScroll, { passive: true });
    box.addEventListener("touchstart", onTouchStart, { passive: true });
    box.addEventListener("touchend", onTouchEnd, { passive: true });
    box.addEventListener("wheel", onWheel, { passive: true });
    box.addEventListener("mouseenter", onEnter);
    box.addEventListener("mouseleave", onLeave);
    box.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    box.scrollLeft = 1;
    raf = requestAnimationFrame(step);
    // 離開首頁時把監聽和動畫都清掉
    return () => {
      cancelAnimationFrame(raf);
      box.removeEventListener("scroll", onScroll);
      box.removeEventListener("touchstart", onTouchStart);
      box.removeEventListener("touchend", onTouchEnd);
      box.removeEventListener("wheel", onWheel);
      box.removeEventListener("mouseenter", onEnter);
      box.removeEventListener("mouseleave", onLeave);
      box.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div className={styles.marquee + " " + styles.scroll} ref={boxRef} aria-hidden="true">
      <div className={styles.track}><span ref={aRef}>{TEXT}</span><span>{TEXT}</span></div>
    </div>
  );
}
