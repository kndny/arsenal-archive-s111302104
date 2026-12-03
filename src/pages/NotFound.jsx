import { Link } from "react-router-dom";
import { useTitle } from "../utils/hooks.js";
import Page from "../components/Page.jsx";

// 找不到的網址
export default function NotFound() {
  useTitle("找不到頁面");
  return (
    <Page name="notfound">
      <div className="page-title">
        <h1>找不到這一頁</h1>
        <p>網址可能打錯了，或這個檔案已經移走。</p>
        <Link className="btn btn-primary" to="/">回到首頁</Link>
      </div>
    </Page>
  );
}
