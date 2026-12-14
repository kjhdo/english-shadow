/* 셰도우 — 리스닝·쉐도잉 연습 앱 */
window.__shadowErrors = [];
window.addEventListener("error", function (e) {
  try { window.__shadowErrors.push(String((e && e.message) || e)); } catch (err) {}
});
window.addEventListener("unhandledrejection", function (e) {
  try { window.__shadowErrors.push("promise: " + String((e && e.reason) || e)); } catch (err) {}
});

(function () {
  "use strict";

  /* ---------------- 저장소 ---------------- */
  const KEY = "shadow.v1";
  const USER_KEY = "shadow.user.v1";

  const store = Object.assign(
    { done: {}, book: {}, scores: {}, last: {} },
    safeParse(localStorage.getItem(KEY))
  );

  function safeParse(s) {
    try { return s ? JSON.parse(s) : {}; } catch (e) { return {}; }
  }
  function saveStore() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
  }
  function userVideos() {
    const arr = safeParse(localStorage.getItem(USER_KEY));
    return Array.isArray(arr) ? arr : [];
  }
  function saveUserVideos(arr) {
    try { localStorage.setItem(USER_KEY, JSON.stringify(arr)); } catch (e) {}
  }
  function sKey(videoId, idx) { return videoId + ":" + idx; }
  function isDone(v, i) { return !!store.done[sKey(v.videoId, i)]; }
  function isBook(v, i) { return !!store.book[sKey(v.videoId, i)]; }

  /* ---------------- 공용 ---------------- */
  const $ = (id) => document.getElementById(id);
  const allVideos = () => (window.VIDEOS || []).concat(userVideos());
  const findVideo = (id) => allVideos().filter((v) => v.id === id)[0];

  function fmtTime(sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m + ":" + String(s).padStart(2, "0");
  }
  function tokenize(s) {
    // 화자 구분용 "/" 는 단어 카드에서 제외합니다.
    return String(s).trim().split(/\s+/).filter((w) => w && w !== "/");
  }
  function normWord(w) {
    return String(w).toLowerCase().replace(/[^a-z0-9']/g, "");
  }
  function normWords(s) {
    return tokenize(s).map(normWord).filter(Boolean);
  }
  function shuffle(a) {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
  }

  /* ---------------- 악센트 ---------------- */
  const ACCENT = {
    US: { flag: "🇺🇸", code: "US", label: "미국식", lang: "en-US" },
    UK: { flag: "🇬🇧", code: "UK", label: "영국식", lang: "en-GB" }
  };
  function accentOf(v) {
    const raw = String((v && v.accent) || "").toUpperCase();
    if (raw === "US" || raw === "UK") return ACCENT[raw];
    if (raw.indexOf("영국") >= 0 || raw === "GB") return ACCENT.UK;
    return null;
  }

  /* ---------------- 상태 ---------------- */
  const S = {
    accent: "all",
    lang: "en-US",
    video: null,
    idx: 0,
    player: null,
    playerReady: false,
    playing: false,
    segStart: null,
    segEnd: null,
    loop: false,
    rate: 1,
    showEn: true,
    showKo: false,
    tab: "listen",
    qtype: "scramble",
    quiz: null,
    rec: null,
    recChunks: [],
    recUrl: null,
    recTimer: null,
    recStart: 0,
    speech: null,
    speechOn: false
  };

  const cur = () => (S.video ? S.video.sentences[S.idx] : null);

  /* ---------------- 화면 전환 ---------------- */
  function show(view) {
    ["home", "practice", "review"].forEach((v) => $(v).classList.toggle("hidden", v !== view));
    window.scrollTo(0, 0);
  }

  /* ---------------- 홈 ---------------- */
  function renderHome() {
    const list = $("videoList");
    list.innerHTML = "";
    const vids = allVideos().filter((v) => {
      if (S.accent === "all") return true;
      const a = accentOf(v);
      return !!a && a.code === S.accent;
    });
    if (!vids.length) {
      const empty = document.createElement("p");
      empty.className = "empty-note";
      empty.textContent = S.accent === "UK"
        ? "영국식 클립이 없어요. + 버튼으로 영국 영상과 자막을 직접 추가할 수 있습니다."
        : "미국식 클립이 없어요. + 버튼으로 영상과 자막을 직접 추가할 수 있습니다.";
      list.appendChild(empty);
    }

    vids.forEach((v) => {
      const total = v.sentences.length;
      const done = v.sentences.filter((_, i) => isDone(v, i)).length;
      const pct = total ? Math.round((done / total) * 100) : 0;

      const card = document.createElement("div");
      card.className = "video-card";
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.innerHTML =
        '<div class="thumb">' +
        '<img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + v.videoId + '/mqdefault.jpg">' +
        (v.duration ? '<span class="len">' + fmtTime(v.duration) + "</span>" : "") +
        "</div>" +
        '<div class="vc-body">' +
        '<div class="vc-title"></div>' +
        '<div class="vc-badges"></div>' +
        '<div class="vc-meta"></div>' +
        '<div class="vc-progress"><i style="width:' + pct + '%"></i></div>' +
        "</div>";
      card.querySelector(".vc-title").textContent = v.title;

      const badges = card.querySelector(".vc-badges");
      const ac = accentOf(v);
      if (ac) {
        const t = document.createElement("span");
        t.className = "tag accent-tag accent-" + ac.code.toLowerCase();
        t.textContent = ac.flag + " " + ac.code;
        badges.appendChild(t);
      }
      if (v.level) {
        const t = document.createElement("span");
        t.className = "tag level-" + v.level;
        t.textContent = v.level;
        badges.appendChild(t);
      }
      if (v.topic) {
        const t = document.createElement("span");
        t.className = "tag";
        t.textContent = v.topic;
        badges.appendChild(t);
      }
      if (v.user) {
        const t = document.createElement("span");
        t.className = "tag";
        t.textContent = "내 영상";
        badges.appendChild(t);
      }

      card.querySelector(".vc-meta").textContent =
        (ac ? ac.label + " · " : "") + (v.channel || "") +
        (total ? " · " + total + "문장 · " + done + "개 완료" : " · 문장 없음");

      card.addEventListener("click", () => openVideo(v.id));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") openVideo(v.id);
      });

      if (v.user) {
        const del = document.createElement("button");
        del.className = "ghost-btn small";
        del.style.alignSelf = "center";
        del.textContent = "✕";
        del.setAttribute("aria-label", "내 영상 삭제");
        del.addEventListener("click", (e) => {
          e.stopPropagation();
          if (confirm("이 영상을 목록에서 지울까요?")) {
            saveUserVideos(userVideos().filter((x) => x.id !== v.id));
            renderHome();
            stats();
          }
        });
        card.appendChild(del);
      }

      list.appendChild(card);
    });

    stats();
  }

  function stats() {
    const vids = allVideos();
    let done = 0, started = 0;
    vids.forEach((v) => {
      const d = v.sentences.filter((_, i) => isDone(v, i)).length;
      done += d;
      if (d > 0) started++;
    });
    $("statDone").textContent = done;
    $("statVideos").textContent = started;
    $("statVideosAll").textContent = vids.length;
    $("statBook").textContent = Object.keys(store.book).filter((k) => store.book[k]).length;
  }

  /* ---------------- YouTube ---------------- */
  let ytPromise = null;
  function loadYT() {
    if (window.YT && window.YT.Player) return Promise.resolve();
    if (ytPromise) return ytPromise;
    ytPromise = new Promise((resolve) => {
      window.onYouTubeIframeAPIReady = resolve;
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    });
    return ytPromise;
  }

  async function ensurePlayer(videoId) {
    await loadYT();
    if (!S.player) {
      S.player = new YT.Player("playerTarget", {
        videoId: videoId,
        playerVars: {
          rel: 0,
          playsinline: 1,
          modestbranding: 1,
          controls: 1,
          origin: location.origin
        },
        events: {
          onReady: onReady,
          onStateChange: onState,
          onError: onPlayerError
        }
      });
    } else {
      S.player.cueVideoById(videoId);
    }
  }

  function onReady() {
    S.playerReady = true;
    try { S.player.setPlaybackRate(S.rate); } catch (e) {}
    try { S.player.setOption("captions", "track", {}); } catch (e) {}
    const s = cur();
    if (s) {
      S.segStart = s.start;
      S.segEnd = s.end;
      S.player.seekTo(Math.max(0, s.start - 0.6), true);
    }
    tickStart();
  }

  function onState(e) {
    const YT_ = window.YT;
    S.playing = e.data === YT_.PlayerState.PLAYING;
    $("playBtn").textContent = S.playing ? "❚❚" : "▶";
    $("miniPlay").textContent = S.playing ? "❚❚" : "▶";
  }

  function onPlayerError() {
    const box = $("quizFeedback");
    box.className = "feedback bad";
    box.innerHTML = "<strong>이 영상을 재생할 수 없어요.</strong>유튜브에서 임베드가 막힌 영상일 수 있습니다. 유튜브 앱에서 직접 열어 확인해 보세요.";
    box.classList.remove("hidden");
  }

  let tickId = null;
  function tickStart() {
    if (tickId) return;
    tickId = setInterval(() => {
      if (!S.playerReady || !S.player || !S.player.getCurrentTime) return;
      let t = 0;
      try { t = S.player.getCurrentTime(); } catch (e) { return; }
      const s = cur();
      if (s) {
        const within = Math.min(1, Math.max(0, (t - s.start) / Math.max(0.2, s.end - s.start)));
        $("sentenceProgress").style.width = (within * 100).toFixed(1) + "%";
      }
      if (S.segEnd != null && t >= S.segEnd - 0.04) {
        if (S.loop) {
          try { S.player.seekTo(S.segStart + 0.01, true); S.player.playVideo(); } catch (e) {}
        } else {
          try { S.player.pauseVideo(); } catch (e) {}
          S.segEnd = null;
        }
      }
    }, 120);
  }

  /* ---------------- 영상 열기 ---------------- */
  function openVideo(id) {
    const v = findVideo(id);
    if (!v) return;
    S.video = v;
    S.idx = Math.min(store.last[id] || 0, Math.max(0, v.sentences.length - 1));
    S.segEnd = null;

    show("practice");
    $("pTitle").textContent = v.title;
    $("pMeta").textContent = [v.channel, v.level, v.sentences.length + "문장"].filter(Boolean).join(" · ");
    const ac = accentOf(v);
    const acEl = $("pAccent");
    if (ac) {
      acEl.textContent = ac.flag + " " + ac.code;
      acEl.className = "p-accent accent-" + ac.code.toLowerCase();
      acEl.classList.remove("hidden");
      setSpeechLang(ac.lang);
    } else {
      acEl.classList.add("hidden");
      setSpeechLang("en-US");
    }
    $("miniTitle").textContent = v.title;
    $("ytLink").href = "https://www.youtube.com/watch?v=" + v.videoId;

    ensurePlayer(v.videoId);
    setTab("listen");
    renderSentence(true);
  }

  function renderSentence(seekOnly) {
    const v = S.video, s = cur();
    if (!v) return;

    if (!s) {
      $("nowEn").textContent = "이 영상에는 문장이 없어요. 자막 파일을 함께 올리면 문장 학습을 할 수 있습니다.";
      $("nowKo").classList.add("hidden");
      $("nowIndex").textContent = "—";
      $("bookmarkBtn").textContent = "☆";
      $("quizArea").innerHTML = "";
      $("tipBody").textContent = "";
      document.querySelector(".mode-tabs").classList.add("hidden");
      document.querySelector(".bottom-nav").classList.add("hidden");
      ["listen", "speak", "list"].forEach((t) => $("tab-" + t).classList.add("hidden"));
      return;
    }
    document.querySelector(".mode-tabs").classList.remove("hidden");
    document.querySelector(".bottom-nav").classList.remove("hidden");

    $("nowIndex").textContent = (S.idx + 1) + " / " + v.sentences.length;
    $("nowEn").textContent = s.en;
    $("nowEn").classList.toggle("blurred", !S.showEn);
    const ko = $("nowKo");
    ko.textContent = s.ko || "(해석 없음)";
    ko.classList.toggle("hidden", !S.showKo);
    $("tipBody").textContent = s.tip || "이 문장에는 표현 노트가 없습니다.";
    $("tipBody").classList.toggle("hidden", $("tipToggle").dataset.open !== "1");
    $("bookmarkBtn").textContent = isBook(v, S.idx) ? "★" : "☆";
    $("sentenceProgress").style.width = "0%";

    store.last[v.id] = S.idx;
    saveStore();

    if (seekOnly && S.playerReady) {
      S.segStart = s.start;
      S.segEnd = s.end;
      try { S.player.seekTo(Math.max(0, s.start - 0.6), true); } catch (e) {}
    }

    buildQuiz();
    renderSentenceList();
    renderSpeakStats();
  }

  function selectSentence(i, play) {
    const v = S.video;
    if (!v || !v.sentences.length) return;
    S.idx = (i + v.sentences.length) % v.sentences.length;
    renderSentence(true);
    if (play) playSentence();
  }

  function playSentence() {
    const s = cur();
    if (!s || !S.playerReady) return;
    S.segStart = s.start;
    S.segEnd = s.end;
    try {
      S.player.seekTo(s.start, true);
      S.player.playVideo();
      S.player.setPlaybackRate(S.rate);
    } catch (e) {}
    setTimeout(() => {
      if (!S.playing) {
        $("autoplayNote").classList.remove("hidden");
        setTimeout(() => $("autoplayNote").classList.add("hidden"), 6000);
      }
    }, 900);
  }

  /* ---------------- 퀴즈 ---------------- */
  const STOP = ("a an the and or but if so to of in on at for with from by as is are was were be been " +
    "it its this that these those you your i we they he she my our their not no do does did have has " +
    "had will would can could should up out about into than then there here what which who how why " +
    "when just more most very much many one").split(" ");

  function buildQuiz() {
    const s = cur();
    const area = $("quizArea");
    const fb = $("quizFeedback");
    fb.classList.add("hidden");
    area.innerHTML = "";
    if (!s) return;

    $("quizHint").textContent = S.qtype === "scramble"
      ? "문장을 먼저 듣고, 단어를 순서대로 눌러 문장을 완성해 보세요."
      : "들은 문장에서 빠진 단어를 아래 단어 중에서 골라 넣어 보세요.";

    if (S.qtype === "scramble") buildScramble(s);
    else buildBlank(s);
  }

  const chipCache = {};

  function buildScramble(s) {
    const words = tokenize(s.en);
    const ck = S.video.videoId + ":" + S.idx;
    if (!chipCache[ck]) chipCache[ck] = shuffle(words.map((w, i) => ({ w: w, i: i })));
    const chips = chipCache[ck];
    S.quiz = { sig: "sc:" + S.idx + ":" + S.qtype, answer: [], chips: chips, done: false };

    const row = document.createElement("div");
    row.className = "answer-row";
    row.id = "answerRow";

    const bank = document.createElement("div");
    bank.className = "chips";
    bank.id = "chipBank";

    chips.forEach((c, i) => {
      const b = document.createElement("button");
      b.className = "chip";
      b.textContent = c.w;
      b.dataset.pos = String(i);
      b.addEventListener("click", () => placeWord(i, c.w, b));
      bank.appendChild(b);
    });

    $("quizArea").appendChild(row);
    $("quizArea").appendChild(bank);
  }

  function placeWord(pos, word, el) {
    if (S.quiz.done) return;
    S.quiz.answer.push({ pos: pos, w: word });
    el.classList.add("used");

    const row = $("answerRow");
    const b = document.createElement("button");
    b.className = "chip placed";
    b.textContent = word;
    b.dataset.pos = String(pos);
    b.addEventListener("click", () => {
      if (S.quiz.done) return;
      S.quiz.answer = S.quiz.answer.filter((a) => a.pos !== pos);
      const bankChip = document.querySelector('#chipBank .chip[data-pos="' + pos + '"]');
      if (bankChip) bankChip.classList.remove("used");
      b.remove();
    });
    row.appendChild(b);

    const target = tokenize(cur().en);
    if (S.quiz.answer.length === target.length) checkScramble();
  }

  function checkScramble() {
    const target = tokenize(cur().en).map(normWord).filter(Boolean);
    const given = S.quiz.answer.map((a) => normWord(a.w)).filter(Boolean);
    let good = 0;
    for (let i = 0; i < target.length; i++) if (target[i] === given[i]) good++;
    const ok = good === target.length;

    const row = $("answerRow");
    if (ok) {
      S.quiz.done = true;
      row.style.borderColor = "rgba(52,211,153,.6)";
      markDone();
      feedback(true, "정답입니다!", "완성: " + cur().en);
    } else {
      row.classList.add("shake");
      setTimeout(() => row.classList.remove("shake"), 420);
      feedback(false, "조금 달라요. (" + good + "/" + target.length + " 단어 일치)",
        "다시 듣고 순서를 확인해 보세요. 힌트를 누르면 첫 단어를 채워 줍니다.");
      // 틀린 자리 표시
      Array.from(row.children).forEach((c, i) => {
        c.style.borderColor = target[i] === normWord(c.textContent) ? "rgba(52,211,153,.5)" : "rgba(248,113,113,.6)";
      });
    }
  }

  function buildBlank(s) {
    const words = tokenize(s.en);
    const cand = [];
    words.forEach((w, i) => {
      const n = normWord(w);
      if (n.length >= 4 && STOP.indexOf(n) === -1) cand.push(i);
    });
    if (cand.length < 2) {
      $("quizArea").innerHTML = '<p class="quiz-hint">이 문장은 빈칸 퀴즈에 적합하지 않아요. 단어 배열로 연습해 보세요.</p>';
      return;
    }
    const picks = [];
    const step = Math.max(1, Math.floor(cand.length / 3));
    for (let k = 0; k < cand.length && picks.length < 3; k += step) picks.push(cand[k]);
    if (picks.length < 2) picks.push(cand[cand.length - 1]);
    const blanks = Array.from(new Set(picks)).sort((a, b) => a - b);

    const pool = [];
    allVideos().forEach((v) => v.sentences.forEach((x) => {
      tokenize(x.en).forEach((w) => {
        const n = normWord(w);
        if (n.length >= 4 && STOP.indexOf(n) === -1) pool.push(w.replace(/[^A-Za-z'-]/g, ""));
      });
    }));
    const correct = blanks.map((i) => words[i].replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, ""));
    const distract = shuffle(pool.filter((w) => correct.indexOf(w.toLowerCase()) === -1)).slice(0, 3);

    const bankWords = shuffle(correct.concat(distract).map((w) => ({ w: w, correct: correct.indexOf(w) >= 0 })));
    S.quiz = { sig: "bl:" + S.idx + ":" + S.qtype, blanks: blanks, words: words, filled: [], bank: bankWords, done: false };

    const line = document.createElement("div");
    line.className = "blank-line";
    line.id = "blankLine";
    let bi = 0;
    words.forEach((w, i) => {
      if (blanks.indexOf(i) >= 0) {
        const slot = document.createElement("span");
        slot.className = "blank-slot";
        slot.dataset.blank = String(bi);
        slot.textContent = "·····";
        slot.addEventListener("click", () => clearSlot(bi));
        line.appendChild(slot);
        bi++;
      } else {
        const sp = document.createElement("span");
        sp.textContent = w + " ";
        line.appendChild(sp);
      }
    });

    const bank = document.createElement("div");
    bank.className = "chips";
    bank.id = "blankBank";
    bankWords.forEach((b, i) => {
      const el = document.createElement("button");
      el.className = "chip";
      el.textContent = b.w;
      el.dataset.bi = String(i);
      el.addEventListener("click", () => fillSlot(b.w, el));
      bank.appendChild(el);
    });

    $("quizArea").appendChild(line);
    $("quizArea").appendChild(bank);
  }

  function fillSlot(word, el) {
    if (!S.quiz || S.quiz.done) return;
    const slots = Array.from(document.querySelectorAll("#blankLine .blank-slot"));
    const next = slots.filter((s) => !s.classList.contains("filled"))[0];
    if (!next) return;
    next.classList.add("filled");
    next.textContent = word;
    next.dataset.word = word;
    el.classList.add("used");
    if (slots.every((s) => s.classList.contains("filled"))) checkBlank();
  }

  function clearSlot(bi) {
    if (!S.quiz || S.quiz.done) return;
    const slot = document.querySelector('#blankLine .blank-slot[data-blank="' + bi + '"]');
    if (!slot || !slot.dataset.word) return;
    const word = slot.dataset.word;
    slot.classList.remove("filled", "ok", "bad");
    slot.textContent = "·····";
    delete slot.dataset.word;
    const chip = Array.from(document.querySelectorAll("#blankBank .chip")).filter(
      (c) => c.textContent === word && c.classList.contains("used")
    )[0];
    if (chip) chip.classList.remove("used");
  }

  function checkBlank() {
    const slots = Array.from(document.querySelectorAll("#blankLine .blank-slot"));
    const target = S.quiz.blanks.map((i) => normWord(S.quiz.words[i]));
    let good = 0;
    slots.forEach((slot, i) => {
      const ok = normWord(slot.dataset.word || "") === target[i];
      slot.classList.remove("filled");
      slot.classList.add(ok ? "ok" : "bad");
      if (ok) good++;
    });
    if (good === target.length) {
      S.quiz.done = true;
      markDone();
      feedback(true, "정답입니다!", "완성: " + cur().en);
    } else {
      feedback(false, "빈칸 " + good + "/" + target.length + "개를 맞혔어요.",
        "틀린 빈칸을 눌러 지우고 다시 들어 보세요.");
      const line = $("blankLine");
      line.classList.add("shake");
      setTimeout(() => line.classList.remove("shake"), 420);
    }
  }

  function feedback(ok, title, body) {
    const box = $("quizFeedback");
    box.className = "feedback " + (ok ? "ok" : "bad");
    box.innerHTML = "<strong>" + title + "</strong><span class='correction'></span>";
    box.querySelector(".correction").textContent = body;
    box.classList.remove("hidden");
  }

  function markDone() {
    const v = S.video;
    store.done[sKey(v.videoId, S.idx)] = true;
    saveStore();
    renderSentenceList();
    renderSpeakStats();
  }

  /* ---------------- 문장 목록 ---------------- */
  function renderSentenceList() {
    const v = S.video;
    if (!v) return;
    const ul = $("sentenceList");
    ul.innerHTML = "";
    v.sentences.forEach((s, i) => {
      const li = document.createElement("li");
      if (i === S.idx) li.className = "active";
      li.innerHTML =
        '<span class="idx">' + String(i + 1).padStart(2, "0") + "</span>" +
        '<span class="txt"></span>' +
        '<span class="mark"></span>';
      const txt = li.querySelector(".txt");
      txt.textContent = s.en;
      const small = document.createElement("small");
      small.textContent = fmtTime(s.start) + (isDone(v, i) ? " · 완료" : "");
      txt.appendChild(small);
      const mark = li.querySelector(".mark");
      mark.textContent = isBook(v, i) ? "★" : isDone(v, i) ? "✓" : "";
      mark.className = "mark " + (isBook(v, i) ? "book" : "done");
      li.addEventListener("click", () => {
        selectSentence(i, false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      ul.appendChild(li);
    });
  }

  /* ---------------- 쉐도잉 ---------------- */
  function renderSpeakStats() {
    const v = S.video;
    if (!v) return;
    const key = sKey(v.videoId, S.idx);
    $("bestScore").textContent = store.scores[key] ? store.scores[key] + "%" : "—";
    $("doneCount").textContent = v.sentences.filter((_, i) => isDone(v, i)).length;
  }

  async function toggleRecord() {
    if (S.rec && S.rec.state === "recording") {
      S.rec.stop();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("이 브라우저에서는 녹음을 지원하지 않습니다.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      S.recChunks = [];
      S.rec = new MediaRecorder(stream);
      S.rec.ondataavailable = (e) => { if (e.data && e.data.size) S.recChunks.push(e.data); };
      S.rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(S.recChunks, { type: S.recChunks[0] ? S.recChunks[0].type : "audio/webm" });
        if (S.recUrl) URL.revokeObjectURL(S.recUrl);
        S.recUrl = URL.createObjectURL(blob);
        $("recPreview").classList.remove("hidden");
        $("dlRec").href = S.recUrl;
        $("recordBtn").classList.remove("recording");
        $("recordBtn").textContent = "● 녹음 시작";
        clearInterval(S.recTimer);
      };
      S.rec.start();
      S.recStart = Date.now();
      $("recordBtn").classList.add("recording");
      $("recordBtn").textContent = "■ 녹음 중지";
      S.recTimer = setInterval(() => {
        const d = (Date.now() - S.recStart) / 1000;
        $("recTimer").textContent = fmtTime(Math.floor(d / 60) * 60 + (d % 60));
      }, 250);
    } catch (e) {
      alert("마이크를 사용할 수 없습니다. 브라우저 설정에서 마이크 권한을 허용해 주세요.");
    }
  }

  function playRecording() {
    if (!S.recUrl) return;
    new Audio(S.recUrl).play();
  }

  function comparePlay() {
    const s = cur();
    if (!s) return;
    playSentence();
    const dur = Math.max(0.8, (s.end - s.start) / S.rate) * 1000 + 600;
    setTimeout(playRecording, dur);
  }

  function setupSpeech() {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec) {
      $("speechFallback").classList.remove("hidden");
      $("speakCheckBtn").disabled = true;
      $("speakCheckBtn").style.opacity = ".5";
      return;
    }
    S.speech = new Rec();
    S.speech.lang = S.lang;
    S.speech.interimResults = false;
    S.speech.continuous = false;
    S.speech.maxAlternatives = 1;
    S.speech.onresult = (e) => {
      const text = e.results[0][0].transcript || "";
      showSpeechResult(text);
    };
    S.speech.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        speechMsg("마이크 권한이 필요합니다. 브라우저에서 마이크를 허용해 주세요.");
      } else if (e.error === "no-speech") {
        speechMsg("소리가 인식되지 않았어요. 문장을 조금 크게 따라 말해 보세요.");
      } else {
        speechMsg("음성 인식에 실패했어요. 다시 시도해 주세요. (" + e.error + ")");
      }
    };
    S.speech.onend = () => {
      S.speechOn = false;
      $("speakCheckBtn").textContent = "🎤 발음 체크";
    };
  }

  function speechMsg(msg) {
    const box = $("speechResult");
    box.className = "feedback bad";
    box.innerHTML = "<strong>잠깐!</strong><span></span>";
    box.querySelector("span").textContent = msg;
    box.classList.remove("hidden");
  }

  function setSpeechLang(lang) {
    S.lang = lang === "en-GB" ? "en-GB" : "en-US";
    if (S.speech) {
      try { S.speech.lang = S.lang; } catch (e) {}
    }
    const btn = $("langToggle");
    if (btn) {
      btn.textContent = S.lang === "en-GB" ? "🇬🇧 en-GB" : "🇺🇸 en-US";
      btn.dataset.lang = S.lang;
    }
  }

  function startSpeech() {
    if (!S.speech) return;
    if (S.speechOn) { S.speech.stop(); return; }
    S.speechOn = true;
    $("speakCheckBtn").textContent = "● 듣는 중…";
    try { S.speech.start(); } catch (e) { S.speechOn = false; }
  }

  function showSpeechResult(heard) {
    const s = cur();
    if (!s) return;
    const target = tokenize(s.en).map((w) => ({ raw: w, n: normWord(w) })).filter((x) => x.n);
    const said = normWords(heard);

    // LCS로 일치 단어 표시
    const m = target.length, n = said.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        dp[i][j] = target[i].n === said[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const okFlags = new Array(m).fill(false);
    let i = 0, j = 0;
    while (i < m && j < n) {
      if (target[i].n === said[j]) { okFlags[i] = true; i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
      else j++;
    }
    const matched = okFlags.filter(Boolean).length;
    const score = Math.round((matched / m) * 100);

    const key = sKey(S.video.videoId, S.idx);
    if (!store.scores[key] || store.scores[key] < score) {
      store.scores[key] = score;
      saveStore();
    }
    if (score >= 80) markDone();

    const box = $("speechResult");
    box.className = "feedback " + (score >= 80 ? "ok" : "bad");
    box.innerHTML = "<strong>일치율 " + score + "% (" + matched + "/" + m + " 단어)</strong>" +
      '<div class="diff-en" id="diffEn"></div>' +
      '<div class="recognized" id="recognized"></div>';
    const diff = box.querySelector("#diffEn");
    target.forEach((t2, k) => {
      const sp = document.createElement("span");
      sp.className = "w " + (okFlags[k] ? "ok" : "miss");
      sp.textContent = t2.raw;
      diff.appendChild(sp);
      diff.appendChild(document.createTextNode(" "));
    });
    box.querySelector("#recognized").textContent = "들린 문장: " + (heard || "(인식된 말이 없음)");
    box.classList.remove("hidden");
    renderSpeakStats();
  }

  /* ---------------- 복습 ---------------- */
  function renderReview() {
    const list = $("reviewList");
    list.innerHTML = "";
    let count = 0;
    allVideos().forEach((v) => {
      v.sentences.forEach((s, i) => {
        if (!isBook(v, i)) return;
        count++;
        const card = document.createElement("div");
        card.className = "video-card";
        card.setAttribute("role", "button");
        card.innerHTML =
          '<div class="thumb"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + v.videoId + '/mqdefault.jpg"></div>' +
          '<div class="vc-body"><div class="vc-title"></div><div class="vc-meta"></div></div>';
        card.querySelector(".vc-title").textContent = s.en;
        card.querySelector(".vc-meta").textContent = v.title + " · " + (i + 1) + "번 문장";
        card.addEventListener("click", () => {
          S.idx = i;
          store.last[v.id] = i;
          saveStore();
          openVideo(v.id);
        });
        list.appendChild(card);
      });
    });
    $("reviewEmpty").classList.toggle("hidden", count > 0);
  }

  /* ---------------- 자막 파싱 ---------------- */
  function parseTimecode(tc) {
    const m = tc.trim().match(/(\d+):(\d{2}):(\d{2})[.,](\d{1,3})/);
    if (!m) return null;
    return (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) + (+m[4].padEnd(3, "0")) / 1000;
  }

  function parseSubtitle(text) {
    const cues = [];
    const blocks = text.replace(/\r/g, "").split(/\n{2,}/);
    blocks.forEach((b) => {
      const lines = b.split("\n").filter((l) => l.trim() !== "");
      if (!lines.length) return;
      const idx = lines.findIndex((l) => l.indexOf("-->") >= 0);
      if (idx < 0) return;
      const parts = lines[idx].split("-->");
      const st = parseTimecode(parts[0]);
      const et = parseTimecode(parts[1] || "");
      if (st == null || et == null) return;
      const txt = lines.slice(idx + 1).join(" ").replace(/<[^>]+>/g, "").trim();
      if (txt) cues.push({ start: st, end: et, text: txt });
    });
    return cues;
  }

  function cuesToSentences(cues) {
    const out = [];
    let buf = [], start = null, end = null;
    cues.forEach((c) => {
      if (/^\(.*\)$/.test(c.text.trim())) return;
      if (start != null && c.start - end > 0.9 && buf.length) {
        out.push({ start: start, end: end, en: buf.join(" ") });
        buf = []; start = null;
      }
      if (start == null) start = c.start;
      buf.push(c.text);
      end = c.end;
      const joined = buf.join(" ");
      if (/[.!?]["')\]]?$/.test(c.text.trim()) || joined.length > 140) {
        out.push({ start: start, end: end, en: joined });
        buf = []; start = null; end = null;
      }
    });
    if (buf.length) out.push({ start: start, end: end, en: buf.join(" ") });
    return out.map((s) => ({
      start: Math.round(s.start * 10) / 10,
      end: Math.round(s.end * 10) / 10,
      en: s.en.replace(/\s+/g, " ").replace(/\s+([,.!?])/g, "$1"),
      ko: "",
      tip: ""
    }));
  }

  function parseYouTubeId(url) {
    const u = String(url).trim();
    let m = u.match(/(?:youtube\.com\/watch\?[^#]*v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/|youtube\.com\/live\/)([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
    if (/^[A-Za-z0-9_-]{11}$/.test(u)) return u;
    return null;
  }

  /* ---------------- 이벤트 연결 ---------------- */
  function bind() {
    Array.from(document.querySelectorAll(".accent-chip")).forEach((chip) => {
      chip.addEventListener("click", () => {
        S.accent = chip.dataset.accent || "all";
        document.querySelectorAll(".accent-chip").forEach((c) => c.classList.toggle("on", c === chip));
        renderHome();
      });
    });

    $("langToggle").addEventListener("click", () => {
      setSpeechLang(S.lang === "en-US" ? "en-GB" : "en-US");
    });

    $("openAdd").addEventListener("click", () => {
      $("addSheet").classList.remove("hidden");
      $("addError").classList.add("hidden");
      $("addUrl").value = "";
      $("addSub").value = "";
    });
    $("addCancel").addEventListener("click", () => $("addSheet").classList.add("hidden"));
    $("addSheet").addEventListener("click", (e) => {
      if (e.target === $("addSheet")) $("addSheet").classList.add("hidden");
    });
    $("addConfirm").addEventListener("click", addVideo);

    $("openReview").addEventListener("click", () => { renderReview(); show("review"); });
    $("reviewBack").addEventListener("click", () => { show("home"); renderHome(); });

    $("backHome").addEventListener("click", () => { show("home"); renderHome(); });

    $("collapseBtn").addEventListener("click", () => {
      $("playerWrap").classList.add("hidden");
      $("miniBar").classList.remove("hidden");
    });
    $("expandBtn").addEventListener("click", () => {
      $("miniBar").classList.add("hidden");
      $("playerWrap").classList.remove("hidden");
    });
    $("miniPlay").addEventListener("click", () => {
      if (!S.playerReady) return;
      if (S.playing) S.player.pauseVideo();
      else playSentence();
    });

    $("playBtn").addEventListener("click", () => {
      if (!S.playerReady) return;
      if (S.playing) S.player.pauseVideo();
      else playSentence();
    });
    $("prevBtn").addEventListener("click", () => selectSentence(S.idx - 1, true));
    $("nextBtn").addEventListener("click", () => selectSentence(S.idx + 1, true));
    $("prevBtn2").addEventListener("click", () => selectSentence(S.idx - 1, true));
    $("nextBtn2").addEventListener("click", () => selectSentence(S.idx + 1, true));

    $("loopBtn").addEventListener("click", () => {
      S.loop = !S.loop;
      $("loopBtn").classList.toggle("on", S.loop);
      $("loopBtn").setAttribute("aria-pressed", String(S.loop));
    });

    $("speedRow").addEventListener("click", (e) => {
      const b = e.target.closest(".speed");
      if (!b) return;
      S.rate = parseFloat(b.dataset.rate);
      Array.from($("speedRow").children).forEach((c) => c.classList.toggle("on", c === b));
      if (S.playerReady) { try { S.player.setPlaybackRate(S.rate); } catch (err) {} }
    });

    $("enToggle").addEventListener("click", () => {
      S.showEn = !S.showEn;
      $("enToggle").classList.toggle("on", S.showEn);
      $("enToggle").setAttribute("aria-pressed", String(S.showEn));
      $("nowEn").classList.toggle("blurred", !S.showEn);
    });
    $("koToggle").addEventListener("click", () => {
      S.showKo = !S.showKo;
      $("koToggle").classList.toggle("on", S.showKo);
      $("koToggle").setAttribute("aria-pressed", String(S.showKo));
      $("nowKo").classList.toggle("hidden", !S.showKo);
    });
    $("nowEn").addEventListener("click", () => {
      if (!S.showEn) {
        $("nowEn").classList.remove("blurred");
        setTimeout(() => { if (!S.showEn) $("nowEn").classList.add("blurred"); }, 2500);
      }
    });

    $("tipToggle").addEventListener("click", () => {
      const open = $("tipToggle").dataset.open === "1";
      $("tipToggle").dataset.open = open ? "0" : "1";
      $("tipBody").classList.toggle("hidden", open);
    });

    document.querySelectorAll(".mode-tab").forEach((b) => {
      b.addEventListener("click", () => setTab(b.dataset.tab));
    });
    document.querySelectorAll(".qtype").forEach((b) => {
      b.addEventListener("click", () => {
        S.qtype = b.dataset.qtype;
        document.querySelectorAll(".qtype").forEach((c) => c.classList.toggle("on", c === b));
        S.quiz = null;
        buildQuiz();
      });
    });

    $("replayBtn").addEventListener("click", playSentence);
    $("resetQuizBtn").addEventListener("click", () => { S.quiz = null; buildQuiz(); });
    $("hintBtn").addEventListener("click", () => {
      if (!S.quiz) return;
      if (S.qtype === "scramble") {
        const words = tokenize(cur().en);
        const want = words[S.quiz.answer.length];
        if (!want) return;
        const bank = Array.from(document.querySelectorAll("#chipBank .chip:not(.used)"));
        const target = bank.filter((c) => normWord(c.textContent) === normWord(want))[0];
        if (target) target.click();
      } else {
        const slot = document.querySelector("#blankLine .blank-slot:not(.filled)");
        const targetIdx = slot ? parseInt(slot.dataset.blank, 10) : 0;
        const answer = normWord(S.quiz.words[S.quiz.blanks[targetIdx]]);
        const chip = Array.from(document.querySelectorAll("#blankBank .chip:not(.used)")).filter(
          (c) => normWord(c.textContent) === answer
        )[0];
        if (chip) chip.click();
      }
    });

    $("bookmarkBtn").addEventListener("click", () => {
      const k = sKey(S.video.videoId, S.idx);
      store.book[k] = !store.book[k];
      saveStore();
      $("bookmarkBtn").textContent = store.book[k] ? "★" : "☆";
      renderSentenceList();
      stats();
    });

    $("recordBtn").addEventListener("click", toggleRecord);
    $("playRecBtn").addEventListener("click", playRecording);
    $("compareBtn").addEventListener("click", comparePlay);
    $("speakCheckBtn").addEventListener("click", startSpeech);
  }

  function setTab(tab) {
    S.tab = tab;
    document.querySelectorAll(".mode-tab").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
    ["listen", "speak", "list"].forEach((t) => $("tab-" + t).classList.toggle("hidden", t !== tab));
    if (tab === "speak") renderSpeakStats();
    if (tab === "listen") buildQuiz();
    if (tab === "list") renderSentenceList();
  }

  function addVideo() {
    const url = $("addUrl").value.trim();
    const file = $("addSub").files[0];
    const err = $("addError");
    err.classList.add("hidden");

    if (!url) {
      err.textContent = "유튜브 링크를 입력해 주세요.";
      err.classList.remove("hidden");
      return;
    }
    const vid = parseYouTubeId(url);
    if (!vid) {
      err.textContent = "유튜브 링크 형식이 아니에요. 예: https://www.youtube.com/watch?v=XXXXXXXXXXX";
      err.classList.remove("hidden");
      return;
    }

    const finish = (sentences) => {
      const item = {
        id: "u_" + vid + "_" + Date.now(),
        user: true,
        videoId: vid,
        title: "내 영상 " + vid,
        channel: "직접 추가",
        level: "",
        topic: "",
        duration: sentences.length ? Math.ceil(sentences[sentences.length - 1].end) : 0,
        sentences: sentences
      };
      const arr = userVideos();
      arr.unshift(item);
      saveUserVideos(arr);
      $("addSheet").classList.add("hidden");
      renderHome();
      openVideo(item.id);
    };

    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const cues = parseSubtitle(String(reader.result));
        if (!cues.length) {
          err.textContent = "자막에서 문장을 찾지 못했어요. .srt 또는 .vtt 파일인지 확인해 주세요.";
          err.classList.remove("hidden");
          return;
        }
        finish(cuesToSentences(cues));
      };
      reader.readAsText(file);
    } else {
      finish([]);
    }
  }

  /* ---------------- 시작 ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    renderHome();
    bind();
    window.__shadow = S;
    requestAnimationFrame(() => {
      // 연습 화면에서 접근성: 처음엔 홈
    });

    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("sw.js").catch(() => {});
      });
    }
    setSpeechLang("en-US");
    setTimeout(setupSpeech, 400);
  });
})();
