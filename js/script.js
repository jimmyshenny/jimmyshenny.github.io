"use strict";
document.documentElement.classList.add("js");

/* ===== 可自行修改的設定 ===== */
const GOOGLE_MAP_URL = "https://www.google.com/maps/dir/?api=1&destination=%E6%A1%83%E5%9C%92%E5%B8%82%E6%96%B0%E5%B1%8B%E5%8D%80%E7%A4%BE%E5%AD%90%E9%87%8C%E7%A4%BE%E7%A6%8F%E8%B7%AF325%E8%99%9F";          // 留空會自動用地址搜尋
const APPLE_MAP_URL = "";           // 留空會自動用地址搜尋
const GOOGLE_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSdPJSufEMpOy1VDzeTMBCIjRznHg9qB8dkvZ_j6ddlE2kZiyQ/viewform";         // RSVP 表單完整網址：https://docs.google.com/forms/d/e/.../viewform（不能用 forms.gle 短網址）
const PHOTO_UPLOAD_SCRIPT_URL = ""; // Google Apps Script 網頁應用程式網址（結尾是 /exec），填了就能在網站直接上傳
const PHOTO_UPLOAD_FORM_URL = "https://photos.app.goo.gl/ybbu48afMHoQkgUr8";   // 照片上傳連結（Google 相簿或表單）
// RSVP 欄位 ID（格式 "entry.123456789"），name、phone、attend 必填
const FORM_ENTRY = { name: "entry.201847496", phone: "entry.453564512", email: "entry.1222167439", attend: "entry.10763279", guests: "entry.98565222", diet: "", note: "entry.1309360783",
  mode: "entry.1370229732",    // 出席方式（簡答題）
  invite: "entry.1390282708",  // 邀請類型（簡答題）
  ride: "entry.1235018707",     // 交通協調（簡答題）
  comp: "entry.1737663782",     // 同行者（簡答題）
  drive: "entry.532869681"     // 自行開車（選擇題：會開車／不會開車）
};

const WEDDING = {
  title: "💍 哲鳴 & 心萱｜Wedding Day",
  address: "桃園市新屋區社子里社福路325號",
  start: "20270227T143000",
  end: "20270227T170000",
  endOnline: "20270227T153000",  // 線上版行事曆：14:30–15:30
  tz: "Asia/Taipei",
  target: new Date("2027-02-27T14:30:00+08:00")
};

const $ = (s) => document.querySelector(s);

/* ===== 邀請類型：網址加 ?invite=xxx =====
   （沒加）或 ceremony：現場婚禮（RSVP 另有「線上參與」選項）
   feast：現場婚禮＋婚宴（顯示婚宴資訊、交通協調題）
   online：只邀請線上參加（顯示 Zoom、隱藏地點與 Find Us） */
const _inv = (new URLSearchParams(location.search).get("invite") || "").toLowerCase();
const INVITE = _inv === "online" || _inv === "feast" ? _inv : "ceremony";
/* 語言：中文 zh／英文 en（由 index.html 設定 <html data-lang>） */
const isEN = () => document.documentElement.getAttribute("data-lang") === "en";
const T = (zh, en) => (isEN() ? en : zh);

/* Zoom 資訊：請在這裡填寫；留空的欄位會顯示「將於婚禮前提供」 */
const ZOOM = { name: "許哲鳴 & 楊心萱 婚禮", nameEn: "Jimmy & Shenny Wedding", url: "", id: "848 2210 6736", passcode: "20270227" };

(function applyInvite() {
  document.body.dataset.invite = INVITE;
  document.querySelectorAll("[data-only]").forEach((el) => { el.hidden = el.dataset.only !== INVITE; });
  document.querySelectorAll("[data-hide]").forEach((el) => { if (el.dataset.hide === INVITE) el.hidden = true; });
})();

function fillZoom(box) {
  box.textContent = "";
  const add = (label, val, href) => {
    const p = document.createElement("p");
    p.append(label + T("：", ": "));
    if (href) { const a = document.createElement("a"); a.href = href; a.target = "_blank"; a.rel = "noopener"; a.textContent = val; p.append(a); }
    else p.append(val);
    box.appendChild(p);
  };
  if (ZOOM.name && !("noname" in box.dataset)) { const p = document.createElement("p"); p.className = "zoom-name"; p.textContent = T(ZOOM.name, ZOOM.nameEn || ZOOM.name); box.appendChild(p); }
  if (!ZOOM.url && !ZOOM.id) {
    const p = document.createElement("p");
    p.textContent = T("Zoom 連結將於婚禮前提供給你", "We'll send you the Zoom link before the wedding.");
    box.appendChild(p);
  }
  if (ZOOM.url) add(T("連結", "Link"), ZOOM.url.replace(/^https?:\/\//, ""), ZOOM.url);
  if (ZOOM.id) add(T("會議 ID", "Meeting ID"), ZOOM.id);
  if (ZOOM.passcode) add(T("密碼", "Passcode"), ZOOM.passcode);
}
document.querySelectorAll("[data-zoom]").forEach(fillZoom);
document.addEventListener("langchange", () => document.querySelectorAll("[data-zoom]").forEach(fillZoom));
const zoomText = () => [ZOOM.name && "Zoom 會議 Meeting：" + ZOOM.name + (ZOOM.nameEn ? " / " + ZOOM.nameEn : ""), ZOOM.url && "連結 Link: " + ZOOM.url, ZOOM.id && "會議 ID Meeting ID: " + ZOOM.id, ZOOM.passcode && "密碼 Passcode: " + ZOOM.passcode].filter(Boolean).join("\n");

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast.id);
  toast.id = setTimeout(() => t.classList.remove("show"), 3200);
}

