import { useTitle } from "../utils/hooks.js";
import { lockPixels, logoPixels } from "../utils/pixels.js";
import Page from "../components/Page.jsx";
import TileList from "../components/TileList.jsx";
import PixelArt from "../components/PixelArt.jsx";

const GAMES = [
  { to: "/range", icon: <PixelArt rects={logoPixels} w={12} h={12} />, narrow: true, code: "RANGE", name: "試射場", desc: "第一人稱試射。體驗後座力、看彈著點。" },
  { to: "/defense", icon: <PixelArt rects={lockPixels} w={12} h={12} />, narrow: true, code: "DEFENSE", name: "防線", desc: "用各式槍械守住防線，再靠各種配件撐到最後。" }
];

export default function Games() {
  useTitle("遊戲");
  return (
    <Page name="games">
      <div className="page-title">
        <h1>遊戲</h1>
        <p>親手體驗槍械的手感吧。</p>
      </div>
      <TileList items={GAMES} label="遊戲" />
    </Page>
  );
}
