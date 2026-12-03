import { useDispatch, useSelector } from "react-redux";
import { toggleFavorite } from "../store/favoritesSlice.js";
import { StarIcon } from "./PixelArt.jsx";

// 收藏按鈕：狀態從 Redux 讀，按下去 dispatch 一個 action
export default function FavButton({ gun, withLabel = false }) {
  const on = useSelector((s) => s.favorites.includes(gun.id));
  const dispatch = useDispatch();
  return (
    <button
      type="button"
      className={"fav-btn" + (withLabel ? " btn" : "") + (on ? " on" : "")}
      aria-pressed={on}
      aria-label={withLabel ? undefined : "收藏 " + gun.name}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); dispatch(toggleFavorite(gun.id)); }}
    >
      <StarIcon on={on} />
      {withLabel && <span className="fav-label">{on ? "已收藏" : "收藏"}</span>}
    </button>
  );
}
