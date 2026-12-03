import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { engine } from "../api/arsenal.js";
import { useTitle } from "../utils/hooks.js";
import Page from "../components/Page.jsx";

// 單一槍枝詳細頁：檔案卡、照片、規格、生活比喻、歷史、相關槍枝……由繪圖引擎的 renderGun 畫進容器
export default function GunDetail() {
  const { gunId } = useParams();
  const box = useRef(null);
  const [name, setName] = useState("");
  useTitle(name);

  useEffect(() => {
    const gun = engine().renderGun(gunId);
    setName(gun ? gun.name : "");
    // 區塊依序浮現：每一塊記下自己的順序
    Array.from(box.current.children).forEach((n, i) => n.style.setProperty("--i", Math.min(i, 14)));
  }, [gunId]);

  return (
    <Page name="gun">
      <div id="gun-detail" ref={box} />
    </Page>
  );
}
