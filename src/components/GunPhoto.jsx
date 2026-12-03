import { useRef, useState } from "react";
import { GunIcon } from "./PixelArt.jsx";

const BASE = import.meta.env.BASE_URL;

// 沒有照片時的預設圖：點陣背景加像素槍
function Placeholder({ type }) {
  return (
    <div className="art">
      <GunIcon type={type} />
      <span className="art-note">尚無照片</span>
    </div>
  );
}

// 一般照片：載入前顯示骨架，載入完成後淡入；找不到檔案就換成預設圖
function Plain({ gun }) {
  const [state, setState] = useState("loading");
  if (state === "error") return <Placeholder type={gun.type} />;
  return (
    <img
      className={state === "loading" ? "is-loading" : undefined}
      src={BASE + "images/photos/" + gun.id + ".jpg"}
      alt={gun.name}
      loading="lazy"
      onLoad={() => setState("ok")}
      onError={() => setState("error")}
    />
  );
}

/* 點陣照片：平常是圓點組成的點陣版，游標（或手指）移到哪裡，那一圈就變回真實照片。
   still 為 true 時只放實拍照片（收藏頁用）。圖缺檔時退回一般照片。
   滑鼠經過時圓點被推開的效果在 engine/feel.js（用事件委派，React 畫的卡片也適用）。 */
export default function GunPhoto({ gun, still = false, big = false }) {
  const ref = useRef(null);
  const [failed, setFailed] = useState(false);
  if (failed) return <Plain gun={gun} />;

  const move = (e) => {
    const box = ref.current;
    if (!box) return;
    const r = box.getBoundingClientRect();
    box.style.setProperty("--mx", e.clientX - r.left + "px");
    box.style.setProperty("--my", e.clientY - r.top + "px");
    box.classList.add("is-touched");
  };
  const lazy = big ? undefined : "lazy";

  if (still) {
    return (
      <div className="dm still">
        <img className="real" src={BASE + "images/photos/" + gun.id + ".jpg"} alt={gun.name} onError={() => setFailed(true)} />
      </div>
    );
  }
  return (
    <div
      className="dm"
      ref={ref}
      onPointerMove={move}
      onPointerDown={move}
      onPointerLeave={() => ref.current && ref.current.style.setProperty("--mx", "-999px")}
    >
      <img className="dots" src={BASE + "images/dots/" + gun.id + ".png"} alt="" aria-hidden="true" loading={lazy} onError={() => setFailed(true)} />
      <img className="real" src={BASE + "images/photos/" + gun.id + ".jpg"} alt={gun.name} loading={lazy} onError={() => setFailed(true)} />
    </div>
  );
}