/* ===== 信封動畫（約 2 秒） ===== */
$("#open-btn").addEventListener("click", () => {
  if (window.__opened) return;
  window.__opened = true;
  $("#open-btn").disabled = true;
  $("#open-btn").style.opacity = "0";
  $("#envelope").classList.add("open");
  setTimeout(() => {
    $("#envelope-screen").classList.add("done");
    document.body.classList.remove("locked");
    window.scrollTo(0, 0);
    if (window.AOS) AOS.refresh();
  }, 1700);
});

/* ===== 倒數計時 ===== */
/* 婚禮結束後（2027/02/28 00:00 起）倒數改成感謝文字 */
const AFTER_WEDDING = new Date("2027-02-28T00:00:00+08:00");
let cdTimer = 0;
function tick() {
  if (new Date() >= AFTER_WEDDING) {
    const box = $(".tk-count");
    if (box && !box.classList.contains("tk-thanks")) {
      box.classList.add("tk-thanks");
      box.innerHTML = '<p><span class="l-zh">謝謝你參與我們的婚禮</span><span class="l-en">Thank you for being part of our wedding</span></p>';
    }
    clearInterval(cdTimer);
    return;
  }
  let diff = Math.max(0, WEDDING.target - new Date());
  const d = Math.floor(diff / 864e5); diff %= 864e5;
  const h = Math.floor(diff / 36e5); diff %= 36e5;
  const m = Math.floor(diff / 6e4);
  const s = Math.floor((diff % 6e4) / 1e3);
  $("#cd-d").textContent = String(d).padStart(3, "0");
  $("#cd-h").textContent = String(h).padStart(2, "0");
  $("#cd-m").textContent = String(m).padStart(2, "0");
  $("#cd-s").textContent = String(s).padStart(2, "0");
}
cdTimer = setInterval(tick, 1000);
tick();

/* ===== 2027 年 2 月月曆（2/1 為星期一，共 28 天） ===== */
const CIRCLE = '<svg class="circ" viewBox="-12 -12 84 84" aria-hidden="true" focusable="false">' +
  '<path class="c1" pathLength="1" d="M31 5.5C46 3.8 57.5 15 55.8 30C54.2 45.5 41 56.5 26.5 54.2C12 52 3.8 40 6.2 26.5C8.6 13 21 5.2 35 7.6C41.5 8.8 47 12.4 50 17"/>' +
  '<path class="c2" pathLength="1" d="M30 7.5C44 6.2 55 17 53.6 30C52.2 43.5 40 53.8 27 52C14 50.2 7.4 39.5 9 27.5"/>' +
  '<path class="star" d="M62 -7Q62 -2 67 -2Q62 -2 62 3Q62 -2 57 -2Q62 -2 62 -7Z"/>' +
  '<path class="star" d="M-5 54.5Q-5 58 -1.5 58Q-5 58 -5 61.5Q-5 58 -8.5 58Q-5 58 -5 54.5Z"/></svg>';

(function buildCalendar() {
  const grid = $("#cal-grid");
  const first = new Date(2027, 1, 1).getDay();
  const days = new Date(2027, 2, 0).getDate();
  let html = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((w, i) => `<div class="dow"><span class="l-en">${w}</span><span class="l-zh">${"日一二三四五六"[i]}</span></div>`).join("");
  html += '<div></div>'.repeat(first);
  for (let i = 1; i <= days; i++) {
    html += i === 27
      ? `<div class="d wedding" aria-label="2月27日 婚禮">${CIRCLE}<span>${i}</span></div>`
      : `<div class="d"><span>${i}</span></div>`;
  }
  grid.innerHTML = html;
})();

/* ===== 地圖導航 ===== */
const q = encodeURIComponent(WEDDING.address);
$("#btn-gmap").href = GOOGLE_MAP_URL || `https://www.google.com/maps/search/?api=1&query=${q}`;
$("#btn-amap").href = APPLE_MAP_URL || `https://maps.apple.com/?q=${q}`;

