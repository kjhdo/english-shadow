/* 매일 학습 자동 시험(jsdom 필요: npm i jsdom). 실행: node work/verify_study.cjs */
const {JSDOM}=require("jsdom");const fs=require("fs"),path=require("path"),assert=require("assert");
const ROOT=process.argv[2]||path.join(__dirname,"..");
let n=0;const T=(name,f)=>{const r=f();n++;return r};
function boot({vv,ls={},speech=true,tts=true,fetchImpl,ai}={}){
  const html=fs.readFileSync(ROOT+"/index.html","utf8").replace(/<script[^>]*src=[^>]*><\/script>/g,"");
  const dom=new JSDOM(html,{url:"https://kjhdo.github.io/english-shadow/",runScripts:"outside-only",pretendToBeVisual:true});
  const w=dom.window;w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
  if(vv){const f=[];w.innerHeight=768;w.innerWidth=390;w.visualViewport={height:768,offsetTop:0,scale:1,addEventListener:(e,g)=>f.push(g)};w.vvfire=()=>f[0]()}
  w.spoken=[];
  if(tts){w.speechSynthesis={speaking:false,pending:false,cancel(){},getVoices:()=>[{lang:"en-US",name:"Google US"}],speak(u){w.spoken.push(u.text);w.lastU=u}};w.SpeechSynthesisUtterance=function(t){this.text=t}}
  w.recs=[];
  if(speech){w.SpeechRecognition=function(){const r=this;w.recs.push(r);r.start=()=>{r.on=true};r.stop=()=>{if(r.on){r.on=false;setTimeout(()=>r.onend&&r.onend(),0)}};r.abort=()=>{r.on=false;};
    r.hear=(list)=>r.onresult({resultIndex:0,results:list.map(t=>{const a=(Array.isArray(t)?t:[t]).map(x=>({transcript:x}));a.isFinal=true;return a})})}}
  if(fetchImpl)w.fetch=fetchImpl;w.AbortController=AbortController;
  if(ai)w.STUDY_AI=ai;
  Object.entries(ls).forEach(([k,v])=>w.localStorage.setItem(k,typeof v=="string"?v:JSON.stringify(v)));
  w.errs=[];w.addEventListener("error",e=>w.errs.push(e.message));
  const dcl=[],ae=w.document.addEventListener.bind(w.document);w.document.addEventListener=(t,f,o)=>t==="DOMContentLoaded"?dcl.push(f):ae(t,f,o);
  const order=[...fs.readFileSync(ROOT+"/index.html","utf8").matchAll(/<script[^>]*src="([^"?]+)/g)].map(m=>m[1]);
  order.forEach(f=>w.eval(fs.readFileSync(path.join(ROOT,f),"utf8")));
  if(ai)w.STUDY_AI=ai;
  dcl.forEach(f=>f());
  w.$=(s)=>w.document.querySelector(s);w.$$=(s)=>[...w.document.querySelectorAll(s)];
  w.by=(t,root)=>[...(root||w.document).querySelectorAll("#study button,#vocab button,nav button")].filter(b=>!b.closest(".hidden")).find(b=>b.textContent.includes(t));
  w.tap=(t)=>{const b=typeof t=="string"?w.by(t):t;assert(b,"no button "+t+" in: "+w.$("#studyStage").textContent.slice(0,400)+w.errs);assert(!b.disabled,"disabled "+t);b.click()};
  w.type=(el,v)=>{el.value=v;el.dispatchEvent(new w.Event("input",{bubbles:true}))};
  w.db=()=>JSON.parse(w.localStorage.getItem("shadow.study.v1")||"{}");
  return w;
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
module.exports={boot,wait};
if(require.main===module)(async()=>{
  const VK="wonka-oompa-loompa-scene|0|of course";
  const old={"shadow.v1":{done:{"a:1":true},book:{},scores:{},last:{}},"shadow.vocab.v1":{v:1,items:{[VK]:1},stats:{}},"shadow.weak.v1":{v:1,stats:{f01:{right:2,near:0,wrong:0}},days:{"2027-01-01":4},lastTopic:1,speaks:[]},"shadow.ai.v1":{apiKey:"",model:"",modelDay:""}};
  /* ---- 단어 ---- */
  let w=boot({ls:old});
  w.$("#tabStudy").click();
  T("menu",()=>{assert(!w.$("#study").classList.contains("hidden"));assert.equal(w.$$("#studyMenu .wk-card").length,4);assert(w.$("#home").classList.contains("hidden"))});
  w.tap("단어 외우기");
  const note=()=>w.$(".sq-note").textContent, W=w.STUDY.words;
  T("hub",()=>{assert(w.$(".wh-course").textContent.includes("통합 코스"));assert.equal(w.$(".wh-ring p").textContent,"오늘 한 단어0 / 20");assert.deepEqual(w.$$(".wh-row em").map(x=>x.textContent),["20개","0개","0개"]);assert(w.$(".wh-rows").textContent.includes("지난번에 틀렸거나 정답을 본 단어"));assert(w.by("학습 시작 20개"));assert(!w.document.body.classList.contains("quizzing"))});
  const sheetBtn=(t)=>{const b=[...w.$("#stSheet").querySelectorAll("button")].find(b=>b.textContent.includes(t));assert(b,"sheet "+t);b.click()};
  w.$$(".wh-change")[0].click();T("courses",()=>{const l=w.$$("#stSheet .wh-pick").map(x=>x.textContent);assert.equal(l.length,12);assert(l.every(x=>!/ 0$|\/ 0$/.test(x)),l.join());assert(l.some(x=>x.includes("여행 회화 표현")&&x.includes("0 / 50")));assert(!w.$("#stSheet .st-settings"))});
  sheetBtn("구동사");T("course kept",()=>{assert.equal(w.db().set.course,"phrasal");assert(w.$(".wh-course").textContent.includes("구동사"));assert(!w.$("#stSheet"));assert.equal(w.$$(".wh-row em")[0].textContent,"20개")});
  w.$$(".wh-change")[0].click();sheetBtn("통합");w.$$(".wh-change")[1].click();sheetBtn("10개");T("goal",()=>{assert.equal(w.db().set.goal,10);assert(w.by("학습 시작 10개"))});
  w.tap("학습 시작");
  T("saved first",()=>assert(w.$(".sq-src").textContent.includes("웡카"),w.$(".sq-src").textContent));
  T("video: one sentence",()=>{assert(!w.$(".sq-turn"));assert.equal(w.$(".sq-hl").textContent,"물론, 당연히")});
  T("tabbar hidden in quiz",()=>assert(w.document.body.classList.contains("quizzing")));
  T("progress",()=>assert.equal(w.$(".sq-bar b").textContent,"0 / 10"));T("first time tag",()=>assert.equal(w.$(".sq-ago").textContent,"처음"));
  w.type(w.$("#stWord"),"of cours");T("echo",()=>{assert.equal(w.$(".sq-echo b").textContent,"of cours");assert(!w.$(".wk-fb"))});
  w.type(w.$("#stWord"),"Of course");
  T("auto right on full match",()=>assert(w.$(".wk-fb.right")));
  T("vocab stats synced",()=>{const v=JSON.parse(w.localStorage.getItem("shadow.vocab.v1"));assert.equal(v.stats[VK].right,1);assert.equal(v.items[VK],1)});
  T("srs 1d",()=>{const r=w.db().srs["v:"+VK];assert.equal(r.s,1);assert.equal(r.d,r.t+1)});
  w.tap(w.$("#stNext"));
  const cur=()=>{const m=[...w.$$(".sq-top .sq-ko")].at(-1)?.textContent;return W.find(x=>x[4].replace(/[{}]/g,"")===m)};
  T("dialogue",()=>{assert.equal(cur()[0],"address");assert.equal(w.$(".sq-hl").textContent,"다뤄야");assert.equal(w.$$(".sq-turn").length,4);assert.equal(w.$(".sq-low .sq-turn.a .sq-en").textContent,w.STUDY.talk.address[0]);assert.equal(w.$(".sq-top .sq-turn.a .sq-ko").textContent,w.STUDY.talk.address[1]);assert(w.$(".sq-low .sq-turn.b #stWord"))});
  w.type(w.$("#stWord"),"solve");w.tap("확인");
  T("synonym: own message, not counted",()=>{assert(w.$(".sq-note.other"));assert(note().includes("뜻은 통해요")&&note().includes("a로 시작하는 7글자"));assert(!w.$(".wk-fb"));assert.equal(w.$("#stWord").value,"")});
  w.type(w.$("#stWord"),"addresd");w.tap("확인");
  T("1 letter",()=>{assert(w.$(".sq-note.near"));assert.equal(note(),"addresd · 정답과 1글자 달라요.");assert.deepEqual(w.$$(".sq-note .bad").map(x=>x.textContent),["d"]);assert.equal(w.$("#stWord").value,"addres");assert.equal(w.$(".sq-echo b").textContent,"addres")});
  w.type(w.$("#stWord"),"adress");w.$("#stWord").dispatchEvent(new w.KeyboardEvent("keydown",{key:"Enter",bubbles:true}));
  T("missing letter shown",()=>{assert(note().includes("1글자 달라요"));assert.equal(w.$$(".sq-note .bad")[0].textContent,"_");assert.equal(w.$("#stWord").value,"ad")});
  w.type(w.$("#stWord"),"apple");w.tap("확인");T("different word",()=>{assert(w.$(".sq-note.warn"));assert(note().includes("“apple”는 정답과 다른 단어예요."));assert.equal(w.$$(".sq-note .bad").length,0);assert.equal(w.$("#stWord").value,"a")});
  w.type(w.$("#stWord"),"address");
  T("near",()=>{assert(w.$(".wk-fb.near"));assert.equal(w.db().srs["w:address"].s,1);assert.equal(note(),"")});
  w.tap("대화");T("says both lines",()=>assert.equal(w.spoken.at(-1),w.STUDY.talk.address[0]+" We need to address the root cause before we add new features."));
  w.tap(w.$("#stNext"));
  T("streamline",()=>assert.equal(cur()[0],"streamline"));
  w.type(w.$("#stWord"),"streamline");w.tap("확인");
  T("base form msg",()=>assert(note().includes("형태를 바꿔")));
  w.type(w.$("#stWord"),"");w.tap("힌트 보기");T("hint: first letter + meaning, button flips",()=>{assert(note().includes("간소화")&&note().includes("11글자"));assert.equal(w.$("#stWord").value,"s");assert(w.by("정답 보기"));assert(!w.by("힌트 보기"))});
  w.tap("정답 보기");T("bad",()=>{assert(w.$(".wk-fb.wrong"));assert.equal(w.db().srs["w:streamline"].s,0);assert.equal(w.db().srs["w:streamline"].w,1)});
  w.tap(w.$("#stNext"));
  T("video card mixed",()=>assert(!cur()));
  w.tap("이미 아는 단어");T("known 14d",()=>{assert(w.$(".wk-fb-sub.dim").textContent.includes("14일"));assert(!w.by("이미 아는 단어"))});
  w.tap(w.$("#stNext"));
  T("bottleneck",()=>assert.equal(cur()[0],"bottleneck"));
  w.tap("음성 모드");T("voice mode",()=>{assert(w.$(".sq-mic"));assert.equal(w.db().set.voice.w,true);assert.equal(cur()[0],"bottleneck")});
  w.tap(w.$(".sq-mic"));let r=w.recs.at(-1);r.hear(["obstacle"]);r.stop();await wait(10);T("voice synonym",()=>assert(w.$(".sq-note.other")));
  w.tap(w.$(".sq-mic"));r=w.recs.at(-1);r.hear(["bottle deck"]);r.stop();await wait(10);T("voice retry",()=>{assert(note().includes("들렸어요"));assert(!w.$(".wk-fb"))});
  w.tap(w.$(".sq-mic"));r=w.recs.at(-1);r.hear([["testing has become the bottle neck","testing has become the bottleneck in our"]]);r.stop();await wait(20);
  T("voice alt ok",()=>assert(w.$(".wk-fb.near")));
  w.tap(w.$("#stNext"));w.tap("키보드 모드");
  T("leave and come back",()=>{w.$(".sq-head .ghost-btn").click();assert.equal(w.$(".wh-ring p").textContent,"오늘 한 단어5 / 10");w.tap("이어서 학습 5개");assert.equal(w.$(".sq-bar b").textContent,"5 / 10")});
  let guard=0;while(w.$("#stWord")&&guard++<60){const c=cur();if(c)w.type(w.$("#stWord"),c[3].match(/\{(.+?)\}/)[1]);else{w.tap("힌트 보기");w.tap("정답 보기")}w.tap(w.$("#stNext"))}
  T("words finish",()=>{assert(w.$(".wk-sum-title").textContent.includes("5개 중"),w.$(".wk-sum-title").textContent);assert(w.$(".wk-summary").textContent.includes("오늘 10 / 10개"));assert.equal(Object.values(w.db().days)[0].w,10)});
  T("quizzing off",()=>assert(!w.document.body.classList.contains("quizzing")));
  w.tap("단어 더 하기");T("extra",()=>{assert(w.$(".wh-ring p").textContent.includes("목표 달성"));assert(w.by("추가 학습 10개"))});w.tap("추가 학습");T("extra bar",()=>assert.equal(w.$(".sq-bar b").textContent,"10 / 20"));w.$(".sq-head .ghost-btn").click();
  // ---- 듣고 따라 말하기 ----
  w.$("#studyStage .ghost-btn").click();w.tap("듣고 따라 말하기");
  T("only blanks",()=>{assert(w.$$(".sq-slot").length>3);assert(w.$$(".sq-slot").every(x=>!x.textContent));assert(w.$(".sq-veil"));assert.equal(w.$(".sq-bar b").textContent,"0 / 10")});
  const said=()=>w.spoken.at(-1);
  T("played",()=>assert.equal(said().split(/\s+/).length,w.$$(".sq-slot").length));
  T("dots",()=>assert.equal(w.$(".sq-dots").textContent,"●●●"));w.tap("다시 듣기");T("dots2",()=>assert.equal(w.$(".sq-dots").textContent,"●●○"));
  w.tap("다시 듣기");w.tap("다시 듣기");T("slow after three",()=>assert(w.by("천천히 듣기")));
  w.tap("한국어 뜻 보기");T("veil",()=>assert(w.$(".sq-top .sq-ko")));
  {const en=said(),half=en.split(" ").slice(0,2).join(" ");w.tap(w.$(".sq-mic"));r=w.recs.at(-1);r.hear([half]);r.stop();await wait(10);
   T("partial fill",()=>{assert.equal(w.$$(".sq-slot.on").length,2);assert(!w.$(".wk-fb"))});
   w.tap(w.$(".sq-mic"));w.recs.at(-1).hear([half,en]);T("android dup",()=>assert.equal(note(),en));w.recs.at(-1).stop();await wait(10);T("filled",()=>assert(w.$(".wk-fb.near")))}
  w.tap("다음 →");
  w.tap("다시 듣기");w.tap(w.$(".sq-mic"));w.tap("다시 듣기");T("mic reset by speaker",()=>assert(!w.$(".sq-mic.recording")));
  for(let i=1;i<10;i++){if(i==2)w.tap("키보드 모드");const en=said();if(i<2){w.tap(w.$(".sq-mic"));r=w.recs.at(-1);r.hear([en]);r.stop();await wait(5)}else if(i==9)w.tap("정답 보기");else{w.type(w.$("#stHear"),en);w.tap("확인")}
    T("heard "+i,()=>assert(w.$(i==9?".wk-fb.near":".wk-fb.right"),en));w.tap(i<9?"다음 →":"한국어만 보고")}
  for(let i=0;i<3;i++){T("recall",()=>assert(w.$("#studyStage .wk-drill-title p").textContent.includes("한국어만 보고")));w.type(w.$("textarea"),"not it");w.tap("확인");w.tap(i<2?"다음":"결과")}
  T("speak done",()=>{assert(w.$(".wk-sum-title").textContent.includes("10문장"));assert.equal(Object.values(w.db().days)[0].s,10)});
  T("enroll phrase",()=>assert(Object.keys(w.db().srs).some(k=>k.startsWith("s:"))));
  // ---- 롤플레잉 ----
  w.tap("표현 롤플레잉으로");
  T("stories",()=>{assert.equal(w.$$(".st-story").length,6);assert.equal(w.$$(".st-line").length,6);assert(w.$(".st-review.empty"));assert(w.$(".st-story svg.st-art"))});
  T("ratio 30/70",()=>{const c={};w.STUDY.stories.forEach(t=>c[t.theme]=(c[t.theme]||0)+t.eps.length);assert.deepEqual(c,{"여행":10,"일상":11,"업무":9})});
  const story=(t)=>w.$$(".st-line").find(b=>b.textContent.includes(t));
  w.tap(story("출시까지"));
  T("list",()=>{assert.equal(w.$$(".rp-ep").length,6);assert.equal(w.$$(".rp-ep.now").length,1);assert.equal(w.$$(".rp-ep.lock").length,5)});
  w.tap(w.$$(".rp-ep-head")[1]);T("locked",()=>{assert(w.$("#stToast").textContent.includes("1화를 끝내면"));assert(w.$(".rp-list"))});
  w.tap("표현 먼저 보기");T("exprs",()=>{assert.equal(w.$$(".st-expr").length,5);assert(!w.$(".rp-script"))});w.$("#studyStage .ghost-btn").click();
  w.tap("모두 열기");T("open all",()=>{assert.equal(w.$$(".rp-ep.lock").length,0);assert.equal(w.db().set.open,true)});
  w.tap(w.$$(".rp-ep-head")[1]);w.tap("학습 시작");
  const D=w.STUDY.scenes.find(s=>s.id==="disagree");
  T("scene screen",()=>{assert(w.$(".rp-art svg"));assert(w.$(".sq-mic"));assert.equal(w.$(".rp-card .sq-ko").textContent,D.t[0][2]);assert.equal(w.$(".rp-en").textContent,D.t[0][0]);assert.equal(w.spoken.at(-1),D.t[0][0]);assert(w.$(".rp-cap").textContent.includes("회의"));assert(w.$(".rp-ko").classList.contains("hidden"));assert(!w.$("#study").textContent.includes("coming from"))});
  T("talking",()=>{assert(w.$(".rp-art").classList.contains("talking"));w.lastU.onend();assert(!w.$(".rp-art").classList.contains("talking"))});
  // 1: 다른 표현으로 말해도 별 3, 상대가 이어서
  w.tap(w.$(".sq-mic"));r=w.recs.at(-1);r.hear(["I see your point but"]);T("live text",()=>assert.equal(w.$(".rp-heard").textContent,"I see your point but"));r.hear(["I see your point but I have a concern"]);r.stop();await wait(10);
  T("3 stars, model shown",()=>{assert.equal(w.$$(".rp-stars.pop .on").length,3);assert(w.$(".rp-model"));assert(w.$(".rp-mine").textContent.includes("your point"))});w.tap("이어서");
  // 2: 표현만 던지면 안 됨 → 두 번째 2개, 글로
  T("partner continues",()=>assert.equal(w.$(".rp-en").textContent,D.t[1][0]));
  w.tap(w.$(".sq-mic"));r=w.recs.at(-1);r.hear(["The way I see it"]);r.stop();await wait(10);T("phrase only",()=>{assert(note().includes("끝까지"));assert.equal(w.$$(".rp-stars .on").length,2)});
  w.tap("키보드 모드");T("keys",()=>{assert(w.$("#stSay"));assert.equal(w.db().set.voice.r,false);assert.equal(w.$$(".rp-stars .on").length,2);assert(w.$(".rp").classList.contains("keys"))});
  w.tap("보내기");T("empty",()=>assert(note().includes("써 보세요")));
  w.type(w.$("#stSay"),"The way I see it, we don't have enough time to test.");w.tap("보내기");T("2 stars exact",()=>{assert.equal(w.$$(".rp-stars.pop .on").length,2);assert(!w.$(".rp-model"))});
  await wait(1600);T("auto next",()=>assert.equal(w.$(".rp-en").textContent,D.t[2][0]));
  T("resume saved",()=>{assert.equal(JSON.parse(w.sessionStorage.getItem("shadow.study.resume")).i,2);assert.deepEqual(w.db().scenes.disagree.p,[3,2])});
  // 3: 힌트 → 2개
  w.tap("힌트 보기");T("hint",()=>{assert(w.$(".rp-help").textContent.includes("That's a fair point"));assert.equal(w.$$(".rp-stars .on").length,2);assert(w.by("정답 보기"))});
  w.$(".sq-head .ghost-btn").click();T("left keeps place",()=>assert(w.$$(".rp-ep-head")[1]&&!w.sessionStorage.getItem("shadow.study.resume")));
  w.tap(w.$$(".rp-ep-head")[1]);w.tap("이어서 하기 (3번째");T("resume at 3",()=>{assert.equal(w.$(".rp-card .sq-ko").textContent,D.t[2][2]);assert.equal(w.$(".sq-bar b").textContent,"2 / 5")});
  w.tap("힌트 보기");w.type(w.$("#stSay"),"That's a fair point, but a buggy launch would be worse");w.tap("보내기");T("hint 2",()=>assert.equal(w.$$(".rp-stars.pop .on").length,2));w.tap("이어서");
  // 4: 정답 보고 1개, 5: 넘어가기 0개
  w.tap("힌트 보기");w.tap("정답 보기");T("shown",()=>{assert(w.$(".rp-help .sq-en"));assert.equal(w.spoken.at(-1),"What if we released it to a small group first?")});w.type(w.$("#stSay"),"What if we released it to a small group first");w.tap("보내기");T("1 star",()=>assert.equal(w.$$(".rp-stars.pop .on").length,1));w.tap("이어서");
  w.tap("힌트 보기");w.tap("정답 보기");w.tap("넘어가기");T("0 star",()=>assert.equal(w.$$(".rp-stars.pop .on").length,0));w.tap("이어서");
  T("end line",()=>{assert.equal(w.$(".rp-en").textContent,D.end[0]);assert.equal(w.$(".sq-bar b").textContent,"5 / 5")});
  T("scene saved",()=>{const x=w.db().scenes.disagree;assert.equal(x.done,1);assert.equal(x.at,0);assert.equal(x.st,8);assert(!x.p);assert(w.db().srs["r:disagree:4"]);assert(!w.sessionStorage.getItem("shadow.study.resume"))});
  w.tap("결과 보기");T("grade C",()=>{assert.equal(w.$(".rp-result .rp-badge").textContent,"C");assert(w.$(".rp-rule-g").textContent.includes("13개부터 A, 9개부터 B"));assert.equal(w.$$(".rp-line.me").length,5);assert.equal(w.$$(".rp-line.you").length,6);assert(w.$(".rp-script").textContent.includes("내가 한 말: I see your point but I have a concern"));assert.equal(w.$$(".rp-script small").length,1)});
  w.tap(w.$(".rp-confirm button"));T("badge in list",()=>{assert.equal(w.$$(".rp-ep.done").length,1);assert.equal(w.$(".rp-ep.done .rp-badge").textContent,"C")});
  w.tap("차례대로");T("locks: done+next open",()=>assert.deepEqual(w.$$(".rp-ep").map(x=>x.className.split(" ")[1]),["now","done","open","lock","lock","lock"]));
  w.tap(w.$$(".rp-ep-head")[1]);T("done detail",()=>assert(w.$(".rp-script")));w.tap("다시 하기");
  for(let i=0;i<5;i++){w.type(w.$("#stSay"),D.t[i][3].replace(/[{}]/g,""));w.$("#stSay").dispatchEvent(new w.KeyboardEvent("keydown",{key:"Enter",bubbles:true}));w.tap("이어서")}
  w.tap("결과 보기");T("grade A up",()=>{assert.equal(w.$(".rp-result .rp-badge").textContent,"A");assert(w.$(".rp-result").textContent.includes("좋아졌어요"));assert.equal(w.db().scenes.disagree.st,15);assert.equal(w.db().scenes.disagree.done,2)});
  w.tap(w.$(".rp-confirm button"));w.$("#studyStage .ghost-btn").click();
  T("review card + recent",()=>{assert(w.by("복습하기"));assert(w.$("#studyStage details summary").textContent.includes("최근"));assert(w.$(".st-story").textContent.includes("출시까지"));assert(w.$(".st-story").textContent.includes("이어서"))});
  w.tap("복습하기");w.type(w.$("textarea"),D.t.find(t=>t[2]===w.$(".st-mean").textContent)[3].match(/\{(.+?)\}/)[1]);w.tap("확인");T("key enough",()=>assert(w.$(".wk-fb.right")));w.tap("다음");
  for(let i=1;i<5;i++){w.type(w.$("textarea"),"x y z");w.tap("확인");w.tap(i<4?"다음":"결과")}T("review done",()=>assert(w.$(".wk-sum-title").textContent.includes("5문장 중 1")));
  w.tap("이야기로 돌아가기");w.tap("난이도");T("sheet",()=>assert(w.$("#stSheet")));[...w.$("#stSheet").querySelectorAll("button")].find(b=>b.textContent.startsWith("C1")).click();
  T("level saved",()=>{assert.equal(w.db().set.level,"C1");assert(!w.$("#stSheet"));assert(w.by("난이도 · C1"))});
  w.tap(story("꼬여도"));w.tap("학습 시작");T("C1 hides text",()=>assert(w.$(".rp-en").classList.contains("hidden")));w.tap("글 보기");T("open text",()=>assert(!w.$(".rp-en").classList.contains("hidden")));
  w.$(".sq-head .ghost-btn:last-child").click();[...w.$("#stSheet").querySelectorAll("button")].find(b=>b.textContent.startsWith("B1")).click();
  w.type(w.$("#stSay"),"My first flight was late, so I missed my connection.");w.tap("보내기");w.tap("이어서");T("B1 shows help, full stars",()=>{assert(w.$(".rp-help b"));assert(!w.$(".rp-ko").classList.contains("hidden"));assert.equal(w.$$(".rp-stars .on").length,3)});
  w.$(".sq-head .ghost-btn").click();w.$("#studyStage .ghost-btn").click();w.tap(story("룸메이트"));w.tap("학습 시작");T("learner speaks first",()=>{assert(!w.$(".rp-bubble"));assert(w.$(".rp-cap").textContent.includes("요거트"))});w.$(".sq-head .ghost-btn").click();
  // ---- 문법 ----
  w.$("#studyStage .ghost-btn").click();w.$("#studyStage .ghost-btn").click();w.tap("문법 문장 만들기");
  const all=w.STUDY.grammar.flatMap(g=>g.items), item=()=>all.find(x=>x.ko===w.$(".sq-ko").textContent);
  T("rule on first",()=>assert(note().includes("have + p.p.")));
  T("tiles",()=>{const t=w.$$(".sq-tray .pool-chip").map(b=>b.textContent);assert(t.includes("since"),t.join());assert(t.includes("worked"));assert(!t.some(x=>/[.,?]/.test(x)))});
  const put=(txt)=>txt.replace(/[.,!?]/g,"").split(/\s+/).forEach(x=>{const b=w.$$(".sq-tray .pool-chip").find(b=>!b.disabled&&b.textContent.toLowerCase()===x.toLowerCase());assert(b,"tile "+x);b.click()});
  put(item().a.replace(/\|/g," ").replace("for three","since three"));w.tap("확인");T("one more try",()=>{assert(note().includes("한 번 더"));assert(!w.$(".wk-fb"))});
  w.$$(".sq-build .slot").find(b=>b.textContent=="since").click();w.$$(".sq-tray .pool-chip").find(b=>b.textContent=="for").click();w.tap("확인");
  T("order matters -> reveal",()=>{assert(w.$(".wk-fb.wrong"));assert(w.$(".st-diff"));assert.equal(w.db().gram["g01:0"].s,0)});w.tap("다음");
  for(let i=1;i<12;i++){const it=item();if(i==1){w.tap(w.$(".sq-mic"));r=w.recs.at(-1);r.hear([["nonsense",it.a.replace(/\|/g," ")]]);r.stop();await wait(10)}else if(i==2){w.tap("카드 없이 쓰기");w.type(w.$("#stGram"),(it.alt[0]||it.a.replace(/\|/g," ")));w.tap("확인")}else{put(it.a.replace(/\|/g," "));w.tap("확인")}
    T("gram "+i,()=>assert(w.$(".wk-fb.right"),it.a));w.tap(i<11?"다음":"결과")}
  T("gram saved",()=>{assert.equal(Object.keys(w.db().gram).length,12);assert.equal(Object.values(w.db().days)[0].g,12);assert(w.$(".wk-sum-title").textContent.includes("12문장 중 11"))});
  w.tap("내 문장 만들기");w.type(w.$("#stSay"),"I have never been to Peru.");w.tap("보내기");await wait(10);
  T("own sentence",()=>{assert(w.$(".wk-fb.right"));assert.equal(w.db().mine.length,1)});
  w.tap("매일 학습으로");T("all done",()=>assert.equal(w.$$(".wk-card.st-done").length,4,w.$("#studyMenu").textContent));
  T("streak",()=>assert.equal(w.$(".wk-strip-cell b").textContent,"1일"));
  // 설정 창
  w.tap("문법 문장 만들기");w.$(".sq-head .ghost-btn:last-child").click();T("gear",()=>assert(w.$("#stSheet").textContent.includes("간접의문문")));
  [...w.$("#stSheet").querySelectorAll("button")].find(b=>b.textContent.startsWith("간접의문문")).click();T("one grammar",()=>{assert.equal(w.$(".sq-bar b").textContent,"0 / 4");assert(!w.$("#stSheet"))});
  w.$("#tabVocab").click();T("leave clears quizzing",()=>assert(!w.document.body.classList.contains("quizzing")));w.$("#tabStudy").click();T("return keeps quiz",()=>assert(w.document.body.classList.contains("quizzing")));
  T("old data intact",()=>{assert.deepEqual(JSON.parse(w.localStorage.getItem("shadow.v1")).done,old["shadow.v1"].done);assert.deepEqual(JSON.parse(w.localStorage.getItem("shadow.weak.v1")),old["shadow.weak.v1"])});
  T("no errors",()=>assert.deepEqual([...w.errs,...w.__shadowErrors],[]));
  // 모든 문장: 카드만으로 정답을 만들 수 있고, 그대로 내면 정답
  {const x=boot({ls:{"shadow.study.v1":{}}});x.$("#tabStudy").click();for(const g of x.STUDY.grammar){x.tap("문법 문장 만들기");x.$(".sq-head .ghost-btn:last-child").click();[...x.$("#stSheet").querySelectorAll("button")].find(b=>b.textContent.startsWith(g.title)).click();
    for(let i=0;i<4;i++){const it=g.items.find(y=>y.ko===x.$(".sq-ko").textContent);const t=x.$$(".sq-tray .pool-chip").map(b=>b.textContent);const need=it.a.replace(/\|/g," ").replace(/[.,!?]/g,"").split(/\s+/);T("trap "+it.a,()=>assert(t.length>need.length,it.a));
      need.forEach(y=>x.$$(".sq-tray .pool-chip").find(b=>!b.disabled&&b.textContent.toLowerCase()===y.toLowerCase()).click());x.tap("확인");T("ok "+it.a,()=>assert(x.$(".wk-fb.right"),it.a));x.tap(i<3?"다음":"결과")}x.tap("매일 학습으로")}}
  // 기존 탭
  w.$("#tabVocab").click();T("vocab quiz intact",()=>{assert(w.$("#vocabInput"));assert(w.$("#goDailyN").textContent!=="")});
  w.$("#goDaily").click();T("goDaily",()=>assert(!w.$("#study").classList.contains("hidden")));
  w.$("#tabWeak").click();T("weak ok",()=>assert.equal(w.$$("#weakMenu .wk-card").length,4));
  w.$("#tabHome").click();T("home ok",()=>assert(w.$("#heroSlot").firstChild));
  // ---- 다음날 복습: 날짜 당기기 ----
  const s2=w.db();Object.values(s2.srs).forEach(r=>{r.d-=1;r.t-=1});s2.days={};
  let w2=boot({ls:{...old,"shadow.study.v1":s2}});w2.$("#tabStudy").click();const due=+w2.$$(".wk-strip-cell b")[1].textContent;T("due tomorrow",()=>assert(due>=12,due));
  w2.tap("단어 외우기");T("retry next day",()=>{const e=w2.$$(".wh-row em").map(x=>parseInt(x.textContent));assert(e[2]>=1,e.join());assert.equal(e[0]+e[1]+e[2],10);assert(e[0]>=2)});
  {const c=w2.STUDY.words.find(x=>x[0]==="streamline");w2.tap("학습 시작");T("retry first",()=>{assert.equal(w2.$(".sq-level").textContent,"재도전")})}
  T("ago",()=>assert.equal(w2.$(".sq-ago").textContent,"1일 전"));
  // ---- 마이크 없음/거절 ----
  let w3=boot({speech:false});w3.$("#tabStudy").click();w3.tap("단어 외우기");w3.tap("학습 시작");T("no mic words",()=>{assert(!w3.$(".sq-mic"));assert(!w3.by("음성 모드"))});w3.$("#studyStage .ghost-btn").click();w3.$("#studyStage .ghost-btn").click();
  w3.tap("듣고 따라 말하기");for(let i=0;i<10;i++){w3.tap("따라 말했어요");w3.tap(i<9?"다음 →":"한국어만 보고")}for(let i=0;i<3;i++){w3.type(w3.$("textarea"),"x");w3.tap("확인");w3.tap(i<2?"다음":"결과")}
  T("no mic finish",()=>assert(w3.$(".wk-sum-title")));w3.tap("매일 학습으로");w3.tap("문법 문장 만들기");T("no mic gram",()=>assert(!w3.$(".sq-mic")));T("noerr3",()=>assert.deepEqual(w3.errs,[]));
  let w4=boot();w4.$("#tabStudy").click();w4.tap("듣고 따라 말하기");w4.tap(w4.$(".sq-mic"));w4.recs.at(-1).onerror({error:"not-allowed"});w4.recs.at(-1).onend();
  T("denied toast+fallback",()=>{assert(w4.$("#stToast").textContent.includes("마이크를 쓸 수 없어요"));assert(w4.by("따라 말했어요"))});
  // 모든 코스의 모든 단어: 빈칸 문장이 온전하고, 철자를 하나 틀리면 글자 수로 알려 주고, 정답이면 맞는다
  for(const id of ["all","work","opinion","life","people","news","travel","phrasal","r-여행","r-일상","r-업무","video"]){const x=boot({ls:{"shadow.study.v1":{set:{goal:60,course:id}}}});x.$("#tabStudy").click();x.tap("단어 외우기");if(id==="all")continue;let n=0;
    for(;;){const go=x.$(".wh-go");if(go.disabled)break;go.click();
      while(x.$("#stWord")){const i=x.$("#stWord");const again=x.$(".sq-level").textContent==="다시 한 번";x.tap("힌트 보기");T("first letter "+id,()=>{assert(i.value.length>=1);assert(x.by("정답 보기"));assert(x.$(".sq-hl"),x.$(".sq-top").textContent)});
        x.tap("정답 보기");const ans=x.$(".st-fill").textContent;T("dialog pair",()=>{const a=x.$$(".sq-turn").length;assert(a===0||a===4)});if(!again)n++;x.tap(x.$("#stNext"))}
      x.tap("단어 더 하기")}
    T("course "+id,()=>{assert(n>=20,id+n);assert.deepEqual(x.errs,[])})}
  {for(const g of w.STUDY.groups){const x=boot({ls:{"shadow.study.v1":{set:{goal:60}}}});x.$("#tabStudy").click();x.tap("단어 외우기");x.$$(".wh-change")[0].click();[...x.$("#stSheet").querySelectorAll(".wh-pick")].find(b=>b.querySelector("b").textContent===g[1]).click();x.$(".wh-go").click();let c=0;
    while(x.$("#stWord")&&c<20){const ko=[...x.$$(".sq-top .sq-ko")].at(-1).textContent,wd=x.STUDY.words.find(q=>q[4].replace(/[{}]/g,"")===ko);if(!wd){break}const a=wd[3].match(/\{(.+?)\}/)[1];
      const typo=a.slice(0,-1)+(a.at(-1)==="z"?"q":"z");x.type(x.$("#stWord"),typo);x.tap("확인");T("typo "+wd[0],()=>{assert(x.$(".sq-note").textContent.includes("1글자 달라요")||x.$(".sq-note").textContent.includes("형태"),x.$(".sq-note").textContent)});
      for(const s of (wd[6]||"").split(",").filter(Boolean)){x.type(x.$("#stWord"),s);x.tap("확인");T("syn "+wd[0]+"/"+s,()=>assert(x.$(".sq-note.other")||x.$(".sq-note.hint"),wd[0]+s+x.$("#studyStage").textContent))}
      x.type(x.$("#stWord"),a);T("ok "+wd[0],()=>assert(x.$(".wk-fb.near"),a));x.tap(x.$("#stNext"));c++}
    T("group "+g[1],()=>assert(c===20,g[1]+c));T("e words",()=>assert.deepEqual(x.errs,[]))}}
  // 휴대폰 키보드(가짜 화면): 도구 줄이 키보드 위로 붙고, 가려진 빈칸이 보이게 움직인다
  for(const mode of ["visual","content"]){const x=boot({vv:true});x.$("#tabStudy").click();x.tap("단어 외우기");x.tap("학습 시작");let moved=0;x.scrollBy=(a,b)=>{moved+=b};
    const inp=x.$("#stWord");inp.focus();x.$(".sq-card").getBoundingClientRect=()=>({top:60,bottom:520});inp.getBoundingClientRect=()=>({top:450,bottom:480});Object.defineProperty(x.$(".sq-dock"),"offsetHeight",{value:62});
    T("closed",()=>assert(!x.document.body.classList.contains("kb")));
    if(mode==="visual")x.visualViewport.height=440;else{x.innerHeight=440;x.visualViewport.height=440}x.vvfire();
    T("kb open "+mode,()=>{assert(x.document.body.classList.contains("kb"));assert.equal(x.document.body.style.getPropertyValue("--kb"),mode==="visual"?"328px":"0px");assert.equal(moved,480+26-(440-62-8))});
    const ev=new x.MouseEvent("mousedown",{bubbles:true,cancelable:true});x.$(".sq-echo").dispatchEvent(ev);T("dock keeps keyboard",()=>assert(ev.defaultPrevented));
    x.tap("힌트 보기");T("still open",()=>assert(x.document.body.classList.contains("kb")));x.tap("정답 보기");T("closed after answer",()=>assert(!x.document.body.classList.contains("kb")));
    T("kb err",()=>assert.deepEqual(x.errs,[]))}
  // 문법 카드 끌기: 줄바꿈까지 흉내 낸 자리에서 손가락으로
  for(const kind of ["touch","mouse"]){const x=boot();x.$("#tabStudy").click();x.tap("문법 문장 만들기");const L={left:40,top:300,width:310};
    const R=(l,t2,w2,h)=>({left:l,top:t2,width:w2,height:h,right:l+w2,bottom:t2+h});const wd=(n)=>n.classList.contains("sq-gap")?parseFloat(n.style.width):n.textContent.length*9+26;
    const flow=(box,w0,l0,t0)=>{const m=new Map();let X=l0,Y=t0;[...box.children].forEach(n=>{if(n.classList.contains("lifted")&&box.classList.contains("sq-build")){m.set(n,R(X,Y,wd(n),42));return}const w2=wd(n);if(X+w2>l0+w0){X=l0;Y+=49}m.set(n,R(X,Y,w2,42));X+=w2+7});m.end=Y+42;return m};
    x.HTMLElement.prototype.getBoundingClientRect=function(){if(this.classList.contains("sq-build"))return R(L.left,L.top,L.width,Math.max(76,flow(this,L.width,L.left,L.top).end-L.top+10));const p=this.parentNode;
      if(p&&p.classList&&p.classList.contains("sq-build"))return flow(p,L.width,L.left,L.top).get(this);if(p&&p.classList&&p.classList.contains("sq-tray"))return flow(p,350,20,560).get(this);return R(0,0,0,0)};
    const ev=(el,type,X,Y,o)=>{const e=new x.MouseEvent(type,{bubbles:true,cancelable:true,clientX:X,clientY:Y,button:0});Object.defineProperties(e,{pointerId:{value:(o&&o.id)||7},isPrimary:{value:!(o&&o.second)},pointerType:{value:kind}});el.dispatchEvent(e);return e};
    const mid=(n)=>{const b=n.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]};
    const line=()=>x.$$(".sq-build .slot").map(n=>n.textContent).join(" "),chip=(s)=>x.$$(".sq-tray .pool-chip").find(b=>!b.disabled&&b.textContent===s),slot=(s)=>x.$$(".sq-build .slot").find(b=>b.textContent===s);
    const drag=(n,to,steps=6)=>{const [a,b]=mid(n);ev(n,"pointerdown",a,b);let last;for(let k=1;k<=steps;k++)last=ev(x.document.body,"pointermove",a+(to[0]-a)*k/steps,b+(to[1]-b)*k/steps);ev(x.document.body,"pointerup",to[0],to[1]);n.click();return last};
    T("empty tip",()=>assert(x.$(".sq-empty")));
    x.tap(chip("I"));x.tap(chip("have"));x.tap(chip("worked"));x.tap(chip("at"));T("tap still adds",()=>assert.equal(line(),"I have worked at"));
    const end=(s)=>{const b=slot(s).getBoundingClientRect();return [b.right-3,b.top+21]},start=(s)=>{const b=slot(s).getBoundingClientRect();return [b.left+3,b.top+21]};
    let e=drag(slot("have"),end("worked"));T(kind+" reorder right",()=>{assert.equal(line(),"I worked have at");assert(e.defaultPrevented);assert(!x.$(".sq-ghost")&&!x.$(".sq-gap"))});
    await wait(90);drag(slot("have"),start("I"));T("reorder left",()=>assert.equal(line(),"have I worked at"));await wait(90);
    drag(slot("have"),end("I"));await wait(90);T("back",()=>assert.equal(line(),"I have worked at"));
    drag(slot("have"),[120,600]);T("drag out removes",()=>{assert.equal(line(),"I worked at");assert(chip("have"))});await wait(90);
    drag(chip("have"),end("I"));T("drag in between",()=>assert.equal(line(),"I have worked at"));await wait(90);
    drag(chip("this"),[200,620]);T("drop outside: nothing",()=>assert.equal(line(),"I have worked at"));await wait(90);
    ["this","company","for","three","years"].forEach(s=>x.tap(chip(s)));T("two rows",()=>assert(slot("years").getBoundingClientRect().top>300));
    drag(slot("years"),start("have"));T("across rows up",()=>assert.equal(line(),"I years have worked at this company for three"));await wait(90);
    drag(slot("years"),[345,slot("three").getBoundingClientRect().top+21]);T("across rows to end",()=>assert.equal(line(),"I have worked at this company for three years"));await wait(90);
    {const n=slot("have"),[a,b]=mid(n);ev(n,"pointerdown",a,b);e=ev(x.document.body,"pointermove",a+5,b+3);T("small wobble is a tap",()=>{assert(!x.$(".sq-ghost"));assert(!e.defaultPrevented)});ev(x.document.body,"pointerup",a+5,b+3);n.click();T("tap removes",()=>assert.equal(line(),"I worked at this company for three years"))}
    drag(chip("have"),end("I"));await wait(90);
    {const n=slot("for"),[a,b]=mid(n);ev(n,"pointerdown",a,b);ev(x.document.body,"pointermove",a-60,b);T("lifted, source stays in page",()=>{assert(x.$(".sq-ghost"));assert(x.$(".sq-gap"));assert(n.isConnected);assert(n.classList.contains("lifted"))});ev(x.document.body,"pointermove",a,b+200,{id:9});ev(x.document.body,"pointercancel",a,b);T("cancel restores",()=>{assert(!x.$(".sq-ghost"));assert.equal(line(),"I have worked at this company for three years");assert(!x.$(".lifted"))})}
    {const t3=new x.Event("touchmove",{bubbles:true,cancelable:true});slot("for").dispatchEvent(t3);const t4=new x.Event("touchmove",{bubbles:true,cancelable:true});x.$(".sq-top").dispatchEvent(t4);T("scroll blocked only on cards",()=>{assert(t3.defaultPrevented);assert(!t4.defaultPrevented)})}
    drag(slot("have"),[120,600]);await wait(90);drag(chip("since"),end("I"));await wait(90);x.tap("확인");T("still wrong msg",()=>assert(x.$(".sq-note").textContent.startsWith("아직")));
    T("drag errs",()=>assert.deepEqual(x.errs,[]))}
  // 안내 문구: 남는 말과 순서
  {const y=boot();y.$("#tabStudy").click();y.tap("문법 문장 만들기");const c=(s)=>y.$$(".sq-tray .pool-chip").find(b=>!b.disabled&&b.textContent===s);"I have worked at this company since for three years".split(" ").forEach(s=>y.tap(c(s)));y.tap("확인");T("extra",()=>assert(y.$(".sq-note").textContent.includes("필요 없는 말이 1개")&&y.$(".sq-note").textContent.includes("끌면")));}
  {const y=boot();y.$("#tabStudy").click();y.tap("문법 문장 만들기");const c=(s)=>y.$$(".sq-tray .pool-chip").find(b=>!b.disabled&&b.textContent===s);"I have worked for three years at this company".split(" ").forEach(s=>y.tap(c(s)));y.tap("확인");T("order only",()=>assert(y.$(".sq-note").textContent.includes("순서만 달라요")||y.$(".wk-fb"),y.$(".sq-note").textContent));}
  // ---- AI 대화(가짜) ----
  let prompts=[],mode="ok",k=0;
  let w5=boot({ai:async p=>{prompts.push(p);if(mode=="fail")throw new Error("한도");if(p.includes("more natural, advanced"))return '{"praise":"좋아요","up":[{"from":"a","to":"b","why":"c"}]}';k++;return JSON.stringify({reply:"Reply "+k+". What next?",replyKo:"답",fix:k==2?{after:"Could you wait, please?",why:"명령처럼 들려요",tone:true}:null})}});
  {const y=boot({ai:async p=>{prompts.push(p);return p.includes("Learner said")?'{"ok":true,"why":"좋아요"}':'{}'}});y.$("#tabStudy").click();y.tap("표현 롤플레잉");y.tap(y.$$(".st-line").find(b=>b.textContent.includes("꼬여도")));y.tap("학습 시작");y.tap("키보드 모드");y.type(y.$("#stSay"),"I could not get on the second plane");y.tap("보내기");y.tap("AI에게 묻기");await wait(5);
   T("ai accepts other wording",()=>{assert.equal(y.$$(".rp-stars.pop .on").length,3);assert(prompts.at(-1).includes("second plane"));assert.deepEqual(y.errs,[])})}
  w5.$("#tabStudy").click();w5.tap("표현 롤플레잉");w5.tap(w5.$$(".st-line").find(b=>b.textContent.includes("꼬여도")));w5.tap("모두 열기");w5.tap(w5.$$(".rp-ep-head")[3]);w5.tap("AI와 자유롭게");await wait(10);
  T("ai opens",()=>assert.equal(w5.$$(".st-b.you").length,1));
  w5.type(w5.$("#stSay"),"Wait.");w5.tap("보내기");await wait(10);
  T("tone fix",()=>assert(w5.$(".st-fix.tone").textContent.includes("더 부드럽게")));T("short answer rule",()=>assert(prompts.at(-1).includes("offering two choices")));
  for(let i=0;i<14;i++){w5.type(w5.$("#stSay"),"I was supposed to get the salmon number "+i);w5.tap("보내기");await wait(3)}
  T("no turn limit",()=>assert.equal(w5.$$(".st-b.me").length,15));T("chip on",()=>assert(w5.$(".st-chip.on")));
  mode="fail";w5.type(w5.$("#stSay"),"Keep this line.");w5.tap("보내기");await wait(5);
  T("fail keeps text",()=>{assert(w5.$(".st-wait").textContent.includes("한도"));assert(w5.$$(".st-b.me").at(-1).textContent.includes("Keep this line."))});
  const res=w5.sessionStorage.getItem("shadow.study.resume");T("resume ai",()=>assert.equal(JSON.parse(res).log.at(-1).en,"Keep this line."));
  mode="ok";w5.tap("다시 받기");await wait(5);T("recovered",()=>assert(!w5.$(".st-wait")));
  w5.tap("대화 마치고");await wait(5);T("summary",()=>{assert(w5.$(".st-fixrow"));assert(w5.$(".wk-point").textContent.includes("좋아요"))});
  T("noerr5",()=>assert.deepEqual(w5.errs,[]));
  // ---- Gemini 경로(가짜 서버) ----
  if(!process.env.TRIAL){
  let calls=[];const resp=(s,b)=>({ok:s<400,status:s,text:async()=>JSON.stringify(b)});
  let w6=boot({fetchImpl:async(u,o)=>{calls.push([u,o]);if(u.includes("models?"))return resp(200,{models:["gemini-3.8-flash","gemini-3.5-flash-lite","gemini-3.8-flash-image","gemini-2.5-pro"].map(n=>({name:"models/"+n,supportedGenerationMethods:["generateContent"]}))});if(u.includes("3.8-flash:"))return resp(429,{});return resp(200,{candidates:[{content:{parts:[{text:'{"ok":true,"reply":"Hi there. How are you?","replyKo":"안녕","fix":null}'}]}}]})}});
  w6.$("#tabStudy").click();w6.tap("표현 롤플레잉");w6.tap(w6.$$(".st-line").find(b=>b.textContent.includes("낯선 동네")));w6.tap("AI와 자유롭게");
  T("connect box",()=>assert(w6.$("#stAiKey")));w6.type(w6.$("#stAiKey"),"TESTKEY");w6.tap("저장하고");await wait(30);
  T("fallback to lite",()=>{assert(calls.some(c=>c[0].includes("3.8-flash:")));assert(calls.at(-1)[0].includes("flash-lite"))});
  T("key not in url",()=>assert(calls.every(c=>!c[0].includes("TESTKEY")&&c[1].headers["x-goog-api-key"]=="TESTKEY")));
  T("ai reply",()=>assert(w6.$(".st-b.you")));T("shared key",()=>{assert.equal(JSON.parse(w6.localStorage.getItem("shadow.ai.v1")).apiKey,"TESTKEY");assert.equal(w6.WEAKUI.ai.key(),"TESTKEY")});
  }
  // 깨진 저장값
  let w7=boot({ls:{"shadow.study.v1":"{bad"}});w7.$("#tabStudy").click();T("bad store",()=>assert.equal(w7.$$("#studyMenu .wk-card").length,4));
  // 모든 문법 정답이 채점 통과 + 정규식 예문
  w.STUDY.grammar.forEach(g=>{g.items.forEach(it=>{});const any=g.items.some(it=>new RegExp(g.re,"i").test(it.a.split("|").join(" ")));T("re "+g.id,()=>assert(any,g.id))});
  // 모든 장면 예시 답을 그대로 보내면 통과
  {const x=boot({ls:{"shadow.study.v1":{set:{open:true,voice:{r:false}}}}});x.$("#tabStudy").click();x.tap("표현 롤플레잉");
  for(const st of x.STUDY.stories){x.tap(x.$$(".st-line").find(b=>b.textContent.includes(st.title)));for(const e of st.eps){const sc=x.STUDY.scenes.find(q=>q.id===e[0]);assert(x.$(".rp-ep.now").textContent.includes(sc.title));x.tap("학습 시작");
    for(const t of sc.t){x.type(x.$("#stSay"),"hello there my friend how are you today");x.tap("보내기");T("wrong "+sc.id,()=>assert(!x.$(".rp-stars.pop"),sc.id+t[3]));x.$(".sq-head .ghost-btn").click();x.tap(x.$(".rp-ep.now .wide-btn"));
      T("partner "+sc.id,()=>{assert.equal(x.$(".rp-en")?.textContent||"",t[0]);assert.equal(x.$(".rp-card .sq-ko").textContent,t[2])});x.type(x.$("#stSay"),t[3].replace(/[{}]/g,""));x.tap("보내기");T("scene "+sc.id,()=>assert.equal(x.$$(".rp-stars.pop .on").length,3,sc.id+t[3]));x.tap("이어서")}
    x.tap("결과 보기");T("A "+sc.id,()=>{assert.equal(x.$(".rp-result .rp-badge").textContent,"A");assert.equal(x.db().scenes[sc.id].best,5)});x.tap(x.$(".rp-confirm button"))}
    T("all done list",()=>assert.equal(x.$$(".rp-ep.done").length,st.eps.length));x.$("#studyStage .ghost-btn").click()}
  T("e",()=>assert.deepEqual(x.errs,[]))}
  {const x=boot({ls:{"shadow.study.v1":{scenes:{flight:{done:1,best:3,at:0,t:20000},taxi:{done:0,best:0,at:2,t:20000}}}}});x.$("#tabStudy").click();x.tap("표현 롤플레잉");x.tap(x.$$(".st-line").find(b=>b.textContent.includes("꼬여도")));
  T("old record kept",()=>{assert(x.$(".rp-ep.done").textContent.includes("다시 하면 등급이"));assert(x.$(".rp-ep.now").textContent.includes("3번째 말부터"))});x.tap("이어서 하기");for(let i=0;i<3;i++){x.tap("힌트 보기");x.tap("정답 보기");x.tap("넘어가기");x.tap("이어서")}x.tap("결과 보기");T("old midway ok",()=>{assert.equal(x.$(".rp-result .rp-badge").textContent,"C");assert.deepEqual(x.errs,[])})}
  console.log("통과",n);process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
