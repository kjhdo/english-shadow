/* 학습 기록 내보내기 · 불러오기
   - 이 기기에 저장된 학습 기록만 파일 하나로 담습니다. Gemini 키(shadow.ai.v1)는 담지 않습니다.
   - 불러올 때는 지우지 않고 합칩니다. 같은 파일을 두 번 불러와도 결과가 같습니다.
   - 새 기록 키를 만들면 아래 MERGE에도 추가해야 함께 옮겨집니다. */
(function () {
  "use strict";

  const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  const obj = (x) => (isObj(x) ? x : {});
  const list = (x) => (Array.isArray(x) ? x : []);
  const num = (x) => (typeof x === "number" && isFinite(x) ? x : 0);
  const BAD = { __proto__: null, ["__proto__"]: 1, constructor: 1, prototype: 1 };

  /* 두 묶음을 이름별로 합침. 한쪽에만 있으면 그대로, 둘 다 있으면 pick이 정함 */
  function union(mine, theirs, pick) {
    const out = Object.assign({}, obj(mine));
    Object.keys(obj(theirs)).forEach((k) => {
      if (BAD[k]) return;
      out[k] = Object.prototype.hasOwnProperty.call(out, k) ? (pick ? pick(out[k], theirs[k]) : out[k]) : theirs[k];
    });
    return out;
  }
  const bigger = (a, b) => (num(b) > num(a) ? b : a);
  const tries = (r) => num(obj(r).n) + num(obj(r).right) + num(obj(r).near) + num(obj(r).wrong);
  /* 더 많이 푼 쪽, 같으면 더 최근 쪽 */
  function further(a, b) {
    const d = tries(b) - tries(a);
    if (d) return d > 0 ? b : a;
    return Math.max(num(obj(b).seen), num(obj(b).t)) > Math.max(num(obj(a).seen), num(obj(a).t)) ? b : a;
  }
  const dayMax = (a, b) => (isObj(a) && isObj(b) ? union(a, b, bigger) : bigger(a, b));
  const speakRec = (a, b) => Object.assign({}, further(a, b), { best: Math.max(num(obj(a).best), num(obj(b).best)) });
  /* 롤플레잉: 더 최근 쪽의 진행 상태를 쓰고, 끝낸 횟수와 최고 별점은 큰 값을 남김 */
  function scene(a, b) {
    a = obj(a); b = obj(b);
    const newer = num(b.t) > num(a.t), base = newer ? b : a, out = Object.assign({}, newer ? a : b, base);
    ["p", "q"].forEach((k) => { if (!(k in base)) delete out[k]; });
    ["done", "best", "st"].forEach((k) => { if (k in a && k in b) out[k] = Math.max(num(a[k]), num(b[k])); });
    return out;
  }
  function uniq(arr, id, max) {
    const seen = {}, out = [];
    arr.forEach((x) => { const k = "k" + id(x); if (!seen[k]) { seen[k] = 1; out.push(x); } });
    return max ? out.slice(0, max) : out;
  }

  const MERGE = {
    "shadow.v1": (a, b) => Object.assign({}, a, {
      done: union(a.done, b.done, (x, y) => x || y),
      book: union(a.book, b.book),
      scores: union(a.scores, b.scores, bigger),
      last: union(a.last, b.last)
    }),
    "shadow.user.v1": (a, b) => uniq(list(a).concat(list(b).filter((v) =>
      isObj(v) && typeof v.id === "string" && /^[\w-]{6,20}$/.test(v.videoId || "") && Array.isArray(v.sentences))), (v) => v.id),
    "shadow.vocab.v1": (a, b) => Object.assign({ v: 1 }, a, {
      items: union(a.items, b.items),
      stats: union(a.stats, b.stats, further)
    }),
    "shadow.weak.v1": (a, b) => Object.assign({ v: 1 }, a, {
      stats: union(a.stats, b.stats, further),
      days: union(a.days, b.days, dayMax),
      lastTopic: typeof a.lastTopic === "number" && a.lastTopic >= 0 ? a.lastTopic : (typeof b.lastTopic === "number" ? b.lastTopic : -1),
      speaks: uniq(list(a.speaks).concat(list(b.speaks)), (x) => JSON.stringify(x))
        .sort((x, y) => String(obj(y).date).localeCompare(String(obj(x).date))).slice(0, 10)
    }),
    "shadow.study.v1": (a, b) => {
      const fresh = !Object.keys(obj(a.srs)).length && !Object.keys(obj(a.scenes)).length;
      return Object.assign({ v: 1 }, a, {
        srs: union(a.srs, b.srs, further),
        gram: union(a.gram, b.gram, further),
        speak: union(a.speak, b.speak, speakRec),
        scenes: union(a.scenes, b.scenes, scene),
        days: union(a.days, b.days, dayMax),
        mine: uniq(list(a.mine).concat(list(b.mine)), (x) => String(obj(x).en), 100),
        set: fresh ? Object.assign({}, obj(a.set), obj(b.set)) : Object.assign({}, obj(b.set), obj(a.set))
      });
    }
  };
  const KEYS = Object.keys(MERGE);
  const ARRAYS = { "shadow.user.v1": 1 };
  const okShape = (k, v) => (ARRAYS[k] ? Array.isArray(v) : isObj(v));

  function read(k) {
    try { const v = JSON.parse(localStorage.getItem(k) || "null"); return okShape(k, v) ? v : null; } catch (e) { return null; }
  }
  function snapshot() {
    const d = {};
    KEYS.forEach((k) => { const v = read(k); if (v) d[k] = v; });
    return d;
  }
  const on = (x) => Object.keys(obj(x)).filter((k) => x[k]).length;
  function counts(d) {
    const s = obj(d["shadow.v1"]), st = obj(d["shadow.study.v1"]);
    return [
      ["완료 문장", on(s.done)], ["복습 문장", on(s.book)], ["내 영상", list(d["shadow.user.v1"]).length],
      ["단어장", on(obj(d["shadow.vocab.v1"]).items)], ["단어 퀴즈", on(obj(d["shadow.vocab.v1"]).stats)],
      ["약점 훈련", on(obj(d["shadow.weak.v1"]).stats)],
      ["매일 학습", on(st.srs) + on(st.scenes) + on(st.gram) + on(st.speak)]
    ].filter((x) => x[1] > 0);
  }
  const say = (d) => counts(d).map((x) => x[0] + " " + x[1] + "개").join(" · ");

  function toText() {
    return JSON.stringify({ app: "FluentLab", kind: "backup", v: 1, at: new Date().toISOString(), data: snapshot() });
  }
  function parse(text) {
    let f = null;
    try { f = JSON.parse(String(text || "").replace(/^\uFEFF/, "").trim()); } catch (e) { throw new Error("FluentLab에서 내보낸 기록이 아니에요. 파일을 다시 골라 주세요."); }
    if (!isObj(f) || f.app !== "FluentLab" || f.kind !== "backup" || !isObj(f.data)) throw new Error("FluentLab에서 내보낸 기록이 아니에요. 파일을 다시 골라 주세요.");
    if (f.v !== 1) throw new Error("더 새로운 앱에서 만든 기록이에요. 앱을 새로고침한 뒤 다시 해 주세요.");
    const d = {};
    KEYS.forEach((k) => { if (okShape(k, f.data[k])) d[k] = f.data[k]; });
    if (!Object.keys(d).length) throw new Error("이 파일에는 학습 기록이 없어요.");
    return d;
  }
  /* 모두 계산한 뒤 한 번에 씀. 하나라도 저장되지 않으면 처음 상태로 되돌림 */
  function apply(d) {
    const old = {}, next = {};
    Object.keys(d).forEach((k) => {
      old[k] = localStorage.getItem(k);
      next[k] = JSON.stringify(MERGE[k](read(k) || (ARRAYS[k] ? [] : {}), d[k]));
    });
    const keys = Object.keys(next);
    try {
      keys.forEach((k) => localStorage.setItem(k, next[k]));
    } catch (e) {
      keys.forEach((k) => localStorage.removeItem(k));
      keys.forEach((k) => { if (old[k] !== null) localStorage.setItem(k, old[k]); });
      throw new Error("저장 공간이 부족해서 불러오지 못했어요. 원래 기록은 그대로예요.");
    }
  }

  window.FLBackup = { toText: toText, parse: parse, apply: apply, counts: counts, snapshot: snapshot };

  /* ---------------- 화면: 홈 맨 아래 ---------------- */
  const DONE = "fluentlab.imported";
  const $ = (id) => document.getElementById(id);

  function init() {
    const foot = document.querySelector("#home .foot-note");
    if (!foot) return;
    const css = document.createElement("style");
    css.textContent = "#backup p{margin:0 0 12px;font-size:13px;line-height:1.6;color:var(--muted);word-break:keep-all}" +
      "#backup .row{display:flex;gap:8px}#backup .row .wide-btn{flex:1;padding:14px 8px}" +
      "#backup .msg{margin:12px 0 0;color:var(--text,#eef1f8)}#backup .msg.bad{color:#fecaca}" +
      "#backup details{margin-top:12px;font-size:13px;color:var(--muted)}#backup summary{padding:8px 0;cursor:pointer}" +
      "#backup textarea{width:100%;height:84px;margin:8px 0;padding:10px;font-size:16px;color:inherit;background:transparent;border:1px solid var(--line,#2b3244);border-radius:12px}";
    document.head.appendChild(css);
    const box = document.createElement("section");
    box.id = "backup";
    box.className = "home-section";
    box.innerHTML =
      '<h2 class="sec-title">학습 기록 옮기기</h2>' +
      '<p id="bkHave"></p>' +
      '<div class="row"><button id="bkOut" class="wide-btn" type="button">내보내기</button>' +
      '<button id="bkIn" class="wide-btn" type="button">불러오기</button></div>' +
      '<input id="bkFile" type="file" class="hidden" aria-label="학습 기록 파일">' +
      '<p id="bkMsg" class="msg hidden" role="status"></p>' +
      '<details><summary>파일이 안 될 때 글자로 옮기기</summary>' +
      '<div class="row"><button id="bkCopy" class="wide-btn" type="button">기록 복사하기</button></div>' +
      '<div id="bkTextBox"></div>' +
      '<div class="row"><button id="bkPaste" class="wide-btn" type="button">붙여 넣은 기록 불러오기</button></div></details>';
    foot.parentNode.insertBefore(box, foot);

    const msg = (t, bad) => { const m = $("bkMsg"); m.textContent = t; m.className = "msg" + (bad ? " bad" : ""); };
    const have = () => { const t = say(snapshot()); $("bkHave").textContent = t ? "이 기기의 기록: " + t : "이 기기에는 아직 학습 기록이 없어요."; return t; };
    const KEYNOTE = " Gemini 키는 담지 않으니 옮긴 곳에서 다시 넣어 주세요.";
    const load = (text) => {
      try {
        const d = parse(text);
        apply(d);
        try { sessionStorage.setItem(DONE, say(d)); } catch (e) {}
        location.reload(); /* 화면이 들고 있던 예전 기록이 덮어쓰지 않도록 바로 다시 엶 */
      } catch (e) { msg(e.message || "불러오지 못했어요.", true); }
    };

    /* 붙여 넣는 칸은 펼칠 때 만듦 */
    box.querySelector("details").addEventListener("toggle", () => {
      if ($("bkText")) return;
      $("bkTextBox").innerHTML = '<textarea id="bkText" aria-label="복사한 기록 붙여 넣기" placeholder="복사한 기록을 여기에 붙여 넣으세요"></textarea>';
    });

    have();
    /* 다른 탭에서 공부하고 돌아왔을 때 숫자를 다시 셈 */
    new MutationObserver(have).observe($("home"), { attributes: true, attributeFilter: ["class"] });

    $("bkOut").addEventListener("click", () => {
      if (!have()) return msg("내보낼 기록이 없어요.", true);
      const d = new Date(), p = (n) => String(n).padStart(2, "0");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([toText()], { type: "application/json" }));
      a.download = "fluentlab-backup-" + d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + ".json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      msg("기록 파일을 내려받기 폴더에 저장해요. 옮길 곳에서 불러오기로 이 파일을 고르세요." + KEYNOTE);
    });
    $("bkIn").addEventListener("click", () => $("bkFile").click());
    $("bkFile").addEventListener("change", (e) => {
      const f = e.target.files[0];
      e.target.value = "";
      if (!f) return;
      if (f.size > 20e6) return msg("FluentLab에서 내보낸 기록이 아니에요. 파일을 다시 골라 주세요.", true);
      f.text().then(load, () => msg("파일을 읽지 못했어요. 다시 골라 주세요.", true));
    });
    $("bkCopy").addEventListener("click", () => {
      if (!have()) return msg("복사할 기록이 없어요.", true);
      const t = toText();
      const ok = () => msg("기록을 복사했어요. 옮길 곳에서 붙여 넣으세요." + KEYNOTE);
      const no = () => { $("bkText").value = t; $("bkText").select(); msg("자동으로 복사하지 못했어요. 아래 칸의 글자를 모두 복사해 주세요.", true); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, no); else no();
    });
    $("bkPaste").addEventListener("click", () => load($("bkText").value));

    let got = null;
    try { got = sessionStorage.getItem(DONE); sessionStorage.removeItem(DONE); } catch (e) {}
    if (got !== null) { msg("불러왔어요: " + got + ". 원래 있던 기록도 그대로 합쳤어요.");
      /* 첫 화면이 맨 위로 올라간 다음에 결과가 보이게 내림 */
      const go = () => setTimeout(() => box.scrollIntoView({ block: "center" }), 150);
      if (document.readyState === "complete") go(); else window.addEventListener("load", go);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