/* ===== 婚宴地點導航 ===== */
const BQ_ADDR = "新竹縣竹北市莊敬北路326號", BQ_NAME = "春耕餐廳";
$("#btn-bq-gmap").href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BQ_NAME + " " + BQ_ADDR)}`;
$("#btn-bq-amap").href = `https://maps.apple.com/?q=${encodeURIComponent(BQ_NAME + " " + BQ_ADDR)}`;

/* ===== 加入行事曆 =====
   online=true：線上版（不放地點、附 Zoom 資訊）。RSVP 選「線上參與」後的按鈕也用這一版 */
const calTitle = () => T(WEDDING.title, "💍 Jimmy & Shenny | Wedding Day");
const calDesc = (online) => [
  online ? "線上婚禮（Zoom），婚禮演講 14:30" : "婚禮演講 14:30，13:30 開放入場",
  !online && INVITE === "feast" ? "家宴 17:30 入場（春耕餐廳，新竹縣竹北市莊敬北路326號）" : "",
  online ? zoomText() : ""
].filter(Boolean).join("\n");
const googleCalUrl = (online) =>
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  `&text=${encodeURIComponent(calTitle())}` +
  `&dates=${WEDDING.start}/${online ? WEDDING.endOnline : WEDDING.end}&ctz=${WEDDING.tz}` +
  (online ? "" : `&location=${q}`) + `&details=${encodeURIComponent(calDesc(online))}`;
