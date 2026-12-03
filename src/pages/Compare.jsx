import { useEffect } from "react";
import { useSelector } from "react-redux";
import { engine } from "../api/arsenal.js";
import { useTitle } from "../utils/hooks.js";
import Page from "../components/Page.jsx";

// 並排比較：雷達圖與比較表由繪圖引擎畫；比較清單在 Redux，清單一變就重畫
export default function Compare() {
  useTitle("並排比較");
  const cmp = useSelector((s) => s.compare);
  useEffect(() => { engine().renderCompare(); }, [cmp]);
  return (
    <Page name="compare">
      <div className="page-title"><h1>並排比較</h1></div>
      <div id="compare-body" />
    </Page>
  );
}
