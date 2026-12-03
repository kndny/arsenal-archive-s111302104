import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { engine } from "../api/arsenal.js";
import { useTitle } from "../utils/hooks.js";
import Page from "../components/Page.jsx";

// 3D 展示：圓點組成的 3D 槍，可旋轉、看零件、裝配件、播放射擊循環（engine/showcase.js）
export default function Showcase() {
  useTitle("3D 展示");
  const { typeId } = useParams();
  useEffect(() => { engine().renderShowcase(typeId); }, [typeId]);
  return (
    <Page name="showcase">
      <div className="page-title"><h1>3D 展示</h1></div>
      <div id="showcase-body" />
    </Page>
  );
}