function downloadIcs(online) {
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Jimmy and Shenny//Wedding//ZH", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:wedding-20270227@jimmy-shenny",
    "DTSTAMP:20261101T000000Z",
    `DTSTART;TZID=${WEDDING.tz}:${WEDDING.start}`,
    `DTEND;TZID=${WEDDING.tz}:${online ? WEDDING.endOnline : WEDDING.end}`,
    `SUMMARY:${calTitle()}`,
    ...(online ? [] : [`LOCATION:${WEDDING.address}`]),
    "DESCRIPTION:" + calDesc(online).replace(/\n/g, "\\n"),
    "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:" + T("明天是哲鳴 & 心萱的婚禮", "Jimmy & Shenny's wedding is tomorrow"), "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "jimmy-shenny-wedding.ics" });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$("#btn-google-cal").href = googleCalUrl(INVITE === "online");
$("#btn-ical").addEventListener("click", () => downloadIcs(INVITE === "online"));
$("#btn-zoom-gcal").href = googleCalUrl(true);
document.addEventListener("langchange", () => { $("#btn-google-cal").href = googleCalUrl(INVITE === "online"); $("#btn-zoom-gcal").href = googleCalUrl(true); });
$("#btn-zoom-ical").addEventListener("click", () => downloadIcs(true));

/* ===== RSVP 行李吊牌（確認內容 → 送進 Google 表單） ===== */
const JOIN_OPTS = {
  ceremony: [
    { v: "onsite", en: "Joyfully Accept", zh: "欣然出席（現場）", note: "現場出席" },
    { v: "online", en: "Join Online", zh: "線上參與婚禮", note: "線上參與" },
    { v: "decline", en: "Regretfully Decline", zh: "遺憾無法出席" }
  ],
  feast: [
    { v: "both", en: "Wedding & Reception", zh: "可以出席婚禮&家宴", note: "出席婚禮＋家宴" },
    { v: "onsite", en: "Wedding Only", zh: "可以出席婚禮", note: "只出席婚禮" },
    { v: "online", en: "Join Online", zh: "參與線上婚禮", note: "線上參與" },
    { v: "decline", en: "Regretfully Decline", zh: "遺憾無法出席" }
  ],
  online: [
    { v: "online", en: "Join Online", zh: "可以線上參與", note: "線上參與" },
    { v: "decline", en: "Regretfully Decline", zh: "遺憾無法出席" }
  ]
};
/* 出席回覆說明：上方兩行說明 → 期限框（期限＋家人可同填）→ 修改回覆說明 */
const FAMILY = ["受邀家人可填寫同一張表單", "Invited family members may fill out one form together."];
/* 修改回覆說明：所有版本都顯示 */
const RSVP_CHANGE = ["需要修改回覆時，請用同一個名字再填一次。", "Need to change your reply? Just fill out the form again with the same name."];
/* 回覆期限：只在現場版（ceremony / feast）顯示；網址加 &due=off 就不顯示（12/25 第二批邀請用） */
const RSVP_DUE = ["12.23（三）", "Wed, Dec 23"];
const SHOW_DUE = INVITE !== "online" && (new URLSearchParams(location.search).get("due") || "").toLowerCase() !== "off";
const RSVP_SUB = {
  ceremony: [["誠摯地邀請你來參加我們的婚禮！", "請填寫下列表單。"], ["We warmly invite you to our wedding!", "Please fill out the form below."]],
  feast: [["誠摯地邀請你來參加我們的婚禮！", "請填寫下列表單。"], ["We warmly invite you to our wedding!", "Please fill out the form below."]],
  online: [["即使身在不同地方，也想邀請你透過 Zoom，一起來見證我們的重要時刻！", "請填寫下列表單。"], ["Even if we're in different places, we'd love for you to join us on Zoom and witness this special moment with us!", "Please fill out the form below."]]
};

(function initRsvp() {
  const form = $("#rsvp-form");
  if (!form) return;
  const opts = JOIN_OPTS[INVITE];
  const max = 6;
  const st = { join: "", ride: "", drive: "", count: 1 };
  const yes = $("#yes-only"), compFld = $("#comp-fld"), countFld = $("#count-fld"), rideFld = $("#ride-fld"), driveFld = $("#drive-fld");
  const review = $("#rsvp-review"), done = $("#rsvp-done");
  const optOf = (v) => opts.find((o) => o.v === v);
  const subBox = $("#rsvp-sub");
  const setSub = () => {
    subBox.textContent = "";
    /* 中文在逗號後才換行：每一小句包成 inline-block，手機上不會從句子中間斷開 */
    const el = (tag, cls, text) => {
      const e = document.createElement(tag); e.className = cls;
      if (text != null) text.split(/(?<=，)/).forEach((ph) => { const sp = document.createElement("span"); sp.className = "ph"; sp.textContent = ph; e.appendChild(sp); });
      return e;
    };
    subBox.appendChild(el("div", "sub-rule"));
    const intro = el("div", "sub-intro");
    T(RSVP_SUB[INVITE][0], RSVP_SUB[INVITE][1]).forEach((line) => intro.appendChild(el("p", "sub-line", line)));
    subBox.appendChild(intro);
    const box = el("div", "sub-box");
    if (SHOW_DUE) {
      box.appendChild(el("p", "box-kicker", T("請於以下期限前回覆", "KINDLY REPLY BY")));
      box.appendChild(el("p", "box-date", T(RSVP_DUE[0], RSVP_DUE[1])));
    }
    box.appendChild(el("p", "box-note", T(FAMILY[0], FAMILY[1])));
    subBox.appendChild(box);
    subBox.appendChild(el("p", "sub-change", T(RSVP_CHANGE[0], RSVP_CHANGE[1])));
    subBox.appendChild(el("div", "sub-rule"));
  };
  setSub();
  const notesZh = $("#notes-zh");

  /* 出席選項 */
  const box = $("#join-opts");
  opts.forEach((o) => {
    const lab = document.createElement("label");
    lab.className = "opt" + (o.v === "decline" ? " opt-decline" : "");
    const inp = document.createElement("input");
    inp.type = "radio"; inp.name = "join"; inp.value = o.v;
    const b = document.createElement("b"); b.className = "l-en"; b.textContent = o.en;
    const sp = document.createElement("span"); sp.className = "l-zh"; sp.textContent = o.zh;
    lab.append(inp, b, sp);
    box.appendChild(lab);
  });

  /* 吊牌垂落動畫 */
  const stage = $("#tag-stage");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es, o) => {
      es.forEach((e) => { if (e.isIntersecting) { stage.classList.add("in"); o.disconnect(); } });
    }, { threshold: 0.12 }).observe(stage);
  } else {
    stage.classList.add("in");
  }

  const setErr = (k, msg) => {
    const p = form.querySelector(`[data-for="${k}"]`);
    if (p) p.textContent = msg || "";
  };
  const markOn = (name) => {
    form.querySelectorAll(`input[name="${name}"]`).forEach((r) => r.parentElement.classList.toggle("on", r.checked));
  };
  const attending = () => st.join && st.join !== "decline";
  const inPerson = () => st.join === "both" || st.join === "onsite";
  const refresh = () => {
    yes.hidden = !attending();
    countFld.hidden = !inPerson();
    driveFld.hidden = !inPerson();
    rideFld.hidden = !(INVITE === "feast" && st.join === "both");
    compFld.hidden = !(inPerson() && st.count > 1);
    notesZh.textContent = INVITE === "feast" && st.join === "both" ? T("想和我們說的話（飲食需求）", "Any dietary needs?") : T("想和我們說的話", "");
  };

  form.addEventListener("change", (e) => {
    if (e.target.name === "join") { st.join = e.target.value; markOn("join"); refresh(); setErr("join", ""); }
    if (e.target.name === "drive") { st.drive = e.target.value; markOn("drive"); setErr("drive", ""); }
    if (e.target.name === "ride") { st.ride = e.target.value; markOn("ride"); setErr("ride", ""); }
  });
  $("#rsvp-name").addEventListener("input", () => setErr("name", ""));

  const setCount = (n) => {
    st.count = Math.max(1, Math.min(max, n));
    $("#g-count").textContent = st.count;
    if (typeof refresh === "function") refresh();
  };
  $("#g-minus").addEventListener("click", () => setCount(st.count - 1));
  $("#g-plus").addEventListener("click", () => setCount(st.count + 1));

  const data = () => ({
    name: $("#rsvp-name").value.trim(),
    join: st.join,
    label: st.join && st.join !== "decline" ? optOf(st.join).note : "",
    count: inPerson() ? st.count : (st.join === "online" ? 1 : 0),
    drive: driveFld.hidden ? "" : st.drive,
    ride: rideFld.hidden ? "" : st.ride,
    comp: compFld.hidden ? "" : $("#rsvp-comp").value.trim(),
    contact: attending() ? $("#rsvp-contact").value.trim() : "",
    note: $("#rsvp-note").value.trim()
  });

  function validate() {
    const v = data();
    let first = null;
    ["name", "join", "drive", "ride"].forEach((k) => setErr(k, ""));
    if (!v.name) { setErr("name", T("請填寫姓名", "Please enter your name")); first = first || $("#rsvp-name"); }
    if (!v.join) { setErr("join", T("請選擇是否出席", "Please choose one")); first = first || form.querySelector(".opts"); }
    if (!driveFld.hidden && !v.drive) { setErr("drive", T("請選擇一項", "Please choose one")); first = first || $("#drive-chips"); }
    if (!rideFld.hidden && !v.ride) { setErr("ride", T("請選擇一項", "Please choose one")); first = first || $("#ride-chips"); }
    if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
    return !first;
  }

  const show = (which) => {
    form.hidden = which !== "form";
    subBox.hidden = which !== "form";
    review.hidden = which !== "review";
    done.hidden = which !== "done";
    done.classList.toggle("show", which === "done");
    stage.scrollIntoView({ behavior: "smooth", block: "start" });
    repaintShadow();
  };
  /* Safari 內容變短後不會重畫 drop-shadow，吊牌下方會殘留舊陰影框：關掉陰影一瞬間再開回來，強制重畫 */
  const repaintShadow = () => {
    const kick = () => {
      stage.style.filter = "none";
      requestAnimationFrame(() => requestAnimationFrame(() => { stage.style.filter = ""; }));
    };
    kick();
    setTimeout(kick, 450);
    setTimeout(kick, 1000);
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate()) return;
    renderReview();
    $("#send-err").textContent = "";
    show("review");
  });

  function renderReview() {
    const v = data();
    const o = optOf(v.join);
    if (!o) return;
    const RIDE_EN = { "需要": "Yes, please", "不需要": "No, thanks" };
    const rows = [[T("姓名", "NAME"), v.name], [T("是否出席", "RSVP"), T(o.zh, o.en)]];
    if (v.join === "both" || v.join === "onsite") rows.push([T("出席人數", "GUESTS"), String(v.count)]);
    if (v.comp) rows.push([T("同行者", "COMPANIONS"), v.comp]);
    const DRIVE_LBL = { "會開車": ["我會開車（我是駕駛）", "Yes, I'm driving"], "搭家人朋友的車": ["搭家人／朋友的車", "Riding with family or a friend"], "不會開車": ["不開車（搭大眾運輸、計程車或騎機車）", "No car (public transit, taxi or scooter)"] };
    if (v.drive) rows.push([T("交通方式", "GETTING THERE"), T(...(DRIVE_LBL[v.drive] || [v.drive, v.drive]))]);
    if (v.ride) rows.push([T("交通協調", "TRANSPORT"), T(v.ride, RIDE_EN[v.ride] || v.ride)]);
    if (v.contact) rows.push([T("聯絡方式", "CONTACT"), v.contact]);
    if (v.note) rows.push([T("想和我們說的話", "NOTES"), v.note]);
    const dl = $("#review-list");
    dl.textContent = "";
    rows.forEach(([k, val]) => {
      const dt = document.createElement("dt"); dt.textContent = k;
      const dd = document.createElement("dd"); dd.textContent = val;
      dl.append(dt, dd);
    });
  }

  /* 切換語言時：重寫說明、備註標題、確認清單，清掉舊的錯誤訊息 */
  document.addEventListener("langchange", () => {
    setSub();
    refresh();
    ["name", "join", "drive", "ride"].forEach((k) => setErr(k, ""));
    $("#send-err").textContent = "";
    if (!review.hidden) renderReview();
  });

  $("#btn-edit").addEventListener("click", () => show("form"));

  $("#btn-send").addEventListener("click", async () => {
    const err = $("#send-err");
    if (!GOOGLE_FORM_URL || !FORM_ENTRY.name || !FORM_ENTRY.phone || !FORM_ENTRY.attend) {
      err.textContent = "RSVP 表單尚未設定，請在 script.js 填入 GOOGLE_FORM_URL 與 FORM_ENTRY";
      return;
    }
    const v = data();
    const going = v.join !== "decline";
    const body = new URLSearchParams();
    body.append(FORM_ENTRY.name, v.name);
    body.append(FORM_ENTRY.phone, v.contact || "（未填）");
    /* 表單的「是否出席」選項維持「出席／不克出席」；細節寫在備註欄 */
    body.append(FORM_ENTRY.attend, going ? "出席" : "不克出席");
    if (going && FORM_ENTRY.guests) body.append(FORM_ENTRY.guests, String(v.count));
    const INVITE_ZH = { ceremony: "婚禮", feast: "婚禮＋家宴", online: "線上" };
    const parts = [];
    /* 有填欄位 ID 就送到各自的欄位；沒填的話照舊寫進備註欄 */
    if (going) {
      if (FORM_ENTRY.mode) body.append(FORM_ENTRY.mode, v.label);
      else parts.push("出席方式：" + v.label);
    }
    if (v.drive) {
      /* Google 表單的選擇題只有「會開車／不會開車」：搭家人朋友的車也送「不會開車」（不算車位），細節寫在備註 */
      if (FORM_ENTRY.drive) {
        body.append(FORM_ENTRY.drive, v.drive === "會開車" ? "會開車" : "不會開車");
        if (v.drive === "搭家人朋友的車") parts.push("交通：搭家人／朋友的車");
      }
      else parts.push("自行開車：" + v.drive);
    }
    if (v.ride) {
      if (FORM_ENTRY.ride) body.append(FORM_ENTRY.ride, v.ride);
      else parts.push("交通協調：" + v.ride);
    }
    if (FORM_ENTRY.invite) body.append(FORM_ENTRY.invite, INVITE_ZH[INVITE]);
    else parts.push("邀請類型：" + INVITE);
    if (v.comp) {
      if (FORM_ENTRY.comp) body.append(FORM_ENTRY.comp, v.comp);
      else parts.push("同行者：" + v.comp);
    }
    if (v.note) parts.push(v.note);
    if (FORM_ENTRY.note && parts.length) body.append(FORM_ENTRY.note, parts.join("｜"));

    const btn = $("#btn-send");
    btn.disabled = true;
    const btnHTML = btn.innerHTML;
    btn.innerHTML = '<span class="l-en">SENDING…</span><span class="l-zh">送出中…</span>';
    err.textContent = "";
    try {
      const action = GOOGLE_FORM_URL.split("?")[0].replace(/\/viewform.*$/, "") + "/formResponse";
      await fetch(action, { method: "POST", mode: "no-cors", body });
      $("#done-stamp").textContent = going ? "RSVP CONFIRMED" : "RSVP RECEIVED";
      $("#done-title").textContent = going ? "Your tag is checked in!" : "Thank you for letting us know";
      $("#done-text").textContent = going ? "Thank you for being part of our journey. We can't wait to celebrate with you!" : "We'll miss you on our big day, and we'll carry your blessings with us.";
      $("#done-zh").textContent = !going ? "謝謝你的回覆，我們會把你的祝福放在心裡。" : v.join === "online" ? "謝謝你，我們線上見！" : "謝謝你，婚禮當天見！";
      $("#done-zoom").hidden = v.join !== "online";
      show("done");
    } catch (e2) {
      err.textContent = T("送出失敗，請檢查網路後再試一次", "Couldn't send. Please check your connection and try again.");
    }
    btn.disabled = false;
    btn.innerHTML = btnHTML;
  });

  $("#btn-again").addEventListener("click", () => {
    form.reset();
    st.join = ""; st.ride = ""; st.drive = ""; setCount(1);
    form.querySelectorAll(".on").forEach((n) => n.classList.remove("on"));
    refresh();
    show("form");
  });
})();

