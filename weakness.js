/* 🎯 약점 훈련 탭 — 링글 수업에서 나온 실제 오류를 직접 고쳐 보는 드릴 4종
   1) 실수 교정  2) 직역체 → 원어민 표현  3) 문장 쪼개기·전환어  4) 1분 스피킹·필러 체크
   기록은 localStorage `shadow.weak.v1`에만 저장됩니다. */
(function () {
  "use strict";

  var DATA = window.WEAK || { fixes: [], chunks: [], splits: [], topics: [] };
  var KEY = "shadow.weak.v1";
  var $ = function (id) { return document.getElementById(id); };

  /* ---------------- 저장소 ---------------- */
  var db = (function () {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { raw = null; }
    var d = { v: 1, stats: {}, days: {}, lastTopic: -1, speaks: [] };
    if (raw && typeof raw === "object") {
      if (raw.stats && typeof raw.stats === "object") d.stats = raw.stats;
      if (raw.days && typeof raw.days === "object") d.days = raw.days;
      if (typeof raw.lastTopic === "number") d.lastTopic = raw.lastTopic;
      if (Array.isArray(raw.speaks)) d.speaks = raw.speaks.slice(0, 12);
    }
    return d;
  })();

  /* ---------------- Gemini AI 설정 (localStorage 전용 · Ringle Lv.7 진단) ---------------- */
  var AI_KEY = "shadow.ai.v1";
  var aiCfg = (function () {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(AI_KEY) || "null"); } catch (e) { raw = null; }
    return {
      apiKey: (raw && typeof raw.apiKey === "string") ? raw.apiKey.trim() : "",
      model: (raw && typeof raw.model === "string") ? raw.model : "",
      modelDay: (raw && typeof raw.modelDay === "string") ? raw.modelDay : ""
    };
  })();
  function saveAiCfg() { try { localStorage.setItem(AI_KEY, JSON.stringify(aiCfg)); } catch (e) {} }

  function fetchTimeout(url, opts, ms) {
    var ctrl = new AbortController();
    var tid = setTimeout(function () { ctrl.abort(); }, ms || 12000);
    return fetch(url, Object.assign({}, opts || {}, { signal: ctrl.signal })).finally(function () { clearTimeout(tid); });
  }

  function extractJsonObj(text) {
    var c = String(text || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    var s = c.indexOf("{"), e = c.lastIndexOf("}");
    if (s !== -1 && e > s) return JSON.parse(c.slice(s, e + 1));
    return JSON.parse(c);
  }

  function pickGeminiModel(key) {
    var td = todayKey();
    if (aiCfg.model && aiCfg.modelDay === td && aiCfg.apiKey === key) return Promise.resolve(aiCfg.model);
    return fetchTimeout("https://generativelanguage.googleapis.com/v1beta/models?key=" + encodeURIComponent(key), {}, 9000)
      .then(function (res) {
        if (!res.ok) throw new Error("모델 조회 실패 (HTTP " + res.status + ")");
        return res.json();
      })
      .then(function (data) {
        var list = (data.models || [])
          .filter(function (m) { return Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.indexOf("generateContent") >= 0; })
          .map(function (m) { return String(m.name || "").replace(/^models\//, ""); })
          .filter(function (n) { return n.indexOf("gemini-") === 0 && !/embedding|tts|image|audio|vision|robotics|computer-use|deep-research|thinking|live|native/i.test(n); });
        if (!list.length) throw new Error("사용 가능한 Gemini 모델이 없습니다.");
        var prefs = [/^gemini-3\.\d+-flash$/i, /^gemini-3-flash/i, /^gemini-2\.5-flash$/i, /^gemini-2\.0-flash$/i, /flash-lite/i, /flash/i];
        var chosen = list[0];
        for (var i = 0; i < prefs.length; i++) {
          var hit = list.find(function (m) { return prefs[i].test(m); });
          if (hit) { chosen = hit; break; }
        }
        aiCfg.model = chosen;
        aiCfg.modelDay = td;
        saveAiCfg();
        return chosen;
      });
  }

  function callGeminiRingleEval(topic, text, metrics) {
    var key = aiCfg.apiKey;
    if (!key) return Promise.reject(new Error("Gemini API 키가 설정되지 않았습니다."));
    return pickGeminiModel(key).then(function (model) {
      var prompt = [
        "You are an expert Ringle English speaking evaluator coaching a Korean professional aiming for Ringle Level 7 (advanced fluency, precision, and structured logic).",
        "Evaluate the learner's 1-minute spoken transcript below.",
        "Topic: " + (topic ? topic.en : ""),
        "Suggested expressions: " + (topic && topic.words ? topic.words.join(", ") : ""),
        "Measured metrics: WPM=" + metrics.wpm + " (target 105-112), Fillers=" + metrics.fillers + " (target <=3), Sentences=" + metrics.sents + ", Transitions=" + (metrics.trans.join(", ") || "none"),
        "Learner transcript:",
        "\"\"\"" + text + "\"\"\"",
        "",
        "Return ONLY valid JSON with this exact schema:",
        "{",
        "  \"estLevel\": 6.5,",
        "  \"summaryKo\": \"한국어 1~2문장 총평 (Lv.7까지 무엇이 가장 효과적인지)\",",
        "  \"scores\": { \"complexity\": 7, \"accuracy\": 6, \"fluency\": 7, \"structure\": 7 },",
        "  \"scoreNotes\": { \"complexity\": \"1줄 코멘트\", \"accuracy\": \"1줄 코멘트\", \"fluency\": \"1줄 코멘트\", \"structure\": \"1줄 코멘트\" },",
        "  \"corrections\": [ { \"before\": \"발화 원문 구절\", \"after\": \"Lv.7 자연스러운 교정\", \"reasonKo\": \"핵심 이유 1줄\" } ],",
        "  \"lv7Upgrade\": \"사용자의 원래 아이디어를 그대로 살려 Ringle Lv.7 수준(자연스러운 콜로케이션·전환어·명확한 3~4문장 구조)으로 다듬은 모범 답변\",",
        "  \"nextMissionKo\": \"다음 1분 스피킹에서 바로 실천할 미션 1줄\"",
        "}",
        "Rules: scores are integers 1-10; estLevel is a number 1.0-9.0 in 0.5 steps; corrections has 2 to 3 concrete items; keep Korean concise and practical."
      ].join("\n");

      return fetchTimeout(
        "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(key),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.3, responseMimeType: "application/json" }
          })
        },
        18000
      ).then(function (res) {
        if (!res.ok) {
          return res.json().catch(function () { return {}; }).then(function (err) {
            throw new Error("HTTP " + res.status + (err && err.error && err.error.message ? ": " + err.error.message.slice(0, 80) : ""));
          });
        }
        return res.json();
      }).then(function (json) {
        var raw = json && json.candidates && json.candidates[0] && json.candidates[0].content && json.candidates[0].content.parts && json.candidates[0].content.parts[0] && json.candidates[0].content.parts[0].text;
        if (!raw) throw new Error("AI 응답이 비어 있습니다.");
        return { model: model, data: extractJsonObj(raw) };
      });
    });
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function st(id) { return db.stats[id] || { right: 0, near: 0, wrong: 0 }; }
  function mark(id, verdict) {
    var s = st(id);
    if (verdict === "right") s.right += 1;
    else if (verdict === "near") s.near += 1;
    else s.wrong += 1;
    db.stats[id] = s;
    var k = todayKey();
    db.days[k] = (db.days[k] || 0) + 1;
    save();
  }
  function totals() {
    var r = 0, n = 0, w = 0;
    Object.keys(db.stats).forEach(function (k) {
      var s = db.stats[k];
      r += s.right || 0; n += s.near || 0; w += s.wrong || 0;
    });
    return { right: r, near: n, wrong: w, all: r + n + w };
  }
  function solved(list) {
    return list.filter(function (it) { var s = db.stats[it.id]; return s && s.right > 0; }).length;
  }

  /* ---------------- 공용 ---------------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var CONTRACT = [
    [/\bcan't\b/g, "cannot"], [/\bwon't\b/g, "will not"], [/\bshan't\b/g, "shall not"],
    [/\bi'm\b/g, "i am"], [/\bit's\b/g, "it is"], [/\bthat's\b/g, "that is"],
    [/\bwhat's\b/g, "what is"], [/\bthere's\b/g, "there is"], [/\bhe's\b/g, "he is"],
    [/\bshe's\b/g, "she is"], [/\blet's\b/g, "let us"], [/\bi've\b/g, "i have"],
    [/\bi'll\b/g, "i will"], [/\bi'd\b/g, "i would"], [/\bwe're\b/g, "we are"],
    [/\bwe've\b/g, "we have"], [/\bthey're\b/g, "they are"], [/\bthey've\b/g, "they have"],
    [/\byou're\b/g, "you are"], [/\byou've\b/g, "you have"]
  ];

  /* 대소문자·구두점·아포스트로피·하이픈·축약형 차이는 채점에서 무시합니다. */
  function normEn(s) {
    var t = String(s == null ? "" : s).toLowerCase().replace(/[\u2018\u2019\u02bc`\u00b4]/g, "'");
    CONTRACT.forEach(function (p) { t = t.replace(p[0], p[1]); });
    t = t.replace(/n't\b/g, " not")
      .replace(/'re\b/g, " are")
      .replace(/'ve\b/g, " have")
      .replace(/'ll\b/g, " will")
      .replace(/'d\b/g, " would")
      .replace(/'m\b/g, " am");
    t = t.replace(/[-\u2010\u2011\u2012\u2013\u2014]/g, " ");
    t = t.replace(/[.,!?;:"\u201c\u201d\u2026()\[\]{}]/g, " ");
    t = t.replace(/'/g, "");
    return t.replace(/\s+/g, " ").trim();
  }

  function lev(a, b) {
    var m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= n; j++) prev.push(j);
    for (i = 1; i <= m; i++) {
      cur = [i];
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }

  function sim(a, b) {
    if (!a && !b) return 1;
    var max = Math.max(a.length, b.length);
    if (!max) return 1;
    return 1 - lev(a, b) / max;
  }

  function judge(typed, answers) {
    var t = normEn(typed), best = -1, bestAns = answers[0];
    answers.forEach(function (a) {
      var r = sim(t, normEn(a));
      if (r > best) { best = r; bestAns = a; }
    });
    /* 정확성을 기르는 드릴이라 '정답'은 정확히 일치해야 하고,
       오타·조사 정도만 다르면 '거의 맞음'으로 따로 보여 줍니다. */
    var verdict = best >= 0.9999 ? "right" : best >= 0.88 ? "near" : "wrong";
    return { verdict: verdict, score: best, answer: bestAns };
  }

  function tokens(s) { return String(s == null ? "" : s).trim().split(/\s+/).filter(Boolean); }

  /* 단어 단위 비교 — 내가 빠뜨린 단어와 남는 단어를 표시 */
  function diffWords(a, b) {
    var A = tokens(a), B = tokens(b);
    var na = A.map(normEn), nb = B.map(normEn);
    var m = na.length, n = nb.length, i, j;
    var dp = [];
    for (i = 0; i <= m; i++) { dp.push(new Array(n + 1).fill(0)); }
    for (i = m - 1; i >= 0; i--) {
      for (j = n - 1; j >= 0; j--) {
        dp[i][j] = na[i] && na[i] === nb[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    var okA = new Array(m).fill(false), okB = new Array(n).fill(false);
    var x = 0, y = 0;
    while (x < m && y < n) {
      if (na[x] === nb[y]) { okA[x] = true; okB[y] = true; x += 1; y += 1; }
      else if (dp[x + 1][y] >= dp[x][y + 1]) x += 1;
      else y += 1;
    }
    return { A: A, B: B, okA: okA, okB: okB };
  }

  function diffFragment(words, flags, badCls) {
    var frag = document.createDocumentFragment();
    words.forEach(function (w, k) {
      var sp = el("span", "w " + (flags[k] ? "ok" : badCls), w);
      frag.appendChild(sp);
      frag.appendChild(document.createTextNode(" "));
    });
    return frag;
  }

  function speakEn(text) {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text).replace(/[~?]/g, ""));
      u.lang = "en-US";
      u.rate = 0.9;
      setTimeout(function () { try { window.speechSynthesis.speak(u); } catch (e) {} }, 40);
    } catch (e) {}
  }

  function speakBtn(text, label, cls) {
    var b = el("button", "wk-spk-btn" + (cls ? " " + cls : ""), "🔊 " + label);
    b.type = "button";
    b.setAttribute("aria-label", label + " 발음 듣기");
    b.addEventListener("click", function () { speakEn(text); });
    return b;
  }

  function note(msg, cls) {
    var n = $("wkNote");
    if (!n) return;
    if (!msg) { n.textContent = ""; n.className = "wk-note hidden"; return; }
    n.textContent = msg;
    n.className = "wk-note" + (cls ? " " + cls : "");
  }

  /* ---------------- 화면 틀 ---------------- */
  var W = { screen: "menu", kind: null, queue: [], qi: 0, right: 0, answered: 0, missed: [], q: null };

  function stageOn() {
    var st2 = $("weakStage");
    st2.innerHTML = "";
    st2.classList.remove("hidden");
    $("weakMenu").classList.add("hidden");
    document.body.classList.add("drilling");
    return st2;
  }

  function drillHead(title, sub) {
    var head = el("div", "wk-drill-head");
    var back = el("button", "ghost-btn small", "←");
    back.type = "button";
    back.setAttribute("aria-label", "약점 훈련 메뉴로");
    back.addEventListener("click", function () { stopAll(); renderMenu(); });
    head.appendChild(back);
    var box = el("div", "wk-drill-title");
    box.appendChild(el("strong", null, title));
    box.appendChild(el("p", null, sub));
    head.appendChild(box);
    return head;
  }

  var DRILLS = [
    { kind: "fix", icon: "🔧", title: "실수 교정", tag: "관사 · 수일치 · 전치사 · 시제",
      desc: "수업에서 틀린 문장을 올바른 영어로 직접 고칩니다.", list: function () { return DATA.fixes; } },
    { kind: "chunk", icon: "🧩", title: "직역체 → 원어민 표현", tag: "콜로케이션",
      desc: "한국어 뉘앙스를 보고 원어민이 쓰는 덩어리를 입력합니다.", list: function () { return DATA.chunks; } },
    { kind: "split", icon: "✂️", title: "문장 쪼개기 · 전환어", tag: "run-on 다듬기",
      desc: "and/but/so로 이어진 긴 문장을 2~3문장으로 끊습니다.", list: function () { return DATA.splits; } },
    { kind: "topics", icon: "🎙", title: "1분 스피킹 · Ringle Lv.7 AI 피드백", tag: "Lv.7 CAFS · WPM · 교정",
      desc: "주제를 받아 1분 말하고 Ringle Lv.7 기준(유창성·정확성·표현·구조)으로 AI 진단을 받습니다.", list: function () { return DATA.topics; } }
  ];

  function renderMenu() {
    W.screen = "menu";
    W.kind = null;
    var menu = $("weakMenu"), st2 = $("weakStage");
    st2.classList.add("hidden");
    st2.innerHTML = "";
    menu.classList.remove("hidden");
    menu.innerHTML = "";
    document.body.classList.remove("drilling");

    var t = totals();
    var allItems = DATA.fixes.concat(DATA.chunks, DATA.splits);
    var strip = el("div", "wk-strip");
    var cell1 = el("div", "wk-strip-cell");
    cell1.appendChild(el("b", null, String(db.days[todayKey()] || 0)));
    cell1.appendChild(el("span", null, "오늘 푼 문제"));
    var cell2 = el("div", "wk-strip-cell");
    cell2.appendChild(el("b", null, t.all ? Math.round((t.right / t.all) * 100) + "%" : "–"));
    cell2.appendChild(el("span", null, "정답률"));
    var cell3 = el("div", "wk-strip-cell");
    cell3.appendChild(el("b", null, solved(allItems) + "/" + allItems.length));
    cell3.appendChild(el("span", null, "정복한 문제"));
    strip.appendChild(cell1); strip.appendChild(cell2); strip.appendChild(cell3);
    menu.appendChild(strip);

    var lead = el("p", "wk-lead", "링글 수업 교정과 통화 복습 포인트 " + allItems.length + "개로 만든 드릴입니다. 4대 약점을 골라 5분씩 돌려 보세요.");
    menu.appendChild(lead);

    DRILLS.forEach(function (d) {
      var list = d.list();
      var card = el("button", "wk-card");
      card.type = "button";
      var ic = el("span", "wk-card-icon", d.icon);
      card.appendChild(ic);
      var body = el("div", "wk-card-body");
      var top = el("div", "wk-card-top");
      top.appendChild(el("b", null, d.title));
      top.appendChild(el("span", "wk-card-tag", d.tag));
      body.appendChild(top);
      body.appendChild(el("p", "wk-card-desc", d.desc));
      var foot = el("p", "wk-card-foot");
      if (d.kind === "topics") {
        foot.textContent = list.length + "개 주제 · 1분 말하기";
      } else {
        var done = solved(list);
        foot.textContent = done + "/" + list.length + " 정복";
        var bar = el("i", "wk-bar");
        var fill = el("u", "wk-bar-fill");
        fill.style.width = Math.round((done / Math.max(1, list.length)) * 100) + "%";
        bar.appendChild(fill);
        foot.appendChild(bar);
      }
      body.appendChild(foot);
      card.appendChild(body);
      card.appendChild(el("span", "wk-card-go", "›"));
      card.addEventListener("click", function () { openDrill(d.kind); });
      menu.appendChild(card);
    });

    var foot2 = el("p", "wk-menu-foot", "수업 직전 3분이면 충분해요. 틀린 문제는 다음 판에서 먼저 나옵니다.");
    menu.appendChild(foot2);
  }

  /* ---------------- 문제 순서 ---------------- */
  function order(list) {
    return list.map(function (it) {
      var s = db.stats[it.id] || {};
      var bias = (s.wrong || 0) * 2 - (s.right || 0) * 0.8 - (s.near || 0) * 0.3;
      return { it: it, k: bias + Math.random() * 1.4 };
    }).sort(function (a, b) { return b.k - a.k; }).map(function (x) { return x.it; });
  }

  function openDrill(kind) {
    if (kind === "split") return openSplit();
    if (kind === "topics") return openSpeak();
    var list = kind === "fix" ? DATA.fixes : DATA.chunks;
    W.kind = kind;
    W.screen = "quiz";
    W.queue = order(list);
    W.qi = 0; W.right = 0; W.answered = 0; W.missed = [];
    renderQuestion();
  }

  /* ---------------- 1·2. 직접 입력 채점 ---------------- */
  function renderQuestion() {
    if (W.qi >= W.queue.length) return renderSummary();
    var it = W.queue[W.qi];
    W.q = { it: it, answered: false };
    var st2 = stageOn();
    var head = drillHead(W.kind === "fix" ? "실수 교정" : "직역체 → 원어민 표현",
      "문제 " + (W.qi + 1) + " / " + W.queue.length + " · 맞힌 " + W.right);
    st2.appendChild(head);

    var card = el("div", "wk-card2");
    card.appendChild(el("p", "wk-kicker", (W.kind === "fix" ? "🔧 틀린 문장" : "🧩 직역체") + (it.tag ? " · " + it.tag : "")));
    card.appendChild(el("p", "wk-wrong", it[W.kind === "fix" ? "wrong" : "wrong"]));
    card.appendChild(el("p", "wk-ko", "→ " + it.ko));
    card.appendChild(el("div", "wk-sep"));
    card.appendChild(el("p", "wk-kicker", "✍️ " + (W.kind === "fix" ? "올바른 문장으로 고치기" : "원어민 표현 입력")));

    var input;
    if (W.kind === "fix") {
      input = el("textarea", "wk-input");
      input.rows = 2;
      input.value = it.wrong;
      input.setAttribute("spellcheck", "false");
      input.setAttribute("autocapitalize", "none");
      input.setAttribute("autocorrect", "off");
      input.setAttribute("aria-label", "고친 영어 문장 입력");
    } else {
      input = el("input", "wk-input");
      input.type = "text";
      input.placeholder = "원어민 표현 입력";
      input.setAttribute("spellcheck", "false");
      input.setAttribute("autocomplete", "off");
      input.setAttribute("autocapitalize", "none");
      input.setAttribute("autocorrect", "off");
      input.setAttribute("enterkeyhint", "done");
      input.setAttribute("aria-label", "원어민 표현 입력");
    }
    input.id = "wkInput";
    card.appendChild(input);
    var shapeHint = "";
    if (W.kind === "chunk" && it.answers && it.answers[0]) {
      var ws = it.answers[0].trim().split(/\s+/);
      var bars = ws.map(function (w) {
        var len = w.replace(/[^a-zA-Z0-9]/g, "").length;
        return len <= 3 ? "___" : len <= 6 ? "_____" : "_______";
      }).join("  ");
      shapeHint = "기본 힌트 · " + ws.length + "단어  " + bars;
    }
    card.appendChild(el("p", "wk-hintline",
      W.kind === "fix" ? "틀린 부분만 바꿔도 됩니다. 대소문자·구두점 차이는 채점에서 무시해요."
        : (shapeHint || "두세 단어짜리 덩어리로 답해 보세요.")));

    var acts = el("div", "wk-acts");
    var check = el("button", "wide-btn accent", "확인");
    check.type = "button";
    check.id = "wkSubmit";
    check.addEventListener("click", checkTyped);
    var hint = el("button", "wide-btn", "💡 힌트");
    hint.type = "button";
    hint.id = "wkHint";
    hint.addEventListener("click", function () {
      if (!W.q || W.q.answered) return;
      var h = it.hint || it.point || "대표 표현의 첫 단어와 시제·전치사를 떠올려 보세요.";
      note("힌트 · " + h, "hint");
    });
    var show = el("button", "wide-btn", "정답 보기");
    show.type = "button";
    show.id = "wkShow";
    show.addEventListener("click", function () { gradeTyped("show"); });
    acts.appendChild(check); acts.appendChild(hint); acts.appendChild(show);
    card.appendChild(acts);

    var n = el("p", "wk-note hidden");
    n.id = "wkNote";
    card.appendChild(n);

    var spk = el("div", "wk-fb-acts");
    spk.appendChild(speakBtn(it.wrong, W.kind === "fix" ? "틀린 문장" : "직역 표현"));
    card.appendChild(spk);

    st2.appendChild(card);
    input.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      if (W.kind !== "chunk") return; /* 문장 입력은 줄바꿈 허용 */
      e.preventDefault();
      if (W.q && W.q.answered) nextQuestion();
      else checkTyped();
    });
  }

  function checkTyped() { gradeTyped("input"); }

  function gradeTyped(source) {
    var q = W.q;
    if (!q || q.answered) return;
    var it = q.it;
    var input = $("wkInput");
    var typed = input ? input.value : "";
    var shown = source === "show";

    if (!shown) {
      if (!normEn(typed)) {
        note(W.kind === "fix" ? "고친 영어 문장을 입력해 주세요." : "영어 표현을 입력해 주세요.", "warn");
        if (input) { input.classList.remove("warn"); void input.offsetWidth; input.classList.add("warn"); }
        return;
      }
      if (normEn(typed) === normEn(it.wrong)) {
        note(W.kind === "fix" ? "아직 원래 문장 그대로예요. 틀린 부분을 바꿔 보세요." : "직역 표현 그대로예요. 원어민식으로 바꿔 보세요.", "warn");
        if (input) { input.classList.remove("warn"); void input.offsetWidth; input.classList.add("warn"); }
        return;
      }
    }

    note("");
    q.answered = true;
    var res = shown ? { verdict: "wrong", score: 0, answer: it.answers[0] } : judge(typed, it.answers);
    mark(it.id, res.verdict);
    W.answered += 1;
    if (res.verdict === "right") W.right += 1;
    else W.missed.push(it);

    if (input) {
      input.readOnly = true;
      input.blur();
      input.classList.remove("warn");
      input.classList.add(res.verdict === "wrong" ? "bad" : "ok");
    }
    ["wkSubmit", "wkHint", "wkShow"].forEach(function (id) {
      var b = $(id);
      if (b) b.disabled = true;
    });

    var st2 = $("weakStage");
    var fb = el("div", "wk-fb " + res.verdict);

    var title = res.verdict === "right" ? "✓ 정답!"
      : res.verdict === "near" ? "△ 거의 맞았어요"
      : shown ? "✗ 정답을 봤어요" : "✗ 다시 볼까요";
    fb.appendChild(el("p", "wk-fb-title", title));
    fb.appendChild(el("p", "wk-fb-sub",
      res.verdict === "right" ? "이 문장은 이제 내 것으로 표시됩니다."
        : res.verdict === "near" ? "문법은 맞았어요. 정답과 다른 단어만 눈으로 짚어 두세요."
        : "정답과 내 답을 나란히 비교해 보세요."));

    var d = diffWords(shown ? "" : typed, res.answer);
    var cmp = el("div", "wk-cmp");
    if (!shown && res.verdict !== "right") {
      cmp.appendChild(el("p", "wk-cmp-label", "내 답"));
      var line1 = el("p", "wk-cmp-line");
      line1.appendChild(diffFragment(d.A, d.okA, "miss"));
      cmp.appendChild(line1);
    }
    cmp.appendChild(el("p", "wk-cmp-label", "정답"));
    var line2 = el("p", "wk-cmp-line answer");
    line2.appendChild(diffFragment(d.B, d.okB, "need"));
    cmp.appendChild(line2);
    fb.appendChild(cmp);

    var pt = el("div", "wk-point");
    pt.appendChild(el("p", "wk-point-label", "📌 " + (it.point || "")));
    fb.appendChild(pt);

    var acts = el("div", "wk-fb-acts");
    acts.appendChild(speakBtn(res.answer, "정답"));
    if (W.kind === "fix") acts.appendChild(speakBtn(it.wrong, "틀린 문장"));
    fb.appendChild(acts);

    var next = el("button", "wide-btn accent wk-next", W.qi + 1 >= W.queue.length ? "결과 보기" : "다음 문제 →");
    next.type = "button";
    next.addEventListener("click", nextQuestion);
    fb.appendChild(next);

    st2.appendChild(fb);
    setTimeout(function () {
      var r = fb.getBoundingClientRect();
      if (r.bottom > window.innerHeight - 8) fb.scrollIntoView({ block: "end", behavior: "smooth" });
    }, 60);
  }

  function nextQuestion() {
    W.qi += 1;
    if (W.qi >= W.queue.length) renderSummary();
    else { renderQuestion(); window.scrollTo(0, 0); }
  }

  function renderSummary() {
    var st2 = stageOn();
    st2.appendChild(drillHead(W.kind === "fix" ? "실수 교정" : "직역체 → 원어민 표현", "이번 판 결과"));
    var wrap = el("div", "wk-summary");
    var total = W.queue.length;
    wrap.appendChild(el("p", "wk-sum-emoji", W.right === total ? "🎉" : W.right >= total * 0.7 ? "👍" : "💪"));
    wrap.appendChild(el("p", "wk-sum-title", total + "문제 중 " + W.right + "개 정답"));
    wrap.appendChild(el("p", "wk-sum-sub", W.missed.length
      ? "틀린 " + W.missed.length + "문제는 다음 판에서 먼저 나옵니다."
      : "이번 판은 전부 맞혔어요. 다음 주제로 넘어가 보세요."));

    var again = el("button", "wide-btn accent", "다시 풀기");
    again.type = "button";
    again.addEventListener("click", function () { openDrill(W.kind); });
    wrap.appendChild(again);

    if (W.missed.length) {
      var only = el("button", "wide-btn", "틀린 것만 (" + W.missed.length + ")");
      only.type = "button";
      only.addEventListener("click", function () {
        W.queue = W.missed.slice();
        W.qi = 0; W.right = 0; W.answered = 0; W.missed = [];
        W.screen = "quiz";
        renderQuestion();
      });
      wrap.appendChild(only);
    }
    var toMenu = el("button", "wide-btn", "약점 훈련 메뉴로");
    toMenu.type = "button";
    toMenu.addEventListener("click", renderMenu);
    wrap.appendChild(toMenu);
    st2.appendChild(wrap);
    window.scrollTo(0, 0);
  }

  /* ---------------- 3. 문장 쪼개기 · 전환어 ---------------- */
  var TRANS = ["however", "on the other hand", "as a result", "for example", "for instance",
    "in addition", "that said", "therefore", "meanwhile", "instead", "in contrast", "though", "since"];

  function hasTrans(text, w) {
    return new RegExp("\\b" + w.replace(/ /g, "\\s+") + "\\b", "i").test(String(text));
  }

  function analyzeSplit(text) {
    var t = String(text || "").trim();
    var sents = t.split(/[.!?]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var lens = sents.map(function (s) { return tokens(s).length; });
    var avg = lens.length ? lens.reduce(function (a, b) { return a + b; }, 0) / lens.length : 0;
    var lower = t.toLowerCase();
    var used = TRANS.filter(function (w) { return hasTrans(lower, w); });
    var badStart = sents.filter(function (s) { return /^(and|but|so|also)\b/i.test(s); });
    var connect = (lower.match(/\b(and|but|so)\b/g) || []).length;
    return {
      sents: sents.length,
      avg: Math.round(avg),
      used: used,
      badStart: badStart,
      connect: connect,
      checks: [
        { ok: sents.length >= 2, label: "문장을 2개 이상으로 끊었다 (" + sents.length + "문장)" },
        { ok: used.length > 0, label: used.length ? "전환어를 넣었다 — " + used.join(", ") : "전환어를 넣었다" },
        { ok: badStart.length === 0, label: "and/but/so로 문장을 시작하지 않았다" },
        { ok: connect <= 2, label: "and/but/so를 2번 이하로 줄였다 (" + connect + "번)" },
        { ok: avg > 0 && avg <= 22, label: "한 문장이 짧다 (평균 " + Math.round(avg) + "단어)" }
      ]
    };
  }

  function insertAtCaret(ta, text) {
    if (!ta) return;
    var s = ta.selectionStart || 0, e = ta.selectionEnd || 0;
    var before = ta.value.slice(0, s);
    var pad = !before || /\s$/.test(before) ? "" : " ";
    ta.value = before + pad + text + ta.value.slice(e);
    ta.focus();
    ta.selectionStart = ta.selectionEnd = s + pad.length + text.length;
  }

  function openSplit() {
    W.kind = "split";
    W.screen = "split";
    W.queue = order(DATA.splits);
    W.qi = 0; W.right = 0; W.missed = [];
    renderSplit();
  }

  function renderSplit() {
    if (W.qi >= W.queue.length) return renderSplitSummary();
    var it = W.queue[W.qi];
    W.q = { it: it, answered: false };
    var st2 = stageOn();
    st2.appendChild(drillHead("문장 쪼개기 · 전환어",
      "문제 " + (W.qi + 1) + " / " + W.queue.length + " · 좋은 다듬기 " + W.right));

    var card = el("div", "wk-card2");
    card.appendChild(el("p", "wk-kicker", "✂️ 이어 붙인 문장"));
    card.appendChild(el("p", "wk-wrong long", it.run));
    card.appendChild(el("p", "wk-ko", "→ " + it.ko));
    card.appendChild(el("div", "wk-sep"));
    card.appendChild(el("p", "wk-kicker", "✍️ 2~3문장으로 끊고 전환어 넣기"));
    var ta = el("textarea", "wk-input");
    ta.id = "wkInput";
    ta.rows = 5;
    ta.value = it.run;
    ta.setAttribute("spellcheck", "false");
    ta.setAttribute("aria-label", "다듬은 문장 입력");
    card.appendChild(ta);
    card.appendChild(el("p", "wk-hintline", "문장부호로 끊고, however / as a result / for example 같은 전환어를 하나 넣어 보세요."));

    var chips = el("div", "wk-trans-row");
    ["However,", "On the other hand,", "As a result,", "For example,", "In addition,", "That said,"].forEach(function (w) {
      var c = el("button", "wk-trans", w);
      c.type = "button";
      c.addEventListener("click", function () { insertAtCaret(ta, w + " "); });
      chips.appendChild(c);
    });
    card.appendChild(chips);

    var acts = el("div", "wk-acts");
    var submit = el("button", "wide-btn accent", "확인");
    submit.type = "button";
    submit.id = "wkSubmit";
    submit.addEventListener("click", gradeSplit);
    var show = el("button", "wide-btn", "모범 보기");
    show.type = "button";
    show.id = "wkShow";
    show.addEventListener("click", function () { gradeSplit("show"); });
    acts.appendChild(submit); acts.appendChild(show);
    card.appendChild(acts);
    var n = el("p", "wk-note hidden");
    n.id = "wkNote";
    card.appendChild(n);

    st2.appendChild(card);
    window.scrollTo(0, 0);
  }

  function gradeSplit(source) {
    var q = W.q;
    if (!q || q.answered) return;
    var ta = $("wkInput");
    var typed = ta ? ta.value : "";
    var shown = source === "show";
    if (!shown && normEn(typed) === normEn(q.it.run)) {
      note("아직 원문 그대로예요. 문장을 끊고 전환어를 넣어 보세요.", "warn");
      if (ta) { ta.classList.remove("warn"); void ta.offsetWidth; ta.classList.add("warn"); }
      return;
    }
    note("");
    q.answered = true;
    var res = analyzeSplit(typed);
    var passed = shown ? 0 : res.checks.filter(function (c) { return c.ok; }).length;
    var verdict = shown ? "wrong" : passed >= 5 ? "right" : (passed >= 4 && res.checks[0].ok && res.checks[1].ok) ? "near" : "wrong";
    mark(q.it.id, verdict);
    if (verdict === "right") W.right += 1;
    else W.missed.push(q.it);

    if (ta) { ta.readOnly = true; ta.blur(); ta.classList.remove("warn"); ta.classList.add(verdict === "wrong" ? "bad" : "ok"); }
    ["wkSubmit", "wkShow"].forEach(function (id) { var b = $(id); if (b) b.disabled = true; });

    var st2 = $("weakStage");
    var fb = el("div", "wk-fb " + verdict);
    fb.appendChild(el("p", "wk-fb-title",
      shown ? "모범 다듬기를 봤어요" : verdict === "right" ? "✓ 잘 끊었어요!" : verdict === "near" ? "△ 거의 다 됐어요" : "✗ 조금 더 다듬어 볼까요"));
    fb.appendChild(el("p", "wk-fb-sub", shown ? "내 문장과 모범을 비교하며 끊는 지점을 익혀 두세요."
      : "체크 " + passed + "/5 · 문장 안에서 아이디어 하나씩만 담으면 됩니다."));

    if (!shown) {
      var list = el("div", "wk-checks");
      res.checks.forEach(function (c) {
        var row = el("p", "wk-check" + (c.ok ? " ok" : ""));
        row.appendChild(el("span", "wk-check-mark", c.ok ? "✓" : "·"));
        row.appendChild(el("span", null, c.label));
        list.appendChild(row);
      });
      fb.appendChild(list);
    }

    var model = el("div", "wk-cmp");
    model.appendChild(el("p", "wk-cmp-label", "모범 다듬기"));
    q.it.model.forEach(function (m) {
      var p = el("p", "wk-cmp-line answer", m);
      model.appendChild(p);
    });
    fb.appendChild(model);

    var note2 = el("div", "wk-point");
    note2.appendChild(el("p", "wk-point-label", "📌 " + (q.it.note || "")));
    fb.appendChild(note2);

    var acts = el("div", "wk-fb-acts");
    q.it.model.forEach(function (m, k) {
      acts.appendChild(speakBtn(m, q.it.model.length > 1 ? "모범 " + (k + 1) : "모범"));
    });
    fb.appendChild(acts);

    var next = el("button", "wide-btn accent wk-next", W.qi + 1 >= W.queue.length ? "결과 보기" : "다음 문제 →");
    next.type = "button";
    next.addEventListener("click", function () {
      W.qi += 1;
      if (W.qi >= W.queue.length) renderSplitSummary(); else renderSplit();
    });
    fb.appendChild(next);
    st2.appendChild(fb);
    setTimeout(function () {
      var r = fb.getBoundingClientRect();
      if (r.bottom > window.innerHeight - 8) fb.scrollIntoView({ block: "end", behavior: "smooth" });
    }, 60);
  }

  function renderSplitSummary() {
    var st2 = stageOn();
    st2.appendChild(drillHead("문장 쪼개기 · 전환어", "이번 판 결과"));
    var wrap = el("div", "wk-summary");
    wrap.appendChild(el("p", "wk-sum-emoji", W.right === W.queue.length ? "🎉" : "✂️"));
    wrap.appendChild(el("p", "wk-sum-title", W.queue.length + "문제 중 " + W.right + "개 잘 다듬음"));
    wrap.appendChild(el("p", "wk-sum-sub", "한 문장에 아이디어 두 개가 들어가면 반드시 끊으세요. 전환어는 however · as a result · for example 세 개만 손에 붙여도 충분합니다."));
    var again = el("button", "wide-btn accent", "다시 풀기");
    again.type = "button";
    again.addEventListener("click", openSplit);
    wrap.appendChild(again);
    var toMenu = el("button", "wide-btn", "약점 훈련 메뉴로");
    toMenu.type = "button";
    toMenu.addEventListener("click", renderMenu);
    wrap.appendChild(toMenu);
    st2.appendChild(wrap);
    window.scrollTo(0, 0);
  }

  /* ---------------- 4. 1분 스피킹 · 필러 체크 ---------------- */
  var SP = {
    idx: -1, running: false, pending: false, startedAt: 0, tickId: null, seconds: 0,
    rec: null, chunks: [], url: null, stream: null,
    speech: null, speechOk: false, finalText: "", interim: "", restart: 0,
    lastSeconds: 0, resultTimer: null
  };

  function pickTopic() {
    var list = DATA.topics;
    if (!list.length) return null;
    if (db.lastTopic < 0 || db.lastTopic >= list.length) {
      db.lastTopic = Math.floor(Math.random() * list.length);
    } else {
      db.lastTopic = (db.lastTopic + 1) % list.length;
    }
    save();
    SP.idx = db.lastTopic;
    return list[SP.idx];
  }

  function openSpeak(newTopic) {
    W.kind = "topics";
    W.screen = "speak";
    if (newTopic || SP.idx < 0 || !DATA.topics[SP.idx]) pickTopic();
    renderSpeak();
  }

  function curTopic() { return DATA.topics[SP.idx] || DATA.topics[0]; }

  function renderSpeak() {
    stopMeters();
    var topic = curTopic();
    var st2 = stageOn();
    st2.appendChild(drillHead("1분 스피킹 · Ringle Lv.7 AI 피드백", "주제 " + (SP.idx + 1) + " / " + DATA.topics.length + " · 목표 Lv.7 (WPM 105~112, 필러 ≤ 3)"));

    if (!topic) {
      st2.appendChild(el("p", "empty-note", "스피킹 주제를 불러오지 못했어요."));
      return;
    }

    /* Gemini AI 키 연결 바 (브라우저 localStorage 전용) */
    var aiBar = el("div", "wk-aibar");
    var aiHead = el("div", "wk-aibar-head");
    var aiBadge = el("span", "wk-ai-badge" + (aiCfg.apiKey ? " on" : ""), aiCfg.apiKey ? "✨ Ringle Lv.7 AI 연결됨" : "🔑 Gemini AI 미연결 (로컬 지표만)");
    aiBadge.id = "wkAiBadge";
    aiHead.appendChild(aiBadge);
    var aiToggle = el("button", "wk-spk-btn inline", aiCfg.apiKey ? "키 설정" : "AI 연결하기");
    aiToggle.type = "button";
    aiHead.appendChild(aiToggle);
    aiBar.appendChild(aiHead);

    var aiForm = el("div", "wk-aibar-form hidden");
    aiForm.id = "wkAiForm";
    aiForm.appendChild(el("p", "wk-hintline", "Google AI Studio 무료 API 키를 입력하면 1분 스피킹 후 Ringle Lv.7(CAFS 4영역·문법 교정·Lv.7 리라이팅) AI 피드백을 바로 받습니다. 키는 이 기기 브라우저에만 저장됩니다."));
    var keyIn = el("input", "wk-key-input");
    keyIn.type = "password";
    keyIn.id = "wkApiKeyInput";
    keyIn.placeholder = "AIza... (Gemini API 키)";
    keyIn.value = aiCfg.apiKey || "";
    keyIn.setAttribute("autocomplete", "off");
    aiForm.appendChild(keyIn);
    var keyBtns = el("div", "wk-fb-acts");
    var saveKeyBtn = el("button", "wk-spk-btn", "💾 저장 및 테스트");
    saveKeyBtn.type = "button";
    var clearKeyBtn = el("button", "wk-spk-btn", "키 삭제");
    clearKeyBtn.type = "button";
    keyBtns.appendChild(saveKeyBtn);
    keyBtns.appendChild(clearKeyBtn);
    aiForm.appendChild(keyBtns);
    var aiMsg = el("p", "wk-hintline hidden");
    aiMsg.id = "wkAiMsg";
    aiForm.appendChild(aiMsg);
    aiBar.appendChild(aiForm);

    aiToggle.addEventListener("click", function () { aiForm.classList.toggle("hidden"); });
    saveKeyBtn.addEventListener("click", function () {
      var val = keyIn.value.trim();
      if (!val) { aiMsg.textContent = "API 키를 입력해 주세요."; aiMsg.className = "wk-hintline"; return; }
      aiCfg.apiKey = val; aiCfg.model = ""; aiCfg.modelDay = "";
      saveAiCfg();
      aiMsg.textContent = "🔄 Gemini 모델 연결 확인 중…";
      aiMsg.className = "wk-hintline";
      pickGeminiModel(val).then(function (m) {
        aiMsg.textContent = "✅ 연결 완료 (" + m + ")";
        aiBadge.textContent = "✨ Ringle Lv.7 AI 연결됨 (" + m + ")";
        aiBadge.className = "wk-ai-badge on";
        aiToggle.textContent = "키 설정";
      }).catch(function (err) {
        aiMsg.textContent = "⚠️ 연결 실패: " + (err && err.message ? err.message : "키를 확인해 주세요.");
      });
    });
    clearKeyBtn.addEventListener("click", function () {
      aiCfg.apiKey = ""; aiCfg.model = ""; aiCfg.modelDay = "";
      saveAiCfg();
      keyIn.value = "";
      aiBadge.textContent = "🔑 Gemini AI 미연결 (로컬 지표만)";
      aiBadge.className = "wk-ai-badge";
      aiToggle.textContent = "AI 연결하기";
      aiMsg.textContent = "저장된 API 키를 삭제했습니다.";
      aiMsg.className = "wk-hintline";
    });
    st2.appendChild(aiBar);

    var card = el("div", "wk-card2");
    var chip = el("div", "wk-topic-top");
    chip.appendChild(el("span", "wk-cat", topic.cat));
    chip.appendChild(el("span", "wk-cat", "1분 · 목표 Lv.7"));
    card.appendChild(chip);
    var q = el("div", "wk-topic-q");
    q.appendChild(el("p", "wk-topic-en", topic.en));
    q.appendChild(speakBtn(topic.en, "주제", "inline"));
    card.appendChild(q);
    card.appendChild(el("p", "wk-ko", "→ " + topic.ko));

    var guide = el("div", "wk-guide");
    guide.appendChild(el("p", "wk-guide-title", "Ringle Lv.7 3단 구조 가이드"));
    guide.appendChild(el("p", "wk-guide-line", "① 결론 먼저 — I think / In my view"));
    guide.appendChild(el("p", "wk-guide-line", "② 근거·경험 — For example / Specifically"));
    guide.appendChild(el("p", "wk-guide-line", "③ 마무리·대비 — However / As a result"));
    if (topic.words && topic.words.length) {
      var wrow = el("div", "wk-trans-row");
      topic.words.forEach(function (w) {
        var c = el("span", "wk-trans static", w);
        wrow.appendChild(c);
      });
      guide.appendChild(wrow);
    }
    card.appendChild(guide);
    st2.appendChild(card);

    var meter = el("div", "wk-meter");
    meter.id = "wkMeter";
    meter.appendChild(el("p", "wk-timer", "0:00"));
    meter.appendChild(el("p", "wk-timer-sub", "1분 목표 · 시작 전 1초 침묵"));
    st2.appendChild(meter);

    var acts = el("div", "wk-acts big");
    var rec = el("button", "wide-btn accent", "● 1분 말하기 시작");
    rec.type = "button";
    rec.id = "wkRec";
    rec.addEventListener("click", function () { if (SP.running) stopSpeak(true); else startSpeak(); });
    acts.appendChild(rec);
    st2.appendChild(acts);

    var live = el("div", "wk-live hidden");
    live.id = "wkLive";
    st2.appendChild(live);

    var result = el("div", "wk-result hidden");
    result.id = "wkResult";
    st2.appendChild(result);

    /* 최근 1분 스피킹 기록 추이 */
    if (db.speaks && db.speaks.length) {
      var hist = el("div", "wk-hist");
      hist.appendChild(el("p", "wk-kicker", "📈 최근 1분 스피킹 기록"));
      db.speaks.slice(0, 4).forEach(function (h) {
        var row = el("div", "wk-hist-row");
        row.appendChild(el("span", "wk-hist-date", h.date));
        row.appendChild(el("b", "wk-hist-lv", "Lv." + Number(h.level || 6).toFixed(1)));
        row.appendChild(el("span", "wk-hist-meta", "WPM " + h.wpm + " · 필러 " + h.fillers));
        hist.appendChild(row);
      });
      st2.appendChild(hist);
    }

    var manual = el("div", "wk-manual");
    manual.appendChild(el("p", "wk-kicker", "⌨️ 음성 인식이 안 될 때 / 텍스트로 Lv.7 진단"));
    manual.appendChild(el("p", "wk-hintline", "말한 내용을 그대로 옮겨 적거나 붙여 넣으면 같은 Ringle Lv.7 기준으로 분석합니다."));
    var ta = el("textarea", "wk-input");
    ta.id = "wkPaste";
    ta.rows = 4;
    ta.placeholder = "예: I think AI has changed our workflow significantly. For example, ...";
    ta.setAttribute("spellcheck", "false");
    manual.appendChild(ta);
    var an = el("button", "wide-btn", "붙여넣은 텍스트 Lv.7 분석");
    an.type = "button";
    an.addEventListener("click", function () {
      var txt = $("wkPaste").value;
      if (!normEn(txt)) { renderSpeakNote("분석할 텍스트를 먼저 입력해 주세요."); return; }
      showSpeechResult(txt, SP.lastSeconds || 60, true);
    });
    manual.appendChild(an);
    var nn = el("p", "wk-note hidden");
    nn.id = "wkNote";
    manual.appendChild(nn);
    st2.appendChild(manual);

    var other = el("button", "wide-btn", "🔄 다른 주제로");
    other.type = "button";
    other.addEventListener("click", function () { stopAll(); openSpeak(true); });
    st2.appendChild(other);

    if (!hasSpeechRecog()) {
      var warn = el("p", "wk-hintline", "이 브라우저는 음성 인식을 지원하지 않아요. 녹음은 그대로 되고, 들은 내용을 아래에 붙여 넣으면 속도·필러·AI 진단을 받을 수 있습니다. (Chrome·Safari 16+에서 인식 가능)");
      warn.id = "wkSpeechWarn";
      st2.insertBefore(warn, manual);
    }
    window.scrollTo(0, 0);
  }

  function renderSpeakNote(msg, cls) { note(msg, cls); }

  function hasSpeechRecog() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  function stopMeters() {
    if (SP.tickId) { clearInterval(SP.tickId); SP.tickId = null; }
  }

  function paintTimer() {
    var t = $("wkMeter");
    if (!t) return;
    var m = Math.floor(SP.seconds / 60), s = SP.seconds % 60;
    t.querySelector(".wk-timer").textContent = m + ":" + String(s).padStart(2, "0");
    t.querySelector(".wk-timer-sub").textContent = SP.seconds >= 60 ? "1분을 넘겼어요 · 정지 버튼을 누르세요" : "1분 목표 · 시작 전 1초 침묵";
  }

  function startSpeak() {
    if (SP.running || SP.pending) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      renderSpeakNote("이 브라우저에서는 녹음을 지원하지 않아요. 아래에 텍스트를 붙여 넣어 분석해 주세요.", "warn");
      return;
    }
    window.speechSynthesis && window.speechSynthesis.cancel();
    renderSpeakNote("");
    if (SP.resultTimer) { clearTimeout(SP.resultTimer); SP.resultTimer = null; }
    var res = $("wkResult");
    if (res) { res.className = "wk-result hidden"; res.innerHTML = ""; }
    var live = $("wkLive");
    if (live) { live.className = "wk-live"; live.innerHTML = ""; }

    SP.pending = true;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      if (!SP.pending) { try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} return; }
      SP.pending = false;
      SP.stream = stream;
      SP.chunks = [];
      try { SP.rec = new MediaRecorder(stream); } catch (e) { SP.rec = null; }
      if (SP.rec) {
        SP.rec.ondataavailable = function (e) { if (e.data && e.data.size) SP.chunks.push(e.data); };
        SP.rec.onstop = function () {
          try {
            if (SP.url) URL.revokeObjectURL(SP.url);
            var type = SP.chunks[0] ? SP.chunks[0].type : "audio/webm";
            SP.url = URL.createObjectURL(new Blob(SP.chunks, { type: type }));
          } catch (e) {}
        };
        SP.rec.start();
      }
      SP.running = true;
      SP.startedAt = Date.now();
      SP.seconds = 0;
      SP.finalText = "";
      SP.interim = "";
      paintTimer();
      var btn = $("wkRec");
      if (btn) { btn.textContent = "■ 말하기 중지"; btn.classList.add("recording"); }
      SP.tickId = setInterval(function () {
        SP.seconds = Math.floor((Date.now() - SP.startedAt) / 1000);
        paintTimer();
        paintLive();
        if (SP.seconds >= 75) stopSpeak(true);
      }, 250);
      startSpeechRecog();
    }).catch(function () {
      SP.pending = false;
      renderSpeakNote("마이크를 사용할 수 없어요. 브라우저 설정에서 마이크 권한을 허용해 주세요.", "warn");
    });
  }

  function startSpeechRecog() {
    if (!hasSpeechRecog()) { SP.speechOk = false; return; }
    var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    var r = new Rec();
    r.lang = "en-US";
    r.continuous = true;
    r.interimResults = true;
    r.maxAlternatives = 1;
    r.onresult = function (e) {
      var got = false;
      for (var i = e.resultIndex; i < e.results.length; i++) {
        var t = e.results[i][0].transcript;
        if (e.results[i].isFinal) { SP.finalText += " " + t; got = true; }
        else SP.interim = " " + t;
      }
      if (got) SP.interim = "";
      paintLive();
    };
    r.onerror = function (e) {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        SP.speechOk = false;
        renderSpeakNote("음성 인식 권한이 없어요. 녹음은 계속되고, 아래에 텍스트를 붙여 넣어 분석할 수 있습니다.", "warn");
      } else if (e.error === "audio-capture" || e.error === "aborted" || e.error === "network") {
        /* 녹음과 동시에 인식이 안 되는 기기 — 반복 재시도 대신 붙여넣기 안내로 넘김 */
        SP.speechOk = false;
        renderSpeakNote("이 기기에서는 녹음과 동시에 음성 인식이 안 돼요. 녹음을 듣고 아래 칸에 옮겨 적으면 같은 지표로 분석합니다.", "warn");
      }
    };
    r.onend = function () {
      if (SP.running && SP.speechOk && SP.restart < 30) {
        SP.restart += 1;
        try { r.start(); } catch (e) {}
      }
    };
    try { r.start(); SP.speech = r; SP.speechOk = true; SP.restart = 0; } catch (e) { SP.speechOk = false; }
  }

  function paintLive() {
    var live = $("wkLive");
    if (!live) return;
    var text = (SP.finalText + " " + SP.interim).replace(/\s+/g, " ").trim();
    if (!text) {
      live.className = "wk-live";
      live.innerHTML = "";
      var ph = el("p", "wk-live-ph", "듣는 중… 영어로 편하게 말해 보세요.");
      live.appendChild(ph);
      return;
    }
    live.className = "wk-live on";
    live.innerHTML = "";
    live.appendChild(markFillers(text));
  }

  function stopSpeak(showResult) {
    if (!SP.running) return;
    SP.running = false;
    stopMeters();
    SP.seconds = Math.floor((Date.now() - SP.startedAt) / 1000);
    SP.lastSeconds = SP.seconds;
    var btn = $("wkRec");
    if (btn) { btn.textContent = "● 다시 말하기"; btn.classList.remove("recording"); }
    try { if (SP.speech) SP.speech.stop(); } catch (e) {}
    try { if (SP.rec && SP.rec.state === "recording") SP.rec.stop(); } catch (e) {}
    if (SP.stream) { try { SP.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} SP.stream = null; }
    if (!showResult) return;
    var live = $("wkLive");
    if (live) live.className = "wk-live hidden";
    if (SP.resultTimer) clearTimeout(SP.resultTimer);
    SP.resultTimer = setTimeout(function () {
      SP.resultTimer = null;
      var text = (SP.finalText + " " + SP.interim).replace(/\s+/g, " ").trim();
      if (!text) {
        renderSpeakNote("음성이 인식되지 않았어요. 녹음을 다시 하거나, 아래 칸에 말한 내용을 붙여 넣어 주세요.", "warn");
        return;
      }
      showSpeechResult(text, SP.seconds, false);
    }, 700);
  }

  var HARD_FILL = ["uh", "uhm", "um", "erm", "er", "ah", "hmm", "yeah", "yep", "you know"];
  var SOFT_FILL = ["like", "actually", "basically", "literally"];

  function countWords(text) {
    return (String(text).match(/[A-Za-z][A-Za-z']*/g) || []).length;
  }

  function fillerStats(text) {
    var lower = " " + String(text).toLowerCase().replace(/[^a-z' ]/g, " ") + " ";
    var hard = {}, soft = {}, hardN = 0, softN = 0;
    HARD_FILL.forEach(function (w) {
      var n = (lower.match(new RegExp("\\b" + w.replace(/ /g, "\\s+") + "\\b", "g")) || []).length;
      if (n) { hard[w] = n; hardN += n; }
    });
    SOFT_FILL.forEach(function (w) {
      var n = (lower.match(new RegExp("\\b" + w + "\\b", "g")) || []).length;
      if (n) { soft[w] = n; softN += n; }
    });
    return { hard: hard, hardN: hardN, soft: soft, softN: softN };
  }

  function markFillers(text) {
    var wrap = el("p", "wk-transcript");
    var words = String(text).split(/(\s+)/);
    words.forEach(function (w) {
      var key = w.toLowerCase().replace(/[^a-z' ]/g, "").trim();
      if (!key) { wrap.appendChild(document.createTextNode(w)); return; }
      if (HARD_FILL.indexOf(key) >= 0) {
        wrap.appendChild(el("mark", "fill-hard", w));
      } else if (SOFT_FILL.indexOf(key) >= 0) {
        wrap.appendChild(el("mark", "fill-soft", w));
      } else {
        wrap.appendChild(document.createTextNode(w));
      }
    });
    return wrap;
  }

  function estimateLocalRingleLevel(wpm, fillers, transCount, words, avgLen, usedCount) {
    var score = 5.0;
    if (wpm >= 100 && wpm <= 122) score += 0.8; else if (wpm >= 85) score += 0.4;
    if (fillers <= 2) score += 0.6; else if (fillers <= 4) score += 0.3; else score -= 0.3;
    if (transCount >= 2) score += 0.5; else if (transCount === 1) score += 0.3;
    if (words >= 75) score += 0.4; else if (words >= 45) score += 0.2;
    if (avgLen >= 10 && avgLen <= 20) score += 0.3;
    if (usedCount >= 1) score += 0.2;
    return Math.max(4.0, Math.min(8.0, Math.round(score * 2) / 2));
  }

  function renderAiFeedbackBox(container, topic, text, metrics) {
    container.innerHTML = "";
    if (!aiCfg.apiKey) {
      var cta = el("div", "wk-ai-card");
      cta.appendChild(el("p", "wk-ai-title", "✨ Ringle Lv.7 AI 정밀 진단"));
      cta.appendChild(el("p", "wk-fb-sub", "상단 [AI 연결하기]에 무료 Gemini API 키를 넣으면 CAFS 4영역 점수(Complexity·Accuracy·Fluency·Structure), 내 발화 문법 교정 3개, Lv.7 업그레이드 모범 답변을 바로 받아 볼 수 있어요."));
      var openBtn = el("button", "wk-spk-btn", "🔑 Gemini AI 키 연결하기");
      openBtn.type = "button";
      openBtn.addEventListener("click", function () {
        var f = $("wkAiForm");
        if (f) { f.classList.remove("hidden"); f.scrollIntoView({ block: "center", behavior: "smooth" }); }
      });
      cta.appendChild(openBtn);
      container.appendChild(cta);
      return;
    }

    var box = el("div", "wk-ai-card");
    box.appendChild(el("p", "wk-ai-title", "✨ Ringle Lv.7 AI 정밀 진단 중…"));
    box.appendChild(el("p", "wk-fb-sub", "CAFS 4영역 채점 · 문법 교정 · Lv.7 리라이팅 생성 중"));
    container.appendChild(box);

    callGeminiRingleEval(topic, text, metrics).then(function (res) {
      var d = res.data || {};
      box.innerHTML = "";
      var top = el("div", "wk-ai-top");
      var lvVal = typeof d.estLevel === "number" ? d.estLevel : metrics.estLevel;
      top.appendChild(el("span", "wk-lv-pill" + (lvVal >= 7 ? " pass" : ""), "AI 예상 Lv." + Number(lvVal).toFixed(1) + " / 목표 7.0"));
      top.appendChild(el("span", "wk-ai-model", res.model));
      box.appendChild(top);

      if (d.summaryKo) box.appendChild(el("p", "wk-ai-summary", d.summaryKo));

      /* CAFS 4영역 점수 바 */
      var sc = d.scores || {};
      var sn = d.scoreNotes || {};
      var pillars = [
        { k: "complexity", label: "Complexity · 어휘/표현" },
        { k: "accuracy", label: "Accuracy · 문법 정확성" },
        { k: "fluency", label: "Fluency · 유창성" },
        { k: "structure", label: "Structure · 논리/전환어" }
      ];
      var cafs = el("div", "wk-cafs");
      pillars.forEach(function (p) {
        var val = Math.max(1, Math.min(10, Number(sc[p.k]) || 6));
        var row = el("div", "wk-cafs-row");
        var meta = el("div", "wk-cafs-meta");
        meta.appendChild(el("span", null, p.label));
        meta.appendChild(el("b", null, val + " / 10"));
        row.appendChild(meta);
        var track = el("div", "wk-cafs-track");
        var fill = el("div", "wk-cafs-fill" + (val >= 7 ? " ok" : ""));
        fill.style.width = (val * 10) + "%";
        track.appendChild(fill);
        row.appendChild(track);
        if (sn[p.k]) row.appendChild(el("p", "wk-cafs-note", sn[p.k]));
        cafs.appendChild(row);
      });
      box.appendChild(cafs);

      /* 핵심 문법·표현 교정 */
      if (Array.isArray(d.corrections) && d.corrections.length) {
        box.appendChild(el("p", "wk-cmp-label", "✏️ 핵심 교정 (내 발화 → Lv.7)"));
        d.corrections.slice(0, 3).forEach(function (c) {
          var item = el("div", "wk-corr-item");
          if (c.before) item.appendChild(el("p", "wk-corr-before", "× " + c.before));
          if (c.after) {
            var afterRow = el("div", "wk-corr-after-row");
            afterRow.appendChild(el("p", "wk-corr-after", "✓ " + c.after));
            afterRow.appendChild(speakBtn(c.after, "듣기", "inline"));
            item.appendChild(afterRow);
          }
          if (c.reasonKo) item.appendChild(el("p", "wk-corr-reason", c.reasonKo));
          box.appendChild(item);
        });
      }

      /* Lv.7 업그레이드 모범 답변 */
      if (d.lv7Upgrade) {
        var up = el("div", "wk-cmp");
        up.appendChild(el("p", "wk-cmp-label", "🏆 Lv.7 업그레이드 버전 (내 답변 리라이팅)"));
        up.appendChild(el("p", "wk-cmp-line answer", d.lv7Upgrade));
        var upActs = el("div", "wk-fb-acts");
        upActs.appendChild(speakBtn(d.lv7Upgrade, "Lv.7 답변 듣기"));
        up.appendChild(upActs);
        box.appendChild(up);
      }

      if (d.nextMissionKo) {
        var nm = el("div", "wk-point");
        nm.appendChild(el("p", "wk-point-label", "🎯 다음 1분 미션: " + d.nextMissionKo));
        box.appendChild(nm);
      }

      /* 기록 레벨을 AI 추정치로 보정 */
      if (db.speaks && db.speaks[0] && typeof d.estLevel === "number") {
        db.speaks[0].level = d.estLevel;
        save();
      }
    }).catch(function (err) {
      box.innerHTML = "";
      box.appendChild(el("p", "wk-ai-title", "⚠️ AI 진단 실패"));
      box.appendChild(el("p", "wk-fb-sub", (err && err.message) ? err.message : "네트워크 또는 API 키를 확인해 주세요."));
      var retry = el("button", "wk-spk-btn", "🔄 다시 진단");
      retry.type = "button";
      retry.addEventListener("click", function () { renderAiFeedbackBox(container, topic, text, metrics); });
      box.appendChild(retry);
    });
  }

  function showSpeechResult(text, seconds, fromPaste) {
    var box = $("wkResult");
    if (!box) return;
    box.innerHTML = "";
    box.className = "wk-result";
    var topic = curTopic();
    var words = countWords(text);
    var assumed = !(seconds > 10); /* 너무 짧은 녹음은 60초 기준으로 계산 */
    var dur = assumed ? 60 : seconds;
    var wpm = words ? Math.round(words / (dur / 60)) : 0;
    var f = fillerStats(text);
    var m = Math.floor(dur / 60), s = dur % 60;
    var trans = TRANS.filter(function (w) { return hasTrans(text, w); });
    var sents = String(text).split(/[.!?]+/).map(function (x) { return x.trim(); }).filter(Boolean);
    var avgLen = sents.length ? Math.round(words / sents.length) : 0;
    var lowerText = normEn(text);
    var usedWords = (topic && topic.words ? topic.words : []).filter(function (w) { return lowerText.indexOf(normEn(w)) >= 0; });
    var estLevel = estimateLocalRingleLevel(wpm, f.hardN + f.softN, trans.length, words, avgLen, usedWords.length);

    /* 기록 저장 */
    db.speaks = db.speaks || [];
    db.speaks.unshift({ date: todayKey(), topicId: topic ? topic.id : "", wpm: wpm, fillers: f.hardN + f.softN, level: estLevel });
    if (db.speaks.length > 10) db.speaks = db.speaks.slice(0, 10);
    db.days[todayKey()] = (db.days[todayKey()] || 0) + 1;
    save();

    var grid = el("div", "wk-metrics");
    function metric(v, label, cls) {
      var c = el("div", "wk-metric" + (cls ? " " + cls : ""));
      c.appendChild(el("b", null, v));
      c.appendChild(el("span", null, label));
      return c;
    }
    grid.appendChild(metric("Lv." + estLevel.toFixed(1), "로컬 추정 · 목표 7.0", estLevel >= 7 ? "ok" : estLevel >= 6 ? "warn" : ""));
    var wpmCls = wpm >= 100 && wpm <= 118 ? "ok" : wpm > 0 ? "warn" : "";
    grid.appendChild(metric(wpm ? String(wpm) : "–", "WPM · 목표 105~112", wpmCls));
    grid.appendChild(metric(m + ":" + String(s).padStart(2, "0") + " (" + words + "단어)", assumed ? "60초 기준" : "발화 시간"));
    grid.appendChild(metric(String(f.hardN + f.softN), "필러 · 목표 3 이하", (f.hardN + f.softN) <= 3 ? "ok" : "bad"));
    box.appendChild(grid);

    var detail = [];
    Object.keys(f.hard).forEach(function (k) { detail.push(k + " " + f.hard[k]); });
    if (detail.length) box.appendChild(el("p", "wk-fb-sub", "필러 — " + detail.join(" · ")));
    var soft = [];
    Object.keys(f.soft).forEach(function (k) { soft.push(k + " " + f.soft[k]); });
    if (soft.length) box.appendChild(el("p", "wk-fb-sub dim", "습관 표현(참고) — " + soft.join(" · ")));

    box.appendChild(el("p", "wk-fb-sub", trans.length ? "전환어 — " + trans.join(", ") : "전환어가 하나도 없어요. However / For example 중 하나를 꼭 넣어 보세요."));
    if (topic && topic.words && topic.words.length) {
      box.appendChild(el("p", "wk-fb-sub", usedWords.length ? "추천 표현 활용 — " + usedWords.join(", ") : "추천 표현(" + topic.words.join(" · ") + ")을 다음 판에 1개 이상 넣어 보세요."));
    }
    box.appendChild(el("p", "wk-fb-sub", "문장 " + sents.length + "개 · 평균 " + avgLen + "단어"));

    var verdict = [];
    if (wpm >= 100 && wpm <= 118) verdict.push("속도는 좋아요"); else if (wpm && wpm < 100) verdict.push("조금만 더 빠르게(필러 대신 1초 침묵)"); else if (wpm > 118) verdict.push("조금 천천히 또박또박");
    if (f.hardN <= 3) verdict.push("필러도 잘 눌렀습니다"); else verdict.push("uh/yeah를 " + f.hardN + "번 — 다음엔 3번 이하");
    if (!trans.length) verdict.push("전환어 1개 추가");
    var vp = el("div", "wk-point");
    vp.appendChild(el("p", "wk-point-label", "📌 " + verdict.join(" · ")));
    box.appendChild(vp);

    /* Ringle Lv.7 AI 정밀 진단 컨테이너 */
    var aiWrap = el("div", "wk-ai-wrap");
    box.appendChild(aiWrap);
    renderAiFeedbackBox(aiWrap, topic, text, { wpm: wpm, fillers: f.hardN + f.softN, sents: sents.length, trans: trans, estLevel: estLevel });

    var tr = el("div", "wk-cmp");
    tr.appendChild(el("p", "wk-cmp-label", fromPaste ? "붙여넣은 발화" : "인식된 발화"));
    tr.appendChild(markFillers(text));
    box.appendChild(tr);

    var acts = el("div", "wk-fb-acts");
    if (SP.url) {
      var play = el("button", "wk-spk-btn", "▶ 내 녹음 듣기");
      play.type = "button";
      play.addEventListener("click", function () { new Audio(SP.url).play().catch(function () {}); });
      acts.appendChild(play);
    }
    var again = el("button", "wk-spk-btn", "● 다시 말하기");
    again.type = "button";
    again.addEventListener("click", function () { if (!SP.running) startSpeak(); });
    acts.appendChild(again);
    box.appendChild(acts);

    if (fromPaste && assumed) {
      box.appendChild(el("p", "wk-hintline", "녹음 시간이 짧아 WPM은 60초 기준으로 계산했습니다. 직접 1분 녹음하면 실제 속도가 나옵니다."));
    }
    box.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  /* ---------------- 정리 ---------------- */
  function stopAll() {
    SP.pending = false;
    if (SP.resultTimer) { clearTimeout(SP.resultTimer); SP.resultTimer = null; }
    if (SP.running) stopSpeak(false);
    stopMeters();
    try { if (SP.speech) SP.speech.stop(); } catch (e) {}
    try { if (SP.rec && SP.rec.state === "recording") SP.rec.stop(); } catch (e) {}
    if (SP.stream) { try { SP.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} SP.stream = null; }
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  }

  window.WEAKUI = {
    render: function () {
      if (W.screen === "menu" || !$("weakStage").firstChild) renderMenu();
      else document.body.classList.add("drilling");
    },
    menu: renderMenu,
    blur: stopAll,
    /* 매일 학습(study.js)이 같은 Gemini 키를 쓰게 하는 문 */
    ai: {
      key: function () { return aiCfg.apiKey; },
      setKey: function (v) { aiCfg.apiKey = String(v || "").trim(); aiCfg.model = ""; aiCfg.modelDay = ""; saveAiCfg(); }
    },
    total: function () { return DATA.fixes.length + DATA.chunks.length + DATA.splits.length; }
  };
})();
