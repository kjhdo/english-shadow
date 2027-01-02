/* FluentLab 암호 잠금 (Cloudflare Workers)
   - 모든 요청이 정적 파일보다 먼저 여기로 옵니다(wrangler.jsonc의 run_worker_first).
   - 암호는 Cloudflare의 Secret `APP_PASSWORD`에만 있습니다. 코드·저장소·로그에 쓰지 않습니다.
   - 암호를 바꾸면 쿠키 서명 키가 함께 바뀌어 모든 기기의 로그인이 풀립니다. */
import { DurableObject } from "cloudflare:workers";

const COOKIE = "__Host-fluentlab";
const DAY = 86400;
const KEEP = 400 * DAY;       /* 브라우저가 허용하는 가장 긴 쿠키 기간 */
const RENEW = 7 * DAY;        /* 쓰는 동안에는 일주일마다 기간을 다시 채움 */
const MIN_LEN = 12;
/* 로그인 전에도 홈 화면 앱 정보에 필요한 것. 이름과 아이콘만 들어 있습니다. */
const PUBLIC = new Set(["/manifest.json", "/icons/icon-192.png", "/icons/icon-512.png"]);

const enc = new TextEncoder();
const clean = (s) => String(s || "").normalize("NFC").trim();
const now = () => Math.floor(Date.now() / 1000);
const sha = (s) => crypto.subtle.digest("SHA-256", enc.encode(s));
const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");

async function same(a, b) {
  return crypto.subtle.timingSafeEqual(await sha(a), await sha(b));
}
async function sign(password, text) {
  const key = await crypto.subtle.importKey("raw", await sha("fluentlab/session/1|" + password),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(text)));
}
async function sessionCookie(password) {
  const exp = String(now() + KEEP);
  return `${COOKIE}=${exp}.${await sign(password, exp)}; Path=/; Max-Age=${KEEP}; HttpOnly; Secure; SameSite=Lax`;
}
/* 남은 시간(초). 로그인하지 않았거나 서명이 다르면 0 */
async function sessionLeft(request, password) {
  const m = (request.headers.get("Cookie") || "").match(/(?:^|;\s*)__Host-fluentlab=(\d{1,12})\.([0-9a-f]{64})(?:;|$)/);
  if (!m || !(await same(m[2], await sign(password, m[1])))) return 0;
  return Math.max(0, Number(m[1]) - now());
}

/* 틀린 횟수를 한곳에서 세는 객체. 확인하기 전에 먼저 한 번을 세므로 동시에 여러 번 보내도 넘지 못합니다.
   같은 곳에서 5번 틀리면 15분부터 두 배씩(최대 하루), 전체로 한 시간에 50번이면 그 시간이 지날 때까지 막습니다.
   이미 로그인한 기기는 영향을 받지 않습니다. */
const FREE = 5, WAIT = 15 * 60, ALL_LIMIT = 50, ALL_WINDOW = 3600;
export class LoginGuard extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS tries (who TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL, at INTEGER NOT NULL)");
  }
  row(who) { return this.sql.exec("SELECT n, until, at FROM tries WHERE who = ?", who).toArray()[0] || { n: 0, until: 0, at: 0 }; }
  put(who, r) { this.sql.exec("INSERT OR REPLACE INTO tries (who, n, until, at) VALUES (?, ?, ?, ?)", who, r.n, r.until, r.at); }
  /* 0이면 확인해도 됨, 아니면 기다릴 초 */
  take(who) {
    const t = now();
    this.sql.exec("DELETE FROM tries WHERE at < ?", t - 2 * DAY);
    const me = this.row(who), all = this.row("*");
    if (t - all.at >= ALL_WINDOW) { all.n = 0; all.at = t; }
    const wait = Math.max(me.until - t, all.n >= ALL_LIMIT ? all.at + ALL_WINDOW - t : 0);
    if (wait > 0) return wait;
    me.n += 1; me.at = t;
    if (me.n >= FREE) me.until = t + Math.min(DAY, WAIT * 2 ** (me.n - FREE));
    all.n += 1;
    this.put(who, me);
    this.put("*", all);
    return 0;
  }
  /* 맞혔을 때: 방금 센 한 번을 되돌림 */
  ok(who) {
    const all = this.row("*");
    if (all.n > 0) this.put("*", { n: all.n - 1, until: 0, at: all.at });
    this.sql.exec("DELETE FROM tries WHERE who = ?", who);
  }
}
function visitor(request) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.split("::");
  const a = head.split(":").filter(Boolean), b = (tail || "").split(":").filter(Boolean);
  const full = tail === undefined ? a : a.concat(Array(Math.max(0, 8 - a.length - b.length)).fill("0"), b);
  return full.slice(0, 4).map((x) => x.toLowerCase().replace(/^0+(?=.)/, "")).join(":") + "::/64"; /* IPv6는 한 집 단위로 묶음 */
}