/* ===== 賓客照片上傳（直接上傳到 Google 雲端；未設定時退回表單） ===== */
async function compressImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * scale);
    c.height = Math.round(img.naturalHeight * scale);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.82).split(",")[1];
  } finally {
    URL.revokeObjectURL(url);
  }
}

$("#upload-btn").addEventListener("click", () => {
  if (PHOTO_UPLOAD_SCRIPT_URL) return $("#photo-input").click();
  if (PHOTO_UPLOAD_FORM_URL) return window.open(PHOTO_UPLOAD_FORM_URL, "_blank", "noopener");
  toast("照片上傳尚未設定，請在 script.js 填入 PHOTO_UPLOAD_SCRIPT_URL");
});

$("#photo-input").addEventListener("change", async (e) => {
  const files = Array.from(e.target.files);
  if (!files.length) return;
  const btn = $("#upload-btn");
  const label = btn.innerHTML;
  btn.disabled = true;
  let ok = 0;
  for (let i = 0; i < files.length; i++) {
    btn.textContent = T(`上傳中 ${i + 1} / ${files.length}…`, `Uploading ${i + 1} / ${files.length}…`);
    try {
      const data = await compressImage(files[i]);
      const res = await fetch(PHOTO_UPLOAD_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ name: files[i].name.replace(/\.[^.]+$/, "") + ".jpg", data })
      });
      const json = await res.json();
      if (json.ok) ok++;
    } catch (err) { /* 略過失敗的單張 */ }
  }
  btn.disabled = false;
  btn.innerHTML = label;
  e.target.value = "";
  toast(ok === files.length ? T(`已上傳 ${ok} 張，謝謝你！`, `${ok} photo(s) uploaded. Thank you!`) : T(`成功 ${ok} / ${files.length} 張，失敗的請再試一次`, `${ok} of ${files.length} uploaded. Please try the others again.`));
});

