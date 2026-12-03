import { Link, useParams } from "react-router-dom";
import { useGuns, useGunTypes } from "../api/arsenal.js";
import { useTitle } from "../utils/hooks.js";
import Page from "../components/Page.jsx";
import GunCard from "../components/GunCard.jsx";
import { GunIcon } from "../components/PixelArt.jsx";

// 單一槍種的頁面：列出這個槍種的全部槍枝，並可切到上一個、下一個槍種
export default function TypePage() {
  const { typeId } = useParams();
  const guns = useGuns();
  const gunTypes = useGunTypes();
  const index = gunTypes.findIndex((t) => t.id === typeId);
  const type = gunTypes[index];
  useTitle(type ? type.name : "");

  if (!type) {
    return (
      <Page name="type">
        <div className="page-title">
          <h1>找不到這個槍種</h1>
          <Link className="back-link" to="/catalog">回到槍種圖鑑</Link>
        </div>
      </Page>
    );
  }
  const list = guns.filter((g) => g.type === type.id);
  const prev = gunTypes[(index + gunTypes.length - 1) % gunTypes.length];
  const next = gunTypes[(index + 1) % gunTypes.length];
  return (
    <Page name="type">
      <div className="page-title type-hero">
        <h1>
          <span className="icon"><GunIcon type={type.id} /></span>
          <span className="code">{type.code}</span>
          {type.name}
        </h1>
        <p>{type.desc}</p>
        <p className="type-count">共 {list.length} 把</p>
        <Link className="back-link" to="/catalog">回到槍種圖鑑</Link>
      </div>
      <div className="cards">
        {list.map((gun, i) => <GunCard key={gun.id} gun={gun} index={i} />)}
      </div>
      <div className="type-nav">
        <Link className="text-link" to={"/type/" + prev.id}>上一個槍種：{prev.name}</Link>
        <Link className="text-link" to={"/type/" + next.id}>下一個槍種：{next.name}</Link>
      </div>
    </Page>
  );
}
