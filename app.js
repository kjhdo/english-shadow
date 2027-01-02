/* 셰도우 — 듣기 → 자막 확인 → 따라 말하기 단일 루프 */
window.__shadowErrors = [];
window.addEventListener("error", function (e) {
  try { window.__shadowErrors.push(String((e && e.message) || e)); } catch (err) {}
});
window.addEventListener("unhandledrejection", function (e) {
  try { window.__shadowErrors.push("promise: " + String((e && e.reason) || e)); } catch (err) {}
});

(function () {
  "use strict";

  /* ---------------- 저장소 (기존 키 구조 유지) ---------------- */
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
  /* 단어장 저장소 (v15). 기존 shadow.v1 / shadow.user.v1 은 그대로 둡니다. */
  const VOCAB_KEY = "shadow.vocab.v1";
  const vocabDb = (function () {
    const raw = safeParse(localStorage.getItem(VOCAB_KEY));
    const db = { v: 1, items: {}, stats: {} };
    if (raw && typeof raw === "object") {
      if (raw.items && typeof raw.items === "object") db.items = raw.items;
      if (raw.stats && typeof raw.stats === "object") db.stats = raw.stats;
    }
    return db;
  })();
  function saveVocab() {
    try { localStorage.setItem(VOCAB_KEY, JSON.stringify(vocabDb)); } catch (e) {}
  }
  function vKey(videoId, idx, expr) { return videoId + "|" + idx + "|" + expr; }
  function isSaved(k) { return !!vocabDb.items[k]; }
  function savedCount() { return Object.keys(vocabDb.items).filter((k) => vocabDb.items[k]).length; }
  function vStat(k) { return vocabDb.stats[k] || null; }
  function isMastered(k) {
    const st = vStat(k);
    return !!st && st.right >= 3 && st.streak >= 2;
  }
  function toggleSaved(k) {
    if (vocabDb.items[k]) delete vocabDb.items[k];
    else vocabDb.items[k] = Date.now();
    saveVocab();
    stats();
    return !!vocabDb.items[k];
  }
  function recordVocabAnswer(it, correct) {
    const st = vocabDb.stats[it.key] || { right: 0, wrong: 0, streak: 0, seen: 0 };
    if (correct) { st.right += 1; st.streak += 1; }
    else { st.wrong += 1; st.streak = 0; }
    st.seen = Date.now();
    vocabDb.stats[it.key] = st;
    saveVocab();
  }

  function sKey(videoId, idx) { return videoId + ":" + idx; }
  function isDone(v, i) { return !!store.done[sKey(v.videoId, i)]; }
  function isBook(v, i) { return !!store.book[sKey(v.videoId, i)]; }
  function doneCount(v) { return v.sentences.filter((_, i) => isDone(v, i)).length; }

  /* ---------------- 공용 ---------------- */
  const $ = (id) => document.getElementById(id);
  const builtin = () => (window.VIDEOS || []).slice();
  const allVideos = () => builtin().concat(userVideos());
  const findVideo = (id) => allVideos().filter((v) => v.id === id)[0];

  function fmtTime(sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m + ":" + String(s).padStart(2, "0");
  }
  function fmtLength(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    const m = Math.floor(sec / 60), s = sec % 60;
    if (m >= 60) return Math.floor(m / 60) + "시간 " + (m % 60) + "분";
    if (m > 0) return m + "분" + (s ? " " + s + "초" : "");
    return s + "초";
  }
  const WEEK = ["일", "월", "화", "수", "목", "금", "토"];
  function fmtDate(d) {
    const m = String(d || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return "";
    const dt = new Date(+m[1], +m[2] - 1, +m[3]);
    return m[1] + "." + m[2] + "." + m[3] + " (" + WEEK[dt.getDay()] + ")";
  }
  function tokenize(s) {
    return String(s).trim().split(/\s+/).filter((w) => w && w !== "/");
  }
  function normWord(w) {
    return String(w).toLowerCase().replace(/[^a-z0-9']/g, "");
  }
  function normWords(s) {
    return tokenize(s).map(normWord).filter(Boolean);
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
    pastExtra: 0,
    video: null,
    idx: 0,
    revealed: false,
    player: null,
    playerReady: false,
    playing: false,
    segStart: null,
    segEnd: null,
    fullMode: false,
    pendingFullWatch: false,
    activeChunk: -1,
    quiz: null,
    loop: false,
    rate: 1,
    curtain: true,
    rec: null,
    recChunks: [],
    recUrl: null,
    recTimer: null,
    recStart: 0,
    speech: null,
    speechOn: false,
    lang: "en-US"
  };

  const cur = () => (S.video ? S.video.sentences[S.idx] : null);

  /* ---------------- 구(phrase) ---------------- */
  function chunksOf(s) {
    if (!s) return [];
    const arr = Array.isArray(s.chunks) ? s.chunks.filter((c) => c && c.end > c.start) : [];
    return arr.length ? arr : [{ start: s.start, end: s.end, en: s.en }];
  }
  const curChunks = () => chunksOf(cur());

  /* ---------------- 화면 전환 ---------------- */
  const TAB_VIEWS = ["home", "study", "vocab", "weak"];

  function show(view) {
    ["home", "practice", "review", "study", "vocab", "weak"].forEach((v) => $(v).classList.toggle("hidden", v !== view));
    document.body.classList.toggle("with-tabs", TAB_VIEWS.indexOf(view) >= 0);
    Array.from(document.querySelectorAll(".tab-btn")).forEach((b) => b.classList.toggle("on", b.dataset.view === view));
    if (view !== "weak" && window.WEAKUI) window.WEAKUI.blur();
    if (view !== "study") { document.body.classList.remove("quizzing"); if (window.STUDYUI) window.STUDYUI.blur(); }
    window.scrollTo(0, 0);
  }

  function openWeak() {
    if (window.WEAKUI) window.WEAKUI.blur();
    show("weak");
    if (window.WEAKUI) window.WEAKUI.render();
  }

  function openStudy() {
    show("study");
    if (window.STUDYUI) window.STUDYUI.render();
  }

  /* 매일 학습(study.js)이 단어장을 읽고 쓰는 문. 기록은 그대로 shadow.vocab.v1 */
  window.FL = {
    vocabItems: () => allVocabItems(),
    isSaved: isSaved,
    isMastered: isMastered,
    record: recordVocabAnswer
  };

  /* ---------------- 홈 ---------------- */
  function todayPick() {
    const vids = builtin();
    if (!vids.length) return null;
    const dated = vids.filter((v) => v.date);
    if (!dated.length) return vids[0];
    return dated.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
  }

  function badge(text, cls) {
    const t = document.createElement("span");
    t.className = "tag " + (cls || "");
    t.textContent = text;
    return t;
  }

  const PAST_DEFAULT = 6;
  const PAST_STEP = 10;

  function renderHome() {
    const pick = todayPick();
    const done = pick ? doneCount(pick) : 0;
    const total = pick ? pick.sentences.length : 0;
    const inProgress = done > 0 && done < total;
    renderHero(pick, inProgress);

    const builtins = builtin();
    const cont = allVideos().filter((v) => {
      if (pick && v.id === pick.id) return false;
      const d = doneCount(v);
      return d > 0 && d < v.sentences.length;
    });
    const contSec = $("continueSection");
    contSec.classList.toggle("hidden", !cont.length);
    const contList = $("continueList");
    contList.innerHTML = "";
    cont.forEach((v) => contList.appendChild(videoCard(v, true)));

    const shownIds = {};
    if (pick) shownIds[pick.id] = 1;
    cont.forEach((v) => { shownIds[v.id] = 1; });

    const past = builtins
      .filter((v) => !shownIds[v.id])
      .filter((v) => {
        if (S.accent === "all") return true;
        const a = accentOf(v);
        return !!a && a.code === S.accent;
      })
      .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));

    const pastList = $("pastList");
    pastList.innerHTML = "";
    const pastMore = $("pastMore");
    if (!past.length) {
      const p = document.createElement("p");
      p.className = "empty-note";
      p.textContent = S.accent === "UK"
        ? "영국식 클립이 더 없어요. ＋ 버튼으로 영상과 자막을 직접 추가할 수 있습니다."
        : "미국식 클립이 더 없어요. ＋ 버튼으로 영상과 자막을 직접 추가할 수 있습니다.";
      pastList.appendChild(p);
      if (pastMore) {
        pastMore.innerHTML = "";
        pastMore.classList.add("hidden");
      }
    } else {
      const unseen = past.filter((v) => !v.sentences.length || doneCount(v) < v.sentences.length);
      const completed = past.filter((v) => v.sentences.length > 0 && doneCount(v) >= v.sentences.length);
      const ordered = unseen.concat(completed);
      const baseCount = Math.max(PAST_DEFAULT, unseen.length);
      const limit = Math.min(ordered.length, baseCount + S.pastExtra);
      ordered.slice(0, limit).forEach((v) => pastList.appendChild(videoCard(v, false)));

      if (pastMore) {
        const remaining = ordered.length - limit;
        pastMore.innerHTML = "";
        if (remaining <= 0 && S.pastExtra === 0) {
          pastMore.classList.add("hidden");
        } else {
          pastMore.classList.remove("hidden");
          if (remaining > 0) {
            const moreBtn = document.createElement("button");
            moreBtn.type = "button";
            moreBtn.className = "wide-btn";
            moreBtn.textContent = "더 보기 (" + remaining + "개 남음)";
            moreBtn.addEventListener("click", () => {
              S.pastExtra += PAST_STEP;
              renderHome();
            });
            pastMore.appendChild(moreBtn);
          }
          if (S.pastExtra > 0) {
            const foldBtn = document.createElement("button");
            foldBtn.type = "button";
            foldBtn.className = "wide-btn";
            foldBtn.textContent = "접기";
            foldBtn.addEventListener("click", () => {
              S.pastExtra = 0;
              renderHome();
            });
            pastMore.appendChild(foldBtn);
          }
        }
      }
    }

    const mine = userVideos();
    $("mineSection").classList.toggle("hidden", !mine.length);
    const mineList = $("mineList");
    mineList.innerHTML = "";
    mine.forEach((v) => mineList.appendChild(videoCard(v, true)));

    stats();
  }

  function renderHero(v, inProgress) {
    const slot = $("heroSlot");
    slot.innerHTML = "";
    if (!v) return;

    const total = v.sentences.length;
    const done = doneCount(v);
    const ac = accentOf(v);

    const card = document.createElement("article");
    card.className = "hero";
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");

    const thumb = document.createElement("div");
    thumb.className = "hero-thumb";
    thumb.style.backgroundImage = "url(https://i.ytimg.com/vi/" + v.videoId + "/hqdefault.jpg)";
    const shade = document.createElement("div");
    shade.className = "hero-shade";
    thumb.appendChild(shade);
    card.appendChild(thumb);

    const body = document.createElement("div");
    body.className = "hero-body";

    const top = document.createElement("div");
    top.className = "hero-top";
    const label = document.createElement("span");
    label.className = "hero-label";
    label.textContent = "오늘의 추천";
    top.appendChild(label);
    if (v.date) {
      const d = document.createElement("span");
      d.className = "hero-date";
      d.textContent = fmtDate(v.date);
      top.appendChild(d);
    }
    body.appendChild(top);

    const h2 = document.createElement("h2");
    h2.className = "hero-title";
    h2.textContent = v.title;
    body.appendChild(h2);

    const meta = document.createElement("p");
    meta.className = "hero-meta";
    meta.textContent = [v.channel, v.level].filter(Boolean).join(" · ");
    body.appendChild(meta);

    const badges = document.createElement("div");
    badges.className = "hero-badges";
    if (ac) badges.appendChild(badge(ac.flag + " " + ac.code, "accent-tag accent-" + ac.code.toLowerCase()));
    if (total) badges.appendChild(badge(total + "문장"));
    if (v.duration) badges.appendChild(badge(fmtLength(v.duration)));
    body.appendChild(badges);

    if (v.desc) {
      const desc = document.createElement("p");
      desc.className = "hero-desc";
      desc.textContent = v.desc;
      body.appendChild(desc);
    }

    if (total) {
      const bar = document.createElement("div");
      bar.className = "vc-progress hero-progress";
      const fill = document.createElement("i");
      fill.style.width = Math.round((done / total) * 100) + "%";
      bar.appendChild(fill);
      body.appendChild(bar);
      const pct = document.createElement("p");
      pct.className = "hero-progress-text";
      pct.textContent = done ? done + " / " + total + "문장 완료" : "아직 시작 전";
      body.appendChild(pct);
    }

    const completed = total > 0 && done >= total;
    const cta = document.createElement("button");
    cta.className = "hero-cta";
    cta.textContent = completed ? "✓ 오늘 완료 · 다시 보기" : (inProgress ? "이어서 연습하기" : "오늘의 연습 시작");
    cta.addEventListener("click", (e) => { e.stopPropagation(); openVideo(v.id); });
    body.appendChild(cta);

    if (completed) {
      const fw = document.createElement("button");
      fw.className = "hero-cta-sub";
      fw.type = "button";
      fw.textContent = "🎬 전체 영상 한 번 쭉 보기";
      fw.addEventListener("click", (e) => { e.stopPropagation(); openVideo(v.id, 0, true); });
      body.appendChild(fw);
    }

    card.appendChild(body);
    card.addEventListener("click", () => openVideo(v.id));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") openVideo(v.id);
    });
    slot.appendChild(card);
  }

  function videoCard(v, showProgress) {
    const total = v.sentences.length;
    const done = doneCount(v);
    const pct = total ? Math.round((done / total) * 100) : 0;
    const ac = accentOf(v);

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
      (showProgress ? '<div class="vc-progress"><i style="width:' + pct + '%"></i></div>' : "") +
      "</div>";
    card.querySelector(".vc-title").textContent = v.title;

    const badges = card.querySelector(".vc-badges");
    if (ac) badges.appendChild(badge(ac.flag + " " + ac.code, "accent-tag accent-" + ac.code.toLowerCase()));
    if (v.level) badges.appendChild(badge(v.level, "level-" + v.level));
    if (v.user) badges.appendChild(badge("내 영상"));
    if (total && done >= total) badges.appendChild(badge("완료", "tag-done"));
    else if (done > 0) badges.appendChild(badge("진행 중", "tag-progress"));

    card.querySelector(".vc-meta").textContent = total
      ? (v.date ? fmtDate(v.date) + " · " : "") + (v.channel || "") + " · " + done + "/" + total + "문장"
      : (v.date ? fmtDate(v.date) + " · " : "") + (v.channel || "") + " · 문장 없음";

    card.addEventListener("click", () => openVideo(v.id));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") openVideo(v.id);
    });

    if (v.user) {
      const del = document.createElement("button");
      del.className = "ghost-btn small del-btn";
      del.textContent = "✕";
      del.setAttribute("aria-label", "내 영상 삭제");
      del.addEventListener("click", (e) => {
        e.stopPropagation();
        if (confirm("이 영상을 목록에서 지울까요?")) {
          saveUserVideos(userVideos().filter((x) => x.id !== v.id));
          renderHome();
        }
      });
      card.appendChild(del);
    }
    return card;
  }

  function stats() {
    const vids = allVideos();
    let done = 0;
    vids.forEach((v) => { done += doneCount(v); });
    $("statDone").textContent = done;
    $("statBook").textContent = Object.keys(store.book).filter((k) => store.book[k]).length;
    $("statVocab").textContent = savedCount();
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
        events: { onReady: onReady, onStateChange: onState, onError: onPlayerError }
      });
    } else {
      S.player.cueVideoById(videoId);
      if (S.pendingFullWatch) {
        setTimeout(() => { if (S.pendingFullWatch) startFullWatch(); }, 220);
      }
    }
  }

  function onReady() {
    S.playerReady = true;
    try { S.player.setPlaybackRate(S.rate); } catch (e) {}
    try { S.player.setOption("captions", "track", {}); } catch (e) {}
    tickStart();
    if (S.pendingFullWatch) {
      startFullWatch();
      return;
    }
    const s = cur();
    if (s) {
      S.segStart = s.start;
      S.segEnd = s.end;
      try { S.player.seekTo(Math.max(0, s.start - 0.3), true); } catch (e) {}
    }
  }

  function onState(e) {
    S.playing = e.data === window.YT.PlayerState.PLAYING;
    if (S.fullMode) {
      if (e.data === window.YT.PlayerState.ENDED) {
        stopFullWatch(false);
      }
      setPlayLabel();
      return;
    }
    if (S.playing) {
      const s = cur();
      if (s && S.segEnd == null) {
        S.segStart = s.start;
        S.segEnd = s.end;
        try { S.player.setPlaybackRate(S.rate); } catch (err) {}
        try {
          const t = S.player.getCurrentTime();
          if (t < s.start - 0.5 || t >= s.end - 0.1) {
            S.player.seekTo(s.start, true);
          }
        } catch (err) {}
      }
    }
    setPlayLabel();
  }

  function onPlayerError() {
    showNote("이 영상은 유튜브에서 임베드 재생이 막혀 있을 수 있어요. 유튜브 앱에서 직접 확인해 보세요.");
  }

  function showNote(msg) {
    const box = $("autoplayNote");
    box.textContent = msg;
    box.classList.remove("hidden");
    setTimeout(() => box.classList.add("hidden"), 6000);
  }

  let tickId = null;
  function tickStart() {
    if (tickId) return;
    tickId = setInterval(() => {
      if (!S.playerReady || !S.player || !S.player.getCurrentTime) return;
      let t;
      try { t = S.player.getCurrentTime(); } catch (e) { return; }
      if (S.fullMode) {
        const v = S.video;
        let dur = 0;
        try { dur = S.player.getDuration ? S.player.getDuration() : 0; } catch (e) {}
        if (!dur && v && v.duration) dur = v.duration;
        const pct = dur > 0 ? Math.min(1, Math.max(0, t / dur)) : 0;
        $("sentenceProgress").style.width = (pct * 100).toFixed(1) + "%";
        $("fwTime").textContent = fmtTime(t) + " / " + fmtTime(dur);
        const hit = v && Array.isArray(v.sentences)
          ? v.sentences.find((x) => t >= x.start - 0.15 && t <= x.end + 0.15)
          : null;
        if (hit) {
          $("fwLiveEn").textContent = hit.en;
          $("fwLiveKo").textContent = hit.ko || "";
          $("fwLiveKo").classList.toggle("hidden", !hit.ko);
          $("fwLive").classList.remove("hidden");
        } else {
          $("fwLive").classList.add("hidden");
        }
        return;
      }
      const s = cur();
      if (!s) return;
      const a = S.segEnd != null ? S.segStart : s.start;
      const b = S.segEnd != null ? S.segEnd : s.end;
      const within = Math.min(1, Math.max(0, (t - a) / Math.max(0.2, b - a)));
      $("sentenceProgress").style.width = (within * 100).toFixed(1) + "%";

      const endBound = S.segEnd != null ? S.segEnd : s.end;
      const startBound = S.segEnd != null ? S.segStart : s.start;
      const st = S.player.getPlayerState ? S.player.getPlayerState() : -1;
      const isPlaying = S.playing || st === 1;
      if (isPlaying && t >= endBound - 0.04) {
        if (S.loop) {
          try { S.player.seekTo(startBound + 0.01, true); S.player.playVideo(); } catch (e) {}
        } else {
          try { S.player.pauseVideo(); } catch (e) {}
          S.segEnd = null;
          if (S.activeChunk >= 0) { S.activeChunk = -1; markChunkActive(); }
        }
      }
    }, 120);
  }

  /* ---------------- 연습 화면 ---------------- */
  function isVideoComplete(v) {
    return !!v && Array.isArray(v.sentences) && v.sentences.length > 0 && doneCount(v) >= v.sentences.length;
  }

  function updateFullWatchUI() {
    const banner = $("fullWatchBanner");
    if (!banner) return;
    const v = S.video;
    const showBanner = isVideoComplete(v) || S.fullMode;
    banner.classList.toggle("hidden", !showBanner);
    banner.classList.toggle("playing", S.fullMode);
    if (!showBanner) return;
    const dur = (S.playerReady && S.player && S.player.getDuration && S.player.getDuration()) || (v && v.duration) || 0;
    if (!S.fullMode) {
      $("fwTime").textContent = "0:00 / " + fmtTime(dur);
      $("fwLive").classList.add("hidden");
    }
    $("fwSub").textContent = S.fullMode
      ? "전체 영상을 처음부터 끝까지 재생 중이에요. 상단 '가림' 버튼으로 자막을 가리고 들어볼 수도 있어요."
      : "배운 표현을 떠올리며 처음부터 끝까지 끊김 없이 한 번 쭉 감상해 보세요.";
    $("fullWatchBtn").textContent = S.fullMode ? "⏹ 전체 재생 멈추기" : "🎬 전체 영상 한 번 쭉 보기";
  }

  function startFullWatch() {
    if (!S.video) return;
    if (!S.playerReady) {
      S.pendingFullWatch = true;
      updateFullWatchUI();
      return;
    }
    S.pendingFullWatch = false;
    S.fullMode = true;
    S.segStart = null;
    S.segEnd = null;
    S.activeChunk = -1;
    markChunkActive();
    updateFullWatchUI();
    try {
      S.player.seekTo(0, true);
      S.player.setPlaybackRate(S.rate);
      S.player.playVideo();
    } catch (e) {}
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      if (S.fullMode && !S.playing) showNote("재생이 바로 시작되지 않으면 플레이어의 ▶ 버튼을 한 번 눌러 주세요.");
    }, 900);
  }

  function stopFullWatch(pause) {
    S.pendingFullWatch = false;
    const wasFull = S.fullMode;
    S.fullMode = false;
    if (pause && S.playerReady && S.player) {
      try { S.player.pauseVideo(); } catch (e) {}
    }
    if (wasFull) {
      $("sentenceProgress").style.width = "0%";
      updateFullWatchUI();
    }
  }

  function openVideo(id, atIdx, autoFull) {
    const v = findVideo(id);
    if (!v) return;
    S.video = v;
    const start = typeof atIdx === "number" ? atIdx : (store.last[id] || 0);
    S.idx = Math.min(Math.max(0, start), Math.max(0, v.sentences.length - 1));
    S.segEnd = null;
    S.fullMode = false;
    S.pendingFullWatch = !!autoFull;
    S.activeChunk = -1;

    show("practice");
    $("pTitle").textContent = v.title;
    $("pMeta").textContent = [v.channel, v.level, v.sentences.length + "문장"].filter(Boolean).join(" · ");
    const ac = accentOf(v);
    const acEl = $("pAccent");
    if (ac) {
      acEl.textContent = ac.flag + " " + ac.code;
      acEl.className = "p-accent accent-" + ac.code.toLowerCase();
      setLang(ac.lang);
    } else {
      acEl.className = "p-accent hidden";
      setLang("en-US");
    }
    $("ytLink").href = "https://www.youtube.com/watch?v=" + v.videoId;

    ensurePlayer(v.videoId);
    renderSentence(false);
    updateFullWatchUI();
  }

  function renderSentence(autoplay) {
    const v = S.video, s = cur();
    if (!v) return;
    if (S.fullMode) stopFullWatch(false);
    resetRec();
    S.revealed = false;
    S.activeChunk = -1;
    S.segEnd = null;
    $("speechResult").classList.add("hidden");
    $("sentenceProgress").style.width = "0%";

    if (!s) {
      S.quiz = null;
      $("noSentence").classList.remove("hidden");
      $("quizStage").classList.add("hidden");
      $("captionStage").classList.add("hidden");
      document.querySelector(".speak-block").classList.add("hidden");
      $("nowIndex").textContent = "—";
      $("stepHint").textContent = "";
      $("bookmarkBtn").textContent = "☆";
      return;
    }
    $("noSentence").classList.add("hidden");
    document.querySelector(".speak-block").classList.remove("hidden");

    $("nowIndex").textContent = S.idx + 1 + " / " + v.sentences.length;
    $("nowEn").textContent = s.en;
    $("nowKo").textContent = s.ko || "(해석 없음)";
    $("nowKo").classList.toggle("hidden", !s.ko);
    $("tipBody").textContent = s.tip || "이 문장에는 표현 노트가 없습니다.";
    renderVocabChips();
    $("bookmarkBtn").textContent = isBook(v, S.idx) ? "★" : "☆";

    buildQuiz(s);
    if (!S.quiz || !S.quiz.targets.length || isDone(v, S.idx)) S.revealed = true; /* 완료한 문장 또는 단어가 없으면 바로 자막 확인 */
    renderQuiz();
    renderChunks();
    renderStage();
    renderSentenceList();

    store.last[v.id] = S.idx;
    saveStore();

    if (S.playerReady) {
      try { S.player.seekTo(Math.max(0, s.start - 0.3), true); } catch (e) {}
    }
    if (autoplay) playSentence();
  }

  function renderStage() {
    const s = cur();
    if (!s) return;
    $("quizStage").classList.toggle("hidden", S.revealed);
    $("captionStage").classList.toggle("hidden", !S.revealed);
    $("stepHint").textContent = S.revealed ? "2 확인 · 3 말하기" : "1 단어 배치";
  }

  /* ---------------- 1단계: 단어 배치(문장 완성) ---------------- */
  function chipText(w) {
    const t = String(w).replace(/^[^0-9A-Za-z]+/, "").replace(/[^0-9A-Za-z]+$/, "");
    return t || String(w);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function buildQuiz(s) {
    const layout = [];
    const targets = [];
    String((s && s.en) || "").split("/").forEach((seg, si) => {
      if (si > 0) layout.push({ sep: true });
      seg.trim().split(/\s+/).filter(Boolean).forEach((w) => {
        const norm = normWord(w);
        if (!norm) {
          if (targets.length) targets[targets.length - 1].raw += " " + w;
          return;
        }
        targets.push({ id: targets.length, raw: w, norm: norm, display: chipText(w) });
        layout.push({ slot: targets.length - 1 });
      });
    });

    let pool = shuffle(targets.map((t) => t.id));
    if (targets.length > 2) {
      let tries = 0;
      while (tries < 4 && pool.every((id, k) => id === k)) {
        pool = shuffle(pool);
        tries++;
      }
    }
    S.quiz = { targets: targets, layout: layout, pool: pool, placed: [], solved: false };
    return S.quiz;
  }

  function renderQuiz() {
    const q = S.quiz;
    const ans = $("quizAnswer");
    const pool = $("quizPool");
    if (!q) { ans.innerHTML = ""; pool.innerHTML = ""; return; }

    ans.innerHTML = "";
    q.layout.forEach((item) => {
      if (item.sep) {
        const sep = document.createElement("span");
        sep.className = "quiz-sep";
        sep.textContent = "/";
        sep.setAttribute("aria-hidden", "true");
        ans.appendChild(sep);
        return;
      }
      const j = item.slot;
      const t = q.targets[j];
      const filled = j < q.placed.length;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "slot" + (filled ? " filled" : " empty") + (q.solved ? " ok" : "");
      b.dataset.j = String(j);
      if (filled) {
        b.textContent = t.raw;
        b.setAttribute("aria-label", t.raw + " (누르면 지워집니다)");
        b.addEventListener("click", () => quizUnplace(j));
      } else {
        b.textContent = "___";
        b.setAttribute("aria-label", "빈 칸");
        if (j === q.placed.length && !q.solved) b.className += " next";
      }
      ans.appendChild(b);
    });
    $( "quizMsg" ).textContent = q.solved
      ? "정답이에요! 해석과 핵심 표현을 확인하세요"
      : "단어를 순서대로 놓아 문장을 완성하세요";
    ans.classList.toggle("compact", q.targets.length > 16);
    $("quizSub").classList.toggle("hidden", q.solved);
    $("quizTools").classList.toggle("hidden", q.solved);

    pool.innerHTML = "";
    q.pool.forEach((id) => {
      const t = q.targets[id];
      const used = q.placed.indexOf(id) >= 0;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pool-chip" + (used ? " used" : "");
      b.dataset.id = String(id);
      b.textContent = t.display;
      b.disabled = used;
      if (used) b.setAttribute("aria-hidden", "true");
      b.addEventListener("click", () => quizPlace(id));
      pool.appendChild(b);
    });
    pool.classList.toggle("empty", q.placed.length >= q.targets.length);
    pool.classList.toggle("hidden", q.solved);
  }

  function flashQuiz(sel, cls, ms) {
    const el = document.querySelector(sel);
    if (!el) return;
    el.classList.add(cls);
    setTimeout(() => { if (el) el.classList.remove(cls); }, ms || 420);
  }

  function quizPlace(id) {
    const q = S.quiz;
    if (!q || q.solved) return;
    const j = q.placed.length;
    if (j >= q.targets.length) return;
    if (q.pool.indexOf(id) < 0 || q.placed.indexOf(id) >= 0) return;
    if (q.targets[id].norm !== q.targets[j].norm) {
      flashQuiz('.pool-chip[data-id="' + id + '"]', "wrong", 420);
      flashQuiz('.slot[data-j="' + j + '"]', "wrong", 420);
      return;
    }
    q.placed.push(id);
    renderQuiz();
    if (q.placed.length === q.targets.length) quizComplete(false);
    else flashQuiz('.slot[data-j="' + (q.placed.length - 1) + '"]', "drop", 320);
  }

  function quizUnplace(j) {
    const q = S.quiz;
    if (!q || q.solved) return;
    if (!(j >= 0 && j < q.placed.length)) return;
    q.placed.splice(j);
    renderQuiz();
  }

  function quizHint() {
    const q = S.quiz;
    if (!q || q.solved) return;
    const j = q.placed.length;
    const t = q.targets[j];
    if (!t) return;
    const id = q.pool.filter((x) => q.placed.indexOf(x) < 0 && q.targets[x].norm === t.norm)[0];
    if (id == null) return;
    q.placed.push(id);
    renderQuiz();
    flashQuiz('.slot[data-j="' + j + '"]', "hint", 700);
    if (q.placed.length === q.targets.length) quizComplete(false);
  }

  function quizReset() {
    const q = S.quiz;
    if (!q || q.solved) return;
    q.placed = [];
    q.pool = shuffle(q.targets.map((t) => t.id));
    renderQuiz();
  }

  function quizShowAnswer() {
    const q = S.quiz;
    if (!q || q.solved) return;
    q.placed = q.targets.map((t) => t.id);
    quizComplete(true);
  }

  function quizComplete(instant) {
    const q = S.quiz;
    if (!q) return;
    q.solved = true;
    renderQuiz();
    markDone();
    setTimeout(() => {
      S.revealed = true;
      renderStage();
      const el = $("captionStage");
      if (el && el.getBoundingClientRect().top < 0) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, instant ? 380 : 680);
  }

  function restartQuiz() {
    const s = cur();
    if (!s) return;
    buildQuiz(s);
    S.revealed = false;
    renderQuiz();
    renderStage();
    if (!S.playing) playSentence();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderChunks() {
    const row = $("chunkRow");
    row.innerHTML = "";
    const cs = curChunks();
    const many = !!cur() && Array.isArray(cur().chunks) && cur().chunks.length > 1;
    $("chunkHint").classList.toggle("hidden", !many);
    if (!many) return;
    cs.forEach((c, i) => {
      const b = document.createElement("button");
      b.className = "chunk-chip";
      b.type = "button";
      b.textContent = c.en;
      b.dataset.i = String(i);
      b.addEventListener("click", () => playChunk(i));
      row.appendChild(b);
    });
  }

  function markChunkActive() {
    Array.from(document.querySelectorAll(".chunk-chip")).forEach((b) => {
      b.classList.toggle("playing", Number(b.dataset.i) === S.activeChunk);
    });
  }

  function setPlayLabel() {
    $("playBtn").textContent = S.playing ? "❚❚" : "▶";
  }

  function playRange(a, b) {
    if (!S.playerReady) return;
    if (S.fullMode) stopFullWatch(false);
    S.segStart = a;
    S.segEnd = b;
    try {
      S.player.seekTo(a, true);
      S.player.setPlaybackRate(S.rate);
      S.player.playVideo();
    } catch (e) {}
    setTimeout(() => { if (!S.playing) showNote("재생이 바로 시작되지 않으면 플레이어의 ▶ 버튼을 한 번 눌러 주세요."); }, 900);
  }

  function playSentence() {
    const s = cur();
    if (!s) return;
    S.activeChunk = -1;
    markChunkActive();
    playRange(s.start, s.end);
  }

  function playChunk(i) {
    const cs = curChunks();
    if (!cs.length) return;
    const c = cs[Math.min(Math.max(0, i), cs.length - 1)];
    S.activeChunk = Math.min(Math.max(0, i), cs.length - 1);
    markChunkActive();
    playRange(c.start, c.end);
  }

  function selectSentence(i, autoplay) {
    const v = S.video;
    if (!v || !v.sentences.length) return;
    S.idx = (i + v.sentences.length) % v.sentences.length;
    renderSentence(autoplay !== false);
  }

  function markDone() {
    const v = S.video;
    if (!v || !cur()) return;
    store.done[sKey(v.videoId, S.idx)] = true;
    saveStore();
    renderSentenceList();
    stats();
    updateFullWatchUI();
  }

  function setCurtain(on) {
    S.curtain = !!on;
    $("ccCurtain").classList.toggle("hidden", !S.curtain);
    $("curtainBtn").classList.toggle("on", S.curtain);
    $("curtainBtn").textContent = S.curtain ? "가림 ON" : "가림 OFF";
    $("curtainBtn").setAttribute("aria-pressed", String(S.curtain));
  }

  /* ---------------- 문장 목록 시트 ---------------- */
  function renderSentenceList() {
    const v = S.video;
    if (!v) return;
    const ul = $("sentenceList");
    ul.innerHTML = "";
    if (!v.sentences.length) {
      const li = document.createElement("li");
      li.className = "empty-note";
      li.textContent = "문장이 없습니다. 자막을 함께 올리면 목록이 생깁니다.";
      ul.appendChild(li);
      return;
    }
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
        closeSheet($("listSheet"));
        selectSentence(i, true);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      ul.appendChild(li);
    });
  }

  function openSheet(el) { el.classList.remove("hidden"); }
  function closeSheet(el) { el.classList.add("hidden"); }

  /* ---------------- 녹음 ---------------- */
  function resetRec() {
    if (S.rec && S.rec.state === "recording") { try { S.rec.stop(); } catch (e) {} }
    clearInterval(S.recTimer);
    S.recTimer = null;
    if (S.recUrl) { try { URL.revokeObjectURL(S.recUrl); } catch (e) {} }
    S.recUrl = null;
    $("recPreview").classList.add("hidden");
    $("recTimer").textContent = "0:00";
    $("recordBtn").classList.remove("recording");
    $("recordBtn").textContent = "● 녹음";
  }

  async function toggleRecord() {
    if (S.rec && S.rec.state === "recording") { S.rec.stop(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showNote("이 브라우저에서는 녹음을 지원하지 않습니다.");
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
        if (S.recUrl) { try { URL.revokeObjectURL(S.recUrl); } catch (e) {} }
        S.recUrl = URL.createObjectURL(blob);
        $("recPreview").classList.remove("hidden");
        $("recordBtn").classList.remove("recording");
        $("recordBtn").textContent = "● 다시 녹음";
        clearInterval(S.recTimer);
        S.recTimer = null;
      };
      S.rec.start();
      S.recStart = Date.now();
      $("recordBtn").classList.add("recording");
      $("recordBtn").textContent = "■ 녹음 중지";
      clearInterval(S.recTimer);
      S.recTimer = setInterval(() => {
        const d = Math.floor((Date.now() - S.recStart) / 1000);
        $("recTimer").textContent = Math.floor(d / 60) + ":" + String(d % 60).padStart(2, "0");
      }, 250);
    } catch (e) {
      showNote("마이크를 사용할 수 없습니다. 브라우저 설정에서 마이크 권한을 허용해 주세요.");
    }
  }

  function playRecording() {
    if (!S.recUrl) return;
    new Audio(S.recUrl).play().catch(() => {});
  }

  function comparePlay() {
    const s = cur();
    if (!s) return;
    const seg = S.activeChunk >= 0 ? curChunks()[S.activeChunk] : s;
    playRange(seg.start, seg.end);
    const wait = Math.max(0.8, (seg.end - seg.start) / S.rate) * 1000 + 700;
    setTimeout(playRecording, wait);
  }

  /* ---------------- 발음 체크 (Web Speech) ---------------- */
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
      const text = (e.results && e.results[0] && e.results[0][0] && e.results[0][0].transcript) || "";
      showSpeechResult(text);
    };
    S.speech.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        speechMsg("마이크 권한이 필요합니다. 브라우저에서 마이크를 허용해 주세요.");
      } else if (e.error === "no-speech") {
        speechMsg("소리가 인식되지 않았어요. 문장을 조금 크게 따라 말해 보세요.");
      } else if (e.error !== "aborted") {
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

  function setLang(lang) {
    S.lang = lang === "en-GB" ? "en-GB" : "en-US";
    if (S.speech) { try { S.speech.lang = S.lang; } catch (e) {} }
  }

  function startSpeech() {
    if (!S.speech) return;
    if (S.speechOn) { try { S.speech.stop(); } catch (e) {} return; }
    S.speechOn = true;
    $("speakCheckBtn").textContent = "● 듣는 중…";
    try { S.speech.lang = S.lang; S.speech.start(); } catch (e) { S.speechOn = false; }
  }

  function showSpeechResult(heard) {
    const s = cur();
    if (!s) return;
    const target = tokenize(s.en).map((w) => ({ raw: w, n: normWord(w) })).filter((x) => x.n);
    const said = normWords(heard);
    if (!target.length) return;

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

    const box = $("speechResult");
    box.className = "feedback " + (score >= 80 ? "ok" : "bad");
    box.innerHTML = "<strong>일치율 " + score + "%</strong>" +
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
    box.querySelector("#recognized").textContent = "들린 말: " + (heard || "(인식된 말이 없음)");
    box.classList.remove("hidden");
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
        card.className = "video-card review-card";
        card.setAttribute("role", "button");
        card.innerHTML =
          '<div class="thumb"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + v.videoId + '/mqdefault.jpg"></div>' +
          '<div class="vc-body"><div class="vc-title"></div><div class="vc-meta"></div></div>';
        card.querySelector(".vc-title").textContent = s.en;
        card.querySelector(".vc-meta").textContent = v.title + " · " + (i + 1) + "번 문장";
        card.addEventListener("click", () => {
          store.last[v.id] = i;
          saveStore();
          openVideo(v.id, i);
        });
        list.appendChild(card);
      });
    });
    $("reviewEmpty").classList.toggle("hidden", count > 0);
  }

  /* ---------------- 단어장 (v15) ---------------- */
  function speak(text, lang) {
    if (!("speechSynthesis" in window)) {
      showNote("이 브라우저에서는 발음 듣기를 지원하지 않아요.");
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text).replace(/[~?]/g, ""));
      u.lang = lang || "en-US";
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    } catch (e) {
      showNote("발음 듣기를 재생하지 못했어요.");
    }
  }

  function allVocabItems() {
    const out = [];
    allVideos().forEach((v) => {
      const ac = accentOf(v) || ACCENT.US;
      v.sentences.forEach((s, i) => {
        const arr = Array.isArray(s.vocab) ? s.vocab : [];
        arr.forEach((x) => {
          if (!x || !x.expr) return;
          out.push({
            key: vKey(v.id, i, x.expr),
            expr: x.expr,
            meaning: x.meaning || "",
            pos: x.pos || "",
            blank: x.blank || s.en,
            videoId: v.id,
            videoTitle: v.title,
            si: i,
            lang: ac.lang
          });
        });
      });
    });
    return out;
  }

  /* 연습 2단계: 이 문장의 핵심 표현 칩 */
  function renderVocabChips() {
    const row = $("vocabRow");
    if (!row) return;
    row.innerHTML = "";
    const v = S.video, s = cur();
    const arr = s && Array.isArray(s.vocab) ? s.vocab.filter((x) => x && x.expr) : [];
    if (!v || !arr.length) { row.classList.add("hidden"); return; }
    row.classList.remove("hidden");
    const lang = (accentOf(v) || ACCENT.US).lang;
    arr.forEach((x) => {
      const k = vKey(v.id, S.idx, x.expr);
      row.appendChild(vocabChip(x, k, lang));
    });
  }

  function blankNode(text) {
    const p = document.createDocumentFragment();
    String(text || "").split("____").forEach((part, k) => {
      if (k > 0) {
        const m = document.createElement("mark");
        m.className = "vq-blank";
        m.textContent = "____";
        p.appendChild(m);
      }
      p.appendChild(document.createTextNode(part));
    });
    return p;
  }

  function speakBtn(text, lang, cls) {
    const spk = document.createElement("button");
    spk.type = "button";
    spk.className = "vc-icon" + (cls ? " " + cls : "");
    spk.setAttribute("aria-label", "발음 듣기: " + text);
    spk.textContent = "🔊";
    spk.addEventListener("click", (e) => { e.stopPropagation(); speak(text, lang); });
    return spk;
  }

  function vocabChip(x, k, lang) {
    const card = document.createElement("div");
    card.className = "vocab-chip";

    const top = document.createElement("div");
    top.className = "vc-top";
    const expr = document.createElement("b");
    expr.className = "vc-expr";
    expr.textContent = x.expr;
    top.appendChild(expr);
    if (x.pos) {
      const pos = document.createElement("span");
      pos.className = "vc-pos";
      pos.textContent = x.pos;
      top.appendChild(pos);
    }
    top.appendChild(speakBtn(x.expr, lang));

    const add = document.createElement("button");
    add.type = "button";
    const paint = () => {
      const on = isSaved(k);
      add.className = "vc-add" + (on ? " on" : "");
      add.textContent = on ? "✓ 담김" : "＋ 단어장";
      add.setAttribute("aria-pressed", String(on));
      card.classList.toggle("saved", on);
    };
    add.addEventListener("click", () => { toggleSaved(k); paint(); });
    paint();
    top.appendChild(add);
    card.appendChild(top);

    const mean = document.createElement("p");
    mean.className = "vc-meaning";
    mean.textContent = x.meaning || "";
    card.appendChild(mean);
    return card;
  }

  /* ---------------- 단어장 화면 ---------------- */
  const VB = {
    scope: "mine",
    mode: "quiz",
    queue: [],
    qi: 0,
    right: 0,
    answered: 0,
    q: null,
    missed: []
  };

  function vocabPool() {
    const all = allVocabItems();
    return VB.scope === "mine" ? all.filter((it) => isSaved(it.key)) : all;
  }

  function openVocab() {
    VB.scope = savedCount() ? "mine" : "all";
    VB.mode = "quiz";
    show("vocab");
    paintVocabHead();
    startVocabQuiz();
  }

  function paintVocabHead() {
    $("goDailyN").textContent = window.STUDYUI ? window.STUDYUI.dueCount() : "";
    $("tabMineN").textContent = savedCount();
    $("tabAllN").textContent = allVocabItems().length;
    $("tabMine").classList.toggle("on", VB.scope === "mine");
    $("tabAll").classList.toggle("on", VB.scope === "all");
    $("modeQuiz").classList.toggle("on", VB.mode === "quiz");
    $("modeList").classList.toggle("on", VB.mode === "list");
    $("vocabQuiz").classList.toggle("hidden", VB.mode !== "quiz");
    $("vocabList").classList.toggle("hidden", VB.mode !== "list");
  }

  function refreshVocab() {
    paintVocabHead();
    if (VB.mode === "quiz") startVocabQuiz();
    else renderVocabList();
  }

  function vocabEmptyPanel() {
    const wrap = document.createElement("div");
    wrap.className = "vocab-empty";
    const p = document.createElement("p");
    p.className = "empty-note";
    p.textContent = VB.scope === "mine"
      ? "아직 담은 표현이 없어요. 연습 중 💡 핵심 표현 옆 ‘＋ 단어장’을 누르면 여기 모입니다."
      : "핵심 표현을 불러오지 못했어요.";
    wrap.appendChild(p);
    if (VB.scope === "mine") {
      const b = document.createElement("button");
      b.className = "wide-btn accent";
      b.style.width = "100%";
      b.textContent = "전체 표현으로 공부하기";
      b.addEventListener("click", () => { VB.scope = "all"; refreshVocab(); });
      wrap.appendChild(b);
    }
    return wrap;
  }

  function orderForReview(pool) {
    return pool.map((it) => {
      const st = vStat(it.key);
      let bias;
      if (!st || (!st.right && !st.wrong)) bias = 1.2;
      else bias = (st.wrong || 0) * 2 - (st.right || 0) - Math.min(st.streak || 0, 3) * 0.5;
      return { it: it, score: bias + Math.random() * 0.8 };
    }).sort((a, b) => b.score - a.score).map((x) => x.it);
  }

  function startVocabQuiz(only) {
    const panel = $("vocabQuiz");
    panel.innerHTML = "";
    const pool = Array.isArray(only) ? only.slice() : vocabPool();
    if (!pool.length) { VB.queue = []; panel.appendChild(vocabEmptyPanel()); return; }
    VB.queue = orderForReview(pool).slice(0, Math.min(10, pool.length));
    VB.qi = 0;
    VB.right = 0;
    VB.answered = 0;
    VB.missed = [];
    renderVocabQuestion();
  }

  /* ---------------- 단어장 퀴즈: 직접 입력 채점 (v18) ---------------- */
  const VQ_HINT_MAX = 2; // 힌트는 단어 첫 글자 → 앞 두 글자까지

  /* 모바일 타이핑 배려: 대소문자·앞뒤/연속 공백·아포스트로피·하이픈·문장부호 차이는 무시 */
  function normTyped(s) {
    return String(s == null ? "" : s)
      .toLowerCase()
      .replace(/[\u2018\u2019\u02bc\u0060\u00b4']/g, "")
      .replace(/[-\u2010\u2011\u2012\u2013\u2014]/g, " ")
      .replace(/[.,!?;:"\u201c\u201d\u2026()\[\]{}]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* 힌트: 단어마다 앞 level글자만 남기고 나머지는 _ (예: t____ n_ g___) */
  function hintMask(expr, level) {
    return String(expr).split(" ").map(function (w) {
      const reveal = Math.min(level, w.length);
      return w.slice(0, reveal) + new Array(Math.max(0, w.length - reveal) + 1).join("_");
    }).join(" ");
  }

  function hintText(q) {
    return "힌트 " + q.hint + "단계 · " + hintMask(q.it.expr, q.hint);
  }

  /* 오답이 아주 가까울 때만 알려 주는 글자 차이 수 */
  function charDiff(a, b) {
    const s = String(a), t = String(b);
    const dp = [];
    for (let i = 0; i <= s.length; i++) dp.push([i]);
    for (let j = 0; j <= t.length; j++) dp[0][j] = j;
    for (let i = 1; i <= s.length; i++) {
      for (let j = 1; j <= t.length; j++) {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + (s.charAt(i - 1) === t.charAt(j - 1) ? 0 : 1)
        );
      }
    }
    return dp[s.length][t.length];
  }

  /* 빈칸을 정답으로 채운 예문 조각 */
  function filledBlank(it) {
    const frag = document.createDocumentFragment();
    String(it.blank || "").split("____").forEach(function (part, k) {
      if (k > 0) {
        const m = document.createElement("mark");
        m.className = "vq-fill";
        m.textContent = it.expr;
        frag.appendChild(m);
      }
      frag.appendChild(document.createTextNode(part));
    });
    return frag;
  }

  function filledText(it) {
    const b = String(it.blank || "");
    return b.indexOf("____") >= 0 ? b.replace("____", it.expr) : b;
  }

  function vqNote(msg, cls) {
    const n = $("vocabNote");
    if (!n) return;
    clearTimeout(VB.noteTimer);
    if (!msg) {
      n.textContent = "";
      n.className = "vq-note hidden";
      return;
    }
    n.textContent = msg;
    n.className = "vq-note" + (cls ? " " + cls : "");
    if (cls === "warn") {
      VB.noteTimer = setTimeout(function () {
        const q = VB.q;
        if (q && q.hint) {
          n.textContent = hintText(q);
          n.className = "vq-note";
        } else {
          n.textContent = "";
          n.className = "vq-note hidden";
        }
      }, 1600);
    }
  }

  function nextVocabQuestion() {
    VB.qi++;
    renderVocabQuestion();
    window.scrollTo(0, 0);
  }

  function applyVocabHint() {
    const q = VB.q;
    if (!q || q.answered) return;
    if (q.hint >= VQ_HINT_MAX) {
      vqNote("힌트는 " + VQ_HINT_MAX + "단계까지예요. 더 모르겠으면 ‘정답 보기’를 누르세요.", "warn");
      return;
    }
    q.hint++;
    vqNote(hintText(q), "hint");
    const btn = $("vocabHint");
    if (btn && q.hint >= VQ_HINT_MAX) {
      btn.disabled = true;
      btn.textContent = "💡 힌트 (끝)";
    }
  }

  function gradeVocab(source) {
    const q = VB.q;
    if (!q || q.answered) return;
    const it = q.it;
    const input = $("vocabInput");
    const typed = input ? input.value : "";
    const shown = source === "show";

    if (!shown && !normTyped(typed)) {
      vqNote("빈칸에 들어갈 영어 표현을 입력해 주세요.", "warn");
      if (input) {
        input.classList.remove("warn");
        void input.offsetWidth;
        input.classList.add("warn");
      }
      return;
    }

    vqNote("");
    q.answered = true;
    const correct = !shown && normTyped(typed) === normTyped(it.expr);

    recordVocabAnswer(it, correct);
    VB.answered++;
    if (correct) VB.right++;
    else VB.missed.push(it);

    const sc = document.querySelector("#vocabQuiz .vq-score");
    if (sc) sc.textContent = "맞힌 " + VB.right;

    if (input) {
      input.readOnly = true;
      input.classList.remove("warn");
      input.classList.add(correct ? "ok" : "bad");
    }
    ["vocabSubmit", "vocabHint", "vocabShow"].forEach(function (id) {
      const b = $(id);
      if (b) b.disabled = true;
    });

    const fb = document.createElement("div");
    fb.className = "vq-feedback " + (correct ? "ok" : "bad");

    const title = document.createElement("p");
    title.className = "vq-fb-title";
    title.textContent = correct ? "✓ 정답!" : shown ? "✗ 정답을 봤어요" : "✗ 아쉬워요";
    fb.appendChild(title);

    if (!correct && !shown) {
      const mine = document.createElement("p");
      mine.className = "vq-fb-typed";
      mine.textContent = "내 입력 · “" + typed.trim() + "”";
      const diff = charDiff(normTyped(typed), normTyped(it.expr));
      if (diff <= 2) mine.textContent += " (철자 " + diff + "글자 차이)";
      fb.appendChild(mine);
    }

    const ans = document.createElement("p");
    ans.className = "vq-fb-ans";
    const b2 = document.createElement("b");
    b2.textContent = it.expr;
    ans.appendChild(b2);
    if (it.pos) {
      const pos = document.createElement("span");
      pos.className = "vc-pos";
      pos.textContent = it.pos;
      ans.appendChild(pos);
    }
    ans.appendChild(document.createTextNode(" — " + it.meaning));
    fb.appendChild(ans);

    const sent = document.createElement("p");
    sent.className = "vq-fb-sent";
    sent.appendChild(filledBlank(it));
    fb.appendChild(sent);

    const acts = document.createElement("div");
    acts.className = "vq-fb-acts";
    const spk1 = document.createElement("button");
    spk1.type = "button";
    spk1.className = "vq-spk";
    spk1.setAttribute("aria-label", "정답 표현 발음 듣기: " + it.expr);
    spk1.textContent = "🔊 표현";
    spk1.addEventListener("click", function () { speak(it.expr, it.lang); });
    acts.appendChild(spk1);
    const spk2 = document.createElement("button");
    spk2.type = "button";
    spk2.className = "vq-spk";
    spk2.setAttribute("aria-label", "예문 전체 발음 듣기");
    spk2.textContent = "🔊 예문";
    spk2.addEventListener("click", function () { speak(filledText(it), it.lang); });
    acts.appendChild(spk2);
    fb.appendChild(acts);

    $("vocabQuiz").appendChild(fb);

    const next = document.createElement("button");
    next.className = "wide-btn accent vq-next";
    next.textContent = VB.qi + 1 >= VB.queue.length ? "결과 보기" : "다음 문제 →";
    next.addEventListener("click", nextVocabQuestion);
    $("vocabQuiz").appendChild(next);

    setTimeout(function () {
      const r = fb.getBoundingClientRect();
      if (r.bottom > window.innerHeight - 8) fb.scrollIntoView({ block: "end", behavior: "smooth" });
    }, 60);
    stats();
  }

  function renderVocabQuestion() {
    const panel = $("vocabQuiz");
    panel.innerHTML = "";
    if (!VB.queue.length) { panel.appendChild(vocabEmptyPanel()); return; }
    if (VB.qi >= VB.queue.length) { renderVocabSummary(); return; }

    const it = VB.queue[VB.qi];
    VB.q = { it: it, answered: false, hint: 0 };

    const head = document.createElement("div");
    head.className = "vq-head";
    const prog = document.createElement("span");
    prog.className = "vq-progress";
    prog.textContent = "문제 " + (VB.qi + 1) + " / " + VB.queue.length;
    const score = document.createElement("span");
    score.className = "vq-score";
    score.textContent = "맞힌 " + VB.right;
    head.appendChild(prog);
    head.appendChild(score);
    panel.appendChild(head);

    const card = document.createElement("div");
    card.className = "vq-card";
    const label = document.createElement("p");
    label.className = "vq-label";
    label.textContent = "뜻에 맞는 영어 표현을 직접 입력하세요";
    card.appendChild(label);

    const meanRow = document.createElement("div");
    meanRow.className = "vq-mean-row";
    const main = document.createElement("p");
    main.className = "vq-main ko";
    main.textContent = it.meaning;
    meanRow.appendChild(main);
    if (it.pos) {
      const badge = document.createElement("span");
      badge.className = "vq-pos";
      badge.textContent = it.pos;
      meanRow.appendChild(badge);
    }
    card.appendChild(meanRow);

    const ex = document.createElement("p");
    ex.className = "vq-ex";
    ex.appendChild(document.createTextNode("예문 · "));
    ex.appendChild(blankNode(it.blank));
    card.appendChild(ex);
    panel.appendChild(card);

    const row = document.createElement("div");
    row.className = "vq-input-row";
    const input = document.createElement("input");
    input.id = "vocabInput";
    input.type = "text";
    input.className = "vq-input";
    input.autocomplete = "off";
    input.setAttribute("autocapitalize", "none");
    input.setAttribute("autocorrect", "off");
    input.setAttribute("spellcheck", "false");
    input.setAttribute("enterkeyhint", "done");
    input.placeholder = "빈칸에 들어갈 영어 표현 입력";
    input.setAttribute("aria-label", "빈칸에 들어갈 영어 표현 입력");
    row.appendChild(input);

    const submit = document.createElement("button");
    submit.type = "button";
    submit.id = "vocabSubmit";
    submit.className = "vq-submit";
    submit.textContent = "확인";
    submit.addEventListener("click", function () { gradeVocab("input"); });
    row.appendChild(submit);
    panel.appendChild(row);

    input.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      e.preventDefault();
      if (e.isComposing || e.repeat) return;
      if (VB.q && VB.q.answered) { nextVocabQuestion(); return; }
      gradeVocab("input");
    });

    const tools = document.createElement("div");
    tools.className = "vq-tools";
    const hint = document.createElement("button");
    hint.type = "button";
    hint.id = "vocabHint";
    hint.className = "wide-btn vq-tool";
    hint.textContent = "💡 힌트";
    hint.addEventListener("click", applyVocabHint);
    tools.appendChild(hint);
    const show = document.createElement("button");
    show.type = "button";
    show.id = "vocabShow";
    show.className = "wide-btn vq-tool";
    show.textContent = "정답 보기";
    show.addEventListener("click", function () { gradeVocab("show"); });
    tools.appendChild(show);
    panel.appendChild(tools);

    const note = document.createElement("p");
    note.id = "vocabNote";
    note.className = "vq-note hidden";
    panel.appendChild(note);
  }

  function renderVocabSummary() {
    const panel = $("vocabQuiz");
    panel.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "vq-summary";
    const total = VB.queue.length;
    const emo = document.createElement("p");
    emo.className = "vq-sum-emoji";
    emo.textContent = VB.right === total ? "🎉" : VB.right >= total * 0.7 ? "👍" : "💪";
    wrap.appendChild(emo);
    const title = document.createElement("p");
    title.className = "vq-sum-title";
    title.textContent = total + "문제 중 " + VB.right + "개 정답";
    wrap.appendChild(title);
    const sub = document.createElement("p");
    sub.className = "vq-sum-sub";
    sub.textContent = VB.missed.length
      ? "틀린 표현 " + VB.missed.length + "개는 다음 판에서 먼저 나옵니다."
      : "이번 판은 다 맞혔어요. 3번 맞히고 연속 정답이면 ‘숙달’로 표시됩니다.";
    wrap.appendChild(sub);

    const acts = document.createElement("div");
    acts.className = "vq-sum-acts";
    const again = document.createElement("button");
    again.className = "wide-btn accent";
    again.textContent = "다시 풀기";
    again.addEventListener("click", () => startVocabQuiz());
    acts.appendChild(again);
    if (VB.missed.length) {
      const only = document.createElement("button");
      only.className = "wide-btn";
      only.textContent = "틀린 것만 (" + VB.missed.length + ")";
      only.addEventListener("click", () => startVocabQuiz(VB.missed));
      acts.appendChild(only);
    }
    const toList = document.createElement("button");
    toList.className = "wide-btn";
    toList.textContent = "목록 보기";
    toList.addEventListener("click", () => { VB.mode = "list"; paintVocabHead(); renderVocabList(); });
    acts.appendChild(toList);
    wrap.appendChild(acts);
    panel.appendChild(wrap);
  }

  function renderVocabList() {
    const list = $("vocabList");
    list.innerHTML = "";
    const pool = vocabPool();
    if (!pool.length) { list.appendChild(vocabEmptyPanel()); return; }
    const tip = document.createElement("p");
    tip.className = "vocab-list-tip";
    const mastered = pool.filter((it) => isMastered(it.key)).length;
    tip.textContent = (VB.scope === "mine" ? "담은 표현 " + pool.length + "개" : "전체 표현 " + pool.length + "개") +
      (mastered ? " · 숙달 " + mastered : "");
    list.appendChild(tip);
    pool.forEach((it) => list.appendChild(vocabListCard(it)));
  }

  function vocabListCard(it) {
    const card = document.createElement("div");
    card.className = "vocab-card";

    const top = document.createElement("div");
    top.className = "vcard-top";
    const expr = document.createElement("b");
    expr.className = "vc-expr";
    expr.textContent = it.expr;
    top.appendChild(expr);
    if (it.pos) {
      const pos = document.createElement("span");
      pos.className = "vc-pos";
      pos.textContent = it.pos;
      top.appendChild(pos);
    }
    if (isMastered(it.key)) {
      const ms = document.createElement("span");
      ms.className = "vc-mastered";
      ms.textContent = "숙달";
      top.appendChild(ms);
    }
    top.appendChild(speakBtn(it.expr, it.lang));
    card.appendChild(top);

    const mean = document.createElement("p");
    mean.className = "vc-meaning";
    mean.textContent = it.meaning;
    card.appendChild(mean);

    const ex = document.createElement("p");
    ex.className = "vc-ex";
    ex.appendChild(blankNode(it.blank));
    card.appendChild(ex);

    const foot = document.createElement("div");
    foot.className = "vcard-foot";
    const src = document.createElement("span");
    src.className = "vc-src";
    src.textContent = it.videoTitle + " · " + (it.si + 1) + "번 문장";
    foot.appendChild(src);

    const tg = document.createElement("button");
    tg.type = "button";
    const paint = () => {
      const on = isSaved(it.key);
      tg.className = "vc-add" + (on ? " on" : "");
      tg.textContent = on ? "✓ 삭제" : "＋ 담기";
    };
    tg.addEventListener("click", () => {
      toggleSaved(it.key);
      paint();
      paintVocabHead();
      if (VB.scope === "mine") renderVocabList();
    });
    paint();
    foot.appendChild(tg);
    card.appendChild(foot);

    const st = vStat(it.key);
    if (st && (st.right || st.wrong)) {
      const s = document.createElement("p");
      s.className = "vc-stat";
      s.textContent = "정답 " + (st.right || 0) + " · 오답 " + (st.wrong || 0) +
        (st.streak > 1 ? " · 연속 " + st.streak : "") + (isMastered(it.key) ? " · 숙달" : "");
      card.appendChild(s);
    }
    return card;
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
    const m = u.match(/(?:youtube\.com\/watch\?[^#]*v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/|youtube\.com\/live\/)([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
    if (/^[A-Za-z0-9_-]{11}$/.test(u)) return u;
    return null;
  }

  /* ---------------- 이벤트 ---------------- */
  function bind() {
    Array.from(document.querySelectorAll(".accent-chip")).forEach((chip) => {
      chip.addEventListener("click", () => {
        S.accent = chip.dataset.accent || "all";
        S.pastExtra = 0;
        document.querySelectorAll(".accent-chip").forEach((c) => c.classList.toggle("on", c === chip));
        renderHome();
      });
    });

    $("openAdd").addEventListener("click", () => {
      openSheet($("addSheet"));
      $("addError").classList.add("hidden");
      $("addUrl").value = "";
      $("addSub").value = "";
    });
    $("addCancel").addEventListener("click", () => closeSheet($("addSheet")));
    $("addSheet").addEventListener("click", (e) => {
      if (e.target === $("addSheet")) closeSheet($("addSheet"));
    });
    $("addConfirm").addEventListener("click", addVideo);

    $("openReview").addEventListener("click", () => { renderReview(); show("review"); });
    $("reviewBack").addEventListener("click", () => { show("home"); renderHome(); });

    $("openVocab").addEventListener("click", openVocab);
    $("tabHome").addEventListener("click", () => { if (window.WEAKUI) window.WEAKUI.blur(); show("home"); renderHome(); });
    $("tabVocab").addEventListener("click", () => { if (window.WEAKUI) window.WEAKUI.blur(); openVocab(); });
    $("tabWeak").addEventListener("click", openWeak);
    $("tabStudy").addEventListener("click", openStudy);
    $("goDaily").addEventListener("click", () => { openStudy(); if (window.STUDYUI) window.STUDYUI.openWords(); });
    $("vocabBack").addEventListener("click", () => { show("home"); renderHome(); });
    $("tabMine").addEventListener("click", () => { if (VB.scope !== "mine") { VB.scope = "mine"; refreshVocab(); } });
    $("tabAll").addEventListener("click", () => { if (VB.scope !== "all") { VB.scope = "all"; refreshVocab(); } });
    $("modeQuiz").addEventListener("click", () => { if (VB.mode !== "quiz") { VB.mode = "quiz"; refreshVocab(); } });
    $("modeList").addEventListener("click", () => { if (VB.mode !== "list") { VB.mode = "list"; refreshVocab(); } });
    $("backHome").addEventListener("click", () => {
      stopFullWatch(true);
      if (S.playerReady && S.player) { try { S.player.pauseVideo(); } catch (e) {} }
      show("home");
      renderHome();
    });

    $("listBtn").addEventListener("click", () => {
      renderSentenceList();
      openSheet($("listSheet"));
      const active = document.querySelector("#sentenceList li.active");
      if (active) active.scrollIntoView({ block: "center" });
    });
    $("listClose").addEventListener("click", () => closeSheet($("listSheet")));
    $("listSheet").addEventListener("click", (e) => {
      if (e.target === $("listSheet")) closeSheet($("listSheet"));
    });

    $("playBtn").addEventListener("click", () => {
      if (!S.playerReady) return;
      if (S.fullMode) {
        if (S.playing) S.player.pauseVideo();
        else S.player.playVideo();
        return;
      }
      if (S.playing) S.player.pauseVideo();
      else playSentence();
    });
    $("fullWatchBtn").addEventListener("click", () => {
      if (S.fullMode) stopFullWatch(true);
      else startFullWatch();
    });
    $("prevBtn").addEventListener("click", () => selectSentence(S.idx - 1, true));
    $("nextBtn").addEventListener("click", () => selectSentence(S.idx + 1, true));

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

    $("quizReplayBtn").addEventListener("click", playSentence);
    $("quizHintBtn").addEventListener("click", quizHint);
    $("quizResetBtn").addEventListener("click", quizReset);
    $("quizAnswerBtn").addEventListener("click", quizShowAnswer);
    $("againBtn").addEventListener("click", restartQuiz);
    $("curtainBtn").addEventListener("click", () => setCurtain(!S.curtain));

    $("bookmarkBtn").addEventListener("click", () => {
      if (!S.video || !cur()) return;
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
        date: new Date().toISOString().slice(0, 10),
        duration: sentences.length ? Math.ceil(sentences[sentences.length - 1].end) : 0,
        sentences: sentences
      };
      const arr = userVideos();
      arr.unshift(item);
      saveUserVideos(arr);
      closeSheet($("addSheet"));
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
    show("home");
    setCurtain(true);
    window.__shadow = S;
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("sw.js").catch(() => {});
      });
    }
    setLang("en-US");
    setTimeout(setupSpeech, 400);
  });
})();
