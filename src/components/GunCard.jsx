import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useGuns } from "../api/arsenal.js";
import GunPhoto from "./GunPhoto.jsx";
import FavButton from "./FavButton.jsx";

// 一張槍枝卡片：槍種頁、收藏頁都用它。
// animated 為 true 時（收藏頁）用 framer-motion 的 layout 動畫：移除一張卡片，其他卡片會滑動補位
export default function GunCard({ gun, still = false, index = 0, animated = false }) {
  const guns = useGuns();
  const no = String(guns.indexOf(gun) + 1).padStart(2, "0");
  const body = (
    <>
      <Link className="card" to={"/gun/" + gun.id}>
        <GunPhoto gun={gun} still={still} />
        <p className="file-no">FILE {no} ▸ {gun.type.toUpperCase()}</p>
        <h3>{gun.name}</h3>
        <p className="meta">{gun.country}，{gun.year} 年</p>
        <p>{gun.caliber}，{gun.action}</p>
        <p>{gun.summary}</p>
      </Link>
      <FavButton gun={gun} />
    </>
  );
  if (animated) {
    return (
      <motion.div
        className="card-wrap"
        layout
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.25 }}
      >
        {body}
      </motion.div>
    );
  }
  return <div className="card-wrap" style={{ "--i": Math.min(index, 14) }}>{body}</div>;
}
