/* 🧠 매일 학습 탭 — 단어 외우기 · 듣고 따라 말하기 · 표현 롤플레잉 · 문법 문장 만들기
   기록은 localStorage `shadow.study.v1`에만 저장합니다. 기존 키(shadow.v1 / shadow.vocab.v1 /
   shadow.weak.v1 / shadow.ai.v1)의 모양은 바꾸지 않고, 단어장은 app.js의 window.FL을 거쳐 읽고 씁니다. */
(function () {
  "use strict";

  const DATA = window.STUDY || { words: [], speak: [], scenes: [], grammar: [] };
  const KEY = "shadow.study.v1";
  const RESUME_KEY = "shadow.study.resume";
  const $ = (id) => document.getElementById(id);

  /* ---------------- 날짜 ---------------- */
  const pad = (n) => String(n).padStart(2, "0");
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function dayNum(d) { d = d || new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }

  /* ---------------- 저장소 ---------------- */
  const SET_DEFAULT = { goal: 20, course: "all", accent: "US", rate: 1, level: "B2", voice: { w: false, s: true, g: false, r: true } };
  const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  const db = (function () {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { raw = null; }
    const d = { v: 1, srs: {}, days: {}, scenes: {}, gram: {}, speak: {}, mine: [], set: Object.assign({}, SET_DEFAULT) };
    if (isObj(raw)) {
      ["srs", "days", "scenes", "gram", "speak"].forEach((k) => { if (isObj(raw[k])) d[k] = raw[k]; });
      if (Array.isArray(raw.mine)) d.mine = raw.mine;
      if (isObj(raw.set)) Object.assign(d.set, raw.set);
    }
    if (d.set.src === "video" && !(raw.set || {}).course) d.set.course = "video"; /* 첫 시험판의 범위 설정 */
    d.set.voice = Object.assign({}, SET_DEFAULT.voice, isObj(d.set.voice) ? d.set.voice : {});
    return d;
  })();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e) { return false; }
  }
  function today() {
    const k = dayKey();
    if (!db.days[k]) db.days[k] = { w: 0, n: 0, s: 0, r: 0, g: 0 };
    return db.days[k];
  }
  function bump(field, by) { const t = today(); t[field] = (t[field] || 0) + (by || 1); save(); }
  const active = (d) => !!d && (d.w || d.s || d.r || d.g);
  function streak() {
    let n = 0;
    const d = new Date();
    if (!active(db.days[dayKey(d)])) d.setDate(d.getDate() - 1); /* 오늘 아직 안 했으면 어제까지의 연속 */
    while (active(db.days[dayKey(d)])) { n += 1; d.setDate(d.getDate() - 1); }
    return n;
  }

  /* ---------------- 복습 간격: 1 → 3 → 7 → 14 → 30 → 60일 ---------------- */
  const STEP = [1, 1, 3, 7, 14, 30, 60];
  const KNOWN = 4; /* "이미 알아요": 14일 뒤 한 번만 확인 */
  function grade(key, res, box) {
    box = box || db.srs;
    const r = box[key] || { s: 0, d: 0, n: 0, w: 0 };
    if (res === "good") r.s = Math.min(STEP.length - 1, r.s + 1);
    else if (res === "near") r.s = Math.max(1, Math.min(r.s, 2));
    else if (res === "known") r.s = Math.max(KNOWN, r.s);
    else { r.s = 0; r.w = (r.w || 0) + 1; }
    r.n = (r.n || 0) + 1;
    r.t = dayNum();
    r.d = r.t + STEP[r.s];
    box[key] = r;
    save();
    return STEP[r.s];
  }
  function enroll(key) { if (!db.srs[key]) { db.srs[key] = { s: 0, d: dayNum() + 1, n: 0, w: 0 }; save(); } }

  /* ---------------- 글자 비교 ---------------- */
  const SHORT = [
    [/\bcan't\b/g, "cannot"], [/\bwon't\b/g, "will not"], [/\blet's\b/g, "let us"],
    [/\b(i)'m\b/g, "$1 am"], [/\b(it|that|what|there|here|he|she|who|where|how|nothing|everything)'s\b/g, "$1 is"],
    [/n't\b/g, " not"], [/'re\b/g, " are"], [/'ve\b/g, " have"], [/'ll\b/g, " will"], [/'d\b/g, " would"],
    [/\bgonna\b/g, "going to"], [/\bwanna\b/g, "want to"], [/\bgotta\b/g, "got to"], [/\bkinda\b/g, "kind of"]
  ];
  const NUM = { 0: "zero", 1: "one", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten", 11: "eleven", 12: "twelve", 15: "fifteen", 20: "twenty", 30: "thirty", 50: "fifty" };
  function norm(s) {
    let t = String(s == null ? "" : s).toLowerCase().replace(/[\u2018\u2019\u02bc`\u00b4]/g, "'");
    SHORT.forEach((p) => { t = t.replace(p[0], p[1]); });
    return t.replace(/[^a-z0-9\u00c0-\u024f]+/g, " ").trim().split(/\s+/)
      .map((w) => NUM[w] || w).join(" ").replace(/\bokay\b/g, "ok");
  }
  const words = (s) => norm(s).split(" ").filter(Boolean);
  const hasPhrase = (text, phrase) => { const p = norm(phrase); return !!p && (" " + norm(text) + " ").indexOf(" " + p + " ") >= 0; };
  const plain = (s) => String(s).replace(/[{}]/g, "");

  /* 두 문장의 단어 맞춰 보기(가장 긴 공통 순서) */
  function align(target, said) {
    const a = target.map((w) => norm(w)), b = words(said);
    /* 한 낱말이 줄임말을 풀면 두 단어가 되므로 풀어서 비교하고, 원래 낱말로 되돌린다 */
    const flat = [], owner = [];
    a.forEach((w, i) => w.split(" ").filter(Boolean).forEach((x) => { flat.push(x); owner.push(i); }));
    const m = flat.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = flat[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
    const hit = new Array(m).fill(false);
    let i = 0, j = 0;
    while (i < m && j < n) {
      if (flat[i] === b[j]) { hit[i] = true; i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
      else j++;
    }
    const ok = target.map((_, k) => owner.every((o, x) => o !== k || hit[x]));
    return { ok: ok, score: m ? Math.round((hit.filter(Boolean).length / m) * 100) : 0 };
  }

  /* ---------------- 화면 조각 ---------------- */
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function add(parent) { for (let i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; }
  function btn(text, cls, fn) {
    const b = el("button", cls || "wide-btn", text);
    b.type = "button";
    if (fn) b.addEventListener("click", fn);
    return b;
  }
  /* { } 안을 강조한 영어 문장 */
  function rich(tag, cls, text, markCls) {
    const n = el(tag, cls);
    String(text).split(/(\{[^}]*\})/).forEach((p) => {
      if (!p) return;
      if (p.charAt(0) === "{") n.appendChild(el("mark", markCls || "st-key", p.slice(1, -1)));
      else n.appendChild(document.createTextNode(p));
    });
    return n;
  }
  function textInput(tag, label) {
    const i = el(tag, "wk-input");
    if (tag === "input") i.type = "text";
    i.autocomplete = "off";
    i.setAttribute("autocapitalize", "none");
    i.setAttribute("autocorrect", "off");
    i.setAttribute("spellcheck", "false");
    i.setAttribute("aria-label", label);
    return i;
  }
  function see(node) {
    setTimeout(() => {
      if (!node.isConnected) return;
      const r = node.getBoundingClientRect();
      if (r.bottom > window.innerHeight - 8) node.scrollIntoView({ block: "end", behavior: "smooth" });
    }, 60);
  }

  /* ---------------- 소리 내기 ----------------
     iOS는 누른 순간 바로 불러야 소리가 나므로 setTimeout을 끼우지 않습니다. */
  let utter = null;
  function pickVoice(lang) {
    let list = [];
    try { list = window.speechSynthesis.getVoices() || []; } catch (e) {}
    const same = list.filter((v) => String(v.lang).replace("_", "-").toLowerCase() === lang.toLowerCase());
    return same.find((v) => /natural|premium|enhanced|google|samantha|daniel/i.test(v.name)) || same[0] || null;
  }
  function say(text, opt) {
    opt = opt || {};
    const clean = plain(text);
    killEar(); /* 스피커 소리를 마이크가 받아 적지 않게 */
    const done = (function () { let used = false; return () => { if (!used) { used = true; if (opt.onend) opt.onend(); } }; })();
    const rate = (opt.rate || 1) * (Number(db.set.rate) || 1);
    const lang = db.set.accent === "UK" ? "en-GB" : "en-US";
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      if (window.STUDY_TTS) window.STUDY_TTS(clean, rate, done); else { toast("이 브라우저에서는 소리 듣기가 안 돼요. Chrome이나 Safari에서 열어 주세요."); done(); }
      return;
    }
    try {
      const syn = window.speechSynthesis;
      if (syn.speaking || syn.pending) syn.cancel();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = lang;
      const v = pickVoice(lang);
      if (v) u.voice = v;
      u.rate = Math.max(0.5, Math.min(1.4, rate));
      u.onend = done;
      u.onerror = done;
      utter = u; /* 말하는 동안 지워지지 않게 붙잡아 둔다 */
      syn.speak(u);
    } catch (e) { done(); }
  }
  function hush() { try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} if (window.STUDY_TTS_STOP) window.STUDY_TTS_STOP(); }
  function sayBtn(text, label, rate, cls) {
    const b = btn((rate && rate < 1 ? "🐢 " : "🔊 ") + label, cls || "wk-spk-btn", () => say(text, { rate: rate }));
    b.setAttribute("aria-label", label + ": " + plain(text));
    return b;
  }

  let toastId = null;
  function toast(msg) {
    let t = $("stToast");
    if (!t) { t = el("p", "st-toast"); t.id = "stToast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastId);
    toastId = setTimeout(() => t.classList.remove("on"), 3600);
  }

  /* ---------------- 말 알아듣기 ----------------
     한 번에 하나만 듣습니다. kill()한 뒤 늦게 도착한 결과는 버려서, 손으로 고친 글을 덮어쓰지 않습니다. */
  const Rec = () => window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const canHear = () => !!Rec();
  const VOICE_ERR = {
    "not-allowed": "마이크를 쓸 수 없어요. 글로 답해도 똑같이 진행돼요.",
    "service-not-allowed": "마이크를 쓸 수 없어요. 글로 답해도 똑같이 진행돼요.",
    "audio-capture": "마이크를 찾지 못했어요. 글로 답해 주세요.",
    "network": "음성 인식 서버에 연결하지 못했어요. 글로 답해 주세요.",
    "no-speech": "소리가 들리지 않았어요. 조금 더 크게 말해 보세요."
  };
  let ear = null;
  function listen(opt) {
    killEar();
    const R = Rec();
    if (!R) { opt.onend("", "unsupported", []); return null; }
    hush();
    const me = { live: true, base: "", now: "", alts: [], err: "", stopping: false, last: Date.now(), timer: null, restarts: 0, rec: null };
    const full = () => (me.base + " " + me.now).replace(/\s+/g, " ").trim();
    const finish = () => {
      if (!me.live) return;
      me.live = false;
      clearInterval(me.timer);
      if (ear === me) ear = null;
      opt.onend(full(), me.err, me.alts);
    };
    const open = () => {
      const rec = new R();
      me.rec = rec;
      rec.lang = db.set.accent === "UK" ? "en-GB" : "en-US";
      rec.continuous = !!opt.long;
      rec.interimResults = true;
      rec.maxAlternatives = 4;
      rec.onresult = (e) => {
        if (!me.live || me.rec !== rec) return;
        const parts = [];
        for (let i = 0; i < e.results.length; i++) {
          const t = ((e.results[i][0] && e.results[i][0].transcript) || "").trim();
          if (!t) continue;
          /* 안드로이드 Chrome은 앞 내용을 포함한 결과를 겹쳐 보내기도 한다 → 잇지 않고 바꾼다 */
          const prev = parts.length ? norm(parts[parts.length - 1]) : "";
          if (prev && (norm(t) + " ").indexOf(prev + " ") === 0) parts[parts.length - 1] = t;
          else parts.push(t);
          for (let k = 0; k < e.results[i].length; k++) me.alts.push(e.results[i][k].transcript);
        }
        me.now = parts.join(" ");
        me.last = Date.now();
        if (opt.ontext) opt.ontext(full());
      };
      rec.onerror = (e) => { if (e.error !== "aborted") me.err = e.error || "error"; };
      rec.onend = () => {
        if (!me.live || me.rec !== rec) return;
        me.base = full();
        me.now = "";
        /* 긴 대답은 잠깐 멈춰도 이어서 듣는다 */
        const fatal = me.err && me.err !== "no-speech";
        if (opt.long && !me.stopping && !fatal && me.restarts < 20 && Date.now() - me.last < 5000) {
          me.restarts += 1;
          try { open(); return; } catch (err) {}
        }
        finish();
      };
      rec.start();
    };
    try { open(); } catch (e) { me.err = "start"; me.live = false; opt.onend("", "start", []); return null; }
    me.stop = () => {
      if (!me.live) return;
      me.stopping = true;
      try { me.rec.stop(); } catch (e) { finish(); }
      setTimeout(finish, 1500); /* 끝났다는 신호가 안 오는 기기 대비 */
    };
    me.kill = () => {
      me.live = false;
      clearInterval(me.timer);
      if (ear === me) ear = null;
      try { me.rec.abort ? me.rec.abort() : me.rec.stop(); } catch (e) {}
      if (opt.onkill) opt.onkill();
    };
    me.timer = setInterval(() => {
      const wait = opt.long ? (full() ? 5000 : 12000) : 9000;
      if (Date.now() - me.last > wait) me.stop();
    }, 300);
    ear = me;
    return me;
  }
  function killEar() { if (ear) { const e = ear; e.kill(); } }

  /* 마이크 버튼: 누르면 듣고, 다시 누르면 끝낸다 */
  function micBtn(label, opt) {
    const round = opt.cls === "sq-mic";
    const b = btn(round ? "🎤" : "🎤 " + label, opt.cls || "wide-btn accent");
    let me = null;
    const off = () => { me = null; b.classList.remove("recording"); b.textContent = round ? "🎤" : "🎤 " + (opt.again || label); };
    b.addEventListener("click", () => {
      if (me && me.live) { me.stop(); return; }
      if (opt.before) opt.before();
      b.classList.add("recording");
      b.textContent = round ? "■" : "■ 듣는 중… 다 말했으면 누르기";
      me = listen({
        long: opt.long,
        ontext: opt.ontext,
        onkill: off,
        onend: (text, err, alts) => {
          off();
          if (!text && err) toast(VOICE_ERR[err] || "음성 인식이 잘 안 됐어요. 다시 누르거나 글로 답해 주세요.");
          else if (!text) toast(VOICE_ERR["no-speech"]);
          opt.ondone(text, err, alts);
        }
      });
      if (!me) off();
    });
    b.cancel = () => { if (me && me.live) me.kill(); };
    return b;
  }

  /* ---------------- 내 목소리 녹음해서 비교 ---------------- */
  const tape = { rec: null, url: "", stream: null };
  const canTape = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  function dropTape() {
    try { if (tape.rec && tape.rec.state === "recording") tape.rec.stop(); } catch (e) {}
    if (tape.stream) { tape.stream.getTracks().forEach((t) => t.stop()); tape.stream = null; }
    if (tape.url) { URL.revokeObjectURL(tape.url); tape.url = ""; }
    tape.rec = null;
  }
  function tapeRow(text) {
    const row = el("div", "wk-fb-acts st-tape");
    if (!canTape()) return null;
    const rec = btn("● 녹음해서 비교", "wk-spk-btn", () => {
      if (tape.rec && tape.rec.state === "recording") { tape.rec.stop(); return; }
      killEar(); hush(); dropTape();
      navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
        if (!row.isConnected) { stream.getTracks().forEach((t) => t.stop()); return; }
        const chunks = [];
        tape.stream = stream;
        const r = new MediaRecorder(stream);
        tape.rec = r;
        r.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        r.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          tape.stream = null;
          rec.textContent = "● 다시 녹음";
          rec.classList.remove("recording");
          if (!row.isConnected || !chunks.length) return;
          tape.url = URL.createObjectURL(new Blob(chunks, { type: chunks[0].type || "audio/webm" }));
          play.classList.remove("hidden");
        };
        r.start();
        rec.textContent = "■ 녹음 끝내기";
        rec.classList.add("recording");
      }).catch(() => toast("녹음을 시작하지 못했어요. 듣고 따라 말하기는 그대로 할 수 있어요."));
    });
    const play = btn("▶ 예시 → 내 목소리", "wk-spk-btn hidden", () => {
      const a = new Audio(tape.url);
      say(text, { onend: () => { a.play().catch(() => toast("녹음을 재생하지 못했어요. 한 번 더 눌러 주세요.")); } });
    });
    return add(row, rec, play);
  }

  /* ---------------- AI (약점 훈련과 같은 Gemini 키를 함께 씀) ---------------- */
  const AI = (function () {
    let models = null, blocked = {};
    const key = () => (window.WEAKUI && window.WEAKUI.ai ? window.WEAKUI.ai.key() : "");
    const fail = (msg, more) => Object.assign(new Error(msg), more || {});
    async function call(path, k, body, ms) {
      const c = new AbortController();
      const t = setTimeout(() => c.abort(), ms);
      try {
        /* 키는 주소가 아니라 머리말로 보냅니다 */
        const res = await fetch("https://generativelanguage.googleapis.com/v1beta/" + path, {
          method: body ? "POST" : "GET",
          headers: Object.assign({ "x-goog-api-key": k }, body ? { "Content-Type": "application/json" } : {}),
          body: body ? JSON.stringify(body) : undefined,
          signal: c.signal
        });
        const txt = await res.text();
        if (!res.ok) {
          const bad = res.status === 401 || res.status === 403 || (res.status === 400 && /api key/i.test(txt));
          throw fail(bad ? "API 키를 확인해 주세요" : res.status === 429 ? "무료 사용 한도를 다 썼어요" : "Google 서버 오류(" + res.status + ")", { badKey: bad, status: res.status });
        }
        return JSON.parse(txt);
      } catch (e) {
        if (e.name === "AbortError") throw fail("응답이 너무 늦어요");
        if (e instanceof SyntaxError) throw fail("응답을 읽지 못했어요");
        if (e.badKey != null || e.status) throw e;
        throw fail("인터넷 연결을 확인해 주세요");
      } finally { clearTimeout(t); }
    }
    function rank(names) {
      const ver = (n) => parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1] || 0);
      const score = (n) => ver(n) * 10 + (/flash/.test(n) ? 100 : 0) - (/lite/.test(n) ? 15 : 0) - (/preview|exp/.test(n) ? 40 : 0);
      const all = names.slice().sort((a, b) => score(b) - score(a));
      const lite = all.find((n) => /flash-lite/.test(n) && !/preview|exp/.test(n)) || all.find((n) => /lite/.test(n));
      return Array.from(new Set([all[0], lite].concat(all).filter(Boolean))).slice(0, 4);
    }
    async function candidates(k) {
      if (!models || models.key !== k) {
        const data = await call("models?pageSize=1000", k, null, 9000);
        const names = (data.models || [])
          .filter((m) => (m.supportedGenerationMethods || []).indexOf("generateContent") >= 0)
          .map((m) => String(m.name).replace(/^models\//, ""))
          .filter((n) => /^gemini-/.test(n) && !/embedding|tts|image|audio|vision|robotics|computer-use|deep-research|thinking|live|native/i.test(n));
        if (!names.length) throw fail("쓸 수 있는 Gemini 모델이 없어요");
        models = { key: k, list: rank(names) };
        blocked = {};
      }
      const open = models.list.filter((n) => !blocked[n]);
      return open.length ? open : models.list;
    }
    return {
      ready: () => !!window.STUDY_AI || !!key(),
      name: () => (window.STUDY_AI ? "시험판 AI" : "Gemini"),
      key: key,
      parse: function (text) {
        const c = String(text || ""), a = c.indexOf("{"), b = c.lastIndexOf("}");
        if (a < 0 || b <= a) throw fail("응답을 읽지 못했어요");
        try { return JSON.parse(c.slice(a, b + 1)); } catch (e) { throw fail("응답을 읽지 못했어요"); }
      },
      ask: async function (prompt) {
        if (window.STUDY_AI) return AI.parse(await window.STUDY_AI(prompt));
        const k = key();
        if (!k) throw fail("AI가 연결되어 있지 않아요");
        let last = null;
        for (const m of await candidates(k)) {
          try {
            const d = await call("models/" + encodeURIComponent(m) + ":generateContent", k, {
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.6, responseMimeType: "application/json" }
            }, 15000);
            const parts = d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts || [];
            return AI.parse(parts.map((p) => p.text || "").join(""));
          } catch (e) {
            last = e;
            if (e.badKey) throw e;
            blocked[m] = true;
          }
        }
        throw last || fail("AI에 연결하지 못했어요");
      }
    };
  })();

  /* 키가 없을 때 보여 주는 연결 상자 */
  function aiConnect(onready) {
    const box = el("div", "wk-card2 st-connect");
    add(box, el("p", "wk-kicker", "✨ AI 연결"),
      el("p", "wk-ko", "약점 훈련의 1분 스피킹에서 쓰는 무료 Gemini 키를 함께 써요. 키는 이 기기 브라우저에만 저장됩니다."));
    const inp = textInput("input", "Gemini API 키");
    inp.type = "password";
    inp.id = "stAiKey";
    inp.placeholder = "Gemini API 키 붙여넣기";
    const msg = el("p", "wk-hintline");
    const go = btn("저장하고 연결 확인", "wide-btn accent", async () => {
      const v = inp.value.trim();
      if (!v) { msg.textContent = "키를 먼저 붙여 넣어 주세요."; return; }
      const before = AI.key();
      go.disabled = true;
      msg.textContent = "연결을 확인하는 중…";
      window.WEAKUI.ai.setKey(v);
      try {
        await AI.ask('Reply with raw JSON only: {"ok":true}');
        msg.textContent = "연결됐어요.";
        onready();
      } catch (e) {
        if (e.badKey) window.WEAKUI.ai.setKey(before);
        msg.textContent = "연결하지 못했어요: " + e.message;
      }
      go.disabled = false;
    });
    add(box, inp, msg, add(el("div", "wk-acts"), go));
    return box;
  }

  /* ---------------- 화면 틀 ---------------- */
  const V = { screen: "menu", token: 0 };
  function stage(title, sub, back) {
    quiet();
    V.token += 1;
    V.screen = "stage";
    const st = $("studyStage");
    st.innerHTML = "";
    st.className = "weak-stage";
    $("studyMenu").classList.add("hidden");
    document.body.classList.add("drilling");
    document.body.classList.remove("quizzing");
    const head = el("div", "wk-drill-head");
    const b = btn("←", "ghost-btn small", back || renderMenu);
    b.setAttribute("aria-label", "뒤로");
    const t = el("div", "wk-drill-title");
    const p = el("p", null, sub || "");
    add(t, el("strong", null, title), p);
    add(head, b, t);
    st.appendChild(head);
    st.sub = p;
    window.scrollTo(0, 0);
    return st;
  }
  function quiet() { killEar(); hush(); dropTape(); closeSheet(); }

  /* 위쪽 줄: 나가기, 진행 막대, 설정 */
  function barHead(o) {
    const back = btn("←", "ghost-btn small", o.back || renderMenu);
    back.setAttribute("aria-label", "그만하고 나가기");
    const bar = el("div", "sq-bar"), fill = el("i");
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", String(o.total));
    const num = el("b");
    add(bar, fill, num);
    const gear = btn("⚙️", "ghost-btn small", () => sheet(o.title, o.gear));
    gear.setAttribute("aria-label", "학습 설정");
    const set = (n) => { bar.setAttribute("aria-valuenow", String(n)); fill.style.width = Math.round((n / Math.max(1, o.total)) * 100) + "%"; num.textContent = n + " / " + o.total; };
    set(o.done);
    return { node: add(el("div", "sq-head"), back, bar, gear), set: set };
  }
  /* 문제 화면 공통 틀: 위 진행 막대, 가운데 카드(위 한국어 · 아래 영어), 아래 도구 */
  function quiz(o) {
    quiet();
    V.token += 1;
    V.screen = "stage";
    const st = $("studyStage");
    st.innerHTML = "";
    st.className = "weak-stage sq";
    $("studyMenu").classList.add("hidden");
    document.body.classList.add("drilling", "quizzing");
    const head = barHead(o);
    const tabs = add(el("div", "sq-tabs"), el("span", "sq-level", o.level), o.help ? btn("규칙 ?", "sq-help", o.help) : null, o.ago ? el("span", "sq-ago", o.ago) : null);
    const top = el("div", "sq-top"), low = el("div", "sq-low"), dock = el("div", "sq-dock");
    const note = el("p", "sq-note");
    note.setAttribute("role", "status");
    add(st, head.node, tabs, add(el("div", "sq-card"), top, low), note, dock);
    window.scrollTo(0, 0);
    return { st: st, top: top, low: low, dock: dock, tell: (m, cls) => { note.textContent = m; note.className = "sq-note " + (cls || ""); } };
  }
  const ago = (r) => { if (!r || !r.t) return "처음"; const n = dayNum() - r.t; return n > 0 ? n + "일 전" : "오늘"; };

  /* 아래에서 올라오는 설정 창 */
  function closeSheet() { const s = $("stSheet"); if (s) s.remove(); }
  function sheet(title, extra, only) {
    closeSheet();
    killEar();
    const wrap = el("div", "sheet");
    wrap.id = "stSheet";
    const body = el("div", "sheet-body tall");
    const x = btn("✕", "ghost-btn small", closeSheet);
    x.setAttribute("aria-label", "닫기");
    add(body, add(el("div", "sheet-head"), el("h2", null, title), x));
    if (extra) extra(body);
    if (!only) {
      const d = settings(true);
      d.open = true;
      body.appendChild(d);
    }
    wrap.appendChild(body);
    wrap.addEventListener("click", (e) => { if (e.target === wrap) closeSheet(); });
    document.body.appendChild(wrap);
  }
  const toolBtn = (icon, label, fn, cls) => {
    const b = btn(null, "sq-tool " + (cls || ""), fn);
    return add(b, el("span", null, icon), el("b", null, label));
  };
  /* 가운데 큰 마이크 */
  function bigMic(opt) {
    const b = micBtn("", Object.assign({}, opt, { cls: "sq-mic" }));
    b.setAttribute("aria-label", opt.label);
    return b;
  }

  function setResume(x) { try { if (x) sessionStorage.setItem(RESUME_KEY, JSON.stringify(Object.assign({ at: Date.now() }, x))); else sessionStorage.removeItem(RESUME_KEY); } catch (e) {} }
  function getResume() {
    try {
      const r = JSON.parse(sessionStorage.getItem(RESUME_KEY) || "null");
      return r && Date.now() - r.at < 36e5 && DATA.scenes.some((s) => s.id === r.id) ? r : null;
    } catch (e) { return null; }
  }

  /* ================= 메뉴 ================= */
  const GOAL = { s: 10, r: 1, g: 12 };
  function renderMenu() {
    quiet();
    V.token += 1;
    V.screen = "menu";
    document.body.classList.remove("drilling", "quizzing");
    const st = $("studyStage"), menu = $("studyMenu");
    st.innerHTML = "";
    st.classList.add("hidden");
    menu.classList.remove("hidden");
    menu.innerHTML = "";

    const t = db.days[dayKey()] || {}, plan = wordPlan();
    const known = Object.keys(db.srs).filter((k) => db.srs[k].s >= 3).length;

    const strip = el("div", "wk-strip");
    [[streak() + "일", "연속 학습"], [String(plan.wait), "복습할 단어"], [String(known), "익힌 단어"]].forEach((c) => {
      strip.appendChild(add(el("div", "wk-strip-cell"), el("b", null, c[0]), el("span", null, c[1])));
    });
    menu.appendChild(strip);

    const left = plan.due.length + plan.fresh.length;
    const steps = [
      { done: !left && !!t.w, open: openWords },
      { done: (t.s || 0) >= GOAL.s, open: openSpeak },
      { done: (t.r || 0) >= GOAL.r, open: openScenes },
      { done: (t.g || 0) >= GOAL.g, open: openGrammar }
    ];
    const next = steps.find((s) => !s.done);
    const resume = getResume();
    if (resume) {
      const sc = DATA.scenes.find((s) => s.id === resume.id);
      menu.appendChild(btn("↩ 하던 롤플레잉 이어서 하기: " + sc.title, "wide-btn st-resume", () => (resume.ai ? startTalk(sc, resume.log) : startScene(sc, resume.i))));
    }
    const go = btn(next ? (active(t) ? "이어서 학습하기" : "오늘 학습 시작하기") : "오늘 학습을 다 했어요 🎉", "hero-cta st-go", () => (next || steps[0]).open());
    menu.appendChild(go);

    const seenG = Object.keys(db.gram).length, allG = DATA.grammar.length * 4;
    const rep = Object.keys(db.gram).filter((k) => db.gram[k].d <= dayNum()).length;
    const cards = [
      ["📝", "단어 외우기", "빈칸 채우기 · 날짜별 복습", "짧은 대화를 보고 영어 빈칸을 채워요. 1 · 3 · 7 · 14일 뒤에 다시 나옵니다.",
        "오늘 " + plan.done + " / " + plan.goal + (left ? " · 복습 " + plan.due.length + " · 새 단어 " + plan.fresh.length : ""), steps[0]],
      ["🎧", "듣고 따라 말하기", "글 없이 소리만", "소리만 듣고 말하면 들린 단어부터 빈 줄이 채워져요.",
        "오늘 " + (t.s || 0) + " / " + GOAL.s + "문장", steps[1]],
      ["🎭", "표현 롤플레잉", "이야기 " + DATA.stories.length + "편 · AI 대화", "한국어를 보고 영어로 말하면 상대가 이어서 답해요.",
        Object.keys(db.scenes).filter((k) => db.scenes[k].done).length + " / " + DATA.scenes.length + "화 완료", steps[2]],
      ["🧱", "문법 문장 만들기", "문법 " + DATA.grammar.length + "가지", "한국어를 보고 단어 카드나 말로 문장을 만들어요.",
        "오늘 " + (t.g || 0) + " / " + GOAL.g + "문장 · 만나 본 문장 " + seenG + "/" + allG + (rep ? " · 복습 " + rep : ""), steps[3]]
    ];
    cards.forEach((c) => {
      const b = btn(null, "wk-card" + (c[5].done ? " st-done" : ""), c[5].open);
      const body = el("div", "wk-card-body");
      add(body, add(el("div", "wk-card-top"), el("b", null, c[1]), el("span", "wk-card-tag", c[2])),
        el("p", "wk-card-desc", c[3]), el("p", "wk-card-foot", (c[5].done ? "✓ 오늘 완료 · " : "") + c[4]));
      add(b, el("span", "wk-card-icon", c[0]), body, el("span", "wk-card-go", "›"));
      menu.appendChild(b);
    });
    menu.appendChild(settings());
  }

  function pick(label, options, value, onpick) {
    const row = el("div", "st-set");
    const g = el("div", "st-seg");
    g.setAttribute("role", "group");
    g.setAttribute("aria-label", label);
    options.forEach((o) => {
      const b = btn(o[1], "st-seg-btn" + (o[0] === value ? " on" : ""), () => {
        Array.from(g.children).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
        onpick(o[0]);
      });
      b.setAttribute("aria-pressed", String(o[0] === value));
      g.appendChild(b);
    });
    return add(row, el("span", "st-set-label", label), g);
  }
  function settings(inQuiz) {
    const d = el("details", "st-settings");
    d.appendChild(el("summary", null, "⚙️ 학습 설정"));
    const set = (k, re) => (v) => { db.set[k] = v; save(); if (re && !inQuiz) { renderMenu(); $("studyMenu").querySelector(".st-settings").open = true; } };
    add(d,
      pick("하루 단어 목표", GOALS.map((g) => [g, String(g)]), wordPlan().goal, set("goal", true)),
      pick("발음", [["US", "🇺🇸 미국"], ["UK", "🇬🇧 영국"]], db.set.accent, (v) => { set("accent")(v); say("This is how I sound."); }),
      pick("말 속도", [[0.85, "느리게"], [1, "보통"], [1.15, "빠르게"]], db.set.rate, (v) => { set("rate")(v); say("This is how fast I speak."); }));
    d.appendChild(el("p", "wk-hintline", "AI 대화는 " + (AI.ready() ? AI.name() + "에 연결되어 있어요." : "아직 연결 전이에요. 롤플레잉의 ‘AI와 자유롭게’에서 연결할 수 있어요.")));
    return d;
  }

  /* ================= 1. 단어 외우기 ================= */
  function cut(sentence) {
    const m = String(sentence).match(/^([^{]*)\{([^}]+)\}([\s\S]*)$/);
    return m ? { pre: m[1], ans: m[2], post: plain(m[3]) } : null;
  }
  const baseCards = DATA.words.map((w) => {
    const c = cut(w[3]), t = (DATA.talk || {})[w[0]];
    return { key: "w:" + w[0], base: w[0], pos: w[1], mean: w[2], pre: c.pre, ans: c.ans, post: c.post, hl: w[4], ko: plain(w[4]), talk: t || null, note: w[5] || "", syn: (w[6] || "").split(",").filter(Boolean), src: "기본 단어" };
  });
  function phraseCard(key, en, ko, mean, src, talk) {
    const c = cut(en), id = key.slice(2), at = key.charAt(0) === "r" ? id.split(":") : [id.charAt(0), Number(id.slice(1)) - 1];
    const mark = ((DATA.marks || {})[at[0]] || [])[at[1]];
    return c && { key: key, base: c.ans, pos: "표현", mean: mean || "", pre: c.pre, ans: c.ans, post: c.post, ko: ko, hl: mark && ko.indexOf(mark) >= 0 ? ko.replace(mark, "{" + mark + "}") : "", talk: talk && talk[0] ? talk : null, note: "", syn: [], src: src };
  }
  const phraseCards = [];
  DATA.scenes.forEach((s) => s.t.forEach((t, i) => phraseCards.push(phraseCard("r:" + s.id + ":" + i, t[3], t[2], t[4], "롤플레잉 · " + s.title, [t[0], t[1]]))));
  DATA.speak.forEach((g) => g.items.forEach((x) => phraseCards.push(phraseCard("s:" + x.id, x.en, x.ko, "", g.title))));

  function videoCards() {
    const seen = {}, out = [];
    (window.FL ? window.FL.vocabItems() : []).forEach((it) => {
      const parts = String(it.blank).split("____");
      const id = it.expr.toLowerCase();
      if (parts.length !== 2) return; /* 빈칸이 둘로 갈라진 표현은 기존 단어장 퀴즈에서 */
      /* 같은 표현이 새 클립에 또 나와도, 공부하던 것이나 담아 둔 것을 그대로 씁니다 */
      const rank = db.srs["v:" + it.key] ? 2 : window.FL.isSaved(it.key) ? 1 : 0;
      if (seen[id] && seen[id].rank >= rank) return;
      const at = seen[id] ? seen[id].at : out.length;
      seen[id] = { rank: rank, at: at };
      out[at] = { key: "v:" + it.key, vkey: it.key, item: it, base: it.expr, pos: it.pos, mean: it.meaning, pre: parts[0], ans: it.expr.replace(/\s*~\S*$/, ""), post: parts[1], ko: "", note: "", syn: [], src: it.videoTitle };
    });
    return out;
  }
  function cardMap() {
    const m = {};
    baseCards.concat(phraseCards, videoCards()).forEach((c) => { if (c) m[c.key] = c; });
    return m;
  }
  /* 학습 코스: 가진 단어로 나눈 만큼만. 새 단어를 어디서 꺼낼지만 정하고, 복습은 코스와 상관없이 모두 나온다 */
  function courses() {
    const vids = videoCards(), list = [{ id: "all", name: "통합 코스", sub: "기본 단어와 영상 표현을 섞어서", cards: baseCards.concat(vids) }];
    DATA.groups.forEach((g, i) => {
      const a = baseCards.findIndex((c) => c.base === g[2]), n = DATA.groups[i + 1], b = n ? baseCards.findIndex((c) => c.base === n[2]) : baseCards.length;
      list.push({ id: g[0], name: g[1], sub: "기본 단어", cards: baseCards.slice(a, b) });
    });
    Array.from(new Set(DATA.stories.map((t) => t.theme))).forEach((th) => {
      const ids = [].concat.apply([], DATA.stories.filter((t) => t.theme === th).map((t) => t.eps.map((e) => e[0])));
      list.push({ id: "r-" + th, name: th + " 회화 표현", sub: "롤플레잉에 나오는 말", cards: phraseCards.filter((c) => c.key.charAt(0) === "r" && ids.indexOf(c.key.split(":")[1]) >= 0) });
    });
    list.push({ id: "video", name: "영상 속 표현", sub: "쉐도잉 영상의 핵심 표현", cards: vids });
    return list.filter((c) => c.cards.length);
  }
  const course = () => { const l = courses(); return l.find((c) => c.id === db.set.course) || l[0]; };
  const isRetry = (r) => !!r && r.s === 0 && (r.w || 0) > 0; /* 마지막에 틀렸거나 정답을 본 단어 */

  /* 오늘 목표에서 남은 만큼: 재도전 → 복습 → 새 단어. 복습이 밀려도 새 단어 자리는 조금 남겨 둔다 */
  function wordPlan(extra) {
    const map = cardMap(), d = dayNum(), t = db.days[dayKey()] || {}, goal = Number(db.set.goal) || 20;
    const wait = Object.keys(db.srs).filter((k) => map[k] && db.srs[k].d <= d)
      .sort((a, b) => isRetry(db.srs[b]) - isRetry(db.srs[a]) || db.srs[a].d - db.srs[b].d || db.srs[a].s - db.srs[b].s).map((k) => map[k]);
    const room = extra || Math.max(0, goal - (t.w || 0)), co = course();
    const unseen = (c) => !db.srs[c.key];
    const isV = (c) => !!c.vkey, left = co.cards.filter(unseen);
    const saved = left.filter((c) => isV(c) && window.FL.isSaved(c.vkey));            /* 직접 담은 표현이 먼저 */
    const rest = left.filter((c) => isV(c) && !window.FL.isSaved(c.vkey) && !window.FL.isMastered(c.vkey));
    const a = left.filter((c) => !isV(c)), b = rest.slice(), pool = saved.slice();
    while (a.length || b.length) { pool.push.apply(pool, a.splice(0, 2)); pool.push.apply(pool, b.splice(0, 1)); } /* 기본 단어 둘에 영상 표현 하나씩 */
    const keep = Math.min(pool.length, Math.ceil(room * 0.2));
    const fresh = pool.slice(0, Math.max(keep, room - wait.length)).slice(0, room);
    const due = wait.slice(0, room - fresh.length);
    const retry = due.filter((c) => isRetry(db.srs[c.key]));
    return { due: due, retry: retry, review: due.filter((c) => retry.indexOf(c) < 0), fresh: fresh, more: pool.length, wait: wait.length, goal: goal, done: t.w || 0, course: co };
  }

  /* 시작 화면: 코스 · 오늘 한 양 · 지금 풀 단어 */
  function openWords() {
    const p = wordPlan(), full = p.done >= p.goal, x = full ? wordPlan(10) : p, n = x.due.length + x.fresh.length;
    const st = stage("단어 외우기", "빈칸을 채우며 외워요");
    const top = add(el("div", "wh-course"), add(el("div"), el("small", null, "학습 코스"), el("b", null, p.course.name)), btn("변경", "wh-change", pickCourse));
    const ring = el("div", "wh-ring"), C = 2 * Math.PI * 52, r = Math.min(1, p.done / p.goal);
    ring.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke-width="9" stroke-linecap="round"><circle cx="60" cy="60" r="52" stroke="#2a3244"/><circle cx="60" cy="60" r="52" stroke="#22d3ee" stroke-dasharray="' + (C * r).toFixed(1) + " " + C.toFixed(1) + '"' + (r ? "" : ' style="display:none"') + "/></g></svg>";
    ring.appendChild(add(el("p"), el("small", null, full ? "목표 달성!" : "오늘 한 단어"), add(el("span"), el("b", null, String(p.done)), document.createTextNode(" / " + p.goal))));
    const rows = el("div", "wh-rows");
    [["새로운 단어", x.fresh.length, "처음 보는 단어", "new"], ["복습할 단어", x.review.length, "다시 볼 날이 된 단어", "rev"], ["재도전 단어", x.retry.length, "지난번에 틀렸거나 정답을 본 단어", "again"]]
      .forEach((w) => rows.appendChild(add(el("div", "wh-row " + w[3]), add(el("span"), el("b", null, w[0]), el("small", null, w[2])), el("em", null, w[1] + "개"))));
    const box = add(el("div", "wh-box"), top, add(el("div", "wh-day"), ring, btn("목표 변경", "wh-change", pickGoal)), el("p", "wh-cap", full ? "더 하면 나올 단어" : "지금 풀 단어"), rows);
    const go = btn(!n ? "지금은 볼 단어가 없어요" : full ? "⭐ 추가 학습 " + n + "개" : (p.done ? "이어서 학습 " : "학습 시작 ") + n + "개", "wide-btn accent wh-go", () => startWords(x));
    go.disabled = !n;
    add(st, box, go);
    if (p.wait > x.due.length) st.appendChild(el("p", "wk-hintline", "밀린 복습이 " + (p.wait - x.due.length) + "개 더 있어요. 오래된 것부터 나눠서 나와요."));
    if (!x.fresh.length && !p.more) st.appendChild(el("p", "wk-hintline", "이 코스의 새 단어를 모두 만났어요. 다른 코스를 골라 보세요."));
    st.appendChild(btn("매일 학습으로", "wide-btn st-full", renderMenu));
  }
  function pickCourse() {
    const now = course().id, wrap = el("div");
    wrap.appendChild(el("p", "wk-hintline", "코스는 새 단어를 고르는 범위예요. 복습할 단어는 어느 코스에서나 나와요."));
    courses().forEach((c) => {
      const seen = c.cards.filter((x) => db.srs[x.key]).length;
      wrap.appendChild(add(btn(null, "wh-pick" + (c.id === now ? " on" : ""), () => { db.set.course = c.id; save(); closeSheet(); openWords(); }),
        add(el("span"), el("b", null, c.name), el("small", null, c.sub)), el("em", null, seen + " / " + c.cards.length)));
    });
    sheet("학습 코스", (b) => b.appendChild(wrap), true);
  }
  function pickGoal() {
    sheet("하루 단어 목표", (b) => GOALS.forEach((g) => b.appendChild(btn(g + "개", "wide-btn st-full" + (g === wordPlan().goal ? " accent" : ""), () => { db.set.goal = g; save(); closeSheet(); openWords(); }))), true);
  }
  const GOALS = [10, 20, 30, 60];
  function startWords(p) {
    const q = [], f = p.fresh.map((c) => ({ c: c, fresh: true })), d = p.due.map((c) => ({ c: c, retry: p.retry.indexOf(c) >= 0 }));
    while (f.length || d.length) { q.push.apply(q, d.splice(0, 2)); if (f.length) q.push(f.shift()); }
    wordLoop({ q: q, i: 0, total: q.length, base: p.done, good: 0, near: 0, missed: [], typed: false, seen: [] });
  }

  /* 쓴 글자와 정답을 글자 단위로 맞춰 본다: 다른 글자 수(d)와 표시할 글자들 */
  function spell(v, a) {
    const x = v.trim(), p = x.toLowerCase(), q = a.toLowerCase(), m = p.length, n = q.length;
    const t = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) t[i][j] = Math.min(t[i - 1][j - 1] + (p[i - 1] === q[j - 1] ? 0 : 1), t[i - 1][j] + 1, t[i][j - 1] + 1);
    const out = [];
    for (let i = m, j = n; i || j;) {
      if (i && j && t[i][j] === t[i - 1][j - 1] + (p[i - 1] === q[j - 1] ? 0 : 1)) { out.unshift([x[i - 1], p[i - 1] !== q[j - 1]]); i--; j--; }
      else if (i && t[i][j] === t[i - 1][j] + 1) { out.unshift([x[i - 1], true]); i--; }
      else { out.unshift(["_", true]); j--; }
    }
    return { d: t[m][n], out: out };
  }

  /* 휴대폰 키보드가 올라오면 도구 줄을 키보드 바로 위에 붙이고, 빈칸이 가려지지 않게 화면을 맞춘다 */
  const KB = { tall: 0, wide: 0 };
  function fitKeyboard() {
    const inp = $("stWord"), vv = window.visualViewport, b = document.body, h = window.innerHeight;
    if (KB.wide !== window.innerWidth) { KB.wide = window.innerWidth; KB.tall = 0; }
    KB.tall = Math.max(KB.tall, h);
    const gap = vv ? Math.max(0, h - vv.height - vv.offsetTop) : 0;
    const open = !!inp && document.activeElement === inp && (gap > 120 || KB.tall - h > 120) && (!vv || vv.scale < 1.1);
    b.classList.toggle("kb", open);
    if (!open) return;
    b.style.setProperty("--kb", Math.round(gap) + "px");
    const dock = document.querySelector(".sq-dock.word"), card = document.querySelector(".sq-card");
    if (!dock || !card) return;
    const from = vv ? vv.offsetTop : 0, to = from + (vv ? vv.height : h) - dock.offsetHeight - 8, c = card.getBoundingClientRect(), r = inp.getBoundingClientRect();
    /* 카드가 다 들어가면 위에 맞추고, 길면 빈칸이 있는 줄이 보이게 */
    const move = c.bottom - c.top <= to - from ? (c.top < from + 4 ? c.top - from - 4 : Math.max(0, c.bottom - to)) : r.bottom + 26 > to ? r.bottom + 26 - to : r.top < from ? r.top - from - 26 : 0;
    if (Math.abs(move) > 1) window.scrollBy(0, move);
  }
  if (window.visualViewport) ["resize", "scroll"].forEach((e) => window.visualViewport.addEventListener(e, fitKeyboard));
  window.addEventListener("resize", fitKeyboard);
  document.addEventListener("focusout", (e) => { if (e.target && e.target.id === "stWord") setTimeout(fitKeyboard, 0); });

  function wordLoop(S) {
    if (S.i >= S.q.length) { wordsDone(S); return; }
    const job = S.q[S.i], c = job.c, rec = db.srs[c.key];
    const talk = canHear() && db.set.voice.w;
    const u = quiz({
      title: "단어 외우기", total: S.base + S.total, done: S.base + S.seen.length,
      level: job.again ? "다시 한 번" : job.retry ? "재도전" : rec && rec.n ? "기억 " + rec.s + "단계" : "새 단어", ago: ago(rec),
      back: openWords
    });
    const Q = { tries: 0, hints: 0, done: false };
    /* 두 사람의 짧은 대화면 A의 말과 내가 채울 B의 말로 나눠 보여 준다 */
    const side = (who, node) => (c.talk ? add(el("div", "sq-turn " + who.toLowerCase()), el("i", null, who), node) : node);

    /* 위: 한국어에서 외울 말만 색으로 */
    if (c.talk) u.top.appendChild(side("A", el("p", "sq-ko", c.talk[1])));
    if (c.hl) u.top.appendChild(side("B", rich("p", "sq-ko", c.hl, "sq-hl")));
    else { if (c.ko) u.top.appendChild(side("B", el("p", "sq-ko", c.ko))); if (c.mean) u.top.appendChild(add(el("p", c.ko ? "sq-sub" : "sq-ko"), el("mark", "sq-hl", c.mean))); }

    /* 가운데 안내 줄, 아래: 영어 문장 안의 빈칸 */
    const note = u.st.querySelector(".sq-note");
    note.classList.add("in");
    u.low.parentNode.insertBefore(note, u.low);
    const tell = (m, cls) => { note.textContent = m; note.className = "sq-note in " + (cls || ""); };
    const line = el("p", "sq-en"), inp = el("input", "st-blank");
    inp.type = "text";
    inp.id = "stWord";
    ["autocomplete:off", "autocapitalize:none", "autocorrect:off", "spellcheck:false", "enterkeyhint:done"].forEach((x) => { const p = x.split(":"); inp.setAttribute(p[0], p[1]); });
    inp.setAttribute("aria-label", "빈칸에 들어갈 영어");
    inp.style.width = "min(100%, " + Math.max(4, c.ans.length + 2) + "ch)";
    add(line, document.createTextNode(c.pre), inp, document.createTextNode(c.post));
    if (c.talk) u.low.appendChild(side("A", el("p", "sq-en", c.talk[0])));
    const known = job.fresh ? btn("이미 아는 단어", "sq-link", () => finish("known")) : null;
    add(u.low, side("B", line), add(el("div", "sq-foot"), known, el("p", "sq-src", c.src)));

    /* 도구: 힌트 → 정답 · 지금 쓰는 글자(누르면 확인) · 입력 방식 */
    const hintBtn = toolBtn("💡", "힌트 보기", hint);
    const swap = canHear() ? toolBtn(talk ? "⌨️" : "🎤", talk ? "키보드 모드" : "음성 모드", () => { db.set.voice.w = !talk; save(); wordLoop(S); }) : el("span", "sq-tool");
    const echo = el("b");
    const mid = talk ? bigMic({
      label: "눌러서 말하기",
      ontext: (t) => { if (!Q.done) tell(t); },
      ondone: (t, err, alts) => {
        if (Q.done || !t) return;
        const all = [t].concat(alts);
        if (all.some((x) => hasPhrase(x, c.ans))) { finish(Q.tries || Q.hints ? "near" : "good"); return; }
        if (all.some((x) => c.syn.some((y) => hasPhrase(x, y)))) { other(); return; }
        Q.tries += 1;
        if (Q.tries >= 5) { finish("bad"); return; }
        tell("“" + t + "”로 들렸어요. 한 번 더 말해 보세요.", "warn");
      }
    }) : add(btn(null, "wide-btn accent sq-ok sq-echo", () => check(inp.value)), echo, el("small", null, "확인"));
    const paint = () => { echo.textContent = inp.value; mid.classList.toggle("empty", !inp.value); };
    u.dock.className = "sq-dock word" + (talk ? " voice" : " near");
    add(u.dock, hintBtn, mid, swap);
    if (!talk) {
      paint();
      u.dock.addEventListener("mousedown", (e) => e.preventDefault()); /* 도구를 눌러도 키보드가 닫히지 않게 */
    }

    inp.addEventListener("input", () => { killEar(); if (!talk) paint(); if (norm(inp.value) === norm(c.ans)) check(inp.value); }); /* 다 맞게 쓰면 바로 정답 */
    inp.addEventListener("focus", () => setTimeout(fitKeyboard, 60));
    inp.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.isComposing || e.repeat) return;
      e.preventDefault();
      if (!Q.done) check(inp.value);
    });
    if (!talk) inp.focus({ preventScroll: true });
    fitKeyboard();

    function same(v, a) { let n = 0; v = v.toLowerCase(); a = a.toLowerCase(); while (n < v.length && n < a.length && v[n] === a[n]) n++; return n; }
    function shake() { inp.classList.remove("warn"); void inp.offsetWidth; inp.classList.add("warn"); }
    function put(v) { inp.value = v; if (!talk) { paint(); inp.focus({ preventScroll: true }); } }
    function size() { const w = c.ans.split(/[\s-]+/); return w.length > 1 ? w.length + "단어" : c.ans.length + "글자"; }
    /* 뜻은 통하지만 다른 단어: 틀린 것으로 세지 않는다 */
    function other() { tell("뜻은 통해요. 그런데 여기서 찾는 단어는 달라요. " + c.ans.charAt(0) + "로 시작하는 " + size() + "예요.", "other"); }
    function hint() {
      if (Q.done) return;
      if (Q.hints) { finish("bad", true); return; }
      Q.hints = 1;
      let n = same(inp.value, c.ans) + 1;
      if (c.ans.charAt(n) === " ") n += 1;
      put(c.ans.slice(0, Math.min(n, c.ans.length - 1)));
      tell([c.pos, c.mean, size()].filter(Boolean).join(" · "), "hint");
      hintBtn.querySelector("span").textContent = "👀";
      hintBtn.querySelector("b").textContent = "정답 보기";
      fitKeyboard();
    }
    function check(v) {
      if (Q.done) return;
      const a = norm(v);
      if (!a) { tell("빈칸을 채우거나 힌트를 눌러 보세요.", "warn"); shake(); return; }
      if (a === norm(c.ans)) { finish(Q.tries || Q.hints ? "near" : "good"); return; }
      shake();
      if (a === norm(c.base)) { tell("단어는 맞아요. 문장에 맞게 형태를 바꿔 보세요.", "hint"); fitKeyboard(); return; }
      if (c.syn.some((x) => norm(x) === a)) { other(); put(""); fitKeyboard(); return; }
      Q.tries += 1;
      if (Q.tries >= 5) { finish("bad"); return; }
      const keep = same(v, c.ans), s = spell(v, c.ans), word = v.trim();
      if (s.d && s.d <= (c.ans.length <= 4 ? 1 : 2)) { /* 철자만 한두 글자 다를 때 */
        tell("", "near");
        s.out.forEach((o) => note.appendChild(el(o[1] ? "mark" : "span", o[1] ? "bad" : "", o[0])));
        note.appendChild(document.createTextNode(" · 정답과 " + s.d + "글자 달라요."));
      } else tell("“" + word + "”는 정답과 다른 단어예요." + (keep > 1 ? " 앞 " + keep + "글자는 같아요." : ""), "warn");
      put(c.ans.slice(0, keep)); /* 맞은 앞부분은 남겨 이어서 쓴다 */
      fitKeyboard();
    }
    function finish(res, shown) {
      if (Q.done) return;
      Q.done = true;
      killEar();
      inp.blur();
      const first = !job.again, more = (job.again || 0) < 2;
      let days = 0;
      if (first) {
        days = grade(c.key, res);
        const t = today();
        t.w += 1;
        if (job.fresh) t.n += 1;
        save();
        if (c.item && res !== "known") window.FL.record(c.item, res !== "bad"); /* 기존 단어장 정답 기록에도 남긴다 */
        S.seen.push(c);
      }
      if (res === "good" || res === "known") S.good += first ? 1 : 0;
      else if (res === "bad") {
        if (first) S.missed.push(c);
        if (more) S.q.splice(Math.min(S.q.length, S.i + 4), 0, { c: c, again: (job.again || 0) + 1 }); /* 몇 문제 뒤에 다시, 두 번까지 */
      }
      document.body.classList.remove("kb");
      line.innerHTML = "";
      add(line, document.createTextNode(c.pre), el("mark", "st-fill " + (res === "bad" ? "bad" : "ok"), c.ans), document.createTextNode(c.post));
      tell("");
      u.dock.remove();
      if (known) known.remove();
      const full = c.pre + c.ans + c.post;
      const when = res === "bad" ? (more ? "조금 뒤에 다시 나오고, 내일 또 만나요." : "오늘은 여기까지. 내일 또 만나요.") : first ? days + "일 뒤에 다시 나와요." : "이번엔 맞혔어요. 내일 또 만나요.";
      const fb = el("div", "wk-fb sq-fb " + (res === "bad" ? "wrong" : res === "near" ? "near" : "right"));
      const next = btn(S.i + 1 >= S.q.length ? "결과 보기" : "다음 →", "wide-btn accent wk-next", () => { S.i += 1; wordLoop(S); });
      next.id = "stNext";
      add(fb, el("p", "wk-fb-title", res === "known" ? "알고 있던 말이네요" : res === "good" ? "✓ 정답!" : res === "near" ? "△ 도움 받아 맞혔어요" : shown ? "정답을 확인하세요" : "✗ 아쉬워요"),
        el("p", "st-base", c.base + (c.mean ? " — " + c.mean : "")), c.note ? el("p", "wk-fb-sub", c.note) : null, el("p", "wk-fb-sub dim", when),
        add(el("div", "wk-fb-acts"), sayBtn(c.base.replace(/[~]/g, ""), "단어"), sayBtn(c.talk ? c.talk[0] + " " + full : full, c.talk ? "대화" : "문장"), sayBtn(full, "천천히", 0.75)), next);
      u.st.appendChild(fb);
      say(full);
      next.focus({ preventScroll: true });
      see(fb);
    }
  }

  function wordsDone(S) {
    const st = stage("단어 외우기", "오늘 결과");
    const w = add(el("div", "wk-summary"), el("p", "wk-sum-emoji", S.missed.length ? "💪" : "🎉"),
      el("p", "wk-sum-title", S.total + "개 중 " + S.good + "개를 바로 맞혔어요"), el("p", "wk-sum-sub", "오늘 " + (today().w || 0) + " / " + wordPlan().goal + "개"),
      el("p", "wk-sum-sub", "틀리거나 정답을 본 단어는 내일 재도전으로, 맞힌 단어는 간격을 늘려 다시 나옵니다."));
    S.missed.forEach((c) => w.appendChild(add(el("div", "st-miss"), el("b", null, c.base), el("span", null, c.mean || c.ko), sayBtn(c.pre + c.ans + c.post, "문장", 1, "wk-spk-btn inline"))));
    const picks = S.missed.concat(S.seen).filter((c, i, a) => a.indexOf(c) === i).slice(0, 6);
    add(w, btn("이 단어들로 따라 말하기 →", "wide-btn accent", () => startSpeak("오늘 단어 문장", picks.map(fromCard))), btn("단어 더 하기", "wide-btn", openWords),
      btn("매일 학습으로", "wide-btn", renderMenu));
    st.appendChild(w);
  }
  const fromCard = (c) => ({ id: "card:" + c.key, en: c.pre + "{" + c.ans + "}" + c.post, ko: c.ko || (c.ans + ": " + c.mean), tip: c.note || "" });

  /* ================= 2. 듣고 따라 말하기 ================= */
  const SPEAK_N = 10;
  function speakPool() {
    const map = cardMap(), d = dayNum();
    const recent = Object.keys(db.srs).filter((k) => map[k] && /^[wv]:/.test(k) && db.srs[k].t === d).map((k) => fromCard(map[k]));
    return { recent: recent, sets: DATA.speak };
  }
  /* 덜 해 본 문장 먼저. 오늘 외운 단어 문장을 셋까지 섞는다 */
  function rarest(items, n) {
    return items.map((x) => { const r = db.speak[x.id] || {}; return { x: x, k: (r.n || 0) + (r.best || 0) / 100 + Math.random() * 0.5 }; })
      .sort((a, b) => a.k - b.k).slice(0, n).map((o) => o.x);
  }
  function openSpeak() {
    const p = speakPool();
    const a = rarest(p.recent, 3);
    const b = rarest([].concat.apply([], p.sets.map((g) => g.items)), SPEAK_N - a.length);
    startSpeak("듣고 따라 말하기", a.concat(b));
  }
  function speakGear(body) {
    const p = speakPool(), box = add(el("div"), el("p", "st-set-label", "묶음 골라서 듣기"));
    const row = (t, items) => box.appendChild(btn(t + " · " + items.length + "문장", "wide-btn st-full", () => startSpeak(t, rarest(items, SPEAK_N))));
    if (p.recent.length) row("오늘 단어 문장", p.recent);
    p.sets.forEach((g) => row(g.title, g.items));
    body.appendChild(box);
  }
  function diffLine(en, res) {
    const p = el("p", "st-diff");
    plain(en).split(/\s+/).forEach((w, i) => { p.appendChild(el("span", "w " + (res.ok[i] ? "ok" : "miss"), w)); p.appendChild(document.createTextNode(" ")); });
    return p;
  }
  function startSpeak(title, items) { speakLoop({ title: title, items: items, i: 0, score: {}, recall: null }); }

  function speakLoop(S) {
    if (S.i >= S.items.length) { startRecall(S); return; }
    const x = S.items[S.i], toks = plain(x.en).split(/\s+/), rec = db.speak[x.id];
    const u = quiz({ title: S.title, total: S.items.length, done: S.i, level: rec ? "최고 " + (rec.best || 0) + "%" : "새 문장", ago: ago(rec), gear: speakGear });
    const got = toks.map(() => false);
    let tries = 0, plays = 3, done = false, peeked = false;

    /* 위: 뜻은 가려 두고, 누르면 열린다 */
    const veil = btn("한국어 뜻 보기", "sq-veil", () => { peeked = true; veil.replaceWith(el("p", "sq-ko", x.ko)); });
    u.top.appendChild(veil);
    /* 아래: 글 없이 빈 줄만. 알아들은 단어부터 채워진다 */
    const line = el("p", "sq-lines");
    const slots = toks.map((w) => { const s = el("span", "sq-slot"); s.style.width = Math.max(2, w.replace(/[^\w']/g, "").length) + "ch"; line.appendChild(s); line.appendChild(document.createTextNode(" ")); return s; });
    line.setAttribute("aria-label", "가려진 문장, " + toks.length + "단어");
    u.low.appendChild(line);

    const dots = el("span", "sq-dots");
    const paintDots = () => { dots.textContent = "●".repeat(plays) + "○".repeat(3 - plays); };
    const again = toolBtn("🔊", "다시 듣기", () => { if (plays > 0) { plays -= 1; paintDots(); say(x.en); } else say(x.en, { rate: 0.7 }); if (!plays) again.querySelector("b").textContent = "천천히 듣기"; });
    again.appendChild(dots);
    paintDots();
    const talk = canHear() && db.set.voice.s;
    const swap = canHear() ? toolBtn(talk ? "⌨️" : "🎤", talk ? "키보드 모드" : "음성 모드", () => { db.set.voice.s = !talk; save(); speakLoop(S); }) : el("span", "sq-tool");
    let mid;
    if (talk) {
      mid = bigMic({
        label: "들은 대로 말하기",
        ontext: (t) => u.tell(t),
        ondone: (t, err, alts) => { if (t) hear([t].concat(alts)); else if (err && err !== "no-speech") self(); }
      });
    } else {
      const ta = textInput("textarea", "들은 문장 쓰기");
      ta.rows = 2;
      ta.id = "stHear";
      ta.placeholder = "들은 대로 써 보세요";
      u.low.appendChild(ta);
      mid = btn("확인", "wide-btn accent sq-ok", () => { if (!norm(ta.value)) { u.tell("들린 단어만이라도 써 보세요.", "warn"); return; } hear([ta.value]); });
    }
    u.dock.className = "sq-dock" + (talk ? " voice" : " near");
    add(u.dock, again, mid, swap);
    const links = add(el("div", "sq-links"), btn("정답 보기", "sq-link", () => finish(false)));
    u.st.appendChild(links);
    if (!canHear()) self();
    function self() { if (!links.querySelector(".st-self")) links.appendChild(btn("따라 말했어요", "sq-link st-self", () => finish(true))); }

    function hear(list) {
      if (done) return;
      tries += 1;
      const all = list.map((t) => align(toks, t));
      const best = all.reduce((a, b) => (b.score > a.score ? b : a));
      best.ok.forEach((ok, i) => { if (ok && !got[i]) { got[i] = true; slots[i].textContent = toks[i]; slots[i].style.width = "auto"; slots[i].classList.add("on"); } });
      const left = got.filter((g) => !g).length;
      if (!left) { finish(false); return; }
      if (tries >= 4) { finish(false); return; }
      u.tell((best.score ? "들린 단어를 채웠어요. " : "“" + list[0] + "”로 들렸어요. ") + left + "단어 남았어요. 다시 듣고 말해 보세요.", best.score ? "hint" : "warn");
    }
    function finish(selfDone) {
      if (done) return;
      done = true;
      killEar();
      const hit = got.filter(Boolean).length, all = hit === toks.length;
      const score = selfDone ? 0 : Math.round((hit / toks.length) * 100) - (all ? Math.min(40, (tries - 1) * 15 + (peeked ? 10 : 0)) : 0);
      const r = db.speak[x.id] || { n: 0, best: 0 };
      r.n += 1;
      r.best = Math.max(r.best || 0, score);
      r.t = dayNum();
      db.speak[x.id] = r;
      S.score[x.id] = score;
      bump("s");
      if (x.id.indexOf("card:") !== 0) enroll("s:" + x.id);
      u.tell("");
      u.dock.remove();
      links.remove();
      u.top.innerHTML = "";
      u.top.appendChild(el("p", "sq-ko", x.ko));
      u.low.innerHTML = "";
      u.low.appendChild(hit && !all ? diffLine(x.en, { ok: got }) : rich("p", "sq-en", x.en));
      const fb = el("div", "wk-fb sq-fb " + (all ? (tries > 1 ? "near" : "right") : selfDone ? "right" : "near"));
      add(fb, el("p", "wk-fb-title", selfDone ? "따라 말했어요" : all ? (tries > 1 ? "✓ " + tries + "번 만에 다 채웠어요" : "✓ 한 번에 다 알아들었어요!") : hit ? "빨간 단어를 잘 들어 보세요" : "문장을 보며 들어 보세요"),
        x.tip ? el("p", "wk-fb-sub", "💡 " + x.tip) : null, add(el("div", "wk-fb-acts"), sayBtn(x.en, "듣기"), sayBtn(x.en, "천천히", 0.7)), tapeRow(x.en),
        btn(S.i + 1 >= S.items.length ? "한국어만 보고 말하기 →" : "다음 →", "wide-btn accent wk-next", () => { S.i += 1; speakLoop(S); }));
      u.st.appendChild(fb);
      say(x.en);
      see(fb);
    }
    say(x.en);
  }

  /* 한국어만 보고 다시 꺼내 말하기 */
  function startRecall(S) {
    const r = S.items.slice().sort((a, b) => (S.score[a.id] || 0) - (S.score[b.id] || 0)).slice(0, 3);
    S.recall = { items: r, i: 0, good: 0 };
    recallLoop(S);
  }
  function recallLoop(S) {
    const R = S.recall;
    if (R.i >= R.items.length) { if (S.review) reviewDone(S); else speakDone(S); return; }
    const x = R.items[R.i], toks = plain(x.en).split(/\s+/);
    const st = stage(S.title, (S.review ? x.from + " " : "한국어만 보고 말하기 ") + (R.i + 1) + " / " + R.items.length, S.review ? openScenes : renderMenu);
    const card = add(el("div", "wk-card2"), el("p", "wk-kicker", S.review ? "이 말을 영어로 해 보세요" : "방금 들은 문장을 기억해서 영어로"), el("p", "st-mean", x.ko));
    const hintLine = el("p", "wk-hintline", "첫 단어: " + toks[0]);
    const ta = textInput("textarea", "영어로 쓰기");
    ta.rows = 2;
    ta.placeholder = canHear() ? "말하면 여기에 적혀요. 직접 써도 돼요." : "영어로 써 보세요";
    add(card, ta, hintLine);
    st.appendChild(card);
    let done = false, mic = null;
    const acts = el("div", "wk-acts");
    const judge = () => {
      if (done) return;
      if (mic) mic.cancel();
      done = true;
      const res = align(toks, ta.value);
      const key = cut(x.en), ok = res.score >= 80 || (S.review && key && hasPhrase(ta.value, key.ans));
      if (ok) R.good += 1;
      if (S.review) grade(x.id, ok ? "good" : "bad");
      ta.readOnly = true;
      acts.classList.add("hidden");
      const fb = el("div", "wk-fb " + (ok ? "right" : "near"));
      add(fb, el("p", "wk-fb-title", res.score >= 95 ? "✓ 그대로 꺼냈어요!" : res.score >= 80 ? "거의 똑같아요" : ok ? "✓ 핵심 표현을 꺼냈어요" : "이렇게 말해요"), rich("p", "st-en", x.en),
        el("p", "wk-fb-sub", "뜻이 통하면 다르게 말해도 괜찮아요. 핵심 표현만 확인하세요."));
      const a2 = add(el("div", "wk-fb-acts"), sayBtn(x.en, "듣기"), sayBtn(x.en, "천천히", 0.7));
      fb.appendChild(a2);
      if (x.v) {
        const vb = add(el("div", "wk-point"), el("p", "wk-point-label", "바꿔 말하기: " + x.v[0]));
        const ans = el("div", "hidden");
        add(ans, el("p", "st-en", x.v[1]), add(el("div", "wk-fb-acts"), sayBtn(x.v[1], "듣기")));
        const open = btn("말해 본 뒤 답 보기", "wk-spk-btn", () => { ans.classList.remove("hidden"); open.classList.add("hidden"); say(x.v[1]); });
        add(vb, open, ans);
        fb.appendChild(vb);
      }
      fb.appendChild(btn(R.i + 1 >= R.items.length ? "결과 보기" : "다음 →", "wide-btn accent wk-next", () => { R.i += 1; recallLoop(S); }));
      st.appendChild(fb);
      say(x.en);
      see(fb);
    };
    if (canHear()) {
      mic = micBtn("말하기", { cls: "wide-btn", again: "다시 말하기", before: () => { ta.value = ""; }, ontext: (t) => { ta.value = t; }, ondone: (t) => { if (t) ta.value = t; } });
      ta.addEventListener("input", () => mic.cancel());
      acts.appendChild(mic);
    }
    add(acts, btn("확인", "wide-btn accent", judge));
    st.appendChild(acts);
  }
  function reviewDone(S) {
    bump("r");
    add(stage("문장 복습", "결과"), add(el("div", "wk-summary"), el("p", "wk-sum-title", S.items.length + "문장 중 " + S.recall.good + "문장을 꺼냈어요"),
      el("p", "wk-sum-sub", "못 꺼낸 문장은 내일 다시 나와요."), btn("이야기로 돌아가기", "wide-btn accent", openScenes), btn("매일 학습으로", "wide-btn", renderMenu)));
  }
  function speakDone(S) {
    const st = stage(S.title, "오늘 결과");
    const good = Object.keys(S.score).filter((k) => S.score[k] >= 90).length;
    add(st, add(el("div", "wk-summary"), el("p", "wk-sum-emoji", "🎧"), el("p", "wk-sum-title", S.items.length + "문장을 듣고 말했어요"),
      el("p", "wk-sum-sub", "한 번에 알아들은 문장 " + good + "개 · " + "한국어만 보고 꺼낸 문장 " + S.recall.good + "/" + S.recall.items.length + ". 연습한 표현은 내일부터 단어 외우기에 나와요."),
      btn("표현 롤플레잉으로 →", "wide-btn accent", openScenes), btn("10문장 더 하기", "wide-btn", openSpeak), btn("매일 학습으로", "wide-btn", renderMenu)));
  }

  /* ================= 3. 표현 롤플레잉 ================= */
  const LEVELS = {
    B1: ["B1", "뜻과 표현을 처음부터 보여 줘요", "Use simple, clear sentences at CEFR B1. Short turns."],
    B2: ["B2", "표현은 눌러서 확인해요", "Use everyday American English at CEFR B2."],
    C1: ["C1", "상대 말은 소리로만 들려요", "Use natural, idiomatic American English at CEFR C1, at full complexity."]
  };
  const level = () => (LEVELS[db.set.level] ? db.set.level : "B2");
  const sceneOf = (id) => DATA.scenes.find((s) => s.id === id);
  const sceneRec = (id) => db.scenes[id] || { done: 0, best: 0, at: 0 };
  function place(id) { /* 이 에피소드가 어느 이야기의 몇 화인지 */
    for (const t of DATA.stories) { const k = t.eps.findIndex((e) => e[0] === id); if (k >= 0) return { story: t, k: k, lead: t.eps[k][1], next: t.eps[k + 1] ? sceneOf(t.eps[k + 1][0]) : null }; }
    return null;
  }
  const doneOf = (t) => t.eps.filter((e) => sceneRec(e[0]).done).length;
  const nextOf = (t) => sceneOf((t.eps.find((e) => !sceneRec(e[0]).done) || t.eps[0])[0]);

  function openScenes() {
    const st = stage("표현 롤플레잉", "한국어를 보고 영어로 말하면 상대가 답해요");
    levelBtn(st, openScenes);

    /* 이야기 카드: 옆으로 넘겨 고르면 화 목록이 열린다. 하던 이야기가 먼저 */
    const reel = el("div", "st-reel");
    const begun = (t) => t.eps.some((e) => sceneRec(e[0]).done || sceneRec(e[0]).at), full = (t) => doneOf(t) === t.eps.length;
    const rank = (t) => (full(t) ? 2 : begun(t) ? 0 : 1);
    DATA.stories.slice().sort((a, b) => rank(a) - rank(b)).forEach((t) => {
      const n = doneOf(t), s = nextOf(t);
      const c = btn(null, "st-story " + t.id, () => openStory(t));
      const pic = el("span", "st-story-pic");
      pic.innerHTML = picture(s).replace("xMidYMax", "xMidYMid");
      const bar = add(el("i", "st-story-bar"), el("u"));
      bar.firstChild.style.width = Math.round((n / t.eps.length) * 100) + "%";
      add(c, pic, el("em", "st-story-tag", t.theme), el("b", "st-story-title", t.icon + " " + t.title), el("span", "st-story-sub", t.sub),
        el("span", "st-story-go", full(t) ? "다시 보기 · " + n + "화 모두 완료" : (begun(t) ? "이어서 하기 · " : "시작하기 · ") + (t.eps.findIndex((e) => e[0] === s.id) + 1) + "화"), bar);
      reel.appendChild(c);
    });
    st.appendChild(reel);

    /* 문장 복습 */
    const pool = reviewPool();
    if (pool.length) {
      const b = btn(null, "st-review", () => startReview(pool));
      add(b, add(el("span", "st-review-top"), el("b", null, "문장 복습"), el("em", null, pool.length + "문장"), el("span", null, "복습하기 ›")), el("strong", null, pool[0].ko), el("small", null, pool[0].from));
      st.appendChild(b);
    } else st.appendChild(add(el("div", "st-review empty"), add(el("span", "st-review-top"), el("b", null, "문장 복습")), el("small", null, "한 화를 끝내면 그 화에서 쓴 문장이 여기에 모여요.")));

    /* 최근에 한 화 */
    const recent = DATA.scenes.filter((s) => sceneRec(s.id).t).sort((a, b) => sceneRec(b.id).t - sceneRec(a.id).t).slice(0, 5);
    if (recent.length) {
      const d = add(el("details", "st-settings"), el("summary", null, "최근에 한 에피소드"));
      recent.forEach((s) => d.appendChild(btn(s.icon + " " + s.title + " · " + ago(sceneRec(s.id)), "wide-btn st-full", () => sceneIntro(s))));
      st.appendChild(d);
    }

    /* 주제별 이야기 */
    Array.from(new Set(DATA.stories.map((t) => t.theme))).forEach((th) => {
      const list = DATA.stories.filter((t) => t.theme === th);
      st.appendChild(el("h2", "sec-title st-theme", th + " · " + list.reduce((n, t) => n + t.eps.length, 0) + "화"));
      list.forEach((t) => st.appendChild(add(btn(null, "st-line", () => openStory(t)), el("span", "st-line-pic " + t.id, t.icon), add(el("span", "st-line-body"), el("b", null, t.title), el("small", null, t.sub)), el("em", null, doneOf(t) + " / " + t.eps.length))));
    });
  }
  const picture = (s, mood) => { const p = s.pic.split(" "); return window.STUDYART ? window.STUDYART.scene(p[0], p[1], mood || p[2]) : ""; };
  function levelBtn(st, redraw) {
    st.querySelector(".wk-drill-head").appendChild(btn("난이도 · " + level(), "st-level", () => sheet("난이도", (body) => levelRows(body, redraw))));
  }
  function levelRows(body, after) {
    body.appendChild(el("p", "st-set-label", "난이도"));
    Object.keys(LEVELS).forEach((k) => body.appendChild(btn(LEVELS[k][0] + " · " + LEVELS[k][1], "wide-btn st-full" + (k === level() ? " accent" : ""), () => { db.set.level = k; save(); closeSheet(); after(); })));
  }

  /* 별과 등급: 말한 문장마다 별 1~3개, 한 화의 별을 모아 등급 */
  const MARKS = [["A", 0.85], ["B", 0.6], ["C", 0]];
  const markOf = (got, max) => MARKS.find((m) => got / max >= m[1])[0];
  const need = (max, k) => Math.ceil(max * MARKS[k][1] - 1e-9);
  const starLine = (n, cls) => { const r = el("span", "rp-stars " + (cls || "")); r.setAttribute("aria-label", "별 3개 중 " + n + "개"); for (let k = 0; k < 3; k++) r.appendChild(el("i", k < n ? "on" : "", "★")); return r; };
  function badge(m) { const b = el("span", "rp-badge " + (m || "none"), m || ""); if (m) b.setAttribute("aria-label", "등급 " + m); return b; }
  function starRule(max) {
    const box = el("div", "rp-rule");
    [[3, "힌트 없이 한 번에 말했어요"], [2, "힌트를 봤거나 두 번째에 말했어요"], [1, "정답을 본 뒤, 또는 세 번째부터예요"]].forEach((r) => box.appendChild(add(el("p"), starLine(r[0]), el("span", null, r[1]))));
    box.appendChild(el("p", "rp-rule-g", "한 화의 별 " + max + "개 중 " + need(max, 0) + "개부터 A, " + need(max, 1) + "개부터 B, 그 아래는 C"));
    return box;
  }

  /* 화 목록: 앞 화를 끝내면 다음 화가 열린다 */
  function openStory(t) {
    const st = stage(t.icon + " " + t.title, t.theme + " · " + doneOf(t) + " / " + t.eps.length + "화 완료", openScenes);
    levelBtn(st, () => openStory(t));
    const list = el("ol", "rp-list " + t.id);
    const cur = t.eps.findIndex((e) => !sceneRec(e[0]).done);
    t.eps.forEach((e, k) => {
      const s = sceneOf(e[0]), rec = sceneRec(s.id), max = s.t.length * 3;
      const open = db.set.open || !k || rec.done || rec.at || sceneRec(t.eps[k - 1][0]).done;
      const li = el("li", "rp-ep " + (rec.done ? "done" : k === cur ? "now" : open ? "open" : "lock"));
      li.appendChild(el("span", "rp-dot", rec.done ? "✓" : open ? "▶" : "🔒"));
      const head = add(btn(null, "rp-ep-head", () => { if (!open) toast(k + "화를 끝내면 열려요."); else if (k === cur) startScene(s, rec.at || 0); else sceneIntro(s); }),
        add(el("span", "rp-ep-text"), el("small", null, (k + 1) + "화"), el("b", null, s.title), rec.done && rec.st == null ? el("small", null, "다시 하면 등급이 생겨요") : null),
        rec.done || k === cur ? badge(rec.st == null ? "" : markOf(rec.st, max)) : null);
      if (!open) head.setAttribute("aria-label", (k + 1) + "화 " + s.title + ", 잠김");
      const box = add(el("div", "rp-ep-box"), head);
      if (k === cur) {
        add(box, el("p", "rp-ep-lead", e[1]), btn(rec.at ? "▶ 이어서 하기 (" + (rec.at + 1) + "번째 말부터)" : "▶ 학습 시작", "wide-btn accent", () => startScene(s, rec.at || 0)),
          add(el("div", "rp-ep-more"), btn("표현 먼저 보기", "sq-link", () => sceneIntro(s)), btn("✨ AI와 자유롭게", "sq-link", () => startTalk(s))));
      }
      li.appendChild(box);
      list.appendChild(li);
    });
    st.appendChild(list);
    st.appendChild(add(el("div", "wk-card2"), el("p", "wk-kicker", "별과 등급"), starRule(sceneOf(t.eps[0][0]).t.length * 3)));
    st.appendChild(btn(db.set.open ? "🔒 차례대로 열리게 하기" : "🔓 차례와 상관없이 모두 열기", "text-btn", () => { db.set.open = !db.set.open; save(); openStory(t); }));
    const now = list.querySelector(".now");
    if (now && cur > 2) setTimeout(() => { if (now.isConnected) now.scrollIntoView({ block: "center" }); }, 60);
  }

  function reviewPool() {
    const d = dayNum(), out = [];
    DATA.scenes.forEach((s) => { if (sceneRec(s.id).done) s.t.forEach((t, i) => { const r = db.srs["r:" + s.id + ":" + i]; out.push({ id: "r:" + s.id + ":" + i, en: t[3], ko: t[2], from: s.icon + " " + s.title, k: (r ? r.d : d) + Math.random() * 0.5 }); }); });
    return out.sort((a, b) => a.k - b.k).slice(0, 5);
  }
  function startReview(items) { recallLoop({ title: "문장 복습", items: items, score: {}, review: true, recall: { items: items, i: 0, good: 0 } }); }

  /* 한 화 미리 보기: 표현, 다시 하기, 대화 스크립트, AI 자유 대화 */
  function sceneIntro(s) {
    const p = place(s.id), rec = sceneRec(s.id), at = rec.at || 0;
    const back = () => (p ? openStory(p.story) : openScenes());
    const st = stage(s.title, p ? p.story.title + " · " + (p.k + 1) + "화" : s.me, back);
    add(st, add(el("div", "st-lead " + (p ? p.story.id : "")), el("p", null, p ? p.lead : ""), el("small", null, "내 목표: " + s.me)));
    add(st, add(el("div", "wk-acts big st-col"),
      btn(at ? "▶ 이어서 하기 (" + (at + 1) + "번째 말부터)" : rec.done ? "▶ 다시 하기" : "▶ 학습 시작", "wide-btn accent", () => startScene(s, at)),
      at ? btn("처음부터", "wide-btn", () => startScene(s, 0)) : null,
      btn("✨ AI와 자유롭게 대화하기", "wide-btn", () => startTalk(s))));
    const card = add(el("div", "wk-card2"), el("p", "wk-kicker", "이번 화에서 쓸 표현"));
    s.t.forEach((t) => {
      const e = cut(t[3]).ans;
      card.appendChild(add(el("div", "st-expr"), add(el("div"), el("b", null, e), el("span", null, t[4])), sayBtn(e, "듣기", 1, "wk-spk-btn inline")));
    });
    st.appendChild(card);
    if (rec.done) st.appendChild(script(s, []));
  }
  /* 대화 스크립트: 두 사람의 말을 영어와 한국어로 함께 */
  function script(s, said) {
    const box = add(el("div", "wk-card2 rp-script"), el("p", "rp-script-t", "대화 스크립트"));
    const line = (who, en, ko, mine) => box.appendChild(add(btn(null, "rp-line " + who, () => say(en)), el("b", null, plain(en)), el("span", null, ko), mine ? el("small", null, "내가 한 말: " + mine) : null));
    s.t.forEach((t, i) => {
      if (t[0]) line("you", t[0], t[1]);
      const v = said[i];
      line("me", t[3], t[2], v && norm(v) !== norm(plain(t[3])) ? v : "");
    });
    line("you", s.end[0], s.end[1]);
    box.appendChild(el("p", "wk-hintline", "말풍선을 누르면 소리로 들려요."));
    return box;
  }

  /* mode: B1은 뜻까지 열어 두고, C1은 글을 가려 소리로만 */
  function bubble(box, who, en, ko, mode) {
    const b = el("div", "st-b " + who);
    const t = el("p", "st-b-en", en);
    b.appendChild(t);
    if (who === "you" && mode === "C1") {
      t.classList.add("hidden");
      const open = btn("👂 글 보기", "st-b-veil", () => { t.classList.remove("hidden"); open.remove(); });
      b.appendChild(open);
    }
    if (who === "you") {
      const k = el("p", "st-b-ko" + (mode === "B1" ? "" : " hidden"), ko || "");
      const acts = add(el("div", "st-b-acts"), sayBtn(en, "듣기", 1, "wk-spk-btn inline"));
      if (ko) acts.appendChild(btn("뜻", "wk-spk-btn inline", () => k.classList.toggle("hidden")));
      add(b, k, acts);
    }
    box.appendChild(b);
    return b;
  }

  /* 답 쓰는 칸: 말하면 글이 되고, 손으로 고치면 그 글이 그대로 남는다 */
  function composer(label, onsend) {
    const wrap = el("div", "st-compose");
    const ta = textInput("textarea", label);
    ta.rows = 2;
    ta.id = "stSay";
    ta.placeholder = canHear() ? "말하거나 직접 쓰세요" : "영어로 써 주세요";
    const row = el("div", "wk-acts");
    let mic = null;
    if (canHear()) {
      let base = "";
      mic = micBtn("말하기", {
        cls: "wide-btn", again: "이어서 말하기", long: true,
        before: () => { base = ta.value.trim(); },
        ontext: (t) => { ta.value = (base + " " + t).trim(); },
        ondone: (t) => { if (t) ta.value = (base + " " + t).trim(); }
      });
      ta.addEventListener("input", () => mic.cancel()); /* 고치기 시작하면 듣기를 끝낸다 */
      row.appendChild(mic);
    }
    const send = btn("보내기", "wide-btn accent", () => {
      const v = ta.value.trim();
      if (!v) { toast("먼저 말하거나 써 주세요."); return; }
      if (mic) mic.cancel();
      onsend(v);
    });
    row.appendChild(send);
    add(wrap, ta, row);
    wrap.area = ta;
    wrap.lock = (on) => { ta.disabled = on; send.disabled = on; if (mic) mic.disabled = on; };
    return wrap;
  }

  /* 3-1. 이야기 대화: 상대 말을 듣고, 카드의 한국어를 영어로 말하면 상대가 이어서 답한다 */
  function startScene(s, from) {
    quiet();
    V.token += 1;
    V.screen = "stage";
    const me = V.token, p = place(s.id), n = s.t.length, rec0 = sceneRec(s.id);
    const S = { i: Math.min(from || 0, n), st: from ? (rec0.p || []).slice(0, from) : [], said: from ? (rec0.q || []).slice(0, from) : [] };
    const st = $("studyStage");
    st.innerHTML = "";
    st.className = "weak-stage rp";
    $("studyMenu").classList.add("hidden");
    document.body.classList.add("drilling", "quizzing");
    const leave = () => { setResume(null); if (p) openStory(p.story); else openScenes(); };
    const gear = (body) => { levelRows(body, () => toast("다음 말부터 바뀌어요.")); add(body, el("p", "st-set-label", "별과 등급"), starRule(n * 3)); };
    const head = barHead({ back: leave, total: n, done: S.i, title: s.title, gear: gear });
    const scene = el("div", "rp-scene"), art = el("div", "rp-art"), cap = el("p", "rp-cap"), talkBox = el("div", "rp-say"), card = el("div", "rp-card");
    talkBox.setAttribute("aria-live", "polite");
    add(scene, art, head.node, cap, talkBox);
    add(st, scene, card);
    let mood = "", mouth = null;
    face();
    if (p && !S.i) cap.textContent = p.lead; else cap.classList.add("hidden");
    window.scrollTo(0, 0);
    turn();

    function face(m) { m = m || s.pic.split(" ")[2]; if (m !== mood) { mood = m; art.innerHTML = picture(s, m); } }
    function speak(en) {
      clearTimeout(mouth);
      const stop = () => art.classList.remove("talking");
      say(en, { onend: stop });
      art.classList.add("talking");
      mouth = setTimeout(stop, 900 + en.length * 75); /* 끝났다는 신호가 안 오는 기기 대비 */
    }
    function partner(en, ko) {
      talkBox.innerHTML = "";
      if (!en) return;
      const lv = level();
      const b = add(el("div", "rp-bubble"), el("p", "rp-en" + (lv === "C1" ? " hidden" : ""), en), el("p", "rp-ko" + (lv === "B1" ? "" : " hidden"), ko));
      const acts = add(el("div", "rp-bubble-acts"), btn("🔊 다시 듣기", "rp-mini", () => speak(en)));
      if (lv === "C1") { const o = btn("글 보기", "rp-mini", () => { b.querySelector(".rp-en").classList.remove("hidden"); o.remove(); }); acts.appendChild(o); }
      if (lv !== "B1") acts.appendChild(btn("뜻", "rp-mini", () => b.querySelector(".rp-ko").classList.toggle("hidden")));
      add(b, acts);
      talkBox.appendChild(b);
      speak(en);
    }

    function turn() {
      if (V.token !== me) return;
      head.set(S.i);
      if (S.i >= n) { end(); return; }
      db.scenes[s.id] = Object.assign(sceneRec(s.id), { at: S.i, p: S.st.slice(), q: S.said.slice(), t: dayNum() });
      save();
      setResume({ id: s.id, i: S.i });
      const t = s.t[S.i], ans = plain(t[3]), toks = ans.split(/\s+/), key = cut(t[3]).ans, keys = (t[5] || []).concat([key]);
      partner(t[0], t[1]);
      let tries = 0, hinted = false, shown = false, done = false;
      const worth = () => (shown || tries > 1 ? 1 : hinted || tries ? 2 : 3);
      draw();

      function draw() {
        const voice = canHear() && db.set.voice.r !== false;
        card.innerHTML = "";
        card.className = "rp-card";
        st.classList.toggle("keys", !voice);
        const stars = el("div", "rp-star-slot");
        const paint = () => { stars.innerHTML = ""; stars.appendChild(starLine(worth(), "wait")); };
        const body = el("div", "rp-body"), help = el("p", "rp-help"), heard = el("p", "rp-heard"), note = el("p", "sq-note"), extra = el("div", "sq-links");
        note.setAttribute("role", "status");
        const tell = (m, cls) => { note.textContent = m; note.className = "sq-note " + (cls || ""); };
        add(body, el("p", "sq-ko", t[2]), help, heard);
        const showHelp = () => {
          help.innerHTML = "";
          if (shown) help.appendChild(rich("span", "sq-en", t[3]));
          else if (hinted || level() === "B1") add(help, el("b", null, key), document.createTextNode(" · " + t[4]));
          hintB.querySelector("b").textContent = shown ? "정답 듣기" : hinted || level() === "B1" ? "정답 보기" : "힌트 보기";
          if (shown && !extra.querySelector(".rp-skip")) extra.appendChild(btn("이 문장 넘어가기", "sq-link rp-skip", () => finish("", 0)));
          paint();
        };
        const hintB = toolBtn("💡", "힌트 보기", () => {
          if (shown) { say(ans, { rate: 0.85 }); return; }
          if (hinted || level() === "B1") { shown = true; tell("듣고 그대로 따라 말해 보세요. 별 1개를 받아요.", "hint"); say(ans); } else { hinted = true; tell(""); }
          showHelp();
        });
        let mid, swap;
        if (voice) {
          mid = bigMic({
            label: "영어로 말하기",
            ontext: (x) => { heard.textContent = x; },
            ondone: (x, err, alts) => { if (x) judge([x].concat(alts)); else if (err && err !== "no-speech") { db.set.voice.r = false; draw(); } }
          });
          swap = toolBtn("⌨️", "키보드 모드", () => { killEar(); db.set.voice.r = false; save(); draw(); });
        } else {
          const ta = textInput("textarea", "영어로 쓰기");
          ta.rows = 2;
          ta.id = "stSay";
          ta.placeholder = "영어로 써 보세요";
          ta.enterKeyHint = "send";
          const send = () => { if (!norm(ta.value)) { tell("영어로 한 문장을 써 보세요.", "warn"); return; } judge([ta.value.trim()]); };
          ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); send(); } });
          body.appendChild(ta);
          mid = btn("보내기", "wide-btn accent sq-ok", send);
          swap = canHear() ? toolBtn("🎤", "음성 모드", () => { db.set.voice.r = true; save(); draw(); }) : el("span", "sq-tool");
        }
        add(card, stars, body, note, add(el("div", "sq-dock" + (voice ? " voice" : " near")), hintB, mid, swap), extra);
        showHelp();

        function judge(list) {
          if (done) return;
          const all = list.map((v) => {
            const near = align(toks, v).score, hit = keys.some((k) => hasPhrase(v, k));
            const whole = words(v).length * 2 >= words(ans).length; /* 표현만 던지지 않고 문장으로 */
            return { v: v, near: near, hit: hit, ok: (hit && whole) || near >= 75 };
          });
          const best = all.reduce((a, b) => (b.ok > a.ok || (b.ok === a.ok && b.near > a.near) ? b : a));
          const w = worth();
          if (best.ok) { finish(best.v, w, best.near); return; }
          tries += 1;
          heard.textContent = voice ? best.v : "";
          tell(best.hit ? "표현은 맞아요. 문장을 끝까지 말해 보세요." : tries > 1 ? "아직이에요. 왼쪽 도움을 눌러 봐도 좋아요." : "조금 달라요. 한 번 더 말해 보세요.", "warn");
          paint();
          extra.querySelectorAll(".rp-ai").forEach((x) => x.remove());
          if (AI.ready() && !best.hit) {
            const q = btn("✨ 이렇게 말해도 되는지 AI에게 묻기", "sq-link rp-ai", async () => {
              q.disabled = true;
              q.textContent = "확인하는 중…";
              try {
                const r = await AI.ask('Role-play: ' + s.title + '. Partner said: "' + (t[0] || "(nothing yet)") + '". The learner must say in English: "' + t[2] + '". Learner said: ' + JSON.stringify(best.v) + "\nIs it natural and does it carry the same meaning here? Other wordings are fine. " + 'Raw JSON only: {"ok":true/false,"why":"Korean, one short sentence"}');
                if (V.token !== me || done || !q.isConnected) return;
                if (r.ok) { finish(best.v, w, 0); return; }
                q.remove();
                tell(String(r.why || "뜻이 조금 달라요."), "warn");
              } catch (e) { if (q.isConnected) { q.disabled = false; q.textContent = "✨ AI에게 다시 묻기"; tell("AI 답을 받지 못했어요: " + e.message, "warn"); } }
            });
            extra.appendChild(q);
          }
          see(card);
        }
      }
      function finish(v, got, near) {
        if (done) return;
        done = true;
        killEar();
        S.st[S.i] = got;
        S.said[S.i] = v;
        face(got > 1 ? "happy" : "");
        card.innerHTML = "";
        card.className = "rp-card ok";
        const exact = v && near >= 90;
        let go = false;
        const next = () => { if (go || V.token !== me) return; go = true; S.i += 1; cap.classList.add("hidden"); face(); turn(); };
        add(card, add(el("div", "rp-star-slot"), starLine(got, "pop")),
          add(el("div", "rp-body"), el("p", "sq-ko", t[2]), v ? el("p", "rp-mine", "✓ " + v) : null,
            exact ? null : add(el("div", "rp-model"), el("small", null, v ? "이렇게도 말해요" : "이렇게 말해요"), rich("p", "sq-en", t[3]), sayBtn(ans, "듣기", 1, "wk-spk-btn inline"))),
          btn("이어서 →", "wide-btn accent wk-next", next));
        see(card);
        if (exact) setTimeout(next, 1500); /* 그대로 말했으면 상대가 바로 이어서 답한다 */
      }
    }

    function end() {
      setResume(null);
      partner(s.end[0], s.end[1]);
      face("happy");
      const got = S.st.reduce((a, b) => a + (b || 0), 0);
      const r = sceneRec(s.id);
      r.at = 0;
      delete r.p; delete r.q;
      r.t = dayNum();
      r.done += 1;
      r.best = Math.max(r.best || 0, S.st.filter((x) => x > 1).length);
      const first = r.st == null, up = first || got > r.st;
      r.st = first ? got : Math.max(r.st, got);
      db.scenes[s.id] = r;
      s.t.forEach((_, i) => enroll("r:" + s.id + ":" + i));
      bump("r");
      st.classList.remove("keys");
      card.innerHTML = "";
      card.className = "rp-card ok";
      add(card, add(el("div", "rp-body"), el("p", "sq-ko", "대화를 마쳤어요 🎉"), el("p", "wk-sum-sub", "상대의 마지막 말을 듣고 결과를 확인해 보세요.")), btn("결과 보기 →", "wide-btn accent wk-next", () => result(got, !first && up)));
    }
    function result(got, better) {
      const max = n * 3, m = markOf(got, max), d = stage(s.title, p ? p.story.title + " · " + (p.k + 1) + "화 결과" : "결과", leave);
      add(d, add(el("div", "wk-summary rp-result"), badge(m), el("p", "wk-sum-title", "별 " + got + " / " + max), better ? el("p", "wk-sum-sub", "지난 기록보다 좋아졌어요!") : null, el("p", "wk-sum-sub", "이 문장들은 내일부터 단어 외우기에 나와요."), starRule(max)),
        script(s, S.said),
        add(el("div", "wk-acts big st-col"), btn("✨ 같은 상황으로 AI와 대화하기", "wide-btn", () => startTalk(s)), btn("처음부터 다시", "wide-btn", () => startScene(s, 0))),
        add(el("div", "rp-confirm"), btn("확인", "wide-btn accent", leave)));
    }
  }

  /* 3-2. AI와 자유 대화: 횟수 제한 없이, AI가 먼저 묻고 이끈다 */
  function talkPrompt(s, log) {
    const mine = log.filter((m) => m.who === "me"), last = mine.length ? mine[mine.length - 1].en : "";
    const exprs = s.t.map((t) => cut(t[3]).ans);
    return [
      "You are role-playing with a Korean learner of English (upper-intermediate, aiming for advanced).",
      "Your role: " + s.role + ". Situation: " + s.title + ". The learner's goal (Korean): " + s.me + ".",
      "Useful expressions the learner is practicing: " + exprs.join(" | "),
      "Conversation so far:",
      log.slice(-30).map((m) => (m.who === "me" ? "Learner: " : "You: ") + m.en).join("\n") || "(not started)",
      "",
      "Rules:",
      "1. Stay in character. " + (last ? "React directly to the learner's last line." : "Open the scene naturally."),
      "2. YOU lead. Every reply is 2-3 natural spoken sentences and ends with one specific question or a new development (a complication, a detail, a counter-offer) so the talk keeps going. Never repeat an earlier question.",
      "3. Do not wrap up or say goodbye unless the learner does. When the original goal is settled, move to a closely related topic.",
      "4. Create chances for the learner to use the expressions, but never tell them to.",
      words(last).length <= 3 && last ? "5. The learner gave a very short answer: make the next question easier by offering two choices." : "5. Keep the talk moving forward.",
      LEVELS[level()][2],
      "6. fix: only if the learner's last line has a real grammar or word error, or could sound rude in this situation. Give the corrected full sentence and one short Korean reason. tone=true when the problem is that it sounds rude or blunt. If it is natural, fix is null. Do not over-correct.",
      'Reply with raw JSON only: {"reply":"...","replyKo":"Korean translation","fix":null or {"after":"...","why":"Korean, one short sentence","tone":false}}'
    ].join("\n");
  }
  function startTalk(s, old) {
    const st = stage("✨ " + s.title, "AI와 자유 대화", () => { if (L.some((m) => m.who === "me")) finishTalk(); else { setResume(null); sceneIntro(s); } });
    const L = Array.isArray(old) ? old : [];
    if (!AI.ready()) { st.appendChild(aiConnect(() => startTalk(s, L))); st.appendChild(btn("이야기 대화로 연습하기", "wide-btn st-full", () => startScene(s, 0))); return; }
    const me = V.token;
    const goal = el("div", "st-chips");
    s.t.forEach((t) => { const c = el("span", "st-chip", cut(t[3]).ans); c.keys = t[5].concat([cut(t[3]).ans]); goal.appendChild(c); });
    const log = el("div", "st-log"), foot = el("div");
    add(st, el("p", "wk-hintline", "내 역할: " + s.me + ". 아래 표현을 쓰면 색이 바뀌어요."), goal, log, foot);
    const c = composer("내 대답", (v) => {
      L.push({ who: "me", en: v });
      draw(L[L.length - 1]);
      c.area.value = "";
      ask();
    });
    const endBtn = btn("대화 마치고 정리 보기", "text-btn", finishTalk);
    add(foot, c, endBtn);
    L.forEach(draw);
    if (!L.length || L[L.length - 1].who === "me") ask();

    function paint() {
      const all = L.filter((m) => m.who === "me").map((m) => m.en).join(" . ");
      Array.from(goal.children).forEach((x) => x.classList.toggle("on", x.keys.some((k) => hasPhrase(all, k))));
      st.sub.textContent = "내가 말한 횟수 " + L.filter((m) => m.who === "me").length + " · 원할 때까지 계속";
    }
    function drawFix(m) {
      if (!m.fix || !m.box) return;
      const f = add(el("div", "st-fix" + (m.fix.tone ? " tone" : "")), el("p", "st-fix-a", (m.fix.tone ? "🙏 더 부드럽게: " : "✏️ ") + m.fix.after), el("p", "st-fix-w", m.fix.why || ""));
      m.box.appendChild(f);
    }
    function draw(m) {
      const b = bubble(log, m.who, m.en, m.ko, level());
      if (m.who === "me") { Object.defineProperty(m, "box", { value: b, configurable: true, enumerable: false }); drawFix(m); }
      paint();
      return b;
    }
    async function ask() {
      c.lock(true);
      const wait = el("p", "st-wait", "상대가 생각하는 중…");
      log.appendChild(wait);
      see(foot);
      setResume({ id: s.id, ai: true, log: L });
      try {
        const r = await AI.ask(talkPrompt(s, L));
        if (V.token !== me) return;
        if (!r || !r.reply) throw new Error("빈 응답이 왔어요");
        wait.remove();
        const last = L[L.length - 1];
        if (last && last.who === "me" && r.fix && r.fix.after && norm(r.fix.after) !== norm(last.en)) {
          last.fix = { after: String(r.fix.after), why: String(r.fix.why || ""), tone: !!r.fix.tone };
          drawFix(last);
        }
        const m = { who: "you", en: String(r.reply), ko: String(r.replyKo || "") };
        L.push(m);
        draw(m);
        setResume({ id: s.id, ai: true, log: L });
        say(m.en);
        c.lock(false);
      } catch (e) {
        if (V.token !== me) return;
        wait.textContent = "AI 답을 받지 못했어요: " + e.message + ". 쓴 말은 그대로 있어요.";
        const again = btn("↻ 다시 받기", "wk-spk-btn inline", () => { wait.remove(); ask(); });
        wait.appendChild(document.createTextNode(" "));
        wait.appendChild(again);
      }
      see(foot);
    }
    async function finishTalk() {
      const mine = L.filter((m) => m.who === "me");
      if (!mine.length) { setResume(null); sceneIntro(s); return; }
      const used = Array.from(goal.children).filter((x) => x.classList.contains("on")).length;
      const d = stage("✨ " + s.title, "대화 정리", openScenes), tk = V.token;
      setResume(null);
      const r = sceneRec(s.id);
      r.at = 0;
      r.t = dayNum();
      r.done += 1;
      r.best = Math.max(r.best || 0, used);
      db.scenes[s.id] = r;
      s.t.forEach((_, i) => enroll("r:" + s.id + ":" + i));
      bump("r");
      const w = add(el("div", "wk-summary"), el("p", "wk-sum-title", mine.length + "번 말했고, 표현 " + used + "개를 썼어요"));
      d.appendChild(w);
      const fixes = mine.filter((m) => m.fix);
      const body = add(el("div", "wk-card2"), el("p", "wk-kicker", "✏️ 고치면 좋은 말"));
      fixes.forEach((m) => body.appendChild(add(el("div", "st-fixrow"), el("p", "wk-corr-before", "× " + m.en), el("p", "wk-corr-after", "✓ " + m.fix.after), el("p", "wk-corr-reason", m.fix.why), sayBtn(m.fix.after, "듣기", 1, "wk-spk-btn inline"))));
      if (!fixes.length) body.appendChild(el("p", "wk-ko", "대화하면서 바로 고친 말은 없었어요."));
      const tip = el("div", "wk-point");
      tip.appendChild(el("p", "wk-point-label", "한 단계 위 표현을 찾는 중…"));
      add(d, body, tip, add(el("div", "wk-acts big st-col"), btn("문장 만들기로 →", "wide-btn accent", openGrammar), btn("이야기 고르기", "wide-btn", openScenes), btn("매일 학습으로", "wide-btn", renderMenu)));
      try {
        const x = await AI.ask(["A Korean learner (upper-intermediate) said these lines in a role-play (" + s.title + "):", mine.slice(-20).map((m) => "- " + m.en).join("\n"),
          "Pick the 2 lines that would gain most from a more natural, advanced phrasing. Keep the meaning. Write Korean notes, short.",
          'Raw JSON only: {"praise":"Korean, one specific sentence","up":[{"from":"...","to":"...","why":"Korean"}]}'].join("\n"));
        if (V.token !== tk) return;
        tip.innerHTML = "";
        if (x.praise) tip.appendChild(el("p", "wk-point-label", "👏 " + x.praise));
        (Array.isArray(x.up) ? x.up : []).slice(0, 3).forEach((u) => { if (u && u.to) add(tip, add(el("div", "st-fixrow"), el("p", "wk-corr-reason", String(u.from || "")), el("p", "wk-corr-after", "⬆ " + u.to), el("p", "wk-corr-reason", String(u.why || "")), sayBtn(String(u.to), "듣기", 1, "wk-spk-btn inline"))); });
      } catch (e) { if (V.token === tk) tip.textContent = "추가 정리는 받지 못했어요: " + e.message; }
    }
  }

  /* ================= 4. 문법 문장 만들기 ================= */
  const GRAM_N = 12;
  const gramKey = (g, i) => g.id + ":" + i;
  const gramAnswers = (it) => [it.a.split("|").join(" ")].concat(it.alt || []);
  const gramText = (it) => { const s = it.a.split("|").join(" "); return /[.!?]$/.test(s) ? s : s + (/^(do|did|could|would|have|where)\b/i.test(s) ? "?" : "."); };
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* 첫 단어가 대문자로 드러나지 않게, 문장부호 없이 낱말 카드로 나눈다 */
  function gramTiles(it) {
    const low = (w) => (/^I($|')/.test(w) ? w : w.charAt(0).toLowerCase() + w.slice(1));
    let start = true;
    const mine = it.a.split("|").join(" ").split(/\s+/).map((w) => { const c = w.replace(/[.,!?]/g, ""); const o = start ? low(c) : c; start = /[.!?]$/.test(w); return o; });
    const have = mine.map(norm);
    const trap = (it.w || []).concat((it.x || []).join(" ").split(/\s+/).map((w) => w.replace(/[.,!?]/g, "")).filter((w) => w && have.indexOf(norm(w)) < 0).map(low));
    return mine.concat(trap.filter((w, i, a) => a.indexOf(w) === i)).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())).map((t, i) => ({ t: t, i: i }));
  }
  function gramQueue(only) {
    const d = dayNum(), all = [];
    DATA.grammar.forEach((g) => g.items.forEach((it, i) => all.push({ g: g, it: it, k: gramKey(g, i) })));
    if (only) return shuffle(all.filter((q) => q.g === only));
    const due = all.filter((q) => db.gram[q.k] && db.gram[q.k].d <= d).sort((a, b) => db.gram[a.k].d - db.gram[b.k].d).slice(0, GRAM_N - 4);
    const fresh = all.filter((q) => !db.gram[q.k]).slice(0, GRAM_N - due.length);
    const rest = all.filter((q) => db.gram[q.k] && db.gram[q.k].d > d).sort((a, b) => db.gram[a.k].d - db.gram[b.k].d).slice(0, GRAM_N - due.length - fresh.length);
    const q = [], a = shuffle(due.concat(rest)), b = fresh; /* 새 문장은 같은 문법끼리 이어서, 사이사이에 복습 */
    while (a.length || b.length) { q.push.apply(q, b.splice(0, 2)); q.push.apply(q, a.splice(0, 1)); }
    return q;
  }
  function openGrammar() { gramLoop({ q: gramQueue(), i: 0, good: 0, met: [] }); }
  function gramGear(body) {
    const box = add(el("div"), el("p", "st-set-label", "문법 골라서 연습"));
    DATA.grammar.forEach((g) => {
      const n = g.items.filter((_, i) => db.gram[gramKey(g, i)]).length;
      box.appendChild(btn(g.title + " · " + n + "/4", "wide-btn st-full", () => gramLoop({ q: gramQueue(g), i: 0, good: 0, met: [] })));
    });
    if (db.mine.length) {
      const d = add(el("details", "st-settings"), el("summary", null, "✍️ 내가 만든 문장 " + db.mine.length));
      db.mine.slice(0, 40).forEach((m) => d.appendChild(add(el("div", "st-miss"), el("b", null, m.en), el("span", null, m.g), sayBtn(m.en, "듣기", 1, "wk-spk-btn inline"))));
      box.appendChild(d);
    }
    body.appendChild(box);
  }

  /* 카드를 손가락이나 마우스로 끌어 옮기기. 8px 넘게 움직여야 끌기로 보고, 그보다 짧으면 평소처럼 누르기다.
     끄는 동안 원래 카드는 화면에서 떼지 않는다(떼면 휴대폰에서 손가락 신호가 끊긴다): 자리만 비우고, 떠다니는 사본과 빈자리를 보여 준다. */
  function cardDrag(host, line, drop) {
    let D = null, quietUntil = 0;
    const mute = (e) => { if (Date.now() < quietUntil) { e.stopImmediatePropagation(); e.preventDefault(); } }; /* 끌어 놓은 뒤 따라오는 누르기는 무시 */
    host.addEventListener("click", mute, true);
    const rect = (n) => n.getBoundingClientRect();
    function lift() {
      const b = rect(D.node);
      D.on = true;
      D.dx = D.x - b.left;
      D.dy = D.y - b.top;
      D.w = b.width;
      D.h = b.height;
      D.ghost = el("span", "sq-ghost", D.node.textContent);
      D.gap = el("span", "sq-gap");
      [D.ghost, D.gap].forEach((n) => { n.style.width = b.width + "px"; n.style.height = b.height + "px"; n.setAttribute("aria-hidden", "true"); });
      host.appendChild(D.ghost);
      if (D.inLine) line.insertBefore(D.gap, D.node);
      D.node.classList.add("lifted");
      line.classList.add("dragging");
    }
    function move(e) {
      if (!D || e.pointerId !== D.id) return;
      if (!host.isConnected || !D.node.isConnected) { stop(); return; }
      if (!D.on) { if (Math.hypot(e.clientX - D.x, e.clientY - D.y) < 8) return; lift(); }
      if (e.cancelable) e.preventDefault();
      const left = e.clientX - D.dx, top = e.clientY - D.dy, cx = left + D.w / 2, cy = top + D.h / 2, box = rect(line);
      D.ghost.style.transform = "translate(" + left + "px," + top + "px)";
      D.to = -1;
      if (cy > box.top - 46 && cy < box.bottom + 22) {
        const rest = Array.from(line.querySelectorAll(".slot")).filter((n) => n !== D.node);
        const at = rest.findIndex((n) => { const b = rect(n); return cy < b.top - 3 || (cy <= b.bottom + 4 && cx < b.left + b.width / 2); });
        D.to = at < 0 ? rest.length : at;
        const before = rest[D.to] || null;
        if (D.gap.parentNode !== line || D.gap.nextElementSibling !== before) line.insertBefore(D.gap, before);
      } else if (D.gap.parentNode) D.gap.remove();
      line.classList.toggle("over", D.to >= 0);
      D.ghost.classList.toggle("out", D.to < 0);
    }
    function stop() {
      const d = D;
      D = null;
      ["pointermove", "pointerup", "pointercancel"].forEach((t, i) => window.removeEventListener(t, [move, up, cancel][i]));
      if (!d || !d.on) return null;
      d.ghost.remove();
      d.gap.remove();
      d.node.classList.remove("lifted");
      line.classList.remove("dragging", "over");
      quietUntil = Date.now() + 80;
      return d;
    }
    function up(e) { if (!D || e.pointerId !== D.id) return; const d = stop(); if (d && host.isConnected) drop(d.card, d.to, d.inLine); }
    function cancel(e) { if (D && e.pointerId === D.id) stop(); } /* 전화가 오거나 해서 끊기면 제자리로 */
    return function (node, card, inLine) {
      node.classList.add("sq-drag");
      node.addEventListener("click", mute, true);
      node.addEventListener("pointerdown", (e) => {
        if (D || e.button > 0 || e.isPrimary === false || node.disabled) return;
        D = { node: node, card: card, inLine: inLine, id: e.pointerId, x: e.clientX, y: e.clientY, to: -1, on: false };
        window.addEventListener("pointermove", move, { passive: false });
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", cancel);
      });
      node.addEventListener("touchmove", (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false }); /* touch-action을 모르는 브라우저 대비 */
      node.addEventListener("contextmenu", (e) => e.preventDefault()); /* 길게 눌러도 메뉴가 뜨지 않게 */
      return node;
    };
  }

  function gramLoop(G) {
    if (G.i >= G.q.length) { gramDone(G); return; }
    const q = G.q[G.i], it = q.it, g = q.g, rec = db.gram[q.k];
    const firstOf = G.met.indexOf(g) < 0;
    if (firstOf) G.met.push(g);
    const u = quiz({
      title: "문법 문장 만들기", total: G.q.length, done: G.i, level: g.title, ago: ago(rec), gear: gramGear,
      help: () => u.tell("📌 " + g.rule, "hint")
    });
    u.top.appendChild(el("p", "sq-ko", it.ko));
    const line = el("div", "sq-build");
    u.low.appendChild(line);
    const cards = gramTiles(it), put = [];
    let spoken = "", tries = 0, done = false;
    let typing = !!(rec && rec.s >= 2); /* 익숙해진 문장은 카드 없이 시작 */
    const ta = textInput("textarea", "영어 문장");
    ta.rows = 2;
    ta.id = "stGram";
    ta.placeholder = "카드 없이 써 보세요";
    const now = () => (typing ? ta.value : spoken || put.map((c) => c.t).join(" "));

    const tray = el("div", "sq-tray");
    const mic = canHear() ? micBtn("", {
      cls: "sq-mic small",
      before: () => { put.length = 0; spoken = ""; ta.value = ""; paint(); },
      ontext: (t) => { if (typing) ta.value = t; else { spoken = t; paint(); } },
      ondone: (t, err, alts) => {
        if (done || !t) return;
        const hit = [t].concat(alts).find(isRight);
        if (typing) ta.value = hit || t; else { spoken = hit || t; paint(); }
        if (hit) check();
        else u.tell("들린 문장이 이게 맞으면 확인을 누르세요.", "hint");
      }
    }) : null;
    if (mic) mic.setAttribute("aria-label", "말해서 답하기");
    ta.addEventListener("input", () => { if (mic) mic.cancel(); ok.disabled = !norm(ta.value); });
    const swap = btn("", "sq-link", () => { typing = !typing; if (mic) mic.cancel(); paint(); if (typing) ta.focus({ preventScroll: true }); });
    const ok = btn("확인", "wide-btn accent sq-ok", () => check());
    const giveup = btn("정답 보기", "wide-btn sq-give", () => finish("bad", ""));
    u.dock.className = "sq-dock gram";
    add(u.dock, add(el("div", "sq-row"), swap, mic), tray, add(el("div", "sq-row"), giveup, ok));
    const grab = cardDrag(u.st, line, (c, to, inLine) => {
      if (done || (!inLine && to < 0)) return;
      if (mic) mic.cancel();
      spoken = "";
      if (inLine) put.splice(put.indexOf(c), 1);
      if (to >= 0) put.splice(to, 0, c);
      paint();
    });
    const paint = () => {
      line.innerHTML = "";
      tray.innerHTML = "";
      swap.textContent = typing ? "단어 카드 보기" : "카드 없이 쓰기";
      tray.classList.toggle("hidden", typing);
      if (typing) { line.appendChild(ta); ok.disabled = !norm(ta.value); return; }
      if (spoken) line.appendChild(btn(spoken, "sq-said", () => { spoken = ""; paint(); }));
      else if (!put.length) line.appendChild(el("p", "sq-empty", "카드를 누르거나 끌어 오세요"));
      put.forEach((c, k) => line.appendChild(grab(btn(c.t, "slot filled", () => { if (!done) { put.splice(k, 1); paint(); } }), c, true)));
      cards.forEach((c) => {
        const used = put.indexOf(c) >= 0;
        const b = btn(c.t, "pool-chip" + (used ? " used" : ""), () => { spoken = ""; put.push(c); paint(); });
        b.disabled = used;
        tray.appendChild(used ? b : grab(b, c, false));
      });
      ok.disabled = !put.length && !spoken;
    };
    paint();
    if (firstOf && !rec) u.tell("📌 " + g.rule, "hint");

    function isRight(t) { return gramAnswers(it).some((a) => norm(a) === norm(t)); }
    function check() {
      if (done) return;
      if (mic) mic.cancel();
      const t = now().trim();
      if (isRight(t)) { finish(tries ? "near" : "good", t); return; }
      tries += 1;
      if (tries >= 2) { finish("bad", t); return; }
      const best = closest(t);
      const extra = words(t).length - words(best.a).length;
      u.tell((best.score < 99 && !sameWords(best.a, t) ? "아직이에요." : extra > 0 ? "필요 없는 말이 " + extra + "개 들어 있어요." : "단어는 다 맞고 순서만 달라요.") + " 한 번 더 고쳐 보세요." + (typing || spoken ? "" : " 카드를 끌면 자리가 바뀌고, 누르면 빠져요."), "warn");
    }
    function sameWords(a, t) { return words(a).sort().join(" ") === words(t).sort().join(" "); }
    function closest(t) { return gramAnswers(it).map((a) => { const r = align(a.split(/\s+/), t); return { a: a, r: r, score: r.score }; }).sort((x, y) => y.score - x.score)[0]; }
    function finish(res, typed) {
      if (done) return;
      done = true;
      if (mic) mic.cancel();
      const days = grade(q.k, res, db.gram);
      bump("g");
      if (res === "good") G.good += 1;
      u.dock.remove();
      const model = gramText(it), right = res !== "bad";
      u.low.innerHTML = "";
      const best = typed && !right ? closest(typed) : null;
      if (best) add(u.low, el("p", "sq-typed", typed), diffLine(norm(best.a) === norm(model) ? model : best.a, best.r));
      else u.low.appendChild(el("p", "sq-en", right && typed && norm(typed) !== norm(model) ? typed : model));
      u.tell("");
      const fb = el("div", "wk-fb sq-fb " + (res === "good" ? "right" : res === "near" ? "near" : "wrong"));
      const title = el("p", "wk-fb-title", res === "good" ? "✓ 정답!" : res === "near" ? "△ 고쳐서 맞혔어요" : typed ? "준비된 답과 달라요" : "정답을 확인하세요");
      add(fb, title, el("p", "wk-fb-sub", it.why), right && typed && norm(typed) !== norm(model) ? el("p", "wk-fb-sub dim", "이렇게도 말해요: " + model) : null, el("p", "wk-fb-sub dim", days + "일 뒤에 다시 나와요."));
      const acts = add(el("div", "wk-fb-acts"), sayBtn(model, "듣기"), sayBtn(model, "천천히", 0.75));
      if (!right && typed && AI.ready()) {
        const chk = btn("✨ 내 문장도 맞는지 AI에게 묻기", "wk-spk-btn", async () => {
          chk.disabled = true;
          chk.textContent = "확인하는 중…";
          try {
            const r = await AI.ask('Korean sentence: "' + it.ko + '"\nGrammar point being practiced: ' + g.title + "\nLearner wrote: " + JSON.stringify(typed) + "\nIs it grammatical, natural and the same meaning? Be strict about the grammar point. " + 'Raw JSON only: {"ok":true/false,"better":"corrected sentence or same","why":"Korean, one short sentence"}');
            if (!fb.isConnected) return;
            if (r.ok) { db.gram[q.k].s = Math.max(1, db.gram[q.k].s); save(); G.good += 1; fb.className = "wk-fb sq-fb right"; title.textContent = "✓ 이 문장도 맞아요!"; }
            chk.replaceWith(el("p", "wk-fb-sub", (r.ok ? "" : "✏️ " + String(r.better || "") + " · ") + String(r.why || "")));
          } catch (e) { chk.disabled = false; chk.textContent = "✨ 다시 묻기 (" + e.message + ")"; }
        });
        acts.appendChild(chk);
      }
      add(fb, acts, btn(G.i + 1 >= G.q.length ? "결과 보기" : "다음 →", "wide-btn accent wk-next", () => { G.i += 1; gramLoop(G); }));
      u.st.appendChild(fb);
      say(model);
      see(fb);
    }
  }
  function gramDone(G) {
    const st = stage("문법 문장 만들기", "오늘 결과");
    const w = add(el("div", "wk-summary"), el("p", "wk-sum-emoji", G.good >= G.q.length * 0.8 ? "🎉" : "💪"), el("p", "wk-sum-title", G.q.length + "문장 중 " + G.good + "개를 한 번에 맞혔어요"),
      el("p", "wk-sum-sub", "틀린 문장은 내일, 맞힌 문장은 간격을 늘려 다시 나와요."));
    G.met.slice(0, 2).forEach((g) => w.appendChild(btn("✍️ 내 문장 만들기: " + g.title, "wide-btn", () => gramMine(g))));
    add(w, btn("더 하기", "wide-btn accent", openGrammar), btn("매일 학습으로", "wide-btn", renderMenu));
    st.appendChild(w);
  }

  function gramMine(g) {
    const st = stage(g.title, "내 문장 만들기");
    const card = add(el("div", "wk-card2"), el("p", "wk-kicker", g.rule), el("p", "st-mean", g.ask));
    const out = el("div");
    const c = composer("내 문장", async (v) => {
      out.innerHTML = "";
      const shape = new RegExp(g.re, "i").test(v.replace(/[\u2018\u2019]/g, "'"));
      const fb = el("div", "wk-fb " + (shape ? "right" : "near"));
      const title = el("p", "wk-fb-title", shape ? "✓ 오늘 문법의 모양이 들어 있어요" : "오늘 문법이 안 보여요");
      const sub = el("p", "wk-fb-sub", AI.ready() ? "AI가 문장을 확인하는 중…" : shape ? "모양만 확인했어요. 자세한 교정은 AI를 연결하면 받을 수 있어요." : "규칙을 다시 보고 한 번 고쳐 보세요.");
      add(fb, title, el("p", "st-mine", v), sub, add(el("div", "wk-fb-acts"), sayBtn(v, "듣기")));
      out.appendChild(fb);
      let keep = v;
      if (AI.ready()) {
        c.lock(true);
        try {
          const x = await AI.ask("A Korean learner wrote their own sentence to practice this grammar point: " + g.title + " (" + g.rule + ")\nSentence: " + JSON.stringify(v) + '\nCheck grammar and naturalness. Do not over-correct. Raw JSON only: {"ok":true/false,"uses":true/false,"better":"corrected or more natural sentence","why":"Korean, one or two short sentences"}');
          const good = x.ok && x.uses !== false;
          fb.className = "wk-fb " + (good ? "right" : "near");
          title.textContent = good ? "✓ 자연스러운 문장이에요" : x.ok ? "맞는 문장이지만 오늘 문법은 안 보여요" : "이렇게 고쳐 보세요";
          if (x.better && norm(x.better) !== norm(v)) { fb.insertBefore(add(el("p", "st-en"), document.createTextNode("→ " + x.better)), sub); if (!x.ok) keep = String(x.better); }
          sub.textContent = String(x.why || "");
        } catch (e) { sub.textContent = "AI 확인은 못 받았어요: " + e.message; }
        c.lock(false);
      }
      if (shape || AI.ready()) {
        db.mine.unshift({ en: keep, g: g.title, at: dayKey() });
        db.mine = db.mine.filter((m, i, a) => a.findIndex((y) => y.en === m.en) === i).slice(0, 100);
        save();
      }
      see(fb);
    });
    add(st, card, c, out, add(el("div", "wk-acts big st-col"), btn("문법 문장 더 하기", "wide-btn", openGrammar), btn("매일 학습으로", "wide-btn", renderMenu)));
  }

  /* ---------------- 밖에서 쓰는 문 ---------------- */
  window.STUDYUI = {
    render: function () {
      if (V.screen === "menu" || !$("studyStage").firstChild) renderMenu();
      else { document.body.classList.add("drilling"); document.body.classList.toggle("quizzing", $("studyStage").classList.contains("sq")); }
    },
    blur: quiet,
    openWords: openWords,
    dueCount: function () { const p = wordPlan(); return p.due.length + p.fresh.length; }
  };
  if ("speechSynthesis" in window) { try { window.speechSynthesis.getVoices(); } catch (e) {} } /* 목소리 목록 미리 불러오기 */
})();
