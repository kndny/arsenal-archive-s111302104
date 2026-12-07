import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useGuns, useGunTypes } from "../api/arsenal.js";
import { toggleCompareChecked } from "../store/compareSlice.js";
import { eraOf, eras, regionOrder } from "../utils/gun.js";
import { useTitle } from "../utils/hooks.js";
import Page from "../components/Page.jsx";
import styles from "./TablePage.module.css";

const EMPTY = { type: "", region: "", country: "", era: "", q: "" };

// 篩選比較表：篩選條件用 useState（只有這一頁需要），勾選比較用 Redux（全站共用）
export default function TablePage() {
  useTitle("篩選比較表");
  const guns = useGuns();
  const gunTypes = useGunTypes();
  const [f, setF] = useState(EMPTY);
  const cmp = useSelector((s) => s.compare);
  const dispatch = useDispatch();
  const set = (key) => (e) => setF({ ...f, [key]: e.target.value });

  const typeName = (id) => (gunTypes.find((t) => t.id === id) || {}).name;
  const regions = regionOrder.filter((r) => guns.some((g) => g.region === r));

  // 國家選單：只列出目前選到的地區裡的國家，槍多的排前面。
  // 地區選「全部」時國家會多達二十幾個，所以先選地區，國家選單才打開
  const countries = useMemo(() => {
    const counts = {};
    guns.forEach((g) => { if (!f.region || g.region === f.region) counts[g.country] = (counts[g.country] || 0) + 1; });
    return Object.keys(counts)
      .sort((a, b) => counts[b] - counts[a] || a.localeCompare(b, "zh-Hant"))
      .map((c) => ({ value: c, label: c.replace("（中華民國）", "") + "（" + counts[c] + "）" }));
  }, [guns, f.region]);

  const onRegion = (e) => {
    const region = e.target.value;
    // 換地區時，原本選的國家不在新地區裡就清掉
    const keep = guns.some((g) => g.country === f.country && (!region || g.region === region));
    setF({ ...f, region, country: region && keep ? f.country : "" });
  };

  const q = f.q.trim().toLowerCase();
  const list = guns.filter((g) =>
    (!f.type || g.type === f.type) &&
    (!f.region || g.region === f.region) &&
    (!f.country || g.country === f.country) &&
    (!f.era || eraOf(g.year) === f.era) &&
    (!q || g.name.toLowerCase().includes(q))
  );

  return (
    <Page name="table">
      <div className="page-title"><h1>篩選比較表</h1></div>
      <div className={styles.filters} role="search">
        <label>槍種
          <select value={f.type} onChange={set("type")}>
            <option value="">全部</option>
            {gunTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        <label>地區
          <select value={f.region} onChange={onRegion}>
            <option value="">全部</option>
            {regions.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
        <label>國家
          <select value={f.country} onChange={set("country")} disabled={!f.region}>
            {f.region ? <option value="">全部</option> : <option value="">先選地區</option>}
            {f.region && countries.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </label>
        <label>年代
          <select value={f.era} onChange={set("era")}>
            <option value="">全部</option>
            {eras.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </label>
        <label>名稱<input type="search" placeholder="例如 AK" value={f.q} onChange={set("q")} /></label>
        <button className="btn" type="button" onClick={() => setF(EMPTY)}>清除篩選</button>
      </div>
      <p className={styles.count} aria-live="polite">共 {list.length} 把</p>
      {/* 手機：一把槍一張小卡，不用左右滑表格 */}
      <ul className={styles.cards}>
        {list.map((g) => (
          <li key={g.id} className={styles.card}>
            <Link className={styles.name} to={"/gun/" + g.id}>{g.name}</Link>
            <label className={styles.check}>
              <input
                className="cmp-check"
                type="checkbox"
                checked={cmp.includes(g.id)}
                onChange={() => dispatch(toggleCompareChecked(g.id))}
              />
              比較
            </label>
            <p className={styles.meta}>{typeName(g.type)}・{g.country}・{g.year} 年</p>
            <p className={styles.meta}>{g.caliber}・{g.action}</p>
          </li>
        ))}
      </ul>
      <div className={"table-wrap " + styles.tableBox}>
        <table>
          <thead>
            <tr><th>比較</th><th>名稱</th><th>槍種</th><th>國家</th><th>年份</th><th>口徑</th><th>作動方式</th></tr>
          </thead>
          <tbody>
            {list.map((g) => (
              <tr key={g.id}>
                <td>
                  <input
                    className="cmp-check"
                    type="checkbox"
                    checked={cmp.includes(g.id)}
                    aria-label={"加入比較：" + g.name}
                    onChange={() => dispatch(toggleCompareChecked(g.id))}
                  />
                </td>
                <td><Link to={"/gun/" + g.id}>{g.name}</Link></td>
                <td>{typeName(g.type)}</td>
                <td>{g.country}</td>
                <td>{g.year} 年</td>
                <td>{g.caliber}</td>
                <td>{g.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {list.length === 0 && <p className={styles.empty}>沒有符合條件的槍枝，請放寬篩選條件，或按「清除篩選」。</p>}
    </Page>
  );
}
