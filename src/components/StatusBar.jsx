import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { useCalibers, useGunTypes, useGuns } from "../api/arsenal.js";
import { two } from "../utils/gun.js";

// 每一頁頂端的狀態列：目前在哪、有多少檔案。
// 詳細頁自己有一條，試射場與防線不放（保留遊玩空間），所以那幾頁回傳 null 不顯示
export default function StatusBar() {
  const { pathname } = useLocation();
  const guns = useGuns();
  const gunTypes = useGunTypes();
  const calibers = useCalibers();
  const favCount = useSelector((s) => s.favorites.length);
  const cmpCount = useSelector((s) => s.compare.length);
  const parts = pathname.split("/").slice(1);
  const name = parts[0] || "home";
  const sect = {
    home: "HOME", catalog: "CATALOG", table: "TABLE", games: "GAMES", calibers: "CALIBERS",
    showcase: "SHOWCASE", favorites: "FAVORITES", compare: "COMPARE", type: "CATALOG ▸ " + String(parts[1] || "").toUpperCase()
  };
  const right = {
    home: two(guns.length) + " FILES · " + two(gunTypes.length) + " TYPES",
    catalog: two(gunTypes.length) + " TYPES",
    table: two(guns.length) + " FILES",
    games: "READY",
    calibers: two(calibers.length) + " CALIBERS",
    showcase: "06 MODELS",
    favorites: two(favCount) + " SAVED",
    compare: two(cmpCount) + " SELECTED",
    type: two(guns.filter((g) => g.type === parts[1]).length) + " FILES"
  };
  // 不認得的網址會顯示首頁，狀態列也跟著顯示首頁的
  const key = sect[name] ? name : (["gun", "range", "defense"].includes(name) ? null : "home");
  if (!key) return null;
  return (
    <div className="file-status" id="status-bar">
      <span><span className="sb-root">ARSENAL ARCHIVE ▸ </span><b>{sect[key]}</b></span>
      <span>{right[key]}</span>
    </div>
  );
}
