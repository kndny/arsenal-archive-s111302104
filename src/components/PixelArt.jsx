import { pixelGuns, starRects } from "../utils/pixels.js";

// 用方塊畫出像素圖。每個方塊記下自己的順序（--i），CSS 動畫會依順序一塊一塊亮起
export default function PixelArt({ rects, w, h, className }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" aria-hidden="true" className={className}>
      {rects.map((r, i) => (
        <rect key={i} x={r[0]} y={r[1]} width={r[2]} height={r[3]} fill="currentColor" style={{ "--i": i }} />
      ))}
    </svg>
  );
}

// 槍種的像素槍圖示
export function GunIcon({ type }) {
  return <PixelArt rects={pixelGuns[type] || []} w={32} h={12} />;
}

// 收藏的星星：收藏時填滿
export function StarIcon({ on }) {
  return <PixelArt rects={starRects(on)} w={9} h={9} className="star" />;
}
