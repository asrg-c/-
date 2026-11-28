/* 税法クエスト — ゲーミフィケーション学習アプリ */
(() => {
  "use strict";

  // ===== 定数 =====
  const STORAGE_KEY = "taxquest.v1";
  const XP = {
    correct: 10,        // 1問正解
    chapterClear: 30,   // クエストクリア（2回目以降）
    chapterFirst: 80,   // 初回クリアボーナス
    perStar: 10,        // 星1つあたり
    bossFirst: 300,
    bossAgain: 100,
    perMinute: 2,       // 勉強1分あたり
    dailyAllBonus: 100,
  };
  const TITLES = [
    { lv: 1, name: "税法ビギナー", avatar: "🐣" },
    { lv: 3, name: "帳簿の見習い", avatar: "🧑‍🎓" },
    { lv: 5, name: "控除の剣士", avatar: "⚔️" },
    { lv: 8, name: "申告の魔導士", avatar: "🧙" },
    { lv: 12, name: "税務の騎士", avatar: "🛡️" },
    { lv: 16, name: "税法の賢者", avatar: "📜" },
    { lv: 20, name: "伝説の税理士", avatar: "👑" },
  ];
  const DAILY_POOL = [
    { id: "correct5", type: "correct", target: 5, xp: 40, label: "クイズで5問正解する" },
    { id: "correct15", type: "correct", target: 15, xp: 80, label: "クイズで15問正解する" },
    { id: "study25", type: "minutes", target: 25, xp: 50, label: "25分勉強する" },
    { id: "study60", type: "minutes", target: 60, xp: 100, label: "60分勉強する" },
    { id: "clear1", type: "clears", target: 1, xp: 50, label: "クエストを1つクリアする" },
    { id: "subj2", type: "subjects", target: 2, xp: 50, label: "2つの科目に挑戦する" },
    { id: "perfect", type: "perfects", target: 1, xp: 60, label: "クエストを満点でクリアする" },
  ];
  const BADGES = [
    { id: "first", icon: "🎉", name: "冒険のはじまり", desc: "初めてクエストをクリア", test: (s) => s.stats.clears >= 1 },
    { id: "perfect", icon: "💯", name: "パーフェクト", desc: "クエストを満点でクリア", test: (s) => s.stats.perfects >= 1 },
    { id: "allsubj", icon: "🧭", name: "四科目の旅人", desc: "4科目すべてに挑戦", test: (s) => SUBJECTS.every((x) => s.subjects[x.id].xp > 0) },
    { id: "streak3", icon: "🔥", name: "三日坊主卒業", desc: "3日連続で勉強", test: (s) => s.streak.best >= 3 },
    { id: "streak7", icon: "🌟", name: "一週間の誓い", desc: "7日連続で勉強", test: (s) => s.streak.best >= 7 },
    { id: "streak30", icon: "🏆", name: "習慣の達人", desc: "30日連続で勉強", test: (s) => s.streak.best >= 30 },
    { id: "c50", icon: "✅", name: "正解50", desc: "累計50問正解", test: (s) => s.stats.correct >= 50 },
    { id: "c300", icon: "🎯", name: "正解300", desc: "累計300問正解", test: (s) => s.stats.correct >= 300 },
    { id: "m600", icon: "⏳", name: "10時間の努力", desc: "累計10時間勉強", test: (s) => s.stats.minutes >= 600 },
    { id: "m3000", icon: "⌛", name: "50時間の努力", desc: "累計50時間勉強", test: (s) => s.stats.minutes >= 3000 },
    { id: "boss1", icon: "⚔️", name: "ボスハンター", desc: "ボスを1体撃破", test: (s) => s.stats.bossWins >= 1 },
    { id: "bossall", icon: "👑", name: "四天王制覇", desc: "全科目のボスを撃破", test: (s) => SUBJECTS.every((x) => s.subjects[x.id].boss) },
    { id: "daily", icon: "📅", name: "デイリー完遂", desc: "デイリークエストを全達成", test: (s) => s.stats.dailyAll >= 1 },
    { id: "lv5", icon: "⭐", name: "Lv.5到達", desc: "レベル5になる", test: (s) => levelInfo(s.xp).lv >= 5 },
    { id: "lv10", icon: "🌠", name: "Lv.10到達", desc: "レベル10になる", test: (s) => levelInfo(s.xp).lv >= 10 },
    { id: "lv20", icon: "💎", name: "Lv.20到達", desc: "レベル20になる", test: (s) => levelInfo(s.xp).lv >= 20 },
  ];
  const subjById = Object.fromEntries(SUBJECTS.map((s) => [s.id, s]));
  const qById = {};
  SUBJECTS.forEach((s) => s.chapters.forEach((c) => c.questions.forEach((q) => (qById[q.id] = q))));

  // ===== 日付ユーティリティ =====
  const dateKey = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const addDays = (key, n) => {
    const [y, m, d] = key.split("-").map(Number);
    return dateKey(new Date(y, m - 1, d + n));
  };

  // ===== 状態 =====
  function defaultState() {
    return {
      name: "",
      xp: 0,
      subjects: Object.fromEntries(
        SUBJECTS.map((s) => [s.id, { xp: 0, minutes: 0, stars: s.chapters.map(() => 0), boss: false }])
      ),
      stats: { answered: 0, correct: 0, minutes: 0, clears: 0, perfects: 0, bossWins: 0, dailyAll: 0 },
      log: {}, // { "2026-11-28": { minutes, correct, xp } }
      today: null,
      daily: null,
      streak: { count: 0, last: null, best: 0 },
      badges: {},
      wrong: [],
      timer: null, // { subject, startAt, endAt, minutes }
    };
  }
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const s = Object.assign(defaultState(), JSON.parse(raw));
      // 科目データの補完（問題追加に備える）
      SUBJECTS.forEach((sub) => {
        const cur = s.subjects[sub.id] || { xp: 0, minutes: 0, stars: [], boss: false };
        while (cur.stars.length < sub.chapters.length) cur.stars.push(0);
        s.subjects[sub.id] = cur;
      });
      return s;
    } catch (e) {
      return defaultState();
    }
  }
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* 保存できない環境でも動作は継続 */ }
  }
  let state = load();

  // ===== レベル計算 =====
  const xpForNext = (lv) => 100 + (lv - 1) * 50;
  function levelInfo(xp) {
    let lv = 1, rest = xp;
    while (rest >= xpForNext(lv)) { rest -= xpForNext(lv); lv++; }
    return { lv, cur: rest, need: xpForNext(lv) };
  }
  const titleFor = (lv) => [...TITLES].reverse().find((t) => lv >= t.lv);
  function subjLevel(xp) {
    return Math.floor(Math.sqrt(xp / 40)) + 1;
  }
  function subjRank(sid) {
    const sub = subjById[sid], st = state.subjects[sid];
    const stars = st.stars.reduce((a, b) => a + b, 0);
    const ratio = stars / (sub.chapters.length * 3);
    if (ratio === 1 && st.boss) return "S";
    if (ratio >= 0.8) return "A";
    if (ratio >= 0.6) return "B";
    if (ratio >= 0.4) return "C";
    if (ratio >= 0.2) return "D";
    return "E";
  }

  // ===== 今日・ストリーク・デイリー =====
  function ensureToday() {
    const k = dateKey();
    if (!state.today || state.today.date !== k) {
      state.today = { date: k, correct: 0, minutes: 0, clears: 0, perfects: 0, subjects: [] };
    }
    if (!state.daily || state.daily.date !== k) {
      state.daily = { date: k, ids: pickDaily(k), claimed: [], bonus: false };
    }
  }
  function seededRandom(seedStr) {
    let h = 2166136261;
    for (const ch of seedStr) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => {
      h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
      return ((h >>> 0) % 100000) / 100000;
    };
  }
  function pickDaily(k) {
    const rnd = seededRandom(k);
    const pool = [...DAILY_POOL].sort(() => rnd() - 0.5);
    const picked = [], types = new Set();
    for (const q of pool) {
      if (types.has(q.type)) continue;
      picked.push(q.id); types.add(q.type);
      if (picked.length === 3) break;
    }
    return picked;
  }
  function dailyProgress(d) {
    const t = state.today;
    const v = d.type === "subjects" ? t.subjects.length : t[d.type];
    return Math.min(v, d.target);
  }
  function currentStreak() {
    const k = dateKey();
    if (state.streak.last === k || state.streak.last === addDays(k, -1)) return state.streak.count;
    return 0;
  }
  function markActive() {
    const k = dateKey();
    if (state.streak.last === k) return;
    state.streak.count = state.streak.last === addDays(k, -1) ? state.streak.count + 1 : 1;
    state.streak.last = k;
    state.streak.best = Math.max(state.streak.best, state.streak.count);
    if (state.streak.count > 1) toast(`🔥 ${state.streak.count}日連続！ XPボーナス×${multiplier().toFixed(1)}`);
  }
  const multiplier = () => 1 + Math.min(Math.max(currentStreak() - 1, 0), 5) * 0.1;
  function logToday(field, n) {
    const k = dateKey();
    state.log[k] = state.log[k] || { minutes: 0, correct: 0, xp: 0 };
    state.log[k][field] += n;
  }

  // ===== XP獲得とレベルアップ =====
  function gainXP(amount, { subject } = {}) {
    amount = Math.round(amount);
    if (amount <= 0) return 0;
    const before = levelInfo(state.xp).lv;
    state.xp += amount;
    logToday("xp", amount);
    if (subject) state.subjects[subject].xp += amount;
    const after = levelInfo(state.xp).lv;
    if (after > before) {
      const tb = titleFor(before), ta = titleFor(after);
      queueModal({
        kind: "levelup",
        html: `<div class="lvup-burst">LEVEL UP!</div>
          <div class="lvup-avatar">${ta.avatar}</div>
          <div class="lvup-lv">Lv.${before} → <b>Lv.${after}</b></div>
          ${tb.name !== ta.name ? `<div class="lvup-title">新しい称号「${ta.name}」を獲得！</div>` : ""}
          <p class="muted">次のレベルまで ${xpForNext(after)} XP</p>`,
      });
    }
    return amount;
  }
  function checkBadges() {
    BADGES.forEach((b) => {
      if (!state.badges[b.id] && b.test(state)) {
        state.badges[b.id] = dateKey();
        queueModal({
          kind: "badge",
          html: `<div class="lvup-burst small">BADGE GET!</div>
            <div class="lvup-avatar">${b.icon}</div>
            <div class="lvup-lv"><b>${b.name}</b></div>
            <p class="muted">${b.desc}</p>`,
        });
      }
    });
  }
  function commit() {
    checkBadges();
    save();
  }

  // ===== UIヘルパー =====
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function toast(msg) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    $("#toasts").appendChild(el);
    setTimeout(() => el.classList.add("out"), 2200);
    setTimeout(() => el.remove(), 2700);
  }
  function floatXP(amount, anchor) {
    if (!amount) return;
    const el = document.createElement("div");
    el.className = "float-xp";
    el.textContent = `+${amount} XP`;
    const r = anchor ? anchor.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
    el.style.left = `${r.left + r.width / 2}px`;
    el.style.top = `${r.top}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }
  const modalQueue = [];
  function queueModal(m) {
    modalQueue.push(m);
    if (modalQueue.length === 1) showModal();
  }
  function showModal() {
    const m = modalQueue[0];
    if (!m) return;
    const wrap = $("#modal");
    wrap.innerHTML = `<div class="modal-card ${m.kind}">${m.html}<button class="btn primary" data-action="close-modal">OK</button></div>`;
    wrap.classList.add("show");
    if (m.kind === "levelup") confetti();
  }
  function closeModal() {
    modalQueue.shift();
    $("#modal").classList.remove("show");
    if (modalQueue.length) setTimeout(showModal, 200);
  }
  function confetti() {
    const colors = ["#ffd166", "#ef476f", "#06d6a0", "#118ab2", "#a55eea"];
    for (let i = 0; i < 60; i++) {
      const p = document.createElement("i");
      p.className = "confetti";
      p.style.left = `${Math.random() * 100}vw`;
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = `${Math.random() * 0.4}s`;
      p.style.animationDuration = `${1.6 + Math.random()}s`;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 3200);
    }
  }
  const bar = (cur, max, color) =>
    `<div class="bar"><div class="bar-fill" style="width:${max ? Math.min(100, (cur / max) * 100) : 0}%;${color ? `background:${color}` : ""}"></div></div>`;
  const starsHtml = (n) => `<span class="stars">${"★".repeat(n)}<span class="off">${"★".repeat(3 - n)}</span></span>`;
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  // ===== ルーティング =====
  let route = { name: "home" };
  let session = null; // クイズ中の状態
  function go(name, params = {}) {
    route = { name, ...params };
    render();
    window.scrollTo(0, 0);
  }

  function render() {
    ensureToday();
    const view = $("#view");
    const views = { home: viewHome, quests: viewQuests, subject: viewSubject, quiz: viewQuiz, result: viewResult, study: viewStudy, profile: viewProfile };
    view.innerHTML = (views[route.name] || viewHome)();
    const inQuiz = route.name === "quiz";
    $("#nav").style.display = inQuiz ? "none" : "";
    document.querySelectorAll("#nav button").forEach((b) => {
      const tab = b.dataset.tab;
      const active = tab === route.name || (tab === "quests" && route.name === "subject") || (tab === "quests" && route.name === "result");
      b.classList.toggle("active", active);
    });
    if (route.name === "study") startTimerTick();
  }

  // ===== ビュー: ホーム =====
  function playerCard() {
    const li = levelInfo(state.xp);
    const t = titleFor(li.lv);
    const streak = currentStreak();
    return `
      <section class="card player">
        <div class="avatar">${t.avatar}</div>
        <div class="player-main">
          <div class="player-name">${esc(state.name || "名もなき受験生")}</div>
          <div class="player-title">「${t.name}」</div>
          <div class="lv-row"><span class="lv">Lv.${li.lv}</span><span class="muted small">${li.cur} / ${li.need} XP</span></div>
          ${bar(li.cur, li.need)}
        </div>
        <div class="streak ${streak ? "on" : ""}" title="連続学習日数">
          <div class="flame">🔥</div><div class="streak-n">${streak}</div><div class="small">日連続</div>
        </div>
      </section>`;
  }
  function dailyCard() {
    const d = state.daily;
    const items = d.ids.map((id) => DAILY_POOL.find((x) => x.id === id));
    const doneAll = items.every((q) => d.claimed.includes(q.id));
    return `
      <section class="card">
        <h2>📜 デイリークエスト <span class="muted small">毎日0時に更新</span></h2>
        <ul class="daily">
          ${items.map((q) => {
            const p = dailyProgress(q), done = p >= q.target, claimed = d.claimed.includes(q.id);
            return `<li class="${claimed ? "claimed" : ""}">
              <div class="daily-main">
                <div>${q.label}</div>
                ${bar(p, q.target)}
                <div class="small muted">${p} / ${q.target}${q.type === "minutes" ? " 分" : ""}</div>
              </div>
              ${claimed ? `<span class="pill done">達成済</span>`
                : done ? `<button class="btn gold" data-action="claim" data-id="${q.id}">+${q.xp} XP 受取</button>`
                : `<span class="pill">+${q.xp} XP</span>`}
            </li>`;
          }).join("")}
        </ul>
        <div class="chest ${doneAll && !d.bonus ? "ready" : ""} ${d.bonus ? "opened" : ""}">
          ${d.bonus ? "🎁 本日のボーナス獲得済み！"
            : doneAll ? `<button class="btn gold" data-action="chest">🎁 全達成ボーナス +${XP.dailyAllBonus} XP を開ける</button>`
            : `🎁 全部達成でボーナス +${XP.dailyAllBonus} XP`}
        </div>
      </section>`;
  }
  function subjectCards() {
    return `<div class="subj-grid">${SUBJECTS.map((s) => {
      const st = state.subjects[s.id];
      const cleared = st.stars.filter((x) => x > 0).length;
      return `<button class="subj-card" style="--c:${s.color}" data-action="open-subject" data-id="${s.id}">
        <div class="subj-icon">${s.icon}</div>
        <div class="subj-name">${s.name}</div>
        <div class="small">Lv.${subjLevel(st.xp)}・ランク <b class="rank r${subjRank(s.id)}">${subjRank(s.id)}</b></div>
        ${bar(cleared + (st.boss ? 1 : 0), s.chapters.length + 1, s.color)}
        <div class="small muted">${cleared}/${s.chapters.length} クエスト${st.boss ? "・👑ボス撃破" : ""}</div>
      </button>`;
    }).join("")}</div>`;
  }
  function viewHome() {
    const t = state.today;
    return `
      ${playerCard()}
      <section class="today">
        <div><b>${t.minutes}</b><span>分 勉強</span></div>
        <div><b>${t.correct}</b><span>問 正解</span></div>
        <div><b>${(state.log[t.date] || {}).xp || 0}</b><span>XP 獲得</span></div>
        <div><b>×${multiplier().toFixed(1)}</b><span>XP倍率</span></div>
      </section>
      ${dailyCard()}
      <section class="card">
        <h2>🗺️ 科目ワールド</h2>
        ${subjectCards()}
      </section>
      ${state.wrong.length ? `<button class="btn wide review" data-action="review">🔁 復習クエスト（間違えた問題 ${state.wrong.length}問）</button>` : ""}
    `;
  }

  // ===== ビュー: クエスト一覧 =====
  function viewQuests() {
    return `
      <h1 class="page-title">⚔️ クエストボード</h1>
      <p class="muted">科目を選んでクエストを受注しよう。全クエストをクリアするとボスが出現！</p>
      ${subjectCards()}
      <section class="card">
        <h2>🔁 復習クエスト</h2>
        <p class="muted small">間違えた問題が自動でストックされます。正解するとリストから消えます。</p>
        ${state.wrong.length
          ? `<button class="btn primary wide" data-action="review">受注する（${state.wrong.length}問ストック中）</button>`
          : `<p>ストックはありません。いい調子！</p>`}
      </section>`;
  }

  // ===== ビュー: 科目マップ =====
  function viewSubject() {
    const s = subjById[route.id], st = state.subjects[s.id];
    const allCleared = st.stars.every((x) => x > 0);
    const nodes = s.chapters.map((c, i) => {
      const unlocked = i === 0 || st.stars[i - 1] > 0;
      const stars = st.stars[i];
      return `<div class="node ${unlocked ? "" : "locked"} ${stars ? "cleared" : ""}">
        <div class="node-num">${unlocked ? i + 1 : "🔒"}</div>
        <div class="node-body">
          <div class="node-title">${c.title}</div>
          <div class="small muted">${c.desc}・${c.questions.length}問</div>
          ${starsHtml(stars)}
        </div>
        ${unlocked ? `<button class="btn ${stars ? "" : "primary"}" data-action="start-chapter" data-id="${s.id}" data-ch="${i}">${stars ? "再挑戦" : "受注"}</button>` : ""}
      </div>`;
    }).join(`<div class="path"></div>`);
    return `
      <button class="back" data-action="nav" data-tab="quests">← クエストボード</button>
      <section class="card subj-head" style="--c:${s.color}">
        <div class="subj-icon big">${s.icon}</div>
        <div>
          <h1>${s.name}</h1>
          <div>Lv.${subjLevel(st.xp)}・ランク <b class="rank r${subjRank(s.id)}">${subjRank(s.id)}</b>・勉強時間 ${st.minutes}分</div>
        </div>
      </section>
      <div class="map" style="--c:${s.color}">
        ${nodes}
        <div class="path"></div>
        <div class="node boss ${allCleared ? "" : "locked"} ${st.boss ? "cleared" : ""}">
          <div class="node-num boss-icon">${allCleared ? s.boss.icon : "❓"}</div>
          <div class="node-body">
            <div class="node-title">BOSS: ${allCleared ? s.boss.name : "？？？"}</div>
            <div class="small muted">${allCleared ? "科目全体から出題。3回ミスで敗北！" : "全クエストをクリアすると出現"}</div>
            ${st.boss ? `<div class="small gold-text">👑 撃破済み</div>` : ""}
          </div>
          ${allCleared ? `<button class="btn danger" data-action="start-boss" data-id="${s.id}">挑む</button>` : ""}
        </div>
      </div>`;
  }

  // ===== クイズ =====
  function prepQuestion(q) {
    const order = q.type === "tf" ? [0, 1] : shuffle(q.choices.map((_, i) => i));
    return { q, order };
  }
  function startSession(mode, opts) {
    let qs;
    if (mode === "chapter") qs = shuffle(subjById[opts.subject].chapters[opts.ch].questions);
    else if (mode === "boss") qs = shuffle(subjById[opts.subject].chapters.flatMap((c) => c.questions));
    else qs = shuffle(state.wrong.map((id) => qById[id]).filter(Boolean)).slice(0, 6);
    if (!qs.length) return;
    session = {
      mode, ...opts,
      items: qs.map(prepQuestion),
      idx: 0, correct: 0, answered: null, xp: 0,
      bossHp: mode === "boss" ? subjById[opts.subject].boss.hp : 0,
      lives: 3, subjectsTouched: new Set(),
    };
    go("quiz");
  }
  function viewQuiz() {
    const ss = session;
    if (!ss) return viewHome();
    const item = ss.items[ss.idx];
    const q = item.q, sub = subjById[q.subject];
    let header;
    if (ss.mode === "boss") {
      const boss = sub.boss;
      header = `<div class="boss-stage">
        <div class="boss-sprite ${ss.answered && ss.answered.ok ? "hit" : ""}">${boss.icon}</div>
        <div class="boss-name">${boss.name}</div>
        ${bar(ss.bossHp, boss.hp, "#ef476f")}
        <div class="small">HP ${ss.bossHp} / ${boss.hp}</div>
        <div class="lives">${"❤️".repeat(ss.lives)}${"🖤".repeat(3 - ss.lives)}</div>
      </div>`;
    } else {
      const title = ss.mode === "review" ? "復習クエスト" : `${sub.name}：${sub.chapters[ss.ch].title}`;
      header = `<div class="quiz-head">
        <div class="small muted">${title}</div>
        <div class="dots">${ss.items.map((_, i) => `<i class="${i < ss.idx ? "done" : i === ss.idx ? "cur" : ""}"></i>`).join("")}</div>
      </div>`;
    }
    const a = ss.answered;
    return `
      <div class="quiz">
        <button class="back" data-action="quit">✕ 撤退する</button>
        ${header}
        <section class="card question">
          <div class="q-tag" style="background:${sub.color}">${sub.short} ・ ${q.type === "tf" ? "○×" : "4択"}</div>
          <p class="q-text">${q.q}</p>
          <div class="choices ${q.type === "tf" ? "tf" : ""}">
            ${item.order.map((ci) => {
              let cls = "";
              if (a) {
                if (ci === q.answer) cls = "correct";
                else if (ci === a.choice) cls = "wrong";
                else cls = "dim";
              }
              return `<button class="choice ${cls}" data-action="answer" data-ci="${ci}" ${a ? "disabled" : ""}>${q.choices[ci]}</button>`;
            }).join("")}
          </div>
          ${a ? `<div class="feedback ${a.ok ? "ok" : "ng"}">
              <div class="fb-title">${a.ok ? `⭕ 正解！ <span class="gold-text">+${a.xp} XP</span>` : "❌ 不正解…"}</div>
              <p>${q.exp}</p>
            </div>
            <button class="btn primary wide" data-action="next">${isLast() ? "結果を見る" : "次へ →"}</button>` : ""}
        </section>
      </div>`;
  }
  function isLast() {
    const ss = session;
    if (ss.mode === "boss") return ss.bossHp <= 0 || ss.lives <= 0 || ss.idx >= ss.items.length - 1;
    return ss.idx >= ss.items.length - 1;
  }
  function answer(ci, btn) {
    const ss = session;
    if (!ss || ss.answered) return;
    const q = ss.items[ss.idx].q;
    const ok = ci === q.answer;
    let xp = 0;
    state.stats.answered++;
    markActive();
    if (!state.today.subjects.includes(q.subject)) state.today.subjects.push(q.subject);
    if (ok) {
      ss.correct++;
      state.stats.correct++;
      state.today.correct++;
      logToday("correct", 1);
      xp = gainXP(XP.correct * multiplier(), { subject: q.subject });
      ss.xp += xp;
      state.wrong = state.wrong.filter((id) => id !== q.id);
      if (ss.mode === "boss") ss.bossHp--;
    } else {
      if (!state.wrong.includes(q.id)) state.wrong.push(q.id);
      if (ss.mode === "boss") ss.lives--;
    }
    ss.answered = { choice: ci, ok, xp };
    commit();
    render();
    if (ok) floatXP(xp, $(".feedback"));
    $(".feedback")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function next() {
    const ss = session;
    if (isLast()) return finishSession();
    ss.idx++;
    ss.answered = null;
    render();
    window.scrollTo(0, 0);
  }
  function finishSession() {
    const ss = session;
    const total = ss.mode === "boss" ? ss.idx + 1 : ss.items.length;
    const rate = ss.correct / total;
    const res = { mode: ss.mode, subject: ss.subject, ch: ss.ch, correct: ss.correct, total, xp: ss.xp, bonus: 0, cleared: false, stars: 0, newBest: false };
    if (ss.mode === "chapter") {
      const st = state.subjects[ss.subject];
      const stars = rate === 1 ? 3 : rate >= 0.8 ? 2 : rate >= 0.6 ? 1 : 0;
      res.stars = stars;
      if (stars > 0) {
        res.cleared = true;
        const first = st.stars[ss.ch] === 0;
        res.newBest = stars > st.stars[ss.ch];
        res.unlocked = first && ss.ch + 1 < subjById[ss.subject].chapters.length;
        res.bossAppear = first && st.stars.filter((x) => x > 0).length === st.stars.length - 1;
        st.stars[ss.ch] = Math.max(st.stars[ss.ch], stars);
        res.bonus = gainXP((first ? XP.chapterFirst : XP.chapterClear) + stars * XP.perStar, { subject: ss.subject });
        state.stats.clears++;
        state.today.clears++;
        if (stars === 3) { state.stats.perfects++; state.today.perfects++; }
      }
    } else if (ss.mode === "boss") {
      const st = state.subjects[ss.subject];
      if (ss.bossHp <= 0) {
        res.cleared = true;
        res.bonus = gainXP(st.boss ? XP.bossAgain : XP.bossFirst, { subject: ss.subject });
        res.firstBoss = !st.boss;
        st.boss = true;
        state.stats.bossWins++;
        state.stats.clears++;
        state.today.clears++;
      }
    } else {
      if (rate >= 0.6) {
        res.cleared = true;
        res.bonus = gainXP(XP.chapterClear);
        state.stats.clears++;
        state.today.clears++;
        if (rate === 1) { state.stats.perfects++; state.today.perfects++; }
      }
    }
    session = null;
    route = { name: "result", res };
    commit();
    render();
    window.scrollTo(0, 0);
  }
  function viewResult() {
    const r = route.res;
    const sub = r.subject ? subjById[r.subject] : null;
    let headline, art;
    if (r.mode === "boss") {
      headline = r.cleared ? `${sub.boss.name}を倒した！` : "ボスに敗れてしまった…";
      art = r.cleared ? "🏆" : "💫";
    } else {
      headline = r.cleared ? "クエストクリア！" : "クエスト失敗…";
      art = r.cleared ? "🎊" : "📖";
    }
    const retry = r.mode === "chapter"
      ? `<button class="btn" data-action="start-chapter" data-id="${r.subject}" data-ch="${r.ch}">もう一度</button>`
      : r.mode === "boss" ? `<button class="btn" data-action="start-boss" data-id="${r.subject}">再戦する</button>` : "";
    return `
      <section class="card result ${r.cleared ? "win" : "lose"}">
        <div class="result-art">${art}</div>
        <h1>${headline}</h1>
        ${r.mode === "chapter" ? `<div class="result-stars">${starsHtml(r.stars)}</div>` : ""}
        <div class="result-score">${r.correct} / ${r.total} 問正解</div>
        <div class="result-xp">
          <div>正解ボーナス <b>+${r.xp} XP</b></div>
          ${r.bonus ? `<div>クリア報酬 <b>+${r.bonus} XP</b></div>` : ""}
        </div>
        ${r.newBest && r.stars ? `<div class="pill done">ベスト記録更新！</div>` : ""}
        ${r.unlocked ? `<div class="notice">🔓 次のクエストが解放された！</div>` : ""}
        ${r.bossAppear ? `<div class="notice danger">⚠️ ボス「${sub.boss.name}」が出現した！</div>` : ""}
        ${r.firstBoss ? `<div class="notice">👑 ${sub.name}のボスを初撃破！</div>` : ""}
        ${!r.cleared ? `<p class="muted">${r.mode === "boss" ? "復習クエストで弱点を克服して再挑戦しよう。" : "6割以上の正解でクリア。解説を読んで再挑戦！"}</p>` : ""}
        <div class="btn-row">
          ${retry}
          ${sub ? `<button class="btn primary" data-action="open-subject" data-id="${sub.id}">マップへ</button>`
                : `<button class="btn primary" data-action="nav" data-tab="home">ホームへ</button>`}
        </div>
      </section>`;
  }

  // ===== ビュー: 勉強タイマー =====
  let tickHandle = null;
  function viewStudy() {
    const tm = state.timer;
    const days = [...Array(7)].map((_, i) => addDays(dateKey(), i - 6));
    const maxMin = Math.max(30, ...days.map((d) => (state.log[d] || {}).minutes || 0));
    const subjOpts = SUBJECTS.map((s) => `<option value="${s.id}">${s.icon} ${s.name}</option>`).join("");
    return `
      <h1 class="page-title">⏱️ 修行の間</h1>
      <p class="muted">テキストや問題集での勉強もここで記録すればXPになります（1分＝${XP.perMinute}XP）。</p>
      <section class="card timer-card">
        ${tm ? `
          <div class="small muted">${subjById[tm.subject].icon} ${subjById[tm.subject].name} を修行中…</div>
          <div class="timer-ring"><div id="timer-text" class="timer-text">--:--</div></div>
          ${bar(0, 1)}
          <div class="btn-row">
            <button class="btn" data-action="timer-stop">途中で終える（経過分を記録）</button>
            <button class="btn ghost" data-action="timer-cancel">キャンセル</button>
          </div>` : `
          <label>科目<select id="t-subj">${subjOpts}</select></label>
          <div class="presets">
            ${[15, 25, 50, 90].map((m) => `<button class="btn ${m === 25 ? "primary" : ""}" data-action="timer-start" data-min="${m}">${m}分</button>`).join("")}
          </div>
          <p class="small muted">25分集中＋5分休憩の「ポモドーロ」がおすすめ。タブを閉じてもタイマーは続きます。</p>`}
      </section>
      <section class="card">
        <h2>✍️ 勉強を手動で記録</h2>
        <form id="manual" class="manual">
          <select id="m-subj">${subjOpts}</select>
          <input id="m-min" type="number" min="1" max="600" placeholder="分" required>
          <button class="btn primary" type="submit">記録</button>
        </form>
      </section>
      <section class="card">
        <h2>📊 直近7日間の勉強時間</h2>
        <div class="chart">
          ${days.map((d) => {
            const m = (state.log[d] || {}).minutes || 0;
            return `<div class="col"><div class="col-val">${m || ""}</div><div class="col-bar" style="height:${(m / maxMin) * 100}%"></div><div class="col-lbl">${d.slice(8)}日</div></div>`;
          }).join("")}
        </div>
        <div class="subj-minutes">
          ${SUBJECTS.map((s) => `<div><span>${s.icon} ${s.short}</span>${bar(state.subjects[s.id].minutes, Math.max(60, ...SUBJECTS.map((x) => state.subjects[x.id].minutes)), s.color)}<span class="small">${state.subjects[s.id].minutes}分</span></div>`).join("")}
        </div>
      </section>`;
  }
  function addStudy(subject, minutes, anchor) {
    minutes = Math.max(0, Math.min(600, Math.floor(minutes)));
    if (!minutes) return;
    markActive();
    state.stats.minutes += minutes;
    state.subjects[subject].minutes += minutes;
    state.today.minutes += minutes;
    if (!state.today.subjects.includes(subject)) state.today.subjects.push(subject);
    logToday("minutes", minutes);
    const xp = gainXP(minutes * XP.perMinute, { subject });
    toast(`📚 ${subjById[subject].name} ${minutes}分 記録！ +${xp} XP`);
    floatXP(xp, anchor);
  }
  function startTimerTick() {
    clearInterval(tickHandle);
    if (!state.timer) return;
    const tick = () => {
      const tm = state.timer;
      if (!tm) return clearInterval(tickHandle);
      const left = tm.endAt - Date.now();
      if (left <= 0) {
        clearInterval(tickHandle);
        state.timer = null;
        addStudy(tm.subject, tm.minutes);
        queueModal({ kind: "badge", html: `<div class="lvup-burst small">修行完了！</div><div class="lvup-avatar">🧘</div><p>${tm.minutes}分の集中、お見事！少し休憩しよう。</p>` });
        commit();
        if (route.name === "study") render();
        return;
      }
      const el = $("#timer-text");
      if (el) {
        const s = Math.ceil(left / 1000);
        el.textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
        const fill = $(".timer-card .bar-fill");
        if (fill) fill.style.width = `${100 - (left / (tm.minutes * 60000)) * 100}%`;
        document.title = `${el.textContent} 修行中 | 税法クエスト`;
      }
    };
    tick();
    tickHandle = setInterval(tick, 1000);
  }

  // ===== ビュー: 冒険者の記録 =====
  function viewProfile() {
    const s = state.stats;
    const acc = s.answered ? Math.round((s.correct / s.answered) * 100) : 0;
    return `
      ${playerCard()}
      <section class="card">
        <h2>📈 ステータス</h2>
        <div class="stats">
          <div><b>${s.correct}</b><span>累計正解</span></div>
          <div><b>${acc}%</b><span>正答率</span></div>
          <div><b>${Math.floor(s.minutes / 60)}h${s.minutes % 60}m</b><span>累計勉強</span></div>
          <div><b>${s.clears}</b><span>クリア数</span></div>
          <div><b>${state.streak.best}</b><span>最長連続日数</span></div>
          <div><b>${s.bossWins}</b><span>ボス撃破</span></div>
        </div>
      </section>
      <section class="card">
        <h2>🏅 実績バッジ <span class="muted small">${Object.keys(state.badges).length}/${BADGES.length}</span></h2>
        <div class="badges">
          ${BADGES.map((b) => `<div class="badge ${state.badges[b.id] ? "got" : ""}" title="${b.desc}">
            <div class="b-icon">${state.badges[b.id] ? b.icon : "🔒"}</div>
            <div class="b-name">${b.name}</div>
            <div class="b-desc">${b.desc}</div>
          </div>`).join("")}
        </div>
      </section>
      <section class="card">
        <h2>🎖️ 称号ロード</h2>
        <ol class="titles">
          ${TITLES.map((t) => `<li class="${levelInfo(state.xp).lv >= t.lv ? "got" : ""}"><span>${t.avatar}</span> Lv.${t.lv} ${t.name}</li>`).join("")}
        </ol>
      </section>
      <section class="card">
        <h2>⚙️ 設定</h2>
        <form id="name-form" class="manual">
          <input id="name-input" maxlength="16" placeholder="冒険者の名前" value="${esc(state.name)}">
          <button class="btn primary" type="submit">保存</button>
        </form>
        <div class="btn-row">
          <button class="btn" data-action="export">データを書き出す</button>
          <label class="btn">データを読み込む<input id="import" type="file" accept="application/json" hidden></label>
          <button class="btn danger" data-action="reset">リセット</button>
        </div>
        <p class="small muted">データはこの端末のブラウザに保存されます。機種変更時は書き出し→読み込みで引き継げます。</p>
      </section>`;
  }

  // ===== イベント =====
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const { action, id, ch, ci, tab, min } = el.dataset;
    switch (action) {
      case "nav": go(tab); break;
      case "open-subject": go("subject", { id }); break;
      case "start-chapter": startSession("chapter", { subject: id, ch: Number(ch) }); break;
      case "start-boss": startSession("boss", { subject: id }); break;
      case "review": startSession("review", {}); break;
      case "answer": answer(Number(ci), el); break;
      case "next": next(); break;
      case "quit":
        if (confirm("クエストから撤退しますか？（獲得済みのXPは残ります）")) {
          const sid = session && session.subject;
          session = null;
          sid ? go("subject", { id: sid }) : go("home");
        }
        break;
      case "claim": {
        const q = DAILY_POOL.find((x) => x.id === id);
        if (!q || state.daily.claimed.includes(id) || dailyProgress(q) < q.target) break;
        state.daily.claimed.push(id);
        const xp = gainXP(q.xp);
        floatXP(xp, el);
        commit(); render();
        break;
      }
      case "chest": {
        if (state.daily.bonus) break;
        state.daily.bonus = true;
        state.stats.dailyAll++;
        const xp = gainXP(XP.dailyAllBonus);
        floatXP(xp, el);
        toast("🎁 宝箱を開けた！");
        commit(); render();
        break;
      }
      case "timer-start": {
        const m = Number(min);
        state.timer = { subject: $("#t-subj").value, startAt: Date.now(), endAt: Date.now() + m * 60000, minutes: m };
        save(); render();
        break;
      }
      case "timer-stop": {
        const tm = state.timer;
        if (!tm) break;
        const elapsed = Math.floor((Date.now() - tm.startAt) / 60000);
        state.timer = null;
        clearInterval(tickHandle);
        document.title = "税法クエスト";
        if (elapsed >= 1) addStudy(tm.subject, elapsed);
        else toast("1分未満のため記録されませんでした");
        commit(); render();
        break;
      }
      case "timer-cancel":
        if (confirm("タイマーをキャンセルしますか？（記録されません）")) {
          state.timer = null;
          clearInterval(tickHandle);
          document.title = "税法クエスト";
          save(); render();
        }
        break;
      case "close-modal": closeModal(); break;
      case "export": {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `taxquest-${dateKey()}.json`;
        a.click();
        URL.revokeObjectURL(a.href);
        break;
      }
      case "reset":
        if (confirm("すべての進行状況を消去します。よろしいですか？")) {
          state = defaultState();
          save(); go("home");
        }
        break;
    }
  });
  document.addEventListener("submit", (e) => {
    e.preventDefault();
    if (e.target.id === "manual") {
      addStudy($("#m-subj").value, Number($("#m-min").value), e.target.querySelector("button"));
      commit(); render();
    } else if (e.target.id === "name-form") {
      state.name = $("#name-input").value.trim().slice(0, 16);
      save(); toast("名前を保存しました"); render();
    }
  });
  document.addEventListener("change", (e) => {
    if (e.target.id !== "import" || !e.target.files[0]) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(JSON.parse(reader.result)));
        state = load();
        toast("データを読み込みました");
        go("home");
      } catch (err) {
        toast("読み込みに失敗しました");
      }
    };
    reader.readAsText(e.target.files[0]);
  });
  // クイズ中は数字キーで回答
  document.addEventListener("keydown", (e) => {
    if (route.name !== "quiz" || !session) return;
    if (session.answered && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); next(); return; }
    const n = Number(e.key);
    if (!session.answered && n >= 1) {
      const btns = document.querySelectorAll(".choice");
      if (btns[n - 1]) btns[n - 1].click();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && route.name !== "quiz") render();
  });

  // 起動
  ensureToday();
  save();
  render();
  if (state.timer) startTimerTick();
})();