/* ===== 相簿 / 動畫套件 ===== */
document.querySelectorAll(".polaroid img").forEach((img) => {
  img.addEventListener("error", () => { img.removeAttribute("src"); }, { once: true });
});
/* 相簿：循環輪播（滑到最後一張再往後會回到第一張） */
const galleryLinks = Array.from(document.querySelectorAll("#photo-swiper .swiper-slide a.glightbox"));
const galleryHrefs = galleryLinks.map((a) => a.getAttribute("href"));
if (window.Swiper) {
  const gallerySwiper = new Swiper("#photo-swiper", {
    slidesPerView: "auto", centeredSlides: true, spaceBetween: 16, grabCursor: true, loop: true, touchStartPreventDefault: false, touchAngle: 30, threshold: 6, touchReleaseOnEdges: true,
    initialSlide: 0, loopAdditionalSlides: 3, observer: true, observeParents: true,
    pagination: { el: ".swiper-pagination", clickable: true, dynamicBullets: true },
    navigation: { nextEl: ".swiper-button-next", prevEl: ".swiper-button-prev" },
    breakpoints: { 700: { slidesPerView: 2, centeredSlides: false }, 1000: { slidesPerView: 3, centeredSlides: false } }
  });

  /* 一律從第一張（photo2）開始：初始化後與頁面載入完成後各校正一次 */
  gallerySwiper.slideToLoop(0, 0);
  window.addEventListener("load", () => { gallerySwiper.update(); gallerySwiper.slideToLoop(0, 0); });
}
/* 點擊放大：循環時 Swiper 會複製投影片，所以用原本那一份清單建立燈箱，再依網址找出第幾張 */
if (window.GLightbox) {
  const lightbox = GLightbox({
    elements: galleryHrefs.map((href) => ({ href, type: "image" })),
    touchNavigation: true, loop: true
  });
  document.querySelector("#photo-swiper").addEventListener("click", (e) => {
    const a = e.target.closest("a.glightbox");
    if (!a) return;
    e.preventDefault();
    const idx = galleryHrefs.indexOf(a.getAttribute("href"));
    lightbox.openAt(idx < 0 ? 0 : idx);
  });
}
if (window.AOS) AOS.init({ duration: 800, once: true, offset: 60 });

