/* 税法戦記 — 勉強記録で戦功を挙げ、天下統一（合格）を目指す */
(() => {
  "use strict";

  const STORAGE_KEY = "zeiho-senki.v1";
  const XP_PER_MIN = 2;
  const DAILY_ALL_BONUS = 100;
  const CASTLE_XP = (i) => 100 + i * 50; // 落城の戦功

  const BADGES = [
    { id: "first", mon: "初", name: "初陣", desc: "初めて出陣を記録する", test: (a) => a.records >= 1 },
    { id: "s3", mon: "三", name: "三日の陣", desc: "3日連続で出陣", test: (a) => a.bestStreak >= 3 },
    { id: "s7", mon: "七", name: "七日の陣", desc: "7日連続で出陣", test: (a) => a.bestStreak >= 7 },
    { id: "s30", mon: "卅", name: "不退転", desc: "30日連続で出陣", test: (a) => a.bestStreak >= 30 },
    { id: "h10", mon: "十", name: "十時の功", desc: "累計10時間", test: (a) => a.minutes >= 600 },
    { id: "h50", mon: "五", name: "五十時の功", desc: "累計50時間", test: (a) => a.minutes >= 3000 },
    { id: "h100", mon: "百", name: "百時の功", desc: "累計100時間", test: (a) => a.minutes >= 6000 },
    { id: "h500", mon: "極", name: "五百時の功", desc: "累計500時間", test: (a) => a.minutes >= 30000 },
    { id: "castle", mon: "城", name: "一番乗り", desc: "初めて城を落とす", test: (a) => a.castles >= 1 },
    { id: "land", mon: "国", name: "一国平定", desc: "一つの国の城をすべて落とす", test: (a) => a.lands >= 1 },
    { id: "allland", mon: "天", name: "天下布武", desc: "受験科目の国をすべて平定", test: (a) => a.allLands },
    { id: "daily", mon: "日", name: "日々の勤め", desc: "日次の任務をすべて達成", test: (a) => a.dailyAll >= 1 },
    { id: "weekly", mon: "週", name: "軍令完遂", desc: "週次の軍令をすべて達成", test: (a) => a.weeklyAll >= 1 },
    { id: "custom", mon: "誓", name: "有言実行", desc: "自作の任務を達成", test: (a) => a.customDone >= 1 },
    { id: "lv10", mon: "昇", name: "出世街道", desc: "Lv.10に到達", test: (a) => a.lv >= 10 },
    { id: "lv20", mon: "主", name: "一城の主", desc: "Lv.20に到達", test: (a) => a.lv >= 20 },
  ];
  const subjById = Object.fromEntries(SUBJECTS.map((s) => [s.id, s]));
  const kindById = Object.fromEntries(KINDS.map((k) => [k.id, k]));

  // ===== 日付 =====
  const dateKey = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const parseKey = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return dateKey(d); };
  const weekKey = (k = dateKey()) => { const d = parseKey(k); const w = (d.getDay() + 6) % 7; return addDays(k, -w); };
  const fmtMin = (m) => (m >= 60 ? `${Math.floor(m / 60)}時間${m % 60 ? `${m % 60}分` : ""}` : `${m}分`);

  // ===== 状態 =====
  function defaultState() {
    return {
      name: "",
      banner: "税",
      exams: SUBJECTS.map((s) => s.id), // 受験科目
      xp: 0,
      records: [], // {id, date, ts, subject, kind, minutes, memo, xp}
      streak: { count: 0, last: null, best: 0 },
      daily: null, // {date, ids, claimed, bonus}
      weekly: null, // {week, claimed, bonus}
      castles: Object.fromEntries(SUBJECTS.map((s) => [s.id, 0])), // 落とした城の数
      custom: [], // {id, title, subject, size, done, doneAt}
      counters: { dailyAll: 0, weeklyAll: 0, customDone: 0 },
      badges: {},
      timer: null, // {subject, kind, memo, startAt, endAt, minutes}
    };
  }
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const d = defaultState();
      const s = Object.assign(d, JSON.parse(raw));
      s.castles = Object.assign(d.castles, s.castles);
      s.counters = Object.assign(defaultState().counters, s.counters);
      return s;
    } catch (e) { return defaultState(); }
  }
  function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* noop */ } }
  let state = load();

  // ===== 集計 =====
  const recsOn = (k) => state.records.filter((r) => r.date === k);
  const sumMin = (rs) => rs.reduce((a, r) => a + r.minutes, 0);
  const subjMinutes = (sid) => sumMin(state.records.filter((r) => r.subject === sid));
  const totalMinutes = () => sumMin(state.records);

  // ===== レベル・身分 =====
  const xpForNext = (lv) => 100 + (lv - 1) * 60;
  function levelInfo(xp) {
    let lv = 1, rest = Math.max(0, xp);
    while (rest >= xpForNext(lv)) { rest -= xpForNext(lv); lv++; }
    return { lv, cur: rest, need: xpForNext(lv) };
  }
  const rankFor = (lv) => [...RANKS].reverse().find((r) => lv >= r.lv);
  const nextRank = (lv) => RANKS.find((r) => r.lv > lv);

  // ===== 連戦（ストリーク） =====
  function currentStreak() {
    const k = dateKey();
    return state.streak.last === k || state.streak.last === addDays(k, -1) ? state.streak.count : 0;
  }
  function markActive() {
    const k = dateKey();
    if (state.streak.last === k) return;
    state.streak.count = state.streak.last === addDays(k, -1) ? state.streak.count + 1 : 1;
    state.streak.last = k;
    state.streak.best = Math.max(state.streak.best, state.streak.count);
    if (state.streak.count > 1) toast(`🔥 ${state.streak.count}日連戦！ 戦功×${multiplier().toFixed(1)}`);
  }
  const multiplier = () => 1 + Math.min(Math.max(currentStreak() - 1, 0), 5) * 0.1;

  // ===== 任務 =====
  function seeded(str) {
    let h = 2166136261;
    for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
  }
  function ensurePeriods() {
    const k = dateKey(), w = weekKey();
    if (!state.daily || state.daily.date !== k) {
      const rnd = seeded(k);
      const pool = [...DAILY_POOL].sort(() => rnd() - 0.5);
      const ids = [], types = new Set();
      for (const q of pool) {
        if (types.has(q.type)) continue;
        ids.push(q.id); types.add(q.type);
        if (ids.length === 3) break;
      }
      state.daily = { date: k, ids, claimed: [], bonus: false };
    }
    if (!state.weekly || state.weekly.week !== w) state.weekly = { week: w, claimed: [], bonus: false };
  }
  function progressOf(q, rs, days) {
    const [type, arg] = q.type.split(":");
    let v = 0;
    if (type === "minutes") v = sumMin(rs);
    else if (type === "kind") v = arg === "past" ? rs.filter((r) => r.kind === "past").length : sumMin(rs.filter((r) => r.kind === arg));
    else if (type === "subjects") v = new Set(rs.map((r) => r.subject)).size;
    else if (type === "records") v = rs.length;
    else if (type === "days") v = new Set(rs.map((r) => r.date)).size;
    else if (type === "allsubjects") { const s = new Set(rs.map((r) => r.subject)); v = state.exams.every((e) => s.has(e)) ? 1 : 0; }
    return Math.min(v, q.target);
  }
  const weekRecords = () => { const w = weekKey(); return state.records.filter((r) => r.date >= w && r.date <= addDays(w, 6)); };

  // ===== 戦功（XP） =====
  function gainXP(amount) {
    amount = Math.round(amount);
    if (!amount) return 0;
    const before = levelInfo(state.xp).lv;
    state.xp = Math.max(0, state.xp + amount);
    const after = levelInfo(state.xp).lv;
    if (after > before) {
      const rb = rankFor(before), ra = rankFor(after);
      queueModal(`
        <div class="m-kicker">論功行賞</div>
        <div class="m-title">昇 進</div>
        <div class="m-emblem">${esc(state.banner)}</div>
        <div class="m-lv">Lv.${before} → <b>Lv.${after}</b></div>
        ${rb.name !== ra.name ? `<div class="m-rank">身分「<b>${ra.name}</b>」に取り立てられた！</div>` : ""}
        <p class="m-note">次の昇進まで ${xpForNext(after)} 戦功</p>`, true);
    }
    return amount;
  }
  function checkCastles() {
    SUBJECTS.forEach((s) => {
      const h = subjMinutes(s.id) / 60;
      while (state.castles[s.id] < CASTLES.length && h >= CASTLES[state.castles[s.id]].hours) {
        const i = state.castles[s.id];
        state.castles[s.id]++;
        const xp = gainXP(CASTLE_XP(i));
        queueModal(`
          <div class="m-kicker">${s.land}</div>
          <div class="m-title">落 城</div>
          <div class="m-castle">🏯</div>
          <div class="m-lv"><b>${CASTLES[i].name}</b>を攻め落とした！</div>
          <div class="m-rank">戦功 +${xp}</div>
          ${i + 1 === CASTLES.length ? `<p class="m-note">${s.land}を平定した！ 見事なり。</p>` : `<p class="m-note">次なる目標：${CASTLES[i + 1].name}（累計${CASTLES[i + 1].hours}時間）</p>`}`, true);
      }
    });
  }
  function achv() {
    const lands = SUBJECTS.filter((s) => state.castles[s.id] >= CASTLES.length).length;
    return {
      records: state.records.length,
      bestStreak: state.streak.best,
      minutes: totalMinutes(),
      castles: Object.values(state.castles).reduce((a, b) => a + b, 0),
      lands,
      allLands: state.exams.length > 0 && state.exams.every((e) => state.castles[e] >= CASTLES.length),
      lv: levelInfo(state.xp).lv,
      ...state.counters,
    };
  }
  function checkBadges() {
    const a = achv();
    BADGES.forEach((b) => {
      if (!state.badges[b.id] && b.test(a)) {
        state.badges[b.id] = dateKey();
        queueModal(`
          <div class="m-kicker">武功</div>
          <div class="m-title">感 状</div>
          <div class="m-seal big">${b.mon}</div>
          <div class="m-lv"><b>${b.name}</b></div>
          <p class="m-note">${b.desc}</p>`);
      }
    });
  }
  function commit() { checkCastles(); checkBadges(); save(); }

  // ===== 記録 =====
  function addRecord({ subject, kind, minutes, memo }) {
    minutes = Math.max(0, Math.min(720, Math.floor(minutes)));
    if (!minutes || !subjById[subject] || !kindById[kind]) return null;
    markActive();
    const xp = Math.round(minutes * XP_PER_MIN * multiplier());
    const rec = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: dateKey(), ts: Date.now(), subject, kind, minutes, memo: (memo || "").slice(0, 60), xp };
    state.records.unshift(rec);
    gainXP(xp);
    toast(`${subjById[subject].name}・${kindById[kind].name} ${fmtMin(minutes)} 記録 ＋${xp} 戦功`);
    commit();
    return rec;
  }

  // ===== UIユーティリティ =====
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function toast(msg) {
    const el = document.createElement("div");
    el.className = "toast"; el.textContent = msg;
    $("#toasts").appendChild(el);
    setTimeout(() => el.classList.add("out"), 2400);
    setTimeout(() => el.remove(), 2900);
  }
  function floatXP(n, anchor) {
    if (!n) return;
    const el = document.createElement("div");
    el.className = "float-xp"; el.textContent = `＋${n} 戦功`;
    const r = anchor ? anchor.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
    el.style.left = `${r.left + r.width / 2}px`; el.style.top = `${r.top}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }
  const modals = [];
  function queueModal(html, petals) { modals.push({ html, petals }); if (modals.length === 1) showModal(); }
  function showModal() {
    const m = modals[0]; if (!m) return;
    $("#modal").innerHTML = `<div class="modal-card">${m.html}<button class="btn shu" data-action="close-modal">承知</button></div>`;
    $("#modal").classList.add("show");
    if (m.petals) petals();
  }
  function closeModal() { modals.shift(); $("#modal").classList.remove("show"); if (modals.length) setTimeout(showModal, 200); }
  function petals() {
    for (let i = 0; i < 40; i++) {
      const p = document.createElement("i");
      p.className = "petal";
      p.style.left = `${Math.random() * 100}vw`;
      p.style.animationDelay = `${Math.random() * 0.8}s`;
      p.style.animationDuration = `${2.4 + Math.random() * 1.6}s`;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 5000);
    }
  }
  const bar = (cur, max, cls = "") => `<div class="bar ${cls}"><div class="bar-fill" style="width:${max ? Math.min(100, (cur / max) * 100) : 0}%"></div></div>`;
  const mon = (s, size = "") => `<span class="mon ${size}" style="--c:${s.color}">${s.mon}</span>`;

  // ===== ルーティング =====
  let route = "home";
  let questTab = null;
  function go(r) { route = r; render(); window.scrollTo(0, 0); }
  function render() {
    ensurePeriods();
    const views = { home: viewHome, record: viewRecord, quests: viewQuests, stats: viewStats };
    $("#view").innerHTML = (views[route] || viewHome)();
    document.querySelectorAll("#nav button").forEach((b) => b.classList.toggle("active", b.dataset.tab === route));
    if (route === "record") startTick();
  }

  // ===== 本陣（ホーム） =====
  function playerCard() {
    const li = levelInfo(state.xp), rk = rankFor(li.lv), nx = nextRank(li.lv), st = currentStreak();
    return `
      <section class="panel player">
        <div class="emblem">${esc(state.banner)}</div>
        <div class="player-main">
          <div class="rank-line"><span class="rank">${rk.name}</span><span class="lv">Lv.${li.lv}</span></div>
          <div class="pname">${esc(state.name || "名もなき武士")}</div>
          ${bar(li.cur, li.need, "gold")}
          <div class="small dim">戦功 ${li.cur} / ${li.need}${nx ? `　次の身分「${nx.name}」は Lv.${nx.lv}` : ""}</div>
        </div>
        <div class="streak ${st ? "on" : ""}"><div class="fire">🔥</div><b>${st}</b><span>日連戦</span></div>
      </section>`;
  }
  function questRow(q, prog, claimed, action) {
    const done = prog >= q.target;
    const unit = q.unit || "分";
    return `<li class="${claimed ? "claimed" : ""}">
      <div class="q-main">
        <div class="q-label">${q.label}</div>
        ${bar(prog, q.target)}
        <div class="small dim">${prog} / ${q.target} ${unit}</div>
      </div>
      ${claimed ? `<span class="hanko">済</span>`
        : done ? `<button class="btn gold" data-action="${action}" data-id="${q.id}">＋${q.xp} 受領</button>`
        : `<span class="reward">＋${q.xp}</span>`}
    </li>`;
  }
  function dailyPanel() {
    const d = state.daily, rs = recsOn(dateKey());
    const qs = d.ids.map((id) => DAILY_POOL.find((x) => x.id === id)).filter(Boolean);
    const allClaimed = qs.every((q) => d.claimed.includes(q.id));
    return `
      <section class="panel scroll">
        <h2><span class="h-mark">令</span>本日の任務<span class="small dim">毎日0時に更新</span></h2>
        <ul class="quests">${qs.map((q) => questRow(q, progressOf(q, rs), d.claimed.includes(q.id), "claim-daily")).join("")}</ul>
        <div class="bonus">${d.bonus ? `<span class="hanko sm">済</span> 本日の褒美を受領済み`
          : allClaimed ? `<button class="btn gold" data-action="daily-bonus">🎁 全任務達成の褒美 ＋${DAILY_ALL_BONUS}</button>`
          : `🎁 全任務達成で褒美 ＋${DAILY_ALL_BONUS}`}</div>
      </section>`;
  }
  function weeklyPanel() {
    const w = state.weekly, rs = weekRecords();
    return `
      <section class="panel scroll">
        <h2><span class="h-mark">軍</span>今週の軍令<span class="small dim">${w.week.slice(5).replace("-", "/")}〜 毎週月曜更新</span></h2>
        <ul class="quests">${WEEKLY.map((q) => questRow(q, progressOf(q, rs), w.claimed.includes(q.id), "claim-weekly")).join("")}</ul>
      </section>`;
  }
  function landCard(s) {
    const n = state.castles[s.id], min = subjMinutes(s.id);
    const done = n >= CASTLES.length;
    const prevH = n ? CASTLES[n - 1].hours : 0;
    const cur = done ? null : CASTLES[n];
    const left = cur ? Math.max(0, cur.hours * 60 - min) : 0;
    return `<button class="land" style="--c:${s.color}" data-action="open-land" data-id="${s.id}">
      ${mon(s)}
      <div class="land-main">
        <div class="land-name">${s.land}<span class="small dim">（${s.name}）</span></div>
        ${done ? `<div class="small gold-t">平定済み 👑</div>` : `<div class="small">攻略中：<b>${cur.name}</b>　残り兵力 ${fmtMin(left)}</div>
        ${bar(min - prevH * 60, (cur.hours - prevH) * 60, "shu")}`}
        <div class="small dim">落城 ${n}/${CASTLES.length}・累計 ${fmtMin(min)}</div>
      </div>
    </button>`;
  }
  function viewHome() {
    const rs = recsOn(dateKey());
    return `
      ${playerCard()}
      <div class="today">
        <div><b>${fmtMin(sumMin(rs))}</b><span>本日の修練</span></div>
        <div><b>${rs.length}</b><span>本日の出陣</span></div>
        <div><b>${rs.reduce((a, r) => a + r.xp, 0)}</b><span>本日の戦功</span></div>
        <div><b>×${multiplier().toFixed(1)}</b><span>連戦の勢い</span></div>
      </div>
      <button class="btn shu big" data-action="nav" data-tab="record">⚔️ 出陣する（勉強を記録）</button>
      ${dailyPanel()}
      <section class="panel">
        <h2><span class="h-mark">陣</span>攻略中の国</h2>
        <div class="lands">${state.exams.map((id) => landCard(subjById[id])).join("") || `<p class="dim">「戦績」の設定で受験科目を選んでください。</p>`}</div>
      </section>`;
  }

  // ===== 出陣（記録） =====
  let form = { subject: null, kind: "theory", minutes: 30 };
  let tick = null;
  function chips(list, sel, action, label) {
    return `<div class="chips">${list.map((x) => `<button type="button" class="chip ${x.id === sel ? "on" : ""}" data-action="${action}" data-id="${x.id}" ${x.color ? `style="--c:${x.color}"` : ""}>${label(x)}</button>`).join("")}</div>`;
  }
  function viewRecord() {
    const exams = state.exams.length ? state.exams.map((id) => subjById[id]) : SUBJECTS;
    if (!form.subject || !exams.find((s) => s.id === form.subject)) form.subject = exams[0].id;
    const tm = state.timer;
    const recent = state.records.slice(0, 15);
    return `
      <h1 class="page-title"><span class="h-mark">陣</span>出陣</h1>
      <p class="dim">テキスト・問題集・過去問など、手元の教材で勉強した時間を記録しよう。1分＝${XP_PER_MIN}戦功（連戦で増加）。</p>
      <section class="panel">
        <h2>攻める国</h2>
        ${chips(exams, form.subject, "pick-subject", (s) => `${mon(s, "sm")} ${s.name}`)}
        <h2>兵科（勉強の種類）</h2>
        ${chips(KINDS, form.kind, "pick-kind", (k) => `${k.icon} ${k.name}`)}
        <input id="f-memo" class="memo" maxlength="60" placeholder="教材・範囲メモ（例：理論マスター 第3章）" value="${esc(form.memo || "")}">
      </section>

      <section class="panel timer-panel">
        <h2><span class="h-mark">刻</span>陣太鼓タイマー</h2>
        ${tm ? `
          <div class="small dim">${subjById[tm.subject].name}・${kindById[tm.kind].name} 修練中${tm.memo ? `（${esc(tm.memo)}）` : ""}</div>
          <div class="drum"><div id="timer-text">--:--</div></div>
          ${bar(0, 1, "shu")}
          <div class="btn-row">
            <button class="btn shu" data-action="timer-stop">ここで引き上げる（経過分を記録）</button>
            <button class="btn ghost" data-action="timer-cancel">取りやめ</button>
          </div>` : `
          <div class="presets">${[25, 50, 90, 120].map((m) => `<button class="btn ${m === 25 ? "shu" : ""}" data-action="timer-start" data-min="${m}">${m}分</button>`).join("")}</div>
          <p class="small dim">時間が来ると上の内容で自動記録されます。画面を閉じても時間は進みます。</p>`}
      </section>

      <section class="panel">
        <h2><span class="h-mark">記</span>終えた修練を記録する</h2>
        <div class="min-row">
          <button class="btn" data-action="min-add" data-min="-15">−15</button>
          <input id="f-min" type="number" inputmode="numeric" min="1" max="720" value="${form.minutes}">
          <span>分</span>
          <button class="btn" data-action="min-add" data-min="15">＋15</button>
          <button class="btn" data-action="min-add" data-min="60">＋60</button>
        </div>
        <button class="btn shu big" data-action="record">記録して戦功を得る</button>
      </section>

      <section class="panel">
        <h2><span class="h-mark">録</span>最近の出陣記録</h2>
        ${recent.length ? `<ul class="log">${recent.map((r) => `<li>
            ${mon(subjById[r.subject], "sm")}
            <div class="log-main">
              <div><b>${subjById[r.subject].name}</b>・${kindById[r.kind].name}　${fmtMin(r.minutes)}</div>
              <div class="small dim">${r.date.slice(5).replace("-", "/")}${r.memo ? `　${esc(r.memo)}` : ""}</div>
            </div>
            <span class="reward">＋${r.xp}</span>
            <button class="x" data-action="del-record" data-id="${r.id}" title="削除">✕</button>
          </li>`).join("")}</ul>` : `<p class="dim">まだ記録がありません。最初の出陣を！</p>`}
      </section>`;
  }
  function startTick() {
    clearInterval(tick);
    if (!state.timer) return;
    const step = () => {
      const tm = state.timer;
      if (!tm) { clearInterval(tick); return; }
      const left = tm.endAt - Date.now();
      if (left <= 0) {
        clearInterval(tick);
        state.timer = null;
        document.title = "税法戦記";
        addRecord(tm);
        queueModal(`<div class="m-kicker">陣太鼓</div><div class="m-title">勝 鬨</div><div class="m-castle">🥁</div><p>${tm.minutes}分の修練、見事なり！<br>しばし休息をとられよ。</p>`);
        if (route === "record") render();
        return;
      }
      const s = Math.ceil(left / 1000);
      const txt = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
      document.title = `${txt} 修練中｜税法戦記`;
      const el = $("#timer-text");
      if (el) {
        el.textContent = txt;
        const f = $(".timer-panel .bar-fill");
        if (f) f.style.width = `${100 - (left / (tm.minutes * 60000)) * 100}%`;
      }
    };
    step();
    tick = setInterval(step, 1000);
  }

  // ===== 任務 =====
  function viewQuests() {
    if (!questTab || !subjById[questTab]) questTab = state.exams[0] || SUBJECTS[0].id;
    const s = subjById[questTab];
    const n = state.castles[s.id], min = subjMinutes(s.id);
    const custom = state.custom;
    return `
      <h1 class="page-title"><span class="h-mark">令</span>任務</h1>
      ${dailyPanel()}
      ${weeklyPanel()}

      <section class="panel scroll">
        <h2><span class="h-mark">誓</span>己が任務<span class="small dim">教材の目標を自分で立てる</span></h2>
        <form id="custom-form" class="custom-form">
          <input id="c-title" maxlength="40" placeholder="例：法人税 理論マスター1〜10を暗記" required>
          <div class="custom-opts">
            <select id="c-subj">${SUBJECTS.map((x) => `<option value="${x.id}" ${x.id === questTab ? "selected" : ""}>${x.name}</option>`).join("")}</select>
            <select id="c-size">${CUSTOM_SIZES.map((z) => `<option value="${z.id}" ${z.id === "m" ? "selected" : ""}>${z.name}（＋${z.xp}・${z.hint}）</option>`).join("")}</select>
            <button class="btn shu" type="submit">誓う</button>
          </div>
        </form>
        <ul class="quests">
          ${custom.filter((c) => !c.done).map((c) => {
            const z = CUSTOM_SIZES.find((x) => x.id === c.size);
            return `<li><div class="q-main">${mon(subjById[c.subject], "sm")} <span class="q-label">${esc(c.title)}</span></div>
              <button class="btn gold" data-action="custom-done" data-id="${c.id}">達成 ＋${z.xp}</button>
              <button class="x" data-action="custom-del" data-id="${c.id}" title="削除">✕</button></li>`;
          }).join("") || `<li class="dim small">立てた任務はまだありません。</li>`}
          ${custom.filter((c) => c.done).slice(0, 5).map((c) => `<li class="claimed"><div class="q-main">${mon(subjById[c.subject], "sm")} <span class="q-label">${esc(c.title)}</span></div><span class="hanko">済</span></li>`).join("")}
        </ul>
      </section>

      <section class="panel">
        <h2><span class="h-mark">城</span>城攻め<span class="small dim">科目ごとの累計時間で城が落ちる</span></h2>
        <div class="tabs">${SUBJECTS.map((x) => `<button class="tab ${x.id === questTab ? "on" : ""}" style="--c:${x.color}" data-action="open-land" data-id="${x.id}">${mon(x, "sm")}${x.name.replace("税法", "")}</button>`).join("")}</div>
        <div class="castle-map" style="--c:${s.color}">
          ${CASTLES.map((c, i) => {
            const prevH = i ? CASTLES[i - 1].hours : 0;
            const status = i < n ? "fallen" : i === n ? "siege" : "far";
            return `<div class="castle ${status}">
              <div class="c-icon">${status === "fallen" ? "🏯" : status === "siege" ? "⚔️" : "🏯"}</div>
              <div class="c-main">
                <div class="c-name">${c.name}${status === "fallen" ? `<span class="hanko sm">落</span>` : ""}</div>
                <div class="small dim">累計 ${c.hours}時間で攻略・戦功 ＋${CASTLE_XP(i)}</div>
                ${status === "siege" ? `${bar(min - prevH * 60, (c.hours - prevH) * 60, "shu")}<div class="small">残り兵力 ${fmtMin(Math.max(0, c.hours * 60 - min))}</div>` : ""}
              </div>
            </div>`;
          }).join(`<div class="road"></div>`)}
        </div>
      </section>`;
  }

  // ===== 戦績 =====
  function viewStats() {
    const days = [...Array(14)].map((_, i) => addDays(dateKey(), i - 13));
    const dm = days.map((d) => sumMin(recsOn(d)));
    const max = Math.max(60, ...dm);
    const total = totalMinutes();
    const bySubj = SUBJECTS.map((s) => [s, subjMinutes(s.id)]);
    const maxS = Math.max(60, ...bySubj.map((x) => x[1]));
    const byKind = KINDS.map((k) => [k, sumMin(state.records.filter((r) => r.kind === k.id))]);
    const activeDays = new Set(state.records.map((r) => r.date)).size;
    const li = levelInfo(state.xp);
    return `
      ${playerCard()}
      <section class="panel">
        <h2><span class="h-mark">績</span>戦績</h2>
        <div class="stats">
          <div><b>${fmtMin(total)}</b><span>累計修練</span></div>
          <div><b>${activeDays}</b><span>出陣日数</span></div>
          <div><b>${state.streak.best}</b><span>最長連戦</span></div>
          <div><b>${state.xp}</b><span>総戦功</span></div>
          <div><b>${achv().castles}</b><span>落とした城</span></div>
          <div><b>${activeDays ? fmtMin(Math.round(total / activeDays)) : "0分"}</b><span>1日平均</span></div>
        </div>
      </section>
      <section class="panel">
        <h2>直近14日の修練</h2>
        <div class="chart">${days.map((d, i) => `<div class="col"><div class="col-v">${dm[i] || ""}</div><div class="col-b ${d === dateKey() ? "today" : ""}" style="height:${(dm[i] / max) * 100}%"></div><div class="col-l">${Number(d.slice(8))}</div></div>`).join("")}</div>
        <h2 class="mt">国ごとの修練</h2>
        <div class="hbars">${bySubj.map(([s, m]) => `<div>${mon(s, "sm")}<span>${s.name}</span>${bar(m, maxS, "shu")}<span class="small">${fmtMin(m)}</span></div>`).join("")}</div>
        <h2 class="mt">兵科の内訳</h2>
        <div class="hbars">${byKind.map(([k, m]) => `<div><span>${k.icon}</span><span>${k.name}</span>${bar(m, Math.max(60, ...byKind.map((x) => x[1])), "gold")}<span class="small">${fmtMin(m)}</span></div>`).join("")}</div>
      </section>
      <section class="panel">
        <h2><span class="h-mark">感</span>感状（実績）<span class="small dim">${Object.keys(state.badges).length}/${BADGES.length}</span></h2>
        <div class="badges">${BADGES.map((b) => `<div class="badge ${state.badges[b.id] ? "got" : ""}"><div class="seal">${state.badges[b.id] ? b.mon : "？"}</div><div class="b-name">${b.name}</div><div class="b-desc">${b.desc}</div></div>`).join("")}</div>
      </section>
      <section class="panel">
        <h2><span class="h-mark">位</span>出世の道</h2>
        <ol class="ranks">${RANKS.map((r) => `<li class="${li.lv >= r.lv ? "got" : ""}"><span>Lv.${r.lv}</span>${r.name}</li>`).join("")}</ol>
      </section>
      <section class="panel">
        <h2><span class="h-mark">設</span>設定</h2>
        <form id="profile-form" class="settings">
          <label>名乗り<input id="p-name" maxlength="16" placeholder="例：税理 太郎" value="${esc(state.name)}"></label>
          <label>旗印（一文字）<input id="p-banner" maxlength="1" value="${esc(state.banner)}"></label>
          <div class="lbl">受験科目（攻める国）</div>
          <div class="checks">${SUBJECTS.map((s) => `<label class="check"><input type="checkbox" name="exam" value="${s.id}" ${state.exams.includes(s.id) ? "checked" : ""}>${mon(s, "sm")} ${s.name}</label>`).join("")}</div>
          <button class="btn shu" type="submit">保存</button>
        </form>
        <div class="btn-row">
          <button class="btn" data-action="export">記録を書き出す</button>
          <label class="btn">記録を読み込む<input id="import" type="file" accept="application/json" hidden></label>
          <button class="btn ghost" data-action="reset">初期化</button>
        </div>
        <p class="small dim">記録はこの端末のブラウザに保存されます。機種変更時は書き出し→読み込みで引き継げます。</p>
      </section>`;
  }

  // ===== イベント =====
  const readForm = () => {
    const memo = $("#f-memo"), min = $("#f-min");
    if (memo) form.memo = memo.value.trim();
    if (min) form.minutes = Number(min.value) || 0;
  };
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const { action, id, tab, min } = el.dataset;
    switch (action) {
      case "nav": go(tab); break;
      case "open-land": questTab = id; if (route !== "quests") go("quests"); else render(); break;
      case "pick-subject": readForm(); form.subject = id; render(); break;
      case "pick-kind": readForm(); form.kind = id; render(); break;
      case "min-add": readForm(); form.minutes = Math.max(5, Math.min(720, form.minutes + Number(min))); render(); break;
      case "record": {
        readForm();
        if (!form.minutes || form.minutes < 1) { toast("時間を入力してください"); break; }
        const rec = addRecord({ subject: form.subject, kind: form.kind, minutes: form.minutes, memo: form.memo });
        if (rec) { floatXP(rec.xp, el); render(); }
        break;
      }
      case "del-record": {
        const r = state.records.find((x) => x.id === id);
        if (r && confirm(`${subjById[r.subject].name} ${fmtMin(r.minutes)} の記録を削除しますか？（得た戦功も差し引かれます）`)) {
          state.records = state.records.filter((x) => x.id !== id);
          state.xp = Math.max(0, state.xp - r.xp);
          save(); render();
        }
        break;
      }
      case "timer-start": {
        readForm();
        const m = Number(min);
        state.timer = { subject: form.subject, kind: form.kind, memo: form.memo || "", startAt: Date.now(), endAt: Date.now() + m * 60000, minutes: m };
        save(); render();
        break;
      }
      case "timer-stop": {
        const tm = state.timer; if (!tm) break;
        const elapsed = Math.floor((Date.now() - tm.startAt) / 60000);
        state.timer = null; clearInterval(tick); document.title = "税法戦記";
        if (elapsed >= 1) addRecord({ ...tm, minutes: elapsed }); else toast("1分未満のため記録しませんでした");
        save(); render();
        break;
      }
      case "timer-cancel":
        if (confirm("タイマーを取りやめますか？（記録されません）")) { state.timer = null; clearInterval(tick); document.title = "税法戦記"; save(); render(); }
        break;
      case "claim-daily":
      case "claim-weekly": {
        const daily = action === "claim-daily";
        const q = (daily ? DAILY_POOL : WEEKLY).find((x) => x.id === id);
        const box = daily ? state.daily : state.weekly;
        const rs = daily ? recsOn(dateKey()) : weekRecords();
        if (!q || box.claimed.includes(id) || progressOf(q, rs) < q.target) break;
        box.claimed.push(id);
        floatXP(gainXP(q.xp), el);
        if (!daily && WEEKLY.every((w) => box.claimed.includes(w.id)) && !box.bonus) { box.bonus = true; state.counters.weeklyAll++; }
        commit(); render();
        break;
      }
      case "daily-bonus":
        if (state.daily.bonus) break;
        state.daily.bonus = true; state.counters.dailyAll++;
        floatXP(gainXP(DAILY_ALL_BONUS), el);
        commit(); render();
        break;
      case "custom-done": {
        const c = state.custom.find((x) => x.id === id); if (!c || c.done) break;
        c.done = true; c.doneAt = dateKey(); state.counters.customDone++;
        floatXP(gainXP(CUSTOM_SIZES.find((z) => z.id === c.size).xp), el);
        toast(`任務「${c.title}」達成！`);
        commit(); render();
        break;
      }
      case "custom-del":
        if (confirm("この任務を取り下げますか？")) { state.custom = state.custom.filter((x) => x.id !== id); save(); render(); }
        break;
      case "close-modal": closeModal(); break;
      case "export": {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
        a.download = `zeiho-senki-${dateKey()}.json`;
        a.click(); URL.revokeObjectURL(a.href);
        break;
      }
      case "reset":
        if (confirm("すべての記録を消去します。よろしいですか？")) { state = defaultState(); save(); go("home"); }
        break;
    }
  });
  document.addEventListener("submit", (e) => {
    e.preventDefault();
    if (e.target.id === "custom-form") {
      const title = $("#c-title").value.trim(); if (!title) return;
      state.custom.unshift({ id: Date.now().toString(36), title, subject: $("#c-subj").value, size: $("#c-size").value, done: false });
      save(); toast("任務を誓った！"); render();
    } else if (e.target.id === "profile-form") {
      state.name = $("#p-name").value.trim().slice(0, 16);
      state.banner = [...($("#p-banner").value.trim() || "税")][0];
      const ex = [...document.querySelectorAll("input[name=exam]:checked")].map((x) => x.value);
      if (!ex.length) { toast("受験科目を1つ以上選んでください"); return; }
      state.exams = ex;
      commit(); toast("設定を保存しました"); render();
    }
  });
  document.addEventListener("change", (e) => {
    if (e.target.id !== "import" || !e.target.files[0]) return;
    const fr = new FileReader();
    fr.onload = () => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(JSON.parse(fr.result))); state = load(); toast("記録を読み込みました"); go("home"); }
      catch (err) { toast("読み込みに失敗しました"); }
    };
    fr.readAsText(e.target.files[0]);
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !$("#modal.show")) { readForm(); render(); } });

  ensurePeriods();
  save();
  render();
  if (state.timer) startTick();
})();
