import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { engine } from "../api/arsenal.js";
import { useTitle } from "../utils/hooks.js";
import Page from "../components/Page.jsx";

// 口徑對照：同一個比例尺的像素子彈、可旋轉的圓點子彈實驗室（繪圖引擎負責）
export default function Calibers() {
  useTitle("口徑對照");
  const { calId } = useParams();
  useEffect(() => { engine().renderCalibers(calId); }, [calId]);
  return (
    <Page name="calibers">
      <div className="page-title">
        <h1>口徑對照</h1>
        <p>數字大不代表更強：5.56mm 的彈頭比 9mm 細，槍口動能卻是 9mm 的三倍以上。彈殼裝的火藥多少，影響更大。</p>
      </div>
      <div id="caliber-body" />
    </Page>
  );
}
