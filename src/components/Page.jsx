// 每一頁的外框：view-enter 讓整頁淡入並微微上移（動畫在 global.css，關閉動態效果時自動停用）
export default function Page({ name, children }) {
  return (
    <section className="view view-enter" id={"view-" + name}>
      {children}
    </section>
  );
}
