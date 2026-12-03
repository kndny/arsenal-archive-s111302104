// 和槍枝資料有關的小工具
export const eras = ["1940 年以前", "1940–1969 年", "1970 年以後"];
export function eraOf(year) {
  if (year < 1940) return eras[0];
  if (year < 1970) return eras[1];
  return eras[2];
}
// 地區的顯示順序（資料裡有槍的地區才會出現在選單）
export const regionOrder = ["北美", "中南美", "歐洲", "俄羅斯與中亞", "中東", "非洲", "南亞", "東亞", "東南亞", "大洋洲"];
export const two = (n) => String(n).padStart(2, "0");
