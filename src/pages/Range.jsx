import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { engine } from "../api/arsenal.js";
import { useTitle } from "../utils/hooks.js";
import Page from "../components/Page.jsx";

// 試射場（mode 省略）與防線（mode = "defense"）共用同一個遊戲引擎。
// 離開頁面時一定要 stopRange：停掉計時器、動畫、鍵盤監聽
export default function Range({ mode }) {
  const defense = mode === "defense";
  useTitle(defense ? "防線" : "試射場");
  const { gunId } = useParams();      // 從槍的詳細頁「去試射」進來時，網址會帶槍的代號
  useEffect(() => {
    const E = engine();
    E.renderRange(defense ? "defense" : undefined, gunId);
    return () => E.stopRange();
  }, [defense, gunId]);
  return (
    <Page name={defense ? "defense" : "range"}>
      {/* 遊戲頁的標題縮成一條細列，遊戲畫面一進來就能完整看到 */}
      <div className="page-title game-title">
        <h1>{defense ? "防線" : "試射場"}</h1>
        {defense && <p>在實戰中體驗槍械性能與配件的影響吧。</p>}
        <p className="touch-note">偵測到您使用觸控螢幕。遊戲可以正常遊玩，搭配鍵盤與滑鼠體驗更佳。</p>
        <Link className="back-link" to="/games">回到遊戲</Link>
      </div>
      <div id={defense ? "defense-app" : "range-app"} />
    </Page>
  );
}
