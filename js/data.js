/*
 * 税法戦記 — 設定データ
 * 問題は外部の教材（テキスト・問題集・過去問・答練）を使い、
 * このアプリでは「勉強の記録」を戦功（経験値）に変えます。
 */

// 科目＝攻略する「国」
const SUBJECTS = [
  { id: "income", name: "所得税法", mon: "所", land: "所得国", color: "#3b5b8c" },
  { id: "corp", name: "法人税法", mon: "法", land: "法人国", color: "#a8322a" },
  { id: "cons", name: "消費税法", mon: "消", land: "消費国", color: "#4f7a3a" },
  { id: "inh", name: "相続税法", mon: "相", land: "相続国", color: "#6b4a8c" },
];

// 勉強の種類（兵科）
const KINDS = [
  { id: "theory", name: "理論", icon: "📜", hint: "条文・理論暗記" },
  { id: "calc", name: "計算", icon: "🧮", hint: "計算問題・総合問題" },
  { id: "past", name: "過去問・答練", icon: "⚔️", hint: "本試験形式の演習" },
  { id: "lecture", name: "講義", icon: "🎥", hint: "講義・授業の視聴" },
  { id: "review", name: "復習・その他", icon: "🔁", hint: "見直し・まとめノートなど" },
];

// 各国の城（累計勉強時間で攻略）。hours は累計時間のしきい値
const CASTLES = [
  { name: "国境の砦", hours: 3 },
  { name: "山間の支城", hours: 10 },
  { name: "川辺の出城", hours: 25 },
  { name: "峠の山城", hours: 50 },
  { name: "湊の平城", hours: 80 },
  { name: "二の丸", hours: 120 },
  { name: "本丸", hours: 170 },
  { name: "天守", hours: 230 },
  { name: "一国平定", hours: 300 },
];

// 身分（レベルで昇進）― キングダム式の13段、頂点は「天下の大将軍」
const RANKS = [
  { lv: 1, name: "歩兵" },
  { lv: 3, name: "伍長" },
  { lv: 5, name: "百人将" },
  { lv: 7, name: "二百人将" },
  { lv: 10, name: "三百人将" },
  { lv: 13, name: "五百人将" },
  { lv: 16, name: "千人将" },
  { lv: 20, name: "三千人将" },
  { lv: 24, name: "五千人将" },
  { lv: 28, name: "裨将軍" },
  { lv: 32, name: "将軍" },
  { lv: 36, name: "大将軍" },
  { lv: 40, name: "天下の大将軍" },
];

// 日次の任務（毎日3つ選ばれる）
const DAILY_POOL = [
  { id: "min30", type: "minutes", target: 30, xp: 40, label: "合計30分、学ぶ" },
  { id: "min90", type: "minutes", target: 90, xp: 100, label: "合計90分、学ぶ" },
  { id: "theory20", type: "kind:theory", target: 20, xp: 50, label: "理論を20分、暗記する" },
  { id: "calc30", type: "kind:calc", target: 30, xp: 50, label: "計算を30分、解く" },
  { id: "past1", type: "kind:past", target: 1, xp: 60, label: "過去問・答練に挑む", unit: "回" },
  { id: "subj2", type: "subjects", target: 2, xp: 50, label: "2つの国（科目）を攻める", unit: "国" },
  { id: "rec3", type: "records", target: 3, xp: 40, label: "3回、出陣を記録する", unit: "回" },
];

// 週次の軍令（毎週月曜に更新）
const WEEKLY = [
  { id: "days5", type: "days", target: 5, xp: 250, label: "週に5日、出陣する", unit: "日" },
  { id: "min600", type: "minutes", target: 600, xp: 350, label: "週に合計10時間、学ぶ", unit: "分" },
  { id: "allsubj", type: "allsubjects", target: 1, xp: 200, label: "受験科目すべてを攻める" },
];

// 自作の任務の褒美
const CUSTOM_SIZES = [
  { id: "s", name: "小", xp: 30, hint: "1日で終わる" },
  { id: "m", name: "中", xp: 80, hint: "数日かかる" },
  { id: "l", name: "大", xp: 200, hint: "1冊・1単元の完了" },
];