/* ===== 交通資訊手風琴：預設收合，同時只展開一項 ===== */
const accHints = () => document.querySelectorAll(".acc-item").forEach((it) => {
  it.querySelector(".acc-hint b").textContent = it.classList.contains("open") ? T("收合", "Close") : T("點擊展開", "Tap to open");
});
accHints();
document.addEventListener("langchange", accHints);
document.querySelectorAll(".acc-head").forEach((btn) => {
  btn.addEventListener("click", () => {
    const item = btn.parentElement;
    const willOpen = !item.classList.contains("open");
    document.querySelectorAll(".acc-item").forEach((it) => {
      it.classList.remove("open");
      it.querySelector(".acc-head").setAttribute("aria-expanded", "false");
      it.querySelector(".acc-hint b").textContent = T("點擊展開", "Tap to open");
    });
    if (willOpen) {
      item.classList.add("open");
      btn.setAttribute("aria-expanded", "true");
      item.querySelector(".acc-hint b").textContent = T("收合", "Close");
    }
  });
});

/* ===== 月曆：手繪圈選進場時畫出來 ===== */
(function () {
  const cal = document.querySelector(".cal");
  if (!cal) return;
  if (!("IntersectionObserver" in window)) { cal.classList.add("drawn"); return; }
  new IntersectionObserver((es, o) => {
    es.forEach((e) => { if (e.isIntersecting) { cal.classList.add("drawn"); o.disconnect(); } });
  }, { threshold: 0.35 }).observe(cal);
})();

/* ===== 明信片上傳區：整塊照片空格都可點擊 ===== */
(function () {
  const zone = document.querySelector("#drop-zone");
  const btn = document.querySelector("#upload-btn");
  if (!zone || !btn) return;
  zone.addEventListener("click", (e) => {
    if (e.target === btn || btn.contains(e.target) || btn.disabled) return;
    btn.click();
  });
})();