function page(status, body, headers) {
  const html = `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><meta name="theme-color" content="#0b0e14">
<title>FluentLab</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:24px;background:#0b0e14;color:#eef1f8;font:15px/1.6 system-ui,sans-serif;word-break:keep-all}
main{width:100%;max-width:340px}h1{margin:0 0 4px;font-size:22px}p{margin:0 0 18px;color:#a3acc2}
label{display:block;margin-bottom:6px;font-size:13px;color:#a3acc2}
input{width:100%;padding:14px;font-size:16px;color:#eef1f8;background:#171b26;border:1px solid #2b3244;border-radius:12px}
input:focus-visible,button:focus-visible{outline:2px solid #22d3ee;outline-offset:2px}
button{width:100%;margin-top:12px;padding:15px;font-size:16px;font-weight:700;color:#fff;background:#6c5ce7;border:0;border-radius:12px}
.bad{color:#fca5a5}
</style></head><body><main><h1>FluentLab</h1>${body}</main></body></html>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      "X-Robots-Tag": "noindex",
      "Referrer-Policy": "same-origin",
      ...headers
    }
  });
}
function loginPage(status, msg, headers) {
  return page(status, `<p${msg ? ' class="bad" role="alert"' : ""}>${msg || "암호를 넣으면 열려요."}</p>
<form method="post" action="/login">
<input type="text" name="username" value="fluentlab" autocomplete="username" hidden>
<label for="pw">암호</label>
<input id="pw" name="password" type="password" autocomplete="current-password" required autofocus>
<button>열기</button></form>`, headers);
}
function waitText(sec) {
  return sec < 3600 ? Math.ceil(sec / 60) + "분" : Math.ceil(sec / 3600) + "시간";
}

async function login(request, env, password, url) {
  const from = request.headers.get("Origin");
  if (from && from !== url.origin) return page(403, "<p>이 화면에서는 로그인할 수 없어요.</p>");
  if (Number(request.headers.get("Content-Length") || 0) > 4096) return page(413, "<p>입력이 너무 길어요.</p>");
  let typed = "";
  try { typed = clean((await request.formData()).get("password")); } catch (e) { return loginPage(400, "암호를 다시 넣어 주세요."); }
  const guard = env.GUARD.get(env.GUARD.idFromName("login"));
  const who = visitor(request);
  const wait = await guard.take(who);
  if (wait > 0) return loginPage(429, `여러 번 틀려서 잠시 막았어요. ${waitText(wait)} 뒤에 다시 해 주세요.`, { "Retry-After": String(wait) });
  if (!(await same(typed, password))) return loginPage(401, "암호가 달라요.");
  await guard.ok(who);
  return new Response(null, { status: 303, headers: { Location: "/", "Set-Cookie": await sessionCookie(password), "Cache-Control": "no-store" } });
}

async function asset(request, env, url, isPublic) {
  const to = new URL(url);
  if (to.pathname === "/") to.pathname = "/index.html";
  const res = await env.ASSETS.fetch(new Request(to, request));
  const out = new Response(res.body, res);
  out.headers.set("Cache-Control", isPublic ? "public, max-age=3600" : "private, no-cache");
  out.headers.set("X-Robots-Tag", "noindex");
  out.headers.set("X-Content-Type-Options", "nosniff");
  /* 유튜브 플레이어는 어느 사이트가 불렀는지 받아야 재생되므로 no-referrer로 바꾸지 않습니다 */
  out.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  if (!isPublic) out.headers.set("X-Frame-Options", "DENY");
  return out;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const password = clean(env.APP_PASSWORD);
    /* 암호가 아직 없으면 열어 주지 않고 닫아 둡니다 */
    if (password.length < MIN_LEN) {
      return page(503, `<p>아직 암호가 정해지지 않아 잠겨 있어요. Cloudflare의 이 앱 설정에서 <b>Variables and Secrets</b>에 <b>APP_PASSWORD</b>를 ${MIN_LEN}자 이상으로 넣어 주세요.</p>`);
    }
    if (request.method === "POST" && url.pathname === "/login") return login(request, env, password, url);
    if (request.method !== "GET" && request.method !== "HEAD") return page(405, "<p>열 수 없는 요청이에요.</p>", { Allow: "GET, HEAD" });
    if (PUBLIC.has(url.pathname)) return asset(request, env, url, true);

    const left = await sessionLeft(request, password);
    if (!left) return loginPage(401);
    if (url.pathname === "/login") return new Response(null, { status: 303, headers: { Location: "/" } });
    const res = await asset(request, env, url, false);
    if (left < KEEP - RENEW) res.headers.append("Set-Cookie", await sessionCookie(password));
    return res;
  }
};
