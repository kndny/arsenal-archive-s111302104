import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence } from "framer-motion";
import { useGuns } from "../api/arsenal.js";
import { CMP_MAX, setCompare } from "../store/compareSlice.js";
import { useTitle } from "../utils/hooks.js";
import Page from "../components/Page.jsx";
import GunCard from "../components/GunCard.jsx";
import styles from "./Favorites.module.css";

// 我的檔案夾：收藏存在 Redux（同時寫進 localStorage）。
// 取消收藏時卡片用 framer-motion 淡出，其他卡片以 layout 動畫滑動補位
export default function Favorites() {
  useTitle("我的檔案夾");
  const ids = useSelector((s) => s.favorites);
  const guns = useGuns();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const list = ids.map((id) => guns.find((g) => g.id === id)).filter(Boolean);

  const toCompare = () => {
    dispatch(setCompare(list.slice(0, CMP_MAX).map((g) => g.id)));
    navigate("/compare");
  };

  return (
    <Page name="favorites">
      <div className="page-title">
        <h1>我的檔案夾</h1>
        <p>收藏的槍械存在這個瀏覽器裡，更換裝置或清除瀏覽資料後就會消失。</p>
      </div>
      {list.length === 0 ? (
        <div className="empty-state">
          <p>目前還沒有收藏。點槍卡片或詳細頁的星星就能加入。</p>
          <Link className="btn btn-primary" to="/catalog">去圖鑑逛逛</Link>
        </div>
      ) : (
        <>
          <div className={styles.bar}>
            <p>共 {list.length} 把</p>
            {list.length >= 2 && <button className="btn" type="button" onClick={toCompare}>把前三把加入比較</button>}
          </div>
          <div className={"cards " + styles.grid}>
            <AnimatePresence>
              {list.map((g) => <GunCard key={g.id} gun={g} still animated />)}
            </AnimatePresence>
          </div>
        </>
      )}
    </Page>
  );
}
