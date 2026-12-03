import { useGuns, useGunTypes } from "../api/arsenal.js";
import { useTitle } from "../utils/hooks.js";
import Page from "../components/Page.jsx";
import TileList from "../components/TileList.jsx";
import { GunIcon } from "../components/PixelArt.jsx";

// 槍種圖鑑：六個槍種大磚，點進去看該槍種的全部槍枝
export default function Catalog() {
  useTitle("槍種圖鑑");
  const guns = useGuns();
  const gunTypes = useGunTypes();
  const items = gunTypes.map((t) => {
    const list = guns.filter((g) => g.type === t.id);
    return {
      to: "/type/" + t.id,
      icon: <GunIcon type={t.id} />,
      code: t.code,
      name: t.name,
      desc: t.desc,
      extra: "共 " + list.length + " 把，含 " + list.slice(0, 2).map((g) => g.name).join("、")
    };
  });
  return (
    <Page name="catalog">
      <div className="page-title"><h1>槍種圖鑑</h1></div>
      <TileList items={items} label="六大槍種" />
    </Page>
  );
}
