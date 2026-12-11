/* =========================================================
   cloud.js：用 Firebase 做的雲端功能
   1. 帳號：用 Google 帳號登入（Firebase Authentication）
   2. 線上排行榜：試射挑戰、防線兩個遊戲，依槍種分開排名（Cloud Firestore）
   3. 討論區：每把槍的檔案頁底下可以留言（Cloud Firestore，即時更新）

   資料庫的結構：
   boards/{遊戲_槍種}/entries/{使用者 id}  → 每個人在每個榜只留最好的一筆
   guns/{槍的 id}/comments/{自動 id}      → 留言
   ========================================================= */
(function () {
  const SDK = "https://www.gstatic.com/firebasejs/10.12.5/";
  const TYPES = [["hg", "手槍"], ["smg", "衝鋒槍"], ["ar", "突擊步槍"], ["rf", "步槍"], ["mg", "機槍"], ["sg", "霰彈槍"]];
  const GAMES = [["range", "試射挑戰"], ["defense", "防線"]];
  const cfg = window.FIREBASE_CONFIG || {};
  const enabled = !!(cfg.apiKey && cfg.projectId);

  let loading = null, auth = null, db = null, user = null;
  const watchers = [];          // 登入狀態改變時要重畫的區塊

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function addScript(src) {
    return new Promise(function (ok, fail) {
      const s = document.createElement("script");
      s.src = src; s.onload = ok; s.onerror = fail;
      document.head.appendChild(s);
    });
  }
  // 需要時才下載 Firebase 的程式，不拖慢首頁
  function load() {
    if (!enabled) return Promise.reject(new Error("off"));
    if (loading) return loading;
    loading = addScript(SDK + "firebase-app-compat.js")
      .then(function () { return Promise.all([addScript(SDK + "firebase-auth-compat.js"), addScript(SDK + "firebase-firestore-compat.js")]); })
      .then(function () {
        firebase.initializeApp(cfg);
        auth = firebase.auth();
        db = firebase.firestore();
        auth.getRedirectResult().catch(function () {});
        return new Promise(function (ok) {
          let first = true;
          auth.onAuthStateChanged(function (u) {
            user = u;
            syncFavs();
            if (first) { first = false; ok(); }
            notify();
          });
        });
      });
    loading.catch(function () { loading = null; });
    return loading;
  }
  function notify() {
    for (let i = watchers.length - 1; i >= 0; i--) {
      if (!watchers[i].node.isConnected) watchers.splice(i, 1);
      else watchers[i].paint();
    }
  }
  function watch(node, paint) { watchers.push({ node: node, paint: paint }); paint(); }

  // ----- 雲端收藏：users/{使用者 id} 裡存一份收藏清單 -----
  let stopFavs = null;
  function syncFavs() {
    if (stopFavs) { stopFavs(); stopFavs = null; }
    try { if (user) localStorage.setItem("arsenal-cloud-on", "1"); else localStorage.removeItem("arsenal-cloud-on"); } catch (e) {}
    if (!user || !window.getFavs) return;
    const ref = db.collection("users").doc(user.uid);
    const flag = "arsenal-favs-synced-" + user.uid;
    let synced = false;
    try { synced = localStorage.getItem(flag) === "1"; } catch (e) {}
    stopFavs = ref.onSnapshot(function (d) {
      if (d.metadata && d.metadata.hasPendingWrites) return;
      const cloud = (d.exists && d.data().favs) || [];
      if (!synced) {
        // 這台裝置第一次登入：把這台的收藏和雲端的合併
        const local = window.getFavs();
        const merged = local.concat(cloud.filter(function (id) { return local.indexOf(id) < 0; }));
        synced = true;
        try { localStorage.setItem(flag, "1"); } catch (e) {}
        window.applyCloudFavs(merged);
        if (merged.length !== cloud.length) saveFavs(merged);
        if (cloud.length) toast("已同步雲端收藏");
      } else {
        // 之後以雲端為準（在別台裝置改了，這裡也會跟著變）
        window.applyCloudFavs(cloud);
      }
    }, function () {});
  }
  function saveFavs(list) {
    if (!user || !db) return;
    db.collection("users").doc(user.uid).set({ favs: list.slice(0, 100), at: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true })
      .catch(function () { toast("收藏同步失敗，已先存在這台裝置"); });
  }
  // 之前登入過：開網頁時就在背景連線，讓收藏保持同步
  try {
    if (enabled && localStorage.getItem("arsenal-cloud-on") === "1") {
      (window.requestIdleCallback || function (f) { setTimeout(f, 1500); })(function () { load().catch(function () {}); });
    }
  } catch (e) {}

  // ----- 帳號 -----
  function nickKey() { return "arsenal-nick-" + (user ? user.uid : ""); }
  function nick() {
    let n = "";
    try { n = localStorage.getItem(nickKey()) || ""; } catch (e) {}
    return (n || (user && user.displayName) || "無名射手").slice(0, 12);
  }
  function signIn() {
    load().then(function () {
      const p = new firebase.auth.GoogleAuthProvider();
      return auth.signInWithPopup(p).catch(function (err) {
        // 手機或擋彈出視窗時，改成整頁跳轉登入
        if (err && (err.code === "auth/popup-blocked" || err.code === "auth/operation-not-supported-in-this-environment")) return auth.signInWithRedirect(p);
        if (err && err.code !== "auth/popup-closed-by-user" && err.code !== "auth/cancelled-popup-request") toast("登入失敗：" + (err.code || err.message));
      });
    }).catch(function () { toast("雲端功能尚未連線"); });
  }
  function signOut() { if (auth) auth.signOut(); }
  function toast(msg) { if (typeof window.toast === "function") window.toast(msg); }
  // 登入列：沒登入時是「用 Google 登入」，登入後可以改暱稱、登出
  function accountBar(why) {
    const bar = el("div", "cloud-account");
    if (!enabled) { bar.appendChild(el("p", "cloud-note", "雲端功能尚未連線（需要填寫 Firebase 設定）。")); return bar; }
    watch(bar, function () {
      bar.replaceChildren();
      if (!loading) { bar.appendChild(el("p", "cloud-note", "連線中…")); load().catch(function () { bar.replaceChildren(el("p", "cloud-note", "連不上雲端，請稍後再試。")); }); return; }
      if (!user) {
        if (why) bar.appendChild(el("p", "cloud-note", why));
        const b = el("button", "btn btn-primary", "用 Google 登入"); b.type = "button";
        b.addEventListener("click", signIn);
        bar.appendChild(b);
        return;
      }
      const lab = el("label", "cloud-nick");
      lab.appendChild(el("span", "", "暱稱"));
      const inp = el("input"); inp.maxLength = 12; inp.value = nick(); inp.autocomplete = "nickname";
      inp.addEventListener("change", function () {
        const v = inp.value.trim().slice(0, 12);
        try { if (v) localStorage.setItem(nickKey(), v); else localStorage.removeItem(nickKey()); } catch (e) {}
        inp.value = nick();
        toast("暱稱已更新，下次上傳成績或留言時使用");
      });
      lab.appendChild(inp);
      bar.appendChild(lab);
      const out = el("button", "map-chip", "登出"); out.type = "button";
      out.addEventListener("click", signOut);
      bar.appendChild(out);
    });
    return bar;
  }

  // ----- 排行榜 -----
  function boardRef(game, type) { return db.collection("boards").doc(game + "_" + type).collection("entries"); }
  function rankOf(game, data) { return game === "defense" ? (data.wave || 0) * 1000000 + data.score : data.score; }
  function fmt(game, e) { return game === "defense" ? "第 " + e.wave + " 波・" + e.score : String(e.score); }

  function fetchTop(game, type) {
    return boardRef(game, type).orderBy("rank", "desc").limit(10).get()
      .then(function (q) { return q.docs.map(function (d) { return d.data(); }); });
  }
  function paintList(list, game, rows) {
    list.replaceChildren();
    if (!rows.length) { list.appendChild(el("li", "cloud-empty", "還沒有人上榜，成為第一個吧！")); return; }
    rows.forEach(function (e, i) {
      const li = el("li", user && e.uid === user.uid ? "me" : "");
      li.appendChild(el("b", "cloud-rank", String(i + 1).padStart(2, "0")));
      li.appendChild(el("span", "cloud-who", e.name));
      li.appendChild(el("span", "cloud-gun", e.gunName));
      li.appendChild(el("b", "cloud-score", fmt(game, e)));
      list.appendChild(li);
    });
  }

  // 完整的排行榜（遊戲頁）：先選遊戲，再選槍種
  function board(opts) {
    opts = opts || {};
    const box = el("section", "cloud-board");
    box.appendChild(el("h2", "", "線上排行榜"));
    box.appendChild(el("p", "cloud-note", "依槍種分開排名，每個人在每個榜只留最高的一筆。"));
    let game = opts.game || "range", type = opts.type || "ar";
    const gRow = el("div", "map-chips"), tRow = el("div", "map-chips");
    const list = el("ol", "cloud-list");
    function chips(row, items, get, set) {
      row.replaceChildren();
      items.forEach(function (it) {
        const b = el("button", "map-chip", it[1]); b.type = "button";
        b.setAttribute("aria-pressed", String(get() === it[0]));
        b.addEventListener("click", function () { set(it[0]); paintChips(); refresh(); });
        row.appendChild(b);
      });
    }
    function paintChips() {
      chips(gRow, GAMES, function () { return game; }, function (v) { game = v; });
      chips(tRow, TYPES, function () { return type; }, function (v) { type = v; });
    }
    let ticket = 0;
    function refresh() {
      if (!enabled) { list.replaceChildren(el("li", "cloud-empty", "雲端功能尚未連線。")); return; }
      const my = ++ticket;
      list.replaceChildren(el("li", "cloud-empty", "讀取中…"));
      load().then(function () { return fetchTop(game, type); })
        .then(function (rows) { if (my === ticket) paintList(list, game, rows); })
        .catch(function () { if (my === ticket) list.replaceChildren(el("li", "cloud-empty", "讀取失敗，請稍後再試。")); });
    }
    paintChips();
    box.appendChild(gRow); box.appendChild(tRow); box.appendChild(list);
    if (enabled) box.appendChild(accountBar("登入後，挑戰結束會自動上傳成績。"));
    refresh();
    if (enabled) watch(list, function () { if (loading && list.isConnected && list.querySelector("li:not(.cloud-empty)")) refresh(); });
    return box;
  }

  // 遊戲結束畫面：上傳這一局，並顯示這個槍種的前 5 名
  function resultBox(game, gun, data) {
    const box = el("div", "cloud-result");
    const typeName = (TYPES.find(function (t) { return t[0] === gun.type; }) || ["", ""])[1];
    box.appendChild(el("h3", "", "線上排行・" + typeName + "（前 3 名）"));
    const msg = el("p", "cloud-note");
    const list = el("ol", "cloud-list");
    box.appendChild(msg); box.appendChild(list);
    if (!enabled) { msg.textContent = "雲端功能尚未連線。"; return box; }
    let sent = false;
    function show() {
      fetchTop(game, gun.type).then(function (rows) { paintList(list, game, rows.slice(0, 3)); }).catch(function () {});
    }
    function upload() {
      if (sent || !user) return;
      if (!data.score && !data.wave) { msg.textContent = "這局沒有得分，不上傳。"; show(); return; }
      sent = true;
      msg.textContent = "上傳中…";
      const rank = rankOf(game, data);
      const ref = boardRef(game, gun.type).doc(user.uid);
      db.runTransaction(function (t) {
        return t.get(ref).then(function (d) {
          if (d.exists && d.data().rank >= rank) return false;
          t.set(ref, { uid: user.uid, name: nick(), gunId: gun.id, gunName: gun.name, score: data.score, wave: data.wave || 0, rank: rank, at: firebase.firestore.FieldValue.serverTimestamp() });
          return true;
        });
      }).then(function (better) {
        msg.textContent = better ? "已上傳到線上排行榜！" : "已登入，但沒有超過你在這個榜的最佳成績。";
        show();
      }).catch(function () { sent = false; msg.textContent = "上傳失敗，請稍後再試。"; });
    }
    const acc = accountBar("登入後就能把這局成績上傳到線上排行榜。");
    box.appendChild(acc);
    load().then(function () {
      show();
      // 已登入就自動上傳；結算卡片空間有限，登入後把登入列收起來
      watch(box, function () { acc.hidden = !!user; if (user) upload(); else if (!sent) msg.textContent = ""; });
    }).catch(function () { msg.textContent = "連不上雲端，成績只存在這台電腦。"; });
    return box;
  }

  // ----- 討論區 -----
  let stopComments = null;
  function timeText(ts) {
    if (!ts) return "剛剛";
    const d = ts.toDate();
    const two = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "/" + two(d.getMonth() + 1) + "/" + two(d.getDate()) + " " + two(d.getHours()) + ":" + two(d.getMinutes());
  }
  function comments(gun) {
    if (stopComments) { stopComments(); stopComments = null; }
    const sec = el("section", "gun-talk");
    const head = el("div", "talk-title");
    head.appendChild(el("h2", "", "討論區"));
    const tally = el("span", "talk-tally", "COMMENTS");
    head.appendChild(tally);
    sec.appendChild(head);
    const body = el("div", "talk-body");
    sec.appendChild(body);
    const list = el("ul", "talk-list");
    if (!enabled) { body.appendChild(el("p", "cloud-note", "討論區需要雲端資料庫，目前尚未連線。")); return sec; }

    const form = el("form", "talk-form");
    const ta = el("textarea"); ta.maxLength = 200; ta.rows = 3; ta.placeholder = "對 " + gun.name + " 有什麼想法？（200 字以內）";
    ta.setAttribute("aria-label", "留言內容");
    const send = el("button", "btn btn-primary", "送出留言"); send.type = "submit";
    const count = el("span", "talk-count", "0 / 200");
    ta.addEventListener("input", function () { count.textContent = ta.value.length + " / 200"; });
    const row = el("div", "talk-row"); row.appendChild(count); row.appendChild(send);
    form.appendChild(ta); form.appendChild(row);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const text = ta.value.trim();
      if (!text || !user) return;
      send.disabled = true;
      db.collection("guns").doc(gun.id).collection("comments").add({
        uid: user.uid, name: nick(), text: text.slice(0, 200), at: firebase.firestore.FieldValue.serverTimestamp()
      }).then(function () { ta.value = ""; count.textContent = "0 / 200"; })
        .catch(function () { toast("留言失敗，請稍後再試"); })
        .then(function () { send.disabled = false; });
    });

    const acc = accountBar("登入後就能留言。");
    body.appendChild(list);
    body.appendChild(acc);
    list.appendChild(el("li", "cloud-empty", "讀取中…"));

    let docs = [];
    function paint() {
      list.replaceChildren();
      tally.textContent = "COMMENTS · " + String(docs.length).padStart(2, "0") + (docs.length >= 30 ? "+" : "");
      if (!docs.length) list.appendChild(el("li", "cloud-empty", "還沒有留言，來當第一個吧。"));
      docs.forEach(function (d) {
        const c = d.data({ serverTimestamps: "estimate" });
        const li = el("li");
        const head = el("div", "talk-head");
        head.appendChild(el("b", "", c.name));
        head.appendChild(el("span", "talk-time", timeText(c.at)));
        if (user && c.uid === user.uid) {
          const del = el("button", "chip-x", "×"); del.type = "button";
          del.setAttribute("aria-label", "刪除這則留言");
          del.addEventListener("click", function () { d.ref.delete().catch(function () { toast("刪除失敗"); }); });
          head.appendChild(del);
        }
        li.appendChild(head);
        li.appendChild(el("p", "", c.text));
        list.appendChild(li);
      });
    }
    load().then(function () {
      // 即時更新：別人留言時，畫面會自己長出新留言
      const stop = db.collection("guns").doc(gun.id).collection("comments").orderBy("at", "desc").limit(30)
        .onSnapshot({ includeMetadataChanges: true }, function (q) { docs = q.docs; paint(); }, function () { list.replaceChildren(el("li", "cloud-empty", "讀取失敗，請稍後再試。")); });
      stopComments = stop;
      // 登入狀態改變時：登入就顯示留言表單，登出就拿掉
      watch(list, function () { if (user && !form.isConnected) body.insertBefore(form, acc); if (!user && form.isConnected) form.remove(); paint(); });
    }).catch(function () { list.replaceChildren(el("li", "cloud-empty", "連不上雲端，請稍後再試。")); });

    window.addEventListener("hashchange", function off() {
      if (!sec.isConnected) { if (stopComments) { stopComments(); stopComments = null; } window.removeEventListener("hashchange", off); }
    });
    return sec;
  }

  window.Cloud = { enabled: enabled, saveFavs: saveFavs, board: board, resultBox: resultBox, comments: comments, accountBar: accountBar };
})();