/* ===== 背景音樂：點「開啟邀請函」後才播放；音量 12%、淡入 2.5 秒、無縫循環；右下角可隨時關閉 ===== */
(function bgMusic() {
  const audio = document.getElementById("bgm"), btn = document.getElementById("music-btn"), open = document.getElementById("open-btn");
  if (!audio || !btn) return;
  const VOLUME = 0.12;      // 預設音量（10%～15%）
  const FADE_IN = 2.5;      // 淡入秒數
  const FADE_OUT = 0.4;     // 關閉時的短淡出，避免「啪」一聲
  const LOOP_START = 3.0;   // 音檔已做好交叉淡化：播到結尾後無縫接回第 3 秒
  const LOOP_LEN = 116.6656; // 音樂本體長度（秒），不含編碼器補的空白
  const SRC = audio.getAttribute("src");
  let userPaused = false, playing = false, ctx = null, gain = null, buffer = null, source = null, wantPlay = false;
  const sync = () => btn.classList.toggle("on", playing);
  const AC = window.AudioContext || window.webkitAudioContext;

  /* --- 不支援 Web Audio 的舊瀏覽器：退回 <audio>（用音量漸增模擬淡入）--- */
  if (!AC || !window.fetch) {
    audio.loop = true;
    audio.addEventListener("canplay", () => { btn.hidden = false; }, { once: true });
    audio.addEventListener("error", () => { btn.hidden = true; });
    audio.preload = "auto"; audio.load();
    const fadeTo = (v, sec, done) => {
      const from = audio.volume, t0 = performance.now();
      (function step(now) {
        const k = Math.min(1, (now - t0) / (sec * 1000));
        audio.volume = from + (v - from) * k;
        if (k < 1) requestAnimationFrame(step); else if (done) done();
      })(t0);
    };
    const start = () => { audio.volume = 0; audio.play().then(() => { playing = true; sync(); fadeTo(VOLUME, FADE_IN); }).catch(() => {}); };
    const stop = () => fadeTo(0, FADE_OUT, () => { audio.pause(); playing = false; sync(); });
    if (open) open.addEventListener("click", () => { if (!userPaused) start(); });
    btn.addEventListener("click", () => { if (playing) { userPaused = true; stop(); } else { userPaused = false; start(); } });
    document.addEventListener("visibilitychange", () => { if (document.hidden) audio.pause(); else if (playing) audio.play().catch(() => {}); });
    return;
  }

  /* --- Web Audio：取樣精準的無縫循環，iPhone 也能調音量 --- */
  audio.removeAttribute("src"); audio.remove();
  ctx = new AC();
  gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);

  fetch(SRC).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); })
    .then((data) => new Promise((ok, ng) => ctx.decodeAudioData(data, ok, ng)))
    .then((buf) => { buffer = buf; btn.hidden = false; if (wantPlay) start(); })
    .catch(() => { btn.hidden = true; });

  const rampTo = (v, sec) => {
    const now = ctx.currentTime, g = gain.gain;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(v, now + sec);
  };
  // 有些瀏覽器解碼後開頭會多一小段靜音，找出真正起點再設定循環點
  const musicOffset = (buf) => {
    const d = buf.getChannelData(0), n = Math.min(d.length, buf.sampleRate);
    for (let i = 0; i < n; i++) if (Math.abs(d[i]) > 1e-6) return i / buf.sampleRate;
    return 0;
  };
  function start() {
    wantPlay = true;
    if (ctx.state !== "running") ctx.resume();
    if (!buffer) return; // 還在載入，好了會自動開始
    if (!source) {
      const off = musicOffset(buffer);
      source = ctx.createBufferSource();
      source.buffer = buffer; source.loop = true;
      source.loopStart = off + LOOP_START;
      source.loopEnd = Math.min(buffer.duration, off + LOOP_LEN);
      source.connect(gain);
      gain.gain.value = 0;
      source.start(0, off);
    }
    rampTo(VOLUME, FADE_IN);
    playing = true; sync();
  }
  function stop() {
    wantPlay = false;
    rampTo(0, FADE_OUT);
    setTimeout(() => { if (!playing) ctx.suspend(); }, FADE_OUT * 1000 + 50);
    playing = false; sync();
  }
  if (open) open.addEventListener("click", () => { if (!userPaused) start(); });
  btn.addEventListener("click", () => { if (playing) { userPaused = true; stop(); } else { userPaused = false; start(); } });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { if (ctx.state === "running") ctx.suspend(); }
    else if (playing) { ctx.resume(); gain.gain.value = 0; rampTo(VOLUME, 1); }
  });
})();

/* ===== 地圖與交通展開／收合（Wedding Details、婚宴資訊） ===== */
document.querySelectorAll(".map-toggle").forEach((btn) => {
  const panel = document.getElementById(btn.getAttribute("aria-controls"));
  if (!panel) return;
  btn.addEventListener("click", () => {
    const open = !panel.classList.contains("open");
    panel.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.classList.toggle("on", open);
    if (open) setTimeout(() => panel.scrollIntoView({ behavior: "smooth", block: "nearest" }), 380);
  });
});
