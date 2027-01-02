/* 🧠 매일 학습 문제 은행 — 예문은 모두 이 앱을 위해 직접 쓴 것입니다(다른 앱·교재 문장 아님).
   실명·회사명·개인 일정은 넣지 않습니다.

   words   : [기본형, 품사, 뜻, 예문({ } 안이 빈칸), 예문 해석({ } = 외울 뜻), 쓰임새 메모, "비슷한 말(쉼표)"]
   speak   : 듣고 따라 말하기 묶음. en의 { }는 핵심 표현, v는 [바꿔 말할 한국어, 영어]
   scenes  : 롤플레잉. t = [상대 말, 해석, 내가 할 말(상황), 예시 답({ } = 핵심 표현), 표현 뜻, 핵심 표현으로 인정할 다른 형태]
   grammar : 문장 만들기. a는 | 로 나눈 카드, x는 자주 틀리는 말(헷갈리는 낱말 카드로 섞임, 따로 정하면 w), alt는 정답으로 인정할 다른 문장 */
window.STUDY = {
  words: [
    /* ---- 일이 돌아가는 모습 ---- */
    ["address", "동사", "(문제를) 다루다, 해결에 나서다", "We need to {address} the root cause before we add new features.", "새 기능을 넣기 전에 근본 원인부터 {다뤄야} 해요.", "address an issue / a concern처럼 문제와 함께 씁니다. 뒤에 to를 붙이지 않아요.", "handle,tackle,fix,solve,resolve"],
    ["streamline", "동사", "(절차를) 간소화하다", "The new form {streamlined} the whole approval process.", "새 양식 덕분에 승인 절차 전체가 {간단해졌어요}.", "streamline a process / workflow", "simplify,simplified"],
    ["bottleneck", "명사", "병목, 일이 막히는 지점", "Testing has become the {bottleneck} in our release schedule.", "테스트가 출시 일정의 {병목}이 됐어요.", "the bottleneck in + 과정", "obstacle"],
    ["feasible", "형용사", "실현 가능한", "It sounds great, but is it {feasible} within two weeks?", "좋은 생각이긴 한데, 2주 안에 {실현 가능}할까요?", "technically feasible(기술적으로 가능한)", "possible,doable,realistic"],
    ["prioritize", "동사", "우선순위를 두다", "With only one engineer, we have to {prioritize} the login bug.", "엔지니어가 한 명뿐이라 로그인 버그를 {먼저 처리}해야 해요.", "prioritize A over B: B보다 A를 먼저"],
    ["allocate", "동사", "(자원·시간을) 배정하다", "They {allocated} more budget to customer support this quarter.", "이번 분기에는 고객 지원에 예산을 더 {배정했어요}.", "allocate + 자원 + to/for", "assigned,gave,assign"],
    ["deliverable", "명사", "결과물, 산출물", "The first {deliverable} is a working demo, not a report.", "첫 {결과물}은 보고서가 아니라 작동하는 데모예요.", "주로 프로젝트에서 넘겨줄 것. key deliverables", "output,result,product"],
    ["overlook", "동사", "간과하다, 못 보고 넘어가다", "I completely {overlooked} the time difference when I sent the invite.", "초대장을 보낼 때 시차를 완전히 {놓쳤어요}.", "forget보다 '보긴 봤는데 놓쳤다'에 가깝습니다.", "missed,forgot,ignored"],
    ["clarify", "동사", "분명히 하다, 명확히 설명하다", "Could you {clarify} what you mean by \"soon\"?", "\"곧\"이 무슨 뜻인지 {분명히 해} 주실 수 있어요?", "clarify what/whether ~", "explain"],
    ["tentative", "형용사", "잠정적인, 아직 확정 아닌", "We have a {tentative} date, but nothing is confirmed yet.", "{잠정} 날짜는 있지만 아직 확정된 건 없어요.", "tentative schedule / agreement", "temporary,provisional"],
    ["hands-on", "형용사", "직접 해 보는, 실무에 직접 참여하는", "I learn faster from {hands-on} practice than from lectures.", "저는 강의보다 {직접 해 보는} 연습에서 더 빨리 배워요.", "hands-on experience: 실무 경험", "practical"],
    ["turnaround", "명사", "(일을 받아서 끝내기까지의) 처리 시간", "What's the usual {turnaround} for a design review?", "디자인 검토는 보통 {얼마나 걸리}나요?", "a quick turnaround: 빠른 처리"],
    ["scalable", "형용사", "규모를 키울 수 있는", "Answering every email by hand isn't {scalable}.", "이메일마다 손으로 답하는 건 {규모가 커지면 감당이 안 돼요}.", "a scalable solution"],
    ["leverage", "동사", "(가진 것을) 활용하다", "We can {leverage} the data we already collect.", "이미 모으고 있는 데이터를 {활용할} 수 있어요.", "격식 있는 업무용. 일상에서는 make use of가 편합니다.", "use,utilize"],
    ["contingency", "명사", "만일의 사태, 비상 대책", "What's our {contingency} plan if the server goes down?", "서버가 죽으면 {비상 대책}이 뭐예요?", "contingency plan이 한 덩어리", "backup,emergency"],
    ["consensus", "명사", "합의, 의견 일치", "It took an hour, but we finally reached a {consensus}.", "한 시간이 걸렸지만 드디어 {합의}에 이르렀어요.", "reach a consensus on ~", "agreement"],
    ["accountable", "형용사", "책임을 지는", "Who is {accountable} for the final decision?", "최종 결정은 누가 {책임지나요}?", "be accountable for(일) / to(사람)", "responsible"],
    ["setback", "명사", "차질, 좌절", "Losing the demo was a {setback}, not a disaster.", "데모를 날린 건 {차질}이지 재앙은 아니에요.", "suffer / overcome a setback", "failure,problem"],
    ["incentive", "명사", "(행동하게 만드는) 동기, 유인책", "Users have no {incentive} to finish the survey.", "사용자들은 설문을 끝까지 할 {이유}가 없어요.", "give people an incentive to ~", "motivation,reason"],
    ["rationale", "명사", "(결정의) 근거, 이유", "Can you walk me through the {rationale} behind this change?", "이 변경의 {근거}를 차근차근 설명해 주실래요?", "the rationale behind / for ~", "reason,logic,reasoning"],

    /* ---- 의견과 설득 ---- */
    ["compelling", "형용사", "설득력 있는, 강하게 끌리는", "She made a {compelling} case for hiring locally.", "현지 채용을 해야 한다고 {설득력 있게} 주장했어요.", "make a compelling case for ~", "convincing,persuasive"],
    ["skeptical", "형용사", "회의적인, 의심하는", "I was {skeptical} at first, but the results changed my mind.", "처음엔 {회의적}이었는데 결과를 보고 생각이 바뀌었어요.", "be skeptical about / of ~", "doubtful"],
    ["concede", "동사", "(마지못해) 인정하다", "I have to {concede} that your approach is simpler.", "당신 방식이 더 간단하다는 건 {인정해야}겠네요.", "논쟁에서 한발 물러설 때", "admit,acknowledge"],
    ["misleading", "형용사", "오해를 부르는", "The chart is {misleading} because the axis doesn't start at zero.", "축이 0에서 시작하지 않아서 그래프가 {오해를 불러요}.", "거짓말(false)은 아니지만 잘못 믿게 만드는 것", "wrong,confusing"],
    ["nuance", "명사", "미묘한 차이", "The summary is useful, but it loses some {nuance}.", "요약은 유용하지만 {미묘한 차이}가 좀 사라져요.", "subtle nuances"],
    ["counterproductive", "형용사", "역효과를 내는", "Adding more meetings would be {counterproductive}.", "회의를 더 늘리면 오히려 {역효과}예요.", "helpful의 반대보다 한 걸음 더 나간 말"],
    ["plausible", "형용사", "그럴듯한, 타당해 보이는", "That's a {plausible} explanation, but we need evidence.", "{그럴듯한} 설명이지만 증거가 필요해요.", "sound plausible", "reasonable,possible,believable"],
    ["underestimate", "동사", "과소평가하다, 얕보다", "Never {underestimate} how long a move takes.", "이사에 걸리는 시간을 절대 {얕보지} 마세요.", "반대는 overestimate"],
    ["inevitable", "형용사", "피할 수 없는", "Some mistakes are {inevitable} when you learn a language.", "언어를 배울 때 어느 정도의 실수는 {피할 수 없어요}.", "It was inevitable that ~", "unavoidable"],
    ["drawback", "명사", "단점, 결점", "The main {drawback} is the battery life.", "가장 큰 {단점}은 배터리 시간이에요.", "the drawback of / to ~", "disadvantage,downside,weakness"],
    ["valid", "형용사", "타당한, 유효한", "You raise a {valid} point about privacy.", "개인정보에 대해 {타당한} 지적을 하셨어요.", "raise / make a valid point", "good,reasonable,fair"],
    ["elaborate", "동사", "더 자세히 설명하다", "Could you {elaborate} on the second option?", "두 번째 안을 좀 더 {자세히 설명}해 주시겠어요?", "elaborate on ~: on을 꼭 붙여요.", "expand"],
    ["reconsider", "동사", "다시 생각해 보다", "I'd ask you to {reconsider} the deadline.", "마감일을 {다시 생각해} 주셨으면 해요.", "reconsider + 명사/-ing", "rethink"],
    ["conclusive", "형용사", "결정적인, 확실한", "The test was helpful but not {conclusive}.", "시험은 도움이 됐지만 {결정적}이지는 않았어요.", "conclusive evidence", "decisive,definitive"],
    ["bias", "명사", "편향, 선입견", "We removed names to reduce {bias} in hiring.", "채용에서 {편향}을 줄이려고 이름을 지웠어요.", "have a bias toward / against ~", "prejudice"],
    ["assumption", "명사", "가정, 전제", "That plan rests on the {assumption} that prices will fall.", "그 계획은 가격이 내릴 거라는 {가정} 위에 있어요.", "make an assumption / challenge an assumption", "idea,belief"],
    ["trade-off", "명사", "(하나를 얻으면 하나를 잃는) 맞바꿈", "There's always a {trade-off} between speed and quality.", "속도와 품질 사이에는 늘 {맞바꿈}이 있어요.", "a trade-off between A and B", "balance"],
    ["pushback", "명사", "반발, 반대 의견", "We got some {pushback} on the new pricing.", "새 가격에 대해 {반발}이 좀 있었어요.", "get pushback on / from ~", "resistance,opposition"],
    ["bluntly", "부사", "직설적으로, 대놓고", "To put it {bluntly}, the demo wasn't ready.", "{직설적으로} 말하면 데모는 준비가 안 돼 있었어요.", "to put it bluntly가 한 덩어리", "directly,frankly"],
    ["ambiguous", "형용사", "애매한, 두 가지로 읽히는", "The instructions were {ambiguous}, so everyone did it differently.", "설명이 {애매해서} 다들 다르게 했어요.", "vague는 흐릿한 것, ambiguous는 둘 이상으로 읽히는 것", "vague,unclear"],

    /* ---- 일상 ---- */
    ["errand", "명사", "(볼일) 심부름, 잔일", "I have a few {errands} to run before dinner.", "저녁 먹기 전에 {볼일}이 몇 가지 있어요.", "run errands: 볼일을 보다", "tasks,chores"],
    ["leftover", "명사", "남은 음식", "Let's just have {leftovers} tonight.", "오늘 저녁은 그냥 {남은 음식} 먹어요.", "이 뜻으로는 보통 복수 leftovers"],
    ["chore", "명사", "집안일, 하기 싫은 일", "We split the {chores} evenly at home.", "집에서 {집안일}을 똑같이 나눠서 해요.", "do the chores", "housework"],
    ["tidy", "형용사", "깔끔한, 정돈된", "He keeps his desk so {tidy} that it looks unused.", "책상을 너무 {깔끔하게} 둬서 안 쓰는 것처럼 보여요.", "동사로는 tidy up", "neat,clean,organized"],
    ["commute", "명사", "통근, 출퇴근길", "I listen to podcasts on my {commute}.", "{출퇴근길}에 팟캐스트를 들어요.", "a long commute / commute to work(동사)"],
    ["crave", "동사", "(음식 등이) 몹시 당기다", "I've been {craving} something spicy all day.", "하루 종일 매운 게 {당겼어요}.", "crave + 음식. want보다 훨씬 강합니다.", "wanting"],
    ["exhausted", "형용사", "기진맥진한", "I was so {exhausted} that I fell asleep on the sofa.", "{너무 지쳐서} 소파에서 잠들었어요.", "very tired 대신 쓰기 좋은 한 단어", "tired,drained"],
    ["refreshing", "형용사", "상쾌한, 신선한", "It's {refreshing} to talk about something other than work.", "일 말고 다른 얘기를 하니 {기분이 새롭네요}.", "It's refreshing to ~", "nice"],
    ["procrastinate", "동사", "할 일을 미루다", "I always {procrastinate} when the task feels too big.", "일이 너무 커 보이면 늘 {미루게} 돼요.", "delay는 일정, procrastinate는 습관", "delay,postpone"],
    ["routine", "명사", "일과, 늘 하는 순서", "Stretching is part of my morning {routine}.", "스트레칭은 제 아침 {일과}예요.", "stick to a routine", "habit"],
    ["spontaneous", "형용사", "즉흥적인", "We took a {spontaneous} trip to the coast.", "우리는 {즉흥적으로} 바닷가에 다녀왔어요.", "on a whim과 비슷한 뜻", "sudden,impulsive"],
    ["budget-friendly", "형용사", "부담 없는 가격의", "It's a {budget-friendly} place with decent food.", "음식이 괜찮고 {가격도 부담 없는} 곳이에요.", "cheap보다 좋은 느낌", "cheap,affordable"],
    ["hectic", "형용사", "정신없이 바쁜", "It's been a {hectic} week, so I'm staying in.", "{정신없는} 한 주여서 그냥 집에 있으려고요.", "a hectic schedule / day", "busy,crazy"],
    ["decent", "형용사", "꽤 괜찮은", "You can get a {decent} lunch around here for ten dollars.", "이 근처에서 10달러면 {꽤 괜찮은} 점심을 먹을 수 있어요.", "good보다 약간 낮은, '그만하면 괜찮은'", "good,fine,nice"],
    ["reluctant", "형용사", "내키지 않는, 망설이는", "I was {reluctant} to wake him up.", "그를 깨우기가 {내키지 않았어요}.", "be reluctant to + 동사", "hesitant,unwilling"],
    ["sore", "형용사", "(근육 등이) 쑤시는, 아픈", "My legs are still {sore} from yesterday's run.", "어제 달리기 때문에 다리가 아직도 {쑤셔요}.", "a sore throat: 따가운 목", "painful,hurt"],
    ["declutter", "동사", "(안 쓰는 물건을) 정리해 치우다", "I spent Sunday {decluttering} the closet.", "일요일은 옷장 {정리}로 보냈어요.", "clean은 닦기, declutter는 버리고 비우기", "cleaning,organizing"],
    ["appetite", "명사", "식욕", "I lost my {appetite} after the long flight.", "긴 비행 뒤에 {입맛}이 없어졌어요.", "lose / spoil one's appetite"],
    ["indulge", "동사", "마음껏 즐기다, (탐닉에) 빠지다", "On weekends I {indulge} in a long breakfast.", "주말에는 느긋한 아침 식사를 {마음껏 즐겨요}.", "indulge in + 명사"],
    ["hassle", "명사", "번거로운 일", "Returning it was such a {hassle} that I just kept it.", "반품이 너무 {번거로워서} 그냥 갖고 있었어요.", "It's not worth the hassle.", "trouble,bother"],

    /* ---- 감정과 관계 ---- */
    ["considerate", "형용사", "배려심 있는", "It was {considerate} of you to call ahead.", "미리 전화해 주시다니 {배려가 깊으시네요}.", "considerable(상당한)과 헷갈리지 않기", "kind,thoughtful"],
    ["overwhelmed", "형용사", "감당하기 벅찬, 압도된", "I felt {overwhelmed} by the number of choices.", "선택지가 너무 많아서 {벅찼어요}.", "feel overwhelmed by / with ~", "stressed"],
    ["relieved", "형용사", "안도한, 마음이 놓인", "I was {relieved} to hear the test was fine.", "검사 결과가 괜찮다는 말에 {마음이 놓였어요}.", "be relieved to hear / that ~", "glad,happy"],
    ["grateful", "형용사", "고마워하는", "I'm {grateful} for the time you spent on this.", "여기에 시간 써 주셔서 {고마워요}.", "be grateful to 사람 for 일", "thankful"],
    ["resentful", "형용사", "억울해하는, 원망하는", "He became {resentful} after doing all the work alone.", "혼자 일을 다 하고 나서 {억울해했어요}.", "angry보다 오래 쌓인 감정", "angry,bitter"],
    ["empathize", "동사", "공감하다", "I can {empathize} with anyone learning to drive late.", "늦게 운전을 배우는 사람에게 {공감할} 수 있어요.", "empathize with + 사람", "sympathize,relate"],
    ["reassure", "동사", "안심시키다", "She {reassured} me that nobody noticed the typo.", "오타를 아무도 못 봤다고 저를 {안심시켜} 줬어요.", "reassure + 사람 + that ~", "told,comforted"],
    ["awkward", "형용사", "어색한, 난처한", "There was an {awkward} silence after the joke.", "그 농담 뒤에 {어색한} 침묵이 흘렀어요.", "an awkward question / moment", "uncomfortable,strange"],
    ["heartfelt", "형용사", "진심 어린", "He wrote a {heartfelt} letter to his parents.", "그는 부모님께 {진심 어린} 편지를 썼어요.", "a heartfelt apology / thank-you", "sincere"],
    ["tempted", "형용사", "~하고 싶은 유혹을 느끼는", "I was {tempted} to skip the gym, but I went anyway.", "헬스장을 빼먹고 {싶었지만} 그래도 갔어요.", "be tempted to + 동사"],
    ["supportive", "형용사", "힘이 되어 주는", "My team was really {supportive} when I was sick.", "제가 아팠을 때 팀이 정말 {힘이 되어} 줬어요.", "supporting(뒷받침하는)과 구분", "helpful,kind"],
    ["apologetic", "형용사", "미안해하는", "The waiter was {apologetic} about the long wait.", "종업원은 오래 기다리게 한 걸 {미안해했어요}.", "sound / look apologetic", "sorry"],
    ["offend", "동사", "기분 상하게 하다", "I didn't mean to {offend} you; I was just curious.", "{기분 상하게 하려던} 건 아니에요. 그냥 궁금했어요.", "No offense(나쁜 뜻은 아니고)도 같이 익히기", "hurt,upset"],
    ["mutual", "형용사", "서로의, 공통의", "We met through a {mutual} friend.", "우리는 {서로 아는} 친구를 통해 만났어요.", "The feeling is mutual. 저도 그래요.", "common,shared"],
    ["confide", "동사", "(비밀을) 털어놓다", "She {confided} in me that she was changing careers.", "그녀는 직업을 바꾼다고 저에게 {털어놨어요}.", "confide in + 사람", "told"],
    ["stubborn", "형용사", "고집 센", "I can be {stubborn} about small things.", "저는 작은 일에 {고집}을 부릴 때가 있어요.", "a stubborn stain: 잘 안 지는 얼룩"],
    ["sentimental", "형용사", "추억이 담긴, 감상적인", "The watch isn't worth much, but it has {sentimental} value.", "시계가 비싼 건 아니지만 {추억이 담겨} 있어요.", "sentimental value가 한 덩어리", "emotional"],
    ["approachable", "형용사", "다가가기 쉬운", "Our new manager is calm and {approachable}.", "새 매니저는 차분하고 {다가가기 쉬워요}.", "friendly보다 '말 걸기 편한' 느낌", "friendly"],
    ["nostalgic", "형용사", "옛날이 그리운", "That song makes me {nostalgic} for college.", "그 노래를 들으면 대학 시절이 {그리워져요}.", "be nostalgic for / about ~"],
    ["resilient", "형용사", "회복력이 강한", "Kids are more {resilient} than we think.", "아이들은 생각보다 {회복력이 강해요}.", "a resilient system: 잘 버티는 시스템", "strong,tough"],

    /* ---- 사회와 뉴스 ---- */
    ["unprecedented", "형용사", "전례 없는", "The storm caused {unprecedented} damage along the coast.", "폭풍이 해안에 {전례 없는} 피해를 냈어요.", "on an unprecedented scale", "unusual"],
    ["controversial", "형용사", "논란이 많은", "It was a {controversial} decision, but it worked.", "{논란이 많은} 결정이었지만 효과가 있었어요.", "a controversial topic / figure"],
    ["surge", "명사", "급증", "There was a {surge} in demand for air conditioners.", "에어컨 수요가 {급증}했어요.", "a surge in ~", "increase,rise,jump,spike"],
    ["implement", "동사", "시행하다, 구현하다", "The city plans to {implement} the rule next spring.", "시는 내년 봄에 그 규정을 {시행할} 계획이에요.", "implement a policy / feature", "apply,introduce,start"],
    ["shortage", "명사", "부족", "A {shortage} of drivers delayed every delivery.", "기사가 {부족해서} 배송이 전부 늦어졌어요.", "a shortage of ~", "lack"],
    ["widespread", "형용사", "널리 퍼진", "There is {widespread} support for the new library.", "새 도서관에 대한 지지가 {널리 퍼져} 있어요.", "widespread use / concern", "broad,common"],
    ["sustainable", "형용사", "지속 가능한", "Working every weekend isn't {sustainable}.", "주말마다 일하는 건 {오래 못 가요}.", "환경뿐 아니라 생활 습관에도 씁니다."],
    ["downturn", "명사", "경기 하강, 침체", "Small shops suffered most during the {downturn}.", "{경기 침체기}에 작은 가게들이 가장 힘들었어요.", "an economic downturn", "recession,slump"],
    ["scrutiny", "명사", "면밀한 조사, 감시의 눈", "The deal is under close {scrutiny}.", "그 거래는 {면밀한 조사}를 받고 있어요.", "under scrutiny / come under scrutiny", "investigation"],
    ["mandatory", "형용사", "의무적인", "The safety training is {mandatory} for all staff.", "안전 교육은 전 직원 {의무}예요.", "반대는 optional / voluntary", "required,compulsory"],
    ["alleviate", "동사", "(고통·문제를) 덜어 주다", "The new line should {alleviate} traffic downtown.", "새 노선이 도심 교통난을 {덜어 줄} 거예요.", "alleviate pain / pressure", "reduce,ease,relieve"],
    ["disparity", "명사", "격차", "There's a growing {disparity} between the two regions.", "두 지역 사이의 {격차}가 커지고 있어요.", "a disparity between A and B / in ~", "gap,difference"],
    ["forecast", "명사", "예측, 예보", "The sales {forecast} turned out to be too optimistic.", "판매 {예측}이 너무 낙관적이었던 걸로 드러났어요.", "weather forecast / sales forecast", "prediction"],
    ["legislation", "명사", "법률, 입법", "New {legislation} will limit what apps can collect.", "새 {법률}이 앱이 모을 수 있는 정보를 제한할 거예요.", "셀 수 없는 명사라 a를 붙이지 않아요.", "law"],
    ["skyrocket", "동사", "(가격 등이) 치솟다", "Rents have {skyrocketed} since the station opened.", "역이 생긴 뒤로 월세가 {치솟았어요}.", "반대는 plummet(급락하다)", "increased,soared,risen"],
    ["trigger", "동사", "(사건을) 촉발하다", "A small mistake {triggered} a long chain of errors.", "작은 실수 하나가 오류를 줄줄이 {일으켰어요}.", "trigger an alarm / a reaction", "caused,started"],
    ["obsolete", "형용사", "한물간, 더는 쓰이지 않는", "Will this skill be {obsolete} in ten years?", "이 기술은 10년 뒤에는 {쓸모없어질까요}?", "become obsolete", "outdated,useless"],
    ["tackle", "동사", "(어려운 일에) 달려들어 해결하다", "The team is {tackling} the hardest problem first.", "팀은 가장 어려운 문제부터 {해결하고} 있어요.", "tackle a problem / an issue", "addressing,handling,solving"],
    ["transparent", "형용사", "투명한, 숨김없는", "Please be {transparent} about the costs.", "비용에 대해서는 {투명하게} 말해 주세요.", "be transparent about ~", "honest,clear,open"],
    ["exacerbate", "동사", "악화시키다", "Skipping sleep will only {exacerbate} the problem.", "잠을 줄이면 문제만 더 {악화돼요}.", "make ~ worse를 한 단어로", "worsen"],

    /* ---- 여행과 서비스 ---- */
    ["itinerary", "명사", "여행 일정표", "Our {itinerary} leaves one afternoon free in each city.", "저희 {일정}은 도시마다 오후 한나절을 비워 뒀어요.", "plan an itinerary", "schedule,plan"],
    ["layover", "명사", "경유, 갈아타는 대기 시간", "We have a three-hour {layover} in Frankfurt.", "프랑크푸르트에서 세 시간 {경유}해요.", "영국에서는 stopover도 씁니다.", "stopover,transfer"],
    ["complimentary", "형용사", "무료로 제공되는", "Breakfast is {complimentary} for hotel guests.", "호텔 투숙객에게 아침 식사는 {무료}예요.", "free의 서비스용 표현", "free"],
    ["reimburse", "동사", "(쓴 돈을) 돌려주다", "The airline will {reimburse} you for the taxi.", "항공사에서 택시비를 {돌려줄} 거예요.", "reimburse + 사람 + for ~", "refund,repay"],
    ["accommodate", "동사", "(요청을) 맞춰 주다, 수용하다", "Could you {accommodate} a party of eight?", "여덟 명 자리를 {맞춰 주실} 수 있나요?", "accommodate a request", "seat,handle"],
    ["vacancy", "명사", "빈방, 빈자리", "Do you have any {vacancies} for this weekend?", "이번 주말에 {빈방} 있나요?", "No vacancy: 만실", "rooms"],
    ["remote", "형용사", "외딴, 먼", "They stayed in a {remote} cabin with no signal.", "신호도 안 잡히는 {외딴} 오두막에 묵었어요.", "remote work(원격 근무)도 같은 단어", "isolated,distant"],
    ["breathtaking", "형용사", "숨이 멎을 만큼 멋진", "The view from the top was {breathtaking}.", "꼭대기에서 본 풍경은 {숨이 멎을 만큼 멋졌어요}.", "very beautiful 대신 쓰기 좋아요.", "beautiful,amazing,stunning"],
    ["fragile", "형용사", "깨지기 쉬운", "Please mark the box as {fragile}.", "상자에 {깨지기 쉽다}고 표시해 주세요.", "상태나 관계에도 씁니다: a fragile peace", "delicate"],
    ["detour", "명사", "우회로, 돌아가는 길", "We took a {detour} to avoid the traffic.", "차 막히는 걸 피하려고 {돌아갔어요}.", "take / make a detour"],
    ["stranded", "형용사", "발이 묶인", "We were {stranded} at the airport overnight.", "공항에서 밤새 {발이 묶였어요}.", "be / get stranded", "stuck"],
    ["off-season", "명사", "비수기", "Flights are much cheaper in the {off-season}.", "{비수기}에는 항공권이 훨씬 싸요.", "반대는 peak season"],
    ["waive", "동사", "(수수료·권리를) 면제해 주다", "They agreed to {waive} the change fee.", "변경 수수료를 {면제해} 주기로 했어요.", "waive a fee. wave(흔들다)와 발음이 같아요.", "cancel,remove"],
    ["inconvenience", "명사", "불편", "We apologize for any {inconvenience} this may cause.", "이로 인해 {불편}을 드려 죄송합니다.", "사과문에 자주 나오는 덩어리 표현", "trouble"],
    ["destination", "명사", "목적지", "Jeju is a popular {destination} for families.", "제주는 가족들에게 인기 있는 {여행지}예요.", "a travel destination", "place,spot"],
    ["authentic", "형용사", "진짜의, 현지 그대로의", "I want to try {authentic} local food, not tourist food.", "관광객용 말고 {진짜} 현지 음식을 먹어 보고 싶어요.", "authentic recipe", "real,genuine"],
    ["scenic", "형용사", "경치 좋은", "Let's take the {scenic} route along the river.", "강을 따라 {경치 좋은} 길로 가요.", "the scenic route가 한 덩어리", "beautiful"],
    ["jet-lagged", "형용사", "시차 때문에 피곤한", "I was so {jet-lagged} that I woke up at three.", "{시차 때문에} 세 시에 깼어요.", "명사는 jet lag"],
    ["proximity", "명사", "가까움", "We chose the hotel for its {proximity} to the station.", "역에서 {가까워서} 그 호텔을 골랐어요.", "proximity to ~", "closeness,distance"],
    ["courteous", "형용사", "공손한, 정중한", "The staff were {courteous} even during the rush.", "직원들은 바쁜 시간에도 {정중했어요}.", "polite보다 조금 더 격식 있는 말", "polite,kind"],

    /* ---- 구동사 ---- */
    ["figure out", "구동사", "알아내다, 해결책을 찾다", "I can't {figure out} why the page loads so slowly.", "페이지가 왜 이렇게 늦게 뜨는지 {알아낼} 수가 없어요.", "find out은 정보를 알게 됨, figure out은 생각해서 알아냄", "understand,find out,work out"],
    ["bring up", "구동사", "(화제를) 꺼내다", "I'll {bring up} the budget at the next meeting.", "다음 회의 때 예산 얘기를 {꺼낼게요}.", "bring it up처럼 대명사는 가운데에", "mention,raise"],
    ["follow up", "구동사", "후속 연락을 하다, 챙기다", "I'm writing to {follow up} on our call last week.", "지난주 통화 건으로 {다시 연락드려요}.", "follow up on(일) / with(사람)"],
    ["run into", "구동사", "우연히 마주치다, (문제에) 부딪히다", "Guess who I {ran into} at the market this morning.", "오늘 아침 시장에서 누굴 {마주쳤는지} 맞혀 봐요.", "run into a problem도 자주 써요.", "met,bumped into"],
    ["wrap up", "구동사", "마무리하다", "Let's {wrap up} the meeting five minutes early.", "회의를 5분 일찍 {마무리하죠}.", "Let's wrap it up. 이제 정리합시다.", "finish,end,close"],
    ["fall through", "구동사", "(계획이) 무산되다", "Our plans {fell through} because of the weather.", "날씨 때문에 계획이 {무산됐어요}.", "The deal fell through."],
    ["come across", "구동사", "(사람이 어떤) 인상을 주다", "I don't want to {come across} as rude.", "무례하다는 {인상을 주고} 싶지 않아요.", "come across as + 형용사. '우연히 발견하다'라는 뜻도 있어요.", "sound,seem,look"],
    ["hold off", "구동사", "미루다, 보류하다", "Let's {hold off} on the launch until Monday.", "출시는 월요일까지 {보류하죠}.", "hold off on + 명사/-ing", "wait,delay"],
    ["catch up", "구동사", "밀린 얘기를 나누다, 따라잡다", "Let's grab coffee and {catch up} sometime.", "언제 커피 한잔하면서 {밀린 얘기} 해요.", "catch up with(사람) / on(일)"],
    ["look into", "구동사", "살펴보다, 조사하다", "I'll {look into} it and get back to you by noon.", "{확인해} 보고 정오까지 알려 드릴게요.", "get back to you와 짝으로 외우기", "check,investigate"],
    ["cut back on", "구동사", "줄이다", "I'm trying to {cut back on} coffee.", "커피를 {줄이려고} 하고 있어요.", "끊는 것(quit)이 아니라 줄이는 것", "reduce,cut down on"],
    ["put off", "구동사", "미루다", "Don't {put off} the dentist any longer.", "치과 가는 걸 더 {미루지} 마세요.", "put off + -ing", "delay,postpone"],
    ["turn down", "구동사", "거절하다, (소리를) 줄이다", "She {turned down} the offer because of the commute.", "출퇴근 때문에 그 제안을 {거절했어요}.", "turn it down", "rejected,refused,declined"],
    ["sort out", "구동사", "정리하다, 해결하다", "Give me an hour to {sort out} the schedule.", "일정을 {정리하게} 한 시간만 주세요.", "영국식 영어에서 특히 자주 씁니다.", "organize,fix,arrange"],
    ["step up", "구동사", "(책임지고) 나서다", "Someone needs to {step up} and lead the project.", "누군가 {나서서} 프로젝트를 이끌어야 해요.", "step up to the plate도 같은 뜻"],
    ["back out", "구동사", "(약속에서) 발을 빼다", "It's too late to {back out} now.", "이제 와서 {발을 빼기엔} 늦었어요.", "back out of + 약속", "quit,withdraw"],
    ["get through", "구동사", "(힘든 일을) 견뎌 내다, 끝내다", "Coffee helped me {get through} the afternoon.", "커피 덕분에 오후를 {버텼어요}.", "get through to + 사람: 연락이 닿다", "survive"],
    ["point out", "구동사", "지적하다, 짚어 주다", "Thanks for {pointing out} the mistake.", "실수를 {짚어} 줘서 고마워요.", "point out that ~", "noticing"],
    ["make up for", "구동사", "만회하다, 보상하다", "I worked late to {make up for} lost time.", "잃은 시간을 {만회하려고} 늦게까지 일했어요.", "make up(화해하다)과 구분", "compensate for"],
    ["carry on", "구동사", "계속하다", "Sorry for interrupting. Please {carry on}.", "끼어들어서 죄송해요. {계속하세요}.", "carry on with ~ / -ing", "continue,go on,go ahead"]
  ],

  /* 단어 묶음(학습 코스): [id, 이름, 첫 단어] */
  groups: [["work", "일이 돌아가는 모습", "address"], ["opinion", "의견과 설득", "compelling"], ["life", "일상", "errand"], ["people", "감정과 관계", "considerate"], ["news", "사회와 뉴스", "unprecedented"], ["travel", "여행과 서비스", "itinerary"], ["phrasal", "구동사", "figure out"]],

  /* 단어 예문 앞에 오는 상대의 말. 예문이 그 대답(B)이 된다: 기본형 → [영어, 해석] */
  talk: {
    "address": ["Can we ship the new search this week?", "이번 주에 새 검색 기능을 내보낼 수 있을까요?"],
    "streamline": ["Why are approvals so much faster now?", "승인이 왜 이렇게 빨라졌어요?"],
    "bottleneck": ["Why does every release slip?", "왜 출시 때마다 일정이 밀리죠?"],
    "feasible": ["Let's rebuild the whole checkout page.", "결제 페이지를 통째로 새로 만들죠."],
    "prioritize": ["What should we fix first?", "뭐부터 고쳐야 할까요?"],
    "allocate": ["How did support get so much better?", "고객 지원이 어떻게 이렇게 좋아졌어요?"],
    "deliverable": ["What do you need from us by Friday?", "금요일까지 저희가 뭘 드리면 되나요?"],
    "overlook": ["You invited me to a call at 3 a.m.", "새벽 3시 통화에 저를 초대하셨던데요."],
    "clarify": ["We'll send you the contract soon.", "계약서를 곧 보내 드릴게요."],
    "tentative": ["When is the workshop?", "워크숍이 언제예요?"],
    "hands-on": ["How do you like to learn new tools?", "새 도구는 어떤 식으로 배우는 게 좋으세요?"],
    "turnaround": ["I can ask the design team to check it.", "디자인팀에 봐 달라고 할 수 있어요."],
    "scalable": ["I reply to every customer myself.", "저는 고객 메일에 전부 직접 답해요."],
    "leverage": ["Do we need a new survey?", "설문을 새로 해야 할까요?"],
    "contingency": ["Everything is ready for launch day.", "출시일 준비는 다 됐어요."],
    "consensus": ["How did the meeting go?", "회의는 어떻게 됐어요?"],
    "accountable": ["Three people signed off on this.", "이건 세 사람이 승인했어요."],
    "setback": ["I heard the demo file is gone.", "데모 파일이 날아갔다면서요."],
    "incentive": ["Only ten people answered the survey.", "설문에 열 명만 답했어요."],
    "rationale": ["We're moving the button to the left.", "버튼을 왼쪽으로 옮길 거예요."],
    "compelling": ["Why did the board change its mind?", "이사회가 왜 마음을 바꿨어요?"],
    "skeptical": ["Did you always like this idea?", "이 아이디어가 처음부터 마음에 들었어요?"],
    "concede": ["So which one is better, yours or mine?", "그래서 당신 방식과 제 방식 중 뭐가 나아요?"],
    "misleading": ["Wow, sales doubled in a month!", "와, 한 달 만에 매출이 두 배네요!"],
    "nuance": ["Did you read the one-page summary?", "한 장짜리 요약본 읽어 봤어요?"],
    "counterproductive": ["Should we meet every morning?", "매일 아침 회의를 할까요?"],
    "plausible": ["Maybe the traffic came from one big post.", "큰 게시물 하나에서 방문자가 몰렸나 봐요."],
    "underestimate": ["We can pack everything in one evening.", "하루 저녁이면 짐을 다 쌀 수 있어."],
    "inevitable": ["I keep mixing up my tenses.", "자꾸 시제를 헷갈려요."],
    "drawback": ["Is there anything you don't like about the phone?", "그 휴대폰에서 마음에 안 드는 점 있어요?"],
    "valid": ["Do we really need to store their birthdays?", "생일까지 꼭 저장해야 하나요?"],
    "elaborate": ["We have two options for the trip.", "여행은 두 가지 방법이 있어요."],
    "reconsider": ["The report is due tomorrow morning.", "보고서 마감은 내일 아침이에요."],
    "conclusive": ["So does the new design work better?", "그래서 새 디자인이 더 나은가요?"],
    "bias": ["Why don't the applications show names?", "지원서에 왜 이름이 안 보여요?"],
    "assumption": ["We'll save money if we wait a year.", "1년 기다리면 돈을 아낄 거예요."],
    "trade-off": ["Can we make it faster and better?", "더 빠르고 더 좋게 만들 수 있을까요?"],
    "pushback": ["How did customers react?", "고객 반응은 어땠어요?"],
    "bluntly": ["Be honest. How did it go?", "솔직히 말해 줘요. 어땠어요?"],
    "ambiguous": ["Why do all the forms look different?", "왜 서류가 다 제각각이에요?"],
    "errand": ["Are you free this afternoon?", "오늘 오후에 시간 돼요?"],
    "leftover": ["What should we eat tonight?", "오늘 저녁 뭐 먹을까요?"],
    "chore": ["Who cleans the house?", "집 청소는 누가 해요?"],
    "tidy": ["Is that desk empty?", "저 책상은 비어 있어요?"],
    "commute": ["When do you find time for podcasts?", "팟캐스트는 언제 들어요?"],
    "crave": ["What are you in the mood for?", "뭐 먹고 싶어요?"],
    "exhausted": ["You didn't answer my call last night.", "어젯밤에 전화 안 받던데요."],
    "refreshing": ["I'm glad we didn't mention the project once.", "프로젝트 얘기를 한 번도 안 해서 좋네요."],
    "procrastinate": ["Have you started your essay?", "에세이 시작했어요?"],
    "routine": ["How do you stay so flexible?", "어쩜 그렇게 유연해요?"],
    "spontaneous": ["What did you do over the weekend?", "주말에 뭐 했어요?"],
    "budget-friendly": ["Is that restaurant expensive?", "그 식당 비싸요?"],
    "hectic": ["Do you want to go out tonight?", "오늘 밤에 나갈래요?"],
    "decent": ["Is it hard to eat cheaply here?", "여기서 싸게 먹기 어려워요?"],
    "reluctant": ["Why didn't you ask him for the key?", "왜 그 사람한테 열쇠를 달라고 안 했어요?"],
    "sore": ["Want to go for a walk?", "산책 갈래요?"],
    "declutter": ["Why are there so many bags by the door?", "문 옆에 왜 이렇게 봉투가 많아요?"],
    "appetite": ["You've barely touched your food.", "음식을 거의 안 먹었네요."],
    "indulge": ["What's your favorite weekend habit?", "주말에 제일 좋아하는 습관이 뭐예요?"],
    "hassle": ["Didn't you want to send that jacket back?", "그 재킷 반품하고 싶어 하지 않았어요?"],
    "considerate": ["I thought you might be asleep, so I called first.", "주무실까 봐 먼저 전화했어요."],
    "overwhelmed": ["Why didn't you order anything?", "왜 아무것도 안 시켰어요?"],
    "relieved": ["Everything looks normal.", "다 정상으로 나왔어요."],
    "grateful": ["I hope my comments helped.", "제 의견이 도움이 됐으면 좋겠네요."],
    "resentful": ["Why did he leave the team?", "그 사람은 왜 팀을 떠났어요?"],
    "empathize": ["I'm thirty-five and still scared of parking.", "서른다섯인데 아직도 주차가 무서워요."],
    "reassure": ["Were you worried about the slide?", "그 슬라이드 때문에 걱정했어요?"],
    "awkward": ["Did people laugh?", "사람들이 웃었어요?"],
    "heartfelt": ["What did he give his parents for their anniversary?", "그는 부모님 결혼기념일에 뭘 드렸어요?"],
    "tempted": ["You made it! I thought you were tired.", "왔네요! 피곤한 줄 알았는데."],
    "supportive": ["Was it hard to take time off?", "쉬는 게 힘들지는 않았어요?"],
    "apologetic": ["How was the service?", "서비스는 어땠어요?"],
    "offend": ["That question was a bit personal.", "그 질문은 조금 사적이었어요."],
    "mutual": ["How do you two know each other?", "두 분은 어떻게 아는 사이예요?"],
    "confide": ["Did you know she was leaving?", "그분이 떠나는 거 알고 있었어요?"],
    "stubborn": ["You still won't use the new app?", "아직도 새 앱 안 쓰려고요?"],
    "sentimental": ["Why don't you sell that old watch?", "그 낡은 시계 왜 안 팔아요?"],
    "approachable": ["What's your new manager like?", "새 팀장님은 어떤 분이에요?"],
    "nostalgic": ["You're smiling. Do you know this song?", "웃고 있네요. 이 노래 알아요?"],
    "resilient": ["I'm worried about changing her school.", "아이 전학이 걱정돼요."],
    "unprecedented": ["Why is the beach road closed?", "해변 도로가 왜 막혔어요?"],
    "controversial": ["Did everyone agree to close the store?", "매장을 닫는 데 모두 동의했어요?"],
    "surge": ["Why are air conditioners sold out?", "에어컨이 왜 다 팔렸어요?"],
    "implement": ["When do the new recycling rules start?", "새 재활용 규칙은 언제 시작돼요?"],
    "shortage": ["My package is a week late.", "제 택배가 일주일이나 늦어요."],
    "widespread": ["Do people want the new library?", "사람들이 새 도서관을 원하나요?"],
    "sustainable": ["I've worked six weekends in a row.", "6주 연속 주말에 일했어요."],
    "downturn": ["Why are so many stores empty?", "왜 이렇게 빈 가게가 많아요?"],
    "scrutiny": ["Will the two companies merge soon?", "두 회사가 곧 합치나요?"],
    "mandatory": ["Can I skip the training on Monday?", "월요일 교육은 빠져도 되나요?"],
    "alleviate": ["Why are they building another subway line?", "지하철 노선을 왜 또 만들어요?"],
    "disparity": ["Incomes went up in the north, but not in the south.", "북쪽은 소득이 올랐는데 남쪽은 아니에요."],
    "forecast": ["Why did they order so much stock?", "왜 재고를 그렇게 많이 주문했대요?"],
    "legislation": ["Apps know too much about us.", "앱들이 우리를 너무 많이 알아요."],
    "skyrocket": ["Is it still cheap to live there?", "거긴 아직 집값이 싸요?"],
    "trigger": ["How did the whole system go down?", "어쩌다 시스템 전체가 멈췄어요?"],
    "obsolete": ["I'm learning to edit videos by hand.", "영상을 직접 편집하는 법을 배우고 있어요."],
    "tackle": ["Where are they starting?", "어디서부터 시작한대요?"],
    "transparent": ["There may be a few extra fees.", "추가 요금이 조금 있을 수 있어요."],
    "exacerbate": ["I'll just stay up and finish it.", "그냥 밤새워서 끝낼래요."],
    "itinerary": ["Will we have any free time?", "자유 시간도 있어요?"],
    "layover": ["Is it a direct flight?", "직항이에요?"],
    "complimentary": ["How much is breakfast?", "조식은 얼마예요?"],
    "reimburse": ["I had to take a taxi because of the delay.", "지연 때문에 택시를 타야 했어요."],
    "accommodate": ["Thank you for calling. How can I help?", "전화 주셔서 감사합니다. 무엇을 도와드릴까요?"],
    "vacancy": ["Good evening, Seaside Inn.", "안녕하세요, 시사이드 인입니다."],
    "remote": ["Why couldn't we reach them all week?", "왜 일주일 내내 연락이 안 됐어요?"],
    "breathtaking": ["Was the climb worth it?", "올라간 보람이 있었어요?"],
    "fragile": ["What's inside? Anything breakable?", "안에 뭐가 들었어요? 깨지는 거 있나요?"],
    "detour": ["What took you so long?", "왜 이렇게 오래 걸렸어요?"],
    "stranded": ["I heard the storm canceled your flight.", "폭풍 때문에 비행기가 취소됐다면서요."],
    "off-season": ["When should we visit the island?", "섬에는 언제 가는 게 좋아요?"],
    "waive": ["Did you have to pay to change your ticket?", "표 바꾸는 데 돈 냈어요?"],
    "inconvenience": ["The elevator isn't working again.", "엘리베이터가 또 안 되네요."],
    "destination": ["Where do families go on vacation here?", "여기 가족들은 휴가를 어디로 가요?"],
    "authentic": ["There's a burger place near the hotel.", "호텔 근처에 햄버거 가게가 있어요."],
    "scenic": ["The highway takes forty minutes.", "고속도로로 가면 40분 걸려요."],
    "jet-lagged": ["How was your first night?", "첫날 밤은 어땠어요?"],
    "proximity": ["Why did you pick this hotel?", "왜 이 호텔을 골랐어요?"],
    "courteous": ["It must have been busy at lunch.", "점심때 붐볐겠어요."],
    "figure out": ["Did you find the problem?", "문제를 찾았어요?"],
    "bring up": ["Did anyone ask about the budget?", "예산 얘기 꺼낸 사람 있어요?"],
    "follow up": ["Hi, what is this email about?", "안녕하세요, 무슨 일로 메일 주셨나요?"],
    "run into": ["You look excited. What happened?", "신나 보이네요. 무슨 일이에요?"],
    "wrap up": ["I think we've covered everything.", "다 얘기한 것 같아요."],
    "fall through": ["Weren't you going camping?", "캠핑 간다고 하지 않았어요?"],
    "come across": ["Why are you rewriting that email?", "그 메일 왜 다시 쓰고 있어요?"],
    "hold off": ["We found one more bug.", "버그를 하나 더 찾았어요."],
    "catch up": ["It's been so long!", "정말 오랜만이에요!"],
    "look into": ["My order never arrived.", "주문한 게 도착하지 않았어요."],
    "cut back on": ["Tea? You always drink coffee.", "차요? 늘 커피 마시잖아요."],
    "put off": ["My tooth has been hurting for a week.", "일주일째 이가 아파요."],
    "turn down": ["Did she take the new job?", "그 친구는 새 일자리를 받아들였어요?"],
    "sort out": ["Two classes are at the same time.", "수업 두 개가 같은 시간이에요."],
    "step up": ["The project has no leader now.", "이제 프로젝트에 이끄는 사람이 없어요."],
    "back out": ["I'm not sure I want to do this.", "이걸 하고 싶은지 잘 모르겠어요."],
    "get through": ["You slept three hours? How are you awake?", "세 시간 잤다고요? 어떻게 깨어 있어요?"],
    "point out": ["There's a typo on page two.", "2쪽에 오타가 있어요."],
    "make up for": ["Why were you at the office so late?", "왜 그렇게 늦게까지 사무실에 있었어요?"],
    "carry on": ["Oh, are you in the middle of something?", "아, 뭐 하시던 중이었어요?"]
  },

  /* 회화 표현을 단어로 외울 때 한국어에서 색으로 표시할 부분: 상황 id → 다섯 문장, 따라 말하기는 묶음 글자 → 문장 순서 */
  marks: {
    "smalltalk": ["만나서 반가워요", "하느라 바빴어요", "한마디로 말하면", "다음 주는 어때요", "얘기 나눠서 좋았어요"],
    "disagree": ["무슨 말씀인지는 알겠는데", "제가 보기에는", "일리 있는 말이지만", "하면 어떨까요", "그만한 가치가 있어요"],
    "deadline": ["거의 다 됐는데", "가능할까요", "예상보다 오래 걸렸어요", "까지 받으실 거예요", "정말 감사해요"],
    "decline": ["그러고 싶은데", "더 맡을 수가 없어요", "보는 게 좋을 거예요", "기꺼이", "잘하세요"],
    "clarify": ["못 들었어요", "말씀이세요", "라고 하신 건", "확인차 말씀드리면", "분명하게 말해 줘서 고마워요"],
    "restaurant": ["제가 주문한 게 아닌 것 같아요", "원래 연어가 나와야 했어요", "천천히 하세요", "따로", "만 좀"],
    "hotel": ["으로 예약했어요", "찾아볼게요", "혹시", "빼 주실 수 있나요", "정말 친절하시네요"],
    "flight": ["연결편을 놓쳤어요", "에 태워 주실 수 있나요", "다른 방법은 없나요", "은 어떻게 되나요", "받을 수 있나요"],
    "repair": ["에 문제가 있어요", "부터 계속 새고 있어요", "점점 심해지고 있어서", "방법은 없을까요", "미리 알려 주실"],
    "interview": ["을 맡고 있습니다", "가장 먼저 떠오르는 건", "부족했어요", "그 결과", "다시 한다면"],
    "feedback": ["방식이 정말 좋았어요", "한 가지 제안하자면", "따라가기 어려웠어요", "누구나 겪는 일이에요", "편하게"],
    "plans": ["시간 돼", "당기는데", "그럴 땐", "만나는 게 어때", "몸만 와"],
    "taxi": ["로 가 주시겠어요", "급하지 않으니까", "기다려 왔어요", "추천해 주실래요", "잔돈은 가지세요"],
    "lost": ["두고 내린 것 같아요", "빨간 지퍼가 달렸어요", "그게 제일 걱정이에요", "저한테 알려 주시겠어요", "저한테는 문자로 연락하시는 게 가장 좋아요"],
    "neighbor": ["잠깐 시간 되세요", "이런 말 꺼내기 죄송한데", "일부러 그러신 건 아니실 거예요", "주실 수 있을까요", "정말 큰 도움이 될 거예요"],
    "firstday": ["지금까지는 아주 좋아요", "전에는", "싶었어요", "누구한테 물어보면 되나요", "함께 일하게 돼서 기대돼요"],
    "askhelp": ["잠깐 방해해도 돼요", "에서 한 시간째 막혀 있어요", "제가 알기로는 안 바꿨어요", "이해가 되네요", "덕분에 살았어요"],
    "rental": ["예약했어요", "대신 뭘 받을 수 있나요", "같은 가격에요", "뭐가 포함되나요", "그것도 추가할게요"],
    "tour": ["때문에 왔어요", "면 어떻게 되나요", "솔직히 말하면", "로 바꿀 수 있을까요", "뭘 챙겨 와야 하나요"],
    "photo": ["찍어 주시겠어요", "담을 수 있으면요", "한 장만 더 찍어 주실래요", "기꺼이 찍어 드릴게요", "가 볼 만해요"],
    "pharmacy": ["데 바르는 거 있나요", "만지면 아파요", "그냥", "얼마나 자주", "이걸로 할게요"],
    "market": ["그냥 둘러보는 중이에요", "얼마예요", "깎아 주실 수 있나요", "그렇게 해요", "싸 주실"],
    "parcel": ["막 이사 왔어요", "실수로 저희 집에 왔어요", "별말씀을요", "아직 알아 가는 중이에요", "문 두드리세요"],
    "gym": ["잠시 멈추고 싶어요", "적어도", "요즘 일이 많아서", "언제부터 시작되나요", "이메일로 보내 주실 수 있나요"],
    "haircut": ["다듬기만", "위는 그대로 두세요", "조금만 더 짧게 해 주실래요", "에 가요", "딱 제가 원하던 거예요"],
    "fridge": ["혹시", "별일 아니야", "는 건 어때", "네가 써", "같이 마시자"],
    "aircon": ["난 사실 얼어 죽겠어", "중간으로 맞추자", "면 되잖아", "내 말이 그 말이야", "안 되면"],
    "guest": ["괜찮아", "완전히 깜빡했어", "정말 괜찮아", "너도 같이 놀자", "어때"],
    "plant": ["부탁 하나 해도 될까", "나 없는 동안", "이틀에 한 번", "않게 조심해", "네가 최고야"],
    "party": ["다가오고 있어", "비밀로 하자", "내가 맡을게", "그냥", "내가 알아서 할게"],
    "c": ["가는 중이에요", "저 나가요", "딱히 없어요", "색다르고 좋네요", "개인 최고 기록을 세웠어요", "싶었지만", "밖에 없어요", "동안", "일곱 시에", "전에 나가야", "다르게 물어봐", "같은 얘기를 하고 있는지"],
    "p": ["반가워요", "다시 한번 말씀해 주시겠어요", "얘기 나눠서 좋았어요", "주시겠어요", "주실 수 있을까 해서요", "잠깐 시간 되세요", "않는 편이 좋겠어요", "무슨 말인지 알겠어요", "죄송해요, 마지막 부분을 못 들었어요", "시간 되실 때"],
    "b": ["차근차근 설명해 드릴게요", "결론은", "저는 좋아요", "다시 할까요", "저라면", "제가 아는 한", "순조롭게 가고 있어요", "제 말은", "에 달렸어요", "확인하고 다시 알려 드릴게요"],
    "l": ["말했어야 했는데요", "할 거예요", "분명히", "좀 그래요", "그거 집어서", "볼 기회 있었어요", "이 많이 남았어요", "모르겠네요", "두고 온 게 틀림없어요", "도착하자마자"]
  },

  speak: [
    { id: "call", icon: "📞", title: "통화에서 나온 표현", desc: "영어 통화 복습 카드의 표현을 상황째로 익혀요", items: [
      { id: "c1", en: "{I'm heading to} the station now.", ko: "지금 역으로 가는 중이에요.", tip: "head to + 장소. 집은 to 없이 heading home.", v: ["지금 사무실로 가는 중이에요.", "I'm heading to the office now."] },
      { id: "c2", en: "I'm {heading out}. Do you need anything?", ko: "저 나가요. 뭐 필요한 거 있어요?", tip: "heading out: 밖으로 나가는 중", v: ["저 점심 먹으러 나가요.", "I'm heading out for lunch."] },
      { id: "c3", en: "{Nothing in particular}. What do you feel like?", ko: "딱히 없어요. 뭐 먹고 싶어요?", tip: "What would you like to eat?에 자연스러운 답", v: ["딱히 계획은 없어요.", "I don't have any plans in particular."] },
      { id: "c4", en: "I usually cook at home, so eating out {is a nice change}.", ko: "보통 집에서 해 먹어서, 외식하니 색다르고 좋네요.", tip: "평소와 달라서 좋을 때 한 덩어리로", v: ["보통 차로 다녀서, 걸으니 색다르고 좋네요.", "I usually drive, so walking is a nice change."] },
      { id: "c5", en: "I {set a new personal best} last weekend.", ko: "지난 주말에 개인 최고 기록을 세웠어요.", tip: "운동 기록에는 personal best, 줄여서 PB", v: ["개인 최고 기록을 세우고 싶어요.", "I want to set a new personal best."] },
      { id: "c6", en: "I {was tempted to} give up, but I kept going.", ko: "포기하고 싶었지만 계속했어요.", tip: "tempted to의 to는 약하게 '터'", v: ["하나 더 사고 싶은 유혹을 느꼈어요.", "I was tempted to buy another one."] },
      { id: "c7", en: "{I've only got} two hours to get this done.", ko: "이걸 끝낼 시간이 두 시간밖에 없어요.", tip: "I've only got + 시간 + to ~", v: ["준비할 시간이 10분밖에 없어요.", "I've only got ten minutes to get ready."] },
      { id: "c8", en: "{While} the water is boiling, I read a book.", ko: "물이 끓는 동안 책을 읽어요.", tip: "while + 주어·동사, during + 명사", v: ["커피가 내려지는 동안 스트레칭을 해요.", "While the coffee is brewing, I stretch."] },
      { id: "c9", en: "I wake up {at seven} and study {for fifteen minutes}.", ko: "일곱 시에 일어나서 15분 동안 공부해요.", tip: "시각은 at, 기간은 for", v: ["여섯 시에 시작해서 한 시간 동안 달려요.", "I start at six and run for an hour."] },
      { id: "c10", en: "I need to {leave before} nine.", ko: "아홉 시 전에 나가야 해요.", tip: "before는 그 전에, until은 그때까지 계속", v: ["아홉 시까지 여기 있을게요.", "I'll be here until nine."] },
      { id: "c11", en: "Could you {ask that a different way}?", ko: "다르게 물어봐 주실 수 있어요?", tip: "질문을 못 알아들었을 때 What?보다 훨씬 부드러워요.", v: ["다르게 설명해 주실 수 있어요?", "Could you explain that a different way?"] },
      { id: "c12", en: "I'm not sure we're {on the same page}.", ko: "우리가 같은 얘기를 하고 있는지 잘 모르겠어요.", tip: "이해한 내용이 서로 다를 때", v: ["모두 같은 이해를 갖고 있는지 확인합시다.", "Let's make sure we're all on the same page."] }
    ] },
    { id: "polite", icon: "🙏", title: "무례하지 않게 말하기", desc: "인사, 부탁, 되묻기를 부드럽게", items: [
      { id: "p1", en: "Hi, {it's good to see you}. How has your day been?", ko: "안녕하세요, 반가워요. 오늘 하루 어떠셨어요?", tip: "처음 보는 사람에게는 Nice to meet you, 아는 사람에게는 good to see you" },
      { id: "p2", en: "{Could you say that again}, please?", ko: "다시 한번 말씀해 주시겠어요?", tip: "끝을 살짝 올리면 더 부드러워요." },
      { id: "p3", en: "{It was nice talking with you}. Enjoy the rest of your day.", ko: "얘기 나눠서 좋았어요. 남은 하루 잘 보내세요.", tip: "Take care도 따뜻한 인사예요. 다시 안 보겠다는 뜻이 아닙니다." },
      { id: "p4", en: "{Would you mind} turning the volume down a little?", ko: "소리를 조금만 줄여 주시겠어요?", tip: "Would you mind + -ing. 괜찮으면 Not at all로 답해요." },
      { id: "p5", en: "{I was wondering if} you could take a look at this.", ko: "이것 좀 봐 주실 수 있을까 해서요.", tip: "과거형 was가 부탁을 부드럽게 만들어요." },
      { id: "p6", en: "Sorry to interrupt, but {do you have a second}?", ko: "방해해서 죄송한데, 잠깐 시간 되세요?", tip: "do you have a는 '두유 해버'처럼 붙여서" },
      { id: "p7", en: "{I'd rather not} say, if that's okay.", ko: "괜찮다면 말하지 않는 편이 좋겠어요.", tip: "No보다 부드럽게 선을 긋는 말" },
      { id: "p8", en: "{I see what you mean}, but I look at it differently.", ko: "무슨 말인지 알겠어요. 그런데 저는 다르게 봐요.", tip: "반대하기 전에 먼저 받아 주기" },
      { id: "p9", en: "{Sorry, I didn't catch} the last part.", ko: "죄송해요, 마지막 부분을 못 들었어요.", tip: "didn't understand보다 '못 들었다'가 부담이 적어요." },
      { id: "p10", en: "{Whenever you get a chance}, could you send me the file?", ko: "시간 되실 때 파일 좀 보내 주시겠어요?", tip: "급하지 않다는 신호를 주는 표현" }
    ] },
    { id: "work", icon: "💼", title: "회의와 업무", desc: "의견 내기, 일정, 보고", items: [
      { id: "b1", en: "{Let me walk you through} what changed this week.", ko: "이번 주에 바뀐 점을 차근차근 설명해 드릴게요.", tip: "walk you through는 한 덩어리로" },
      { id: "b2", en: "{The bottom line is} that we need one more week.", ko: "결론은 일주일이 더 필요하다는 거예요.", tip: "bottom line에 강세" },
      { id: "b3", en: "{That works for me}. I'll send out the invite.", ko: "저는 좋아요. 초대장을 보낼게요.", tip: "일정을 맞출 때 가장 자연스러운 승낙" },
      { id: "b4", en: "Can we {circle back to} this after lunch?", ko: "이 얘기는 점심 먹고 다시 할까요?", tip: "circle back to: 나중에 다시 다루다" },
      { id: "b5", en: "{If I were you}, I'd start with the smallest version.", ko: "저라면 가장 작은 버전부터 시작하겠어요.", tip: "I'd는 거의 '아읃'처럼 짧게" },
      { id: "b6", en: "{As far as I know}, nobody has tested it yet.", ko: "제가 아는 한 아직 아무도 시험해 보지 않았어요.", tip: "확실하지 않을 때 앞에 붙이기" },
      { id: "b7", en: "We're {on track} to finish by Friday.", ko: "금요일까지 끝낼 수 있게 순조롭게 가고 있어요.", tip: "반대는 behind schedule" },
      { id: "b8", en: "{What I'm trying to say is} that the problem isn't the tool.", ko: "제 말은, 문제가 도구가 아니라는 거예요.", tip: "말이 꼬였을 때 다시 시작하는 표현" },
      { id: "b9", en: "{It depends on} how much time we have.", ko: "시간이 얼마나 있느냐에 달렸어요.", tip: "depends on how ~: '디펜즈온하우'" },
      { id: "b10", en: "Good question. {Let me get back to you on} that.", ko: "좋은 질문이네요. 확인하고 다시 알려 드릴게요.", tip: "바로 답하기 어려울 때" }
    ] },
    { id: "link", icon: "🔗", title: "소리가 이어지는 문장", desc: "약하게 줄어드는 소리를 통째로", items: [
      { id: "l1", en: "I {should have told} you earlier.", ko: "더 일찍 말했어야 했는데요.", tip: "should have는 '슈더브'로 줄어요." },
      { id: "l2", en: "What {are you going to} do about it?", ko: "그거 어떻게 할 거예요?", tip: "going to는 빠르게 gonna처럼 들려요." },
      { id: "l3", en: "{I could've sworn} I locked the door.", ko: "분명히 문을 잠갔는데요.", tip: "could've sworn: 틀림없다고 생각했는데" },
      { id: "l4", en: "{Kind of}. It's a little hard to explain.", ko: "좀 그래요. 설명하기가 조금 어렵네요.", tip: "kind of는 '카인더', a little의 t는 부드럽게" },
      { id: "l5", en: "{Pick it up} and put it on the table.", ko: "그거 집어서 탁자 위에 놓아 주세요.", tip: "pick it up은 '피키럽', put it on은 '푸리론'" },
      { id: "l6", en: "{Did you get a chance to} read it?", ko: "그거 읽어 볼 기회 있었어요?", tip: "Did you는 '디쥬', get a는 '게러'" },
      { id: "l7", en: "{There's a lot of} work left to do.", ko: "할 일이 많이 남았어요.", tip: "a lot of는 '얼라러브'" },
      { id: "l8", en: "{I don't know what} to tell you.", ko: "뭐라고 말씀드려야 할지 모르겠네요.", tip: "don't know what의 t는 거의 안 들려요." },
      { id: "l9", en: "He {must have left} his phone at home.", ko: "그는 휴대폰을 집에 두고 온 게 틀림없어요.", tip: "must have는 '머스터브'" },
      { id: "l10", en: "{As soon as I} get home, I'll call you.", ko: "집에 도착하자마자 전화할게요.", tip: "as soon as I는 '애순애자이'처럼 이어서" }
    ] }
  ],

  scenes: [
    { id: "smalltalk", icon: "☕", pic: "hall tess happy", title: "오랜만에 만난 동료와 인사하기", role: "a friendly coworker you have not seen for a few weeks", me: "반갑게 인사하고, 근황을 나눈 뒤 자연스럽게 마무리하기", t: [
      ["Hey! Long time no see.", "와, 오랜만이에요!", "만나서 반가워요! 오늘 하루 어땠어요?", "Hi, {it's good to see you}! How has your day been?", "만나서 반가워요", ["good to see you", "great to see you", "nice to see you"]],
      ["Pretty busy, but good. What have you been up to?", "꽤 바빴지만 좋아요. 그동안 어떻게 지냈어요?", "새 프로젝트 하느라 바빴어요.", "{I've been busy with} a new project.", "~로 바빴어요", ["been busy with", "been working on", "been tied up with"]],
      ["Oh nice! What kind of project?", "오, 좋네요! 어떤 프로젝트예요?", "한마디로 말하면, 영어 공부하는 앱이에요.", "{In a nutshell}, it's an app for learning English.", "한마디로 말하면", ["in a nutshell", "in short", "basically"]],
      ["That sounds fun. We should have lunch sometime.", "재밌겠네요. 언제 점심 한번 먹어요.", "좋죠. 다음 주는 어때요?", "I'd love to. {How does next week sound}?", "다음 주 어때요?", ["how does next week", "how about next week", "does next week work", "what about next week"]],
      ["Next week is perfect.", "다음 주 좋아요.", "좋아요. 얘기 나눠서 좋았어요. 남은 하루 잘 보내요!", "Great. {It was nice talking with you}. Enjoy the rest of your day!", "얘기 나눠서 좋았어요", ["nice talking with you", "nice talking to you", "good talking to you", "great talking to you", "nice catching up", "nice to talk"]]
    ], end: ["You too! See you next week.", "당신도요! 다음 주에 봐요."] },
    { id: "disagree", icon: "🙋", pic: "meeting omar calm", title: "회의에서 다른 의견 내기", role: "a product manager who wants to launch on Friday", me: "금요일 출시에 반대하고 대안을 설득하기", t: [
      ["I think we should launch this Friday.", "이번 금요일에 출시하는 게 좋겠어요.", "무슨 말씀인지는 알겠는데, 걱정되는 게 하나 있어요.", "{I see where you're coming from}, but I have one concern.", "왜 그렇게 말하는지 이해해요", ["see where you're coming from", "see what you mean", "see your point", "get your point", "understand your point"]],
      ["Sure. What's your concern?", "그래요. 뭐가 걱정이에요?", "제가 보기에는 테스트할 시간이 부족해요.", "{The way I see it}, we don't have enough time to test.", "제가 보기에는", ["way i see it", "in my view", "in my opinion", "from my perspective", "i think"]],
      ["But customers are already waiting.", "하지만 고객들이 이미 기다리고 있어요.", "일리 있는 말이지만, 버그 있는 출시가 더 나쁠 거예요.", "{That's a fair point}, but a buggy launch would be worse.", "일리 있는 말이에요", ["fair point", "good point", "valid point", "that's true"]],
      ["So what do you suggest?", "그럼 어떻게 하자는 거예요?", "먼저 소수에게만 공개하면 어떨까요?", "{What if we} released it to a small group first?", "~하면 어떨까요?", ["what if we", "how about", "why don't we", "we could"]],
      ["Hmm. How long would that take?", "음, 그건 얼마나 걸릴까요?", "일주일쯤이요. 그만한 가치가 있어요.", "About a week, and {it's worth it}.", "그만한 가치가 있어요", ["worth it", "worth the wait", "worth the time", "worth waiting"]]
    ], end: ["Okay, you've convinced me. Let's do that.", "좋아요, 설득됐어요. 그렇게 합시다."] },
    { id: "deadline", icon: "⏰", pic: "desk mei worry", title: "마감 미뤄 달라고 부탁하기", role: "a client who is waiting for a report", me: "이유를 말하고 새 날짜를 약속하기", t: [
      ["Hi, is the report ready?", "안녕하세요, 보고서 준비됐나요?", "거의 다 됐는데, 시간이 조금 더 필요해요.", "{I'm almost there}, but I need a little more time.", "거의 다 됐어요", ["almost there", "almost done", "nearly done", "almost finished", "nearly there"]],
      ["Oh. We were expecting it today.", "아, 오늘 받을 줄 알았는데요.", "알고 있어요. 목요일로 미루는 게 가능할까요?", "I know. {Would it be possible to} push it back to Thursday?", "~하는 게 가능할까요?", ["would it be possible to", "is it possible to", "would it be okay", "could we", "would it be okay to"]],
      ["Can you tell me what happened?", "무슨 일이 있었는지 말해 줄래요?", "자료 정리가 예상보다 오래 걸렸어요.", "Cleaning up the data {took longer than expected}.", "예상보다 오래 걸렸어요", ["took longer than", "taken longer than", "taking longer than"]],
      ["I see. Will Thursday be enough?", "그렇군요. 목요일이면 충분해요?", "네, 목요일 정오까지 받으실 거예요.", "Yes, {you'll have it by} noon on Thursday.", "~까지 받으실 거예요", ["have it by", "send it by", "get it by", "to you by"]],
      ["All right. Anything else?", "알겠어요. 다른 건요?", "아니요, 그게 다예요. 기다려 주셔서 정말 감사해요.", "No, that's all. {I really appreciate your} patience.", "정말 감사드려요", ["appreciate your", "thank you for your", "thanks for your", "thanks for understanding", "thank you for understanding"]]
    ], end: ["No problem. Talk to you on Thursday.", "괜찮아요. 목요일에 얘기해요."] },
    { id: "decline", icon: "✋", pic: "office kit calm", title: "부탁을 부드럽게 거절하기", role: "a colleague from another team who needs a favor", me: "관계를 해치지 않고 거절하고, 다른 방법 알려 주기", t: [
      ["Hey, could you review my slides this afternoon?", "저기, 오늘 오후에 제 발표 자료 좀 봐 줄 수 있어요?", "그러고 싶은데, 오늘은 일이 산더미예요.", "{I wish I could}, but I'm swamped today.", "그러고 싶지만", ["wish i could", "i'd love to but", "i would love to but", "like to help but"]],
      ["It'll only take thirty minutes, I promise.", "30분이면 돼요, 정말로요.", "미안하지만 지금은 일을 더 맡을 수가 없어요.", "I'm sorry, but {I can't take on} anything else right now.", "더 맡을 수 없어요", ["can't take on", "cannot take on", "don't have the bandwidth", "don't have time", "can't commit"]],
      ["I understand. Do you know anyone who could help?", "이해해요. 도와줄 만한 사람 알아요?", "디자인팀에 한번 물어보는 게 좋을 거예요.", "{You might want to} ask the design team.", "~해 보는 게 좋을 거예요", ["might want to", "could try", "you could ask", "why don't you", "maybe you can"]],
      ["Good idea. Maybe we can work together next time?", "좋은 생각이네요. 다음엔 같이 할 수 있을까요?", "그럼요. 다음 주라면 기꺼이 도울게요.", "Definitely. {I'd be glad to} help next week.", "기꺼이 ~할게요", ["be glad to", "be happy to", "love to", "glad to help"]],
      ["Thanks. I'll remember that!", "고마워요. 기억해 둘게요!", "발표 잘하세요!", "{Good luck with} your presentation!", "~ 잘하세요", ["good luck with", "good luck on"]]
    ], end: ["Thank you! I'll let you know how it goes.", "고마워요! 어떻게 됐는지 알려 줄게요."] },
    { id: "clarify", icon: "👂", pic: "office ray calm", title: "못 알아들은 말 되묻기", role: "a fast-talking project lead giving instructions on a call", me: "못 들은 부분과 모호한 뜻을 정확히 확인하기", t: [
      ["So we need the thing by the end of the day, and loop in the folks downstairs.", "그러니까 오늘 안으로 그게 필요하고, 아래층 사람들도 끼워 주세요.", "죄송해요, 마지막 부분을 못 들었어요.", "Sorry, {I didn't catch} the last part.", "못 들었어요", ["didn't catch", "missed the last", "say that last part", "say that again", "didn't hear"]],
      ["Loop in the folks downstairs.", "아래층 사람들도 끼워 주라고요.", "재무팀 말씀이세요?", "{Do you mean} the finance team?", "~라는 말씀이세요?", ["do you mean", "you mean", "are you talking about", "are you referring to"]],
      ["Yes, exactly. Finance.", "네, 맞아요. 재무팀.", "그리고 ‘오늘 안으로’라고 하신 건 여섯 시를 말하는 건가요?", "And {when you say} \"end of the day,\" is that six?", "~라고 하신 건", ["when you say", "by end of the day do you mean", "does end of the day mean", "what do you mean by"]],
      ["Six is fine. Seven at the latest.", "여섯 시면 좋고, 늦어도 일곱 시요.", "확인차 말씀드리면, 여섯 시까지 재무팀에 보낼게요.", "{Just to make sure}, I'll send it to finance by six.", "확인차 말씀드리면", ["just to make sure", "just to be clear", "just to confirm", "let me make sure", "to double check", "so i'll"]],
      ["Perfect. You've got it.", "완벽해요. 맞아요.", "좋아요, 분명하게 말해 줘서 고마워요.", "Great, {thanks for clearing that up}.", "분명히 해 줘서 고마워요", ["thanks for clearing", "thank you for clearing", "thanks for clarifying", "thank you for clarifying", "thanks for explaining"]]
    ], end: ["Anytime. Talk soon!", "언제든지요. 곧 또 얘기해요!"] },
    { id: "restaurant", icon: "🍽", pic: "restaurant jun happy", title: "잘못 나온 음식 바꿔 달라고 하기", role: "a polite but busy waiter", me: "화내지 않고 문제를 말하고 해결하기", t: [
      ["Here's your steak. Enjoy!", "스테이크 나왔습니다. 맛있게 드세요!", "실례지만, 제가 주문한 게 아닌 것 같아요.", "Excuse me, {I don't think this is what I ordered}.", "제가 주문한 게 아닌 것 같아요", ["what i ordered", "my order", "i ordered"]],
      ["Oh, I'm so sorry. What did you order?", "아, 정말 죄송해요. 뭘 주문하셨죠?", "원래 연어가 나와야 했어요.", "{I was supposed to get} the salmon.", "원래 ~가 나와야 했어요", ["supposed to get", "i ordered the salmon", "asked for the salmon", "ordered salmon", "had the salmon"]],
      ["I'll fix that right away. It may take ten minutes.", "바로 해결해 드릴게요. 10분쯤 걸릴 수 있어요.", "괜찮아요. 천천히 하세요.", "That's fine. {Take your time}.", "천천히 하세요", ["take your time", "no rush", "no hurry"]],
      ["Thank you for understanding. Any allergies I should know about?", "이해해 주셔서 감사합니다. 알레르기 있으신가요?", "아니요, 그런데 소스는 따로 주실 수 있나요?", "No, but could I have the sauce {on the side}?", "따로 (담아서)", ["on the side", "separately"]],
      ["Of course. Can I get you anything else while you wait?", "물론이죠. 기다리시는 동안 더 필요한 거 있으세요?", "물만 좀 더 주세요.", "{Just some} more water, please.", "~만 좀 주세요", ["just some", "just more water", "just water", "some more water", "just a"]]
    ], end: ["Coming right up. The dessert is on us today.", "바로 가져다드릴게요. 오늘 디저트는 저희가 대접할게요."] },
    { id: "hotel", icon: "🏨", pic: "hotel noor calm", title: "호텔 예약 문제 해결하기", role: "a hotel front desk clerk", me: "예약 문제를 차분히 풀고 방을 바꾸기", t: [
      ["Good evening. How can I help you?", "안녕하세요. 무엇을 도와드릴까요?", "안녕하세요, 김으로 예약했어요.", "Hi, {I have a reservation under} Kim.", "~ 이름으로 예약했어요", ["reservation under", "booking under", "reservation for", "booked a room under"]],
      ["I'm afraid I can't find it. Do you have a confirmation?", "죄송하지만 찾을 수가 없네요. 확인서 있으세요?", "네, 이메일 좀 찾아볼게요.", "Sure, {let me pull up} the email.", "(화면에) 띄울게요, 찾을게요", ["let me pull up", "pull up", "let me find", "let me show you", "here is the"]],
      ["Found it. Your room faces the street. Is that okay?", "찾았습니다. 방이 도로 쪽인데 괜찮으세요?", "혹시 더 조용한 방으로 바꿀 수 있을까요?", "{Is there any chance} I could get a quieter room?", "혹시 ~할 수 있을까요?", ["any chance", "would it be possible", "do you have a quieter", "could i get a quieter"]],
      ["There's one on the ninth floor, but it costs twenty dollars more.", "9층에 하나 있는데 20달러 더 비싸요.", "착오가 있었던 걸 감안해서, 추가 요금은 빼 주실 수 있나요?", "Given the mix-up, {could you waive} the extra charge?", "면제해 주실 수 있나요?", ["could you waive", "can you waive", "would you waive", "waive the"]],
      ["Let me see what I can do. Yes, that's fine.", "확인해 볼게요. 네, 괜찮습니다.", "정말 친절하시네요. 감사합니다.", "{That's very kind of you}. Thank you.", "정말 친절하시네요", ["very kind of you", "so kind of you", "appreciate it", "appreciate that"]]
    ], end: ["My pleasure. Here's your key. Enjoy your stay!", "별말씀을요. 여기 열쇠입니다. 편히 쉬세요!"] },
    { id: "flight", icon: "✈️", pic: "airport mei calm", title: "놓친 비행기 대신 다음 편 잡기", role: "an airline agent at a transfer desk", me: "상황을 설명하고 가장 빠른 대안을 얻기", t: [
      ["Next, please. How can I help?", "다음 분이요. 무엇을 도와드릴까요?", "첫 비행기가 늦어서 연결편을 놓쳤어요.", "My first flight was late, so {I missed my connection}.", "연결편을 놓쳤어요", ["missed my connection", "missed my connecting", "missed the connection", "missed my flight"]],
      ["I'm sorry about that. Where are you headed?", "죄송합니다. 어디로 가세요?", "서울이요. 다음 비행기에 태워 주실 수 있나요?", "Seoul. {Could you put me on} the next flight?", "~에 태워 주실 수 있나요?", ["put me on", "get me on", "is there another flight", "book me on"]],
      ["The next one is full. There's a seat tomorrow morning.", "다음 편은 만석이에요. 내일 아침에 한 자리 있어요.", "다른 방법은 없나요?", "{Are there any other options}?", "다른 방법은 없나요?", ["any other options", "other options", "any other way", "another option", "any alternatives"]],
      ["You could fly through Tokyo tonight.", "오늘 밤 도쿄를 거쳐 가실 수 있어요.", "그거 좋네요. 제 짐은 어떻게 되나요?", "That works. {What about} my luggage?", "~는 어떻게 되나요?", ["what about my", "what happens to my", "how about my", "what will happen to my"]],
      ["It'll be transferred automatically.", "짐은 자동으로 옮겨집니다.", "좋네요. 식사 쿠폰도 받을 수 있나요?", "Great. {Am I eligible for} a meal voucher?", "~를 받을 자격이 되나요?", ["eligible for", "can i get a meal", "could i get a meal", "do i get a meal", "entitled to"]]
    ], end: ["Yes, here you go. Your gate is B12.", "네, 여기 있습니다. 탑승구는 B12예요."] },
    { id: "repair", icon: "🔧", pic: "office omar calm", title: "전화로 집 수리 요청하기", role: "a building manager on the phone", me: "문제를 설명하고 방문 시간을 잡기", t: [
      ["Building office. What can I do for you?", "관리실입니다. 무슨 일이세요?", "안녕하세요, 주방 싱크대에 문제가 있어요.", "Hi, {there's something wrong with} my kitchen sink.", "~에 문제가 있어요", ["something wrong with", "problem with", "issue with"]],
      ["What's it doing exactly?", "정확히 어떤데요?", "어젯밤부터 계속 새고 있어요.", "{It's been leaking since} last night.", "~부터 계속 새고 있어요", ["been leaking since", "been leaking"]],
      ["Is it serious?", "심각한가요?", "점점 심해지고 있어서 좀 걱정돼요.", "{It's getting worse}, so I'm a bit worried.", "점점 나빠지고 있어요", ["getting worse"]],
      ["I can send someone on Friday.", "금요일에 사람을 보낼 수 있어요.", "혹시 더 빨리 올 방법은 없을까요?", "{Is there any way} they could come sooner?", "~할 방법이 있을까요?", ["any way", "any chance", "could they come sooner", "anything sooner", "come earlier"]],
      ["Okay, how about tomorrow between nine and eleven?", "그럼 내일 아홉 시에서 열한 시 사이 어때요?", "집에 있을게요. 오기 전에 미리 알려 주실 수 있나요?", "I'll be home. Could they {give me a heads-up} before they come?", "미리 알려 주다", ["heads up", "give me a call", "call me before", "let me know before"]]
    ], end: ["Sure, they'll call you first. Put a bucket under it for now.", "네, 먼저 전화할 거예요. 일단 밑에 양동이를 받쳐 두세요."] },
    { id: "interview", icon: "🧑‍💼", pic: "meeting lin calm", title: "면접에서 내 경험 말하기", role: "a calm hiring manager at a software company", me: "경험을 짧고 구체적으로 전달하기", t: [
      ["Thanks for coming. Could you tell me about your current role?", "와 주셔서 감사합니다. 지금 하시는 일을 말해 주시겠어요?", "작은 제품 팀을 맡고 있습니다.", "{I'm in charge of} a small product team.", "~를 맡고 있어요", ["in charge of", "responsible for", "i lead", "i manage"]],
      ["What's a project you're proud of?", "자랑스러운 프로젝트가 뭔가요?", "가장 먼저 떠오르는 건 검색 기능을 새로 만든 일이에요.", "{What comes to mind} is when we rebuilt our search.", "떠오르는 것은", ["comes to mind", "i'm proud of", "most proud of"]],
      ["What made it difficult?", "무엇이 어려웠나요?", "시간도 데이터도 부족했어요.", "{We were short on} both time and data.", "~이 부족했어요", ["short on", "didn't have enough", "lack of", "running out of", "short of"]],
      ["And how did it turn out?", "결과는 어땠나요?", "그 결과, 사람들이 원하는 걸 두 배 빨리 찾게 됐어요.", "{As a result}, people found things twice as fast.", "그 결과", ["as a result", "in the end", "so people", "consequently"]],
      ["Impressive. What did you learn?", "인상적이네요. 무엇을 배우셨나요?", "다시 한다면, 사용자와 더 일찍 이야기할 거예요.", "{If I did it again}, I would talk to users earlier.", "다시 한다면", ["if i did it again", "if i could do it again", "if i had to do it again", "next time", "if i did that again"]]
    ], end: ["That's a thoughtful answer. Do you have any questions for me?", "사려 깊은 답이네요. 저에게 궁금한 점 있으세요?"] },
    { id: "feedback", icon: "💬", pic: "meeting jun worry", title: "후배에게 피드백 주기", role: "a junior teammate who just gave a presentation", me: "좋은 점과 고칠 점을 존중하며 말하기", t: [
      ["So, how was my presentation?", "제 발표 어땠어요?", "발표를 구성한 방식이 정말 좋았어요.", "{I really liked how} you organized it.", "~한 점이 정말 좋았어요", ["really liked how", "i liked how", "i liked the way", "really liked the way", "loved how", "really liked"]],
      ["Thank you! Is there anything I should improve?", "감사해요! 고칠 점이 있을까요?", "한 가지 제안하자면, 슬라이드에 글을 줄이는 거예요.", "{One thing I'd suggest} is using less text on the slides.", "한 가지 제안하자면", ["one thing i'd suggest", "one thing i would suggest", "i'd suggest", "i would suggest", "one suggestion"]],
      ["Was it too much?", "너무 많았나요?", "조금요. 가끔 따라가기 어려웠어요.", "A little. {It was hard to follow} at times.", "따라가기 어려웠어요", ["hard to follow", "difficult to follow", "hard to keep up"]],
      ["I see. I get nervous and add too much.", "그렇군요. 긴장하면 너무 많이 넣게 돼요.", "누구나 겪는 일이에요. 걱정하지 마요.", "{It happens to everyone}. Don't worry about it.", "누구나 겪는 일이에요", ["happens to everyone", "happens to all of us", "happens to the best of us", "everyone does", "happens to me too"]],
      ["Could you help me before the next one?", "다음 발표 전에 도와주실 수 있어요?", "그럼요. 언제든 편하게 저랑 연습해요.", "Of course. {Feel free to} practice with me anytime.", "편하게 ~하세요", ["feel free to", "anytime", "any time", "you can always"]]
    ], end: ["That means a lot. Thank you!", "정말 큰 힘이 돼요. 고맙습니다!"] },
    { id: "plans", icon: "🗓", pic: "park jun happy", title: "친구와 주말 약속 잡기", role: "a close friend making weekend plans", me: "제안하고, 조율하고, 확정하기", t: [
      ["Are you free this weekend?", "이번 주말에 시간 있어?", "토요일은 안 되는데, 일요일은 시간 돼.", "Saturday doesn't work, but {I'm free on} Sunday.", "~에 시간이 돼요", ["free on sunday", "sunday works", "sunday is fine", "available on sunday", "sunday is good", "open on sunday"]],
      ["Sunday's good. What do you feel like doing?", "일요일 좋지. 뭐 하고 싶어?", "가벼운 등산이 당기는데.", "{I'm in the mood for} a light hike.", "~하고 싶은 기분이에요", ["in the mood for", "feel like", "how about", "up for"]],
      ["A hike? It might rain, though.", "등산? 근데 비 올지도 몰라.", "그럴 땐 박물관에 가면 되지.", "{In that case}, we can go to a museum.", "그럴 경우에는", ["in that case", "if it rains", "if so", "then we can"]],
      ["Great backup plan. What time?", "좋은 대안이네. 몇 시?", "열 시쯤 만나는 게 어때?", "{Why don't we} meet around ten?", "~하는 게 어때?", ["why don't we", "how about", "let's meet", "shall we", "what about"]],
      ["Ten works. Should I bring anything?", "열 시 좋아. 뭐 가져갈까?", "몸만 와. 간식은 내가 챙길게.", "{Just bring yourself}. I'll take care of the snacks.", "몸만 오면 돼요", ["just bring yourself", "just yourself", "nothing just", "you don't need to bring", "don't worry about"]]
    ], end: ["Awesome. I can't wait!", "좋아. 정말 기대된다!"] },
    { id: "taxi", icon: "🚕", pic: "taxi gus happy", title: "택시 타고 시내로 가기", role: "a chatty taxi driver at the airport", me: "목적지와 조건을 말하고 편하게 수다 나누기", t: [
      ["Hi there. Where can I take you?", "안녕하세요. 어디로 모실까요?", "메인 스트리트에 있는 호텔로 가 주시겠어요?", "{Could you take me to} the hotel on Main Street?", "~로 가 주시겠어요?", ["could you take me to", "can you take me to", "take me to", "i'm going to", "i'd like to go to"]],
      ["Sure. The highway is faster, but there's a toll.", "네. 고속도로가 빠른데 통행료가 있어요.", "급하지 않으니까 일반 도로로 가 주세요.", "{I'm in no hurry}, so let's take the local road.", "급하지 않아요", ["in no hurry", "not in a hurry", "no rush", "not in a rush"]],
      ["Good choice. Is this your first time here?", "잘 고르셨어요. 여기는 처음이세요?", "네, 이 여행을 몇 달 동안 기다려 왔어요.", "Yes, {I've been looking forward to} this trip for months.", "~를 기다려 왔어요", ["looking forward to", "waiting for this trip"]],
      ["You'll love it. Do you need any tips?", "마음에 드실 거예요. 추천해 드릴까요?", "현지 사람들이 가는 식당 좀 추천해 주실래요?", "{Can you recommend} a place where locals eat?", "추천해 주실래요?", ["can you recommend", "could you recommend", "do you recommend", "would you recommend", "any recommendations"]],
      ["Try the noodle shop by the bridge. Here we are! That's thirty-two dollars.", "다리 옆 국수집에 가 보세요. 다 왔습니다! 32달러예요.", "여기 35달러요. 잔돈은 가지세요.", "Here's thirty-five. {Keep the change}.", "잔돈은 가지세요", ["keep the change"]]
    ], end: ["Thank you! Enjoy your stay.", "감사합니다! 즐거운 시간 보내세요."] },
    { id: "lost", icon: "🎒", pic: "station dana calm", title: "잃어버린 가방 찾기", role: "a clerk at a train station lost-and-found office", me: "가방을 자세히 설명하고 연락받을 방법 남기기", t: [
      ["Lost and found. What did you lose?", "분실물 센터입니다. 무엇을 잃어버리셨나요?", "기차에 배낭을 두고 내린 것 같아요.", "{I think I left} my backpack on the train.", "~를 두고 온 것 같아요", ["i think i left", "i left my", "i may have left", "i must have left"]],
      ["Okay. What does it look like?", "네. 어떻게 생겼나요?", "검은색이고, 앞에 빨간 지퍼가 달렸어요.", "It's black {with a red zipper on} the front.", "앞에 ~가 달린", ["with a red zipper", "has a red zipper", "red zipper"]],
      ["Was there anything valuable inside?", "안에 귀중품이 있었나요?", "노트북이요. 그게 제일 걱정이에요.", "My laptop. {That's what I'm most worried about}.", "그게 제일 걱정이에요", ["most worried about", "main concern", "worried about that", "the most important"]],
      ["I don't see it yet. It may still be on the train.", "아직 안 보이네요. 기차에 있을 수도 있어요.", "찾으면 저한테 알려 주시겠어요?", "{Could you let me know if} it turns up?", "~하면 알려 주시겠어요?", ["let me know if", "call me if", "contact me if", "let me know when"]],
      ["Of course. How can we reach you?", "물론이죠. 어떻게 연락드리면 될까요?", "저한테는 문자로 연락하시는 게 가장 좋아요.", "{The best way to reach me is} by text.", "저에게 연락하는 가장 좋은 방법은", ["best way to reach me", "text is best", "text me", "by text"]]
    ], end: ["Got it. We'll text you as soon as we hear something.", "알겠습니다. 소식이 있으면 바로 문자 드릴게요."] },
    { id: "neighbor", icon: "🔊", pic: "door gus calm", title: "위층 소음 좋게 이야기하기", role: "an upstairs neighbor who did not know they were loud", me: "사이가 나빠지지 않게 소음 문제 말하기", t: [
      ["Oh, hi! You're from downstairs, right?", "아, 안녕하세요! 아래층 분이시죠?", "네. 잠깐 시간 되세요?", "Yes. {Do you have a minute}?", "잠깐 시간 되세요?", ["have a minute", "have a second", "have a moment", "got a minute"]],
      ["Sure. Is everything okay?", "그럼요. 무슨 일 있어요?", "이런 말 꺼내기 죄송한데, 밤에 좀 시끄러워요.", "{I hate to bring this up}, but it gets loud at night.", "이런 말 꺼내기 미안한데요", ["hate to bring this up", "sorry to bring this up", "don't want to bother you", "hate to say this"]],
      ["Really? I had no idea.", "정말요? 전혀 몰랐어요.", "일부러 그러신 건 아니실 거예요.", "{I'm sure you didn't mean to}.", "일부러 그런 건 아니실 거예요", ["didn't mean to", "not on purpose", "didn't realize", "wasn't on purpose"]],
      ["It must be my treadmill. I run after work.", "러닝머신인가 봐요. 퇴근하고 뛰거든요.", "열 시 전에 끝내 주실 수 있을까요?", "{Would you be able to} finish before ten?", "~해 주실 수 있을까요?", ["would you be able to", "could you finish", "would you mind finishing", "is it possible to finish", "can you finish"]],
      ["Of course. I'll get a mat, too.", "물론이죠. 매트도 살게요.", "그러면 정말 큰 도움이 될 거예요. 감사해요.", "{That would make a big difference}. Thank you.", "그러면 정말 도움이 되겠어요", ["make a big difference", "help a lot", "would be great", "be a big help", "really help"]]
    ], end: ["Thanks for telling me so nicely.", "좋게 말해 줘서 고마워요."] },
    { id: "firstday", icon: "🪪", pic: "office ada happy", title: "첫 출근 날 나를 소개하기", role: "a cheerful teammate showing a new coworker around", me: "자신을 소개하고 팀에 자연스럽게 섞이기", t: [
      ["Welcome to the team! How's your first day going?", "팀에 오신 걸 환영해요! 첫날 어때요?", "지금까지는 아주 좋아요. 다들 정말 친절하세요.", "{So far, so good}. Everyone is really kind.", "지금까지는 좋아요", ["so far so good", "great so far", "good so far", "going well"]],
      ["Glad to hear it. What did you do before this?", "다행이네요. 전에는 어떤 일을 하셨어요?", "전에는 작은 스타트업에서 일했어요.", "{I used to work at} a small startup.", "전에는 ~에서 일했어요", ["used to work", "i worked at", "i worked for", "i was at"]],
      ["Nice! What made you join us?", "좋네요! 어떻게 저희 회사에 오게 됐어요?", "사람들이 실제로 쓰는 걸 만들고 싶었어요.", "{I wanted to} build something people actually use.", "~하고 싶었어요", ["i wanted to", "i've always wanted to", "i was hoping to", "because i want to"]],
      ["Love that. Any questions so far?", "멋진데요. 지금까지 궁금한 거 있어요?", "회의실 예약은 누구한테 물어보면 되나요?", "{Who should I talk to about} booking a room?", "~는 누구에게 물어보면 되나요?", ["who should i talk to", "who should i ask", "who do i ask", "who can i ask", "who do i talk to"]],
      ["That's me, actually. Come find me anytime.", "그거 저예요. 언제든 찾아오세요.", "고마워요. 함께 일하게 돼서 기대돼요.", "Thanks. {I'm excited to work with you}.", "함께 일하게 돼서 기대돼요", ["excited to work with", "looking forward to working with", "can't wait to work with", "happy to work with", "glad to work with"]]
    ], end: ["Same here! Let's grab lunch with the team.", "저도요! 팀이랑 같이 점심 먹어요."] },
    { id: "askhelp", icon: "🆘", pic: "desk gus calm", title: "막힌 일 도와 달라고 하기", role: "a patient senior coworker", me: "방해해도 되는지 묻고, 막힌 부분을 설명해 도움받기", t: [
      ["", "", "저기, 잠깐 방해해도 돼요?", "Hey, {mind if I bother you} for a second?", "잠깐 방해해도 돼요?", ["mind if i bother you", "can i bother you", "do you have a second", "do you have a minute", "do you have a moment", "got a second", "got a minute"]],
      ["Not at all. What's up?", "그럼요. 무슨 일이에요?", "이 에러에서 한 시간째 막혀 있어요.", "{I've been stuck on} this error for an hour.", "~에서 막혀 있어요", ["been stuck on", "i'm stuck on", "been stuck with"]],
      ["Let me see. Did you change the settings?", "어디 봐요. 설정을 바꿨어요?", "아니요, 제가 알기로는 안 바꿨어요.", "No, {not that I know of}.", "제가 알기로는 아니에요", ["not that i know of", "not as far as i know", "i don't think so"]],
      ["Ah, this file is out of date. Try the new one.", "아, 이 파일이 예전 거네요. 새 걸로 해 봐요.", "아, 이제 이해가 되네요!", "Oh, {that makes sense} now!", "이해가 되네요", ["makes sense", "i get it", "i see now"]],
      ["Is it working?", "이제 돼요?", "네! 덕분에 살았어요. 다음 커피는 제가 살게요.", "Yes! {You saved me}. The next coffee is on me.", "덕분에 살았어요", ["you saved me", "you saved my", "lifesaver"]]
    ], end: ["Anytime. I take mine with oat milk.", "언제든지요. 저는 귀리 우유 넣어서요."] },
    { id: "rental", icon: "🚗", pic: "rental ray calm", title: "예약한 차가 없을 때 대안 받기", role: "a rental car agent whose small cars are all gone", me: "대신 받을 차와 비용, 보험을 확인하기", t: [
      ["Welcome. Are you picking up a car?", "어서 오세요. 차 찾으러 오셨어요?", "네, 일주일 동안 소형차를 예약했어요.", "Yes, {I booked a} small car for a week.", "~를 예약했어요", ["i booked a", "i reserved a", "i have a reservation", "i have a booking"]],
      ["I'm sorry, we're out of small cars today.", "죄송하지만 오늘은 소형차가 없어요.", "그럼 대신 뭘 받을 수 있나요?", "{What can I get instead}?", "대신 뭘 받을 수 있나요?", ["what can i get instead", "what else do you have", "what do you have instead", "what are my options"]],
      ["We can give you an SUV.", "SUV를 드릴 수 있어요.", "같은 가격에요?", "{For the same price}?", "같은 가격에", ["the same price", "same price", "no extra cost"]],
      ["Yes, no extra charge. Would you like insurance?", "네, 추가 요금은 없어요. 보험 드시겠어요?", "보험에 뭐가 포함되나요?", "{What does it cover}?", "뭐가 포함되나요?", ["what does it cover", "what does that cover", "what does the insurance cover", "what's covered", "what's included"]],
      ["Scratches and flat tires.", "긁힌 자국이랑 타이어 펑크요.", "그럼 그것도 추가할게요.", "Then {I'll add that}.", "그것도 추가할게요", ["i'll add that", "i'll add it", "i'll take it", "i'll take that", "i'll go with that"]]
    ], end: ["Great. It's the blue one right outside.", "좋아요. 바로 밖에 있는 파란 차예요."] },
    { id: "tour", icon: "🚤", pic: "dock ben calm", title: "날씨 걱정에 투어 날짜 바꾸기", role: "a clerk at a boat tour office", me: "비가 오면 어떻게 되는지 묻고 날짜를 옮기기", t: [
      ["", "", "안녕하세요, 내일 보트 투어 때문에 왔어요.", "Hi, {I'm here about} tomorrow's boat tour.", "~ 때문에 왔어요", ["i'm here about", "i came about", "i have a question about"]],
      ["Sure. What would you like to know?", "네. 뭐가 궁금하세요?", "비가 오면 어떻게 되나요?", "{What happens if} it rains?", "~하면 어떻게 되나요?", ["what happens if", "what if it rains"]],
      ["We go in light rain, but not in strong wind.", "비가 조금 오면 가고, 바람이 세면 안 가요.", "솔직히 말하면, 저는 뱃멀미를 쉽게 해요.", "{To be honest}, I get seasick easily.", "솔직히 말하면", ["to be honest", "honestly", "to tell you the truth", "actually"]],
      ["Friday should be calmer.", "금요일이 더 잔잔할 거예요.", "금요일로 바꿀 수 있을까요?", "{Could I switch to} Friday?", "~로 바꿀 수 있을까요?", ["could i switch to", "can i switch to", "could i change to", "can i change to", "can i change it to", "could i change it to", "move it to"]],
      ["Done. Friday at nine. Anything else?", "됐어요. 금요일 아홉 시예요. 또 필요한 거 있으세요?", "뭘 챙겨 와야 하나요?", "{What should I bring}?", "뭘 챙겨 와야 하나요?", ["what should i bring", "what do i need to bring", "need to bring"]]
    ], end: ["Sunscreen, a hat, and a light jacket. See you Friday!", "선크림이랑 모자, 얇은 겉옷이요. 금요일에 봬요!"] },
    { id: "photo", icon: "📸", pic: "cliff tess happy", title: "여행지에서 사진 부탁하기", role: "a friendly traveler at a lighthouse viewpoint", me: "사진을 부탁하고, 근처 볼거리 물어보기", t: [
      ["", "", "실례지만, 저희 사진 좀 찍어 주시겠어요?", "Excuse me, {would you mind taking} a picture of us?", "~를 찍어 주시겠어요?", ["would you mind taking", "could you take", "can you take", "would you take", "do you mind taking"]],
      ["Of course! Do you want the lighthouse in it?", "그럼요! 등대도 나오게 할까요?", "네, 전부 담을 수 있으면요.", "Yes, {if you can fit} it all in.", "담을 수 있으면", ["if you can fit", "if you can get", "if possible", "if it fits"]],
      ["Okay, one, two, three! How's this?", "자, 하나, 둘, 셋! 어때요?", "완벽해요! 혹시 모르니 한 장만 더 찍어 주실래요?", "Perfect! {Could you take one more}, just in case?", "한 장만 더 찍어 주실래요?", ["take one more", "one more", "another one"]],
      ["Sure. Would you take one of me, too?", "네. 저도 한 장 찍어 주실래요?", "물론이죠, 기꺼이 찍어 드릴게요.", "Of course, {I'd be happy to}.", "기꺼이 할게요", ["i'd be happy to", "happy to", "i'd love to", "be glad to"]],
      ["Thanks! Have you been to the beach on the other side?", "고마워요! 반대편 해변에 가 봤어요?", "아직이요. 가 볼 만해요?", "Not yet. {Is it worth visiting}?", "가 볼 만해요?", ["worth visiting", "worth a visit", "worth going", "worth seeing", "worth it"]]
    ], end: ["Absolutely. Go at sunset if you can.", "그럼요. 가능하면 해 질 때 가 보세요."] },
    { id: "pharmacy", icon: "💊", pic: "pharmacy lin calm", title: "약국에서 증상 설명하기", role: "a pharmacist", me: "햇볕에 탄 증상을 말하고 사용법 확인하기", t: [
      ["Hi. What can I help you with?", "안녕하세요. 뭘 도와드릴까요?", "햇볕에 탄 데 바르는 거 있나요?", "{Do you have anything for} a sunburn?", "~에 쓰는 거 있나요?", ["have anything for", "have something for", "i need something for"]],
      ["Yes. How bad is it?", "네. 얼마나 심한가요?", "어깨를 만지면 아파요.", "My shoulders {hurt when I touch them}.", "만지면 아파요", ["hurt when i touch", "hurts when i touch", "hurt if i touch", "sore to the touch"]],
      ["Any blisters or fever?", "물집이나 열이 있나요?", "아니요, 그냥 빨갛고 따가워요.", "No, {it's just} red and sore.", "그냥 ~해요", ["it's just", "they're just", "just red", "only red"]],
      ["This gel should help. Keep it in the fridge.", "이 젤이 도움이 될 거예요. 냉장고에 넣어 두세요.", "얼마나 자주 발라야 하나요?", "{How often should I} use it?", "얼마나 자주 ~해야 하나요?", ["how often should i", "how often do i", "how many times"]],
      ["The label says up to three times a day. And stay out of the sun.", "설명서에 하루 세 번까지라고 돼 있어요. 그리고 햇볕은 피하세요.", "그럴게요. 이걸로 할게요.", "I will. {I'll take this one}.", "이걸로 할게요", ["i'll take this", "i'll take it", "i'll get this", "i'll buy this"]]
    ], end: ["That's nine dollars. Feel better soon!", "9달러입니다. 얼른 나으세요!"] },
    { id: "market", icon: "🧺", pic: "market omar happy", title: "시장에서 기분 좋게 값 깎기", role: "a cheerful market seller with handmade bowls", me: "구경하고, 값을 깎고, 포장 부탁하기", t: [
      ["Hello! Are you looking for something special?", "안녕하세요! 찾으시는 거 있으세요?", "그냥 둘러보는 중이에요. 고마워요.", "{I'm just looking around}, thanks.", "그냥 둘러보는 중이에요", ["just looking", "just browsing"]],
      ["Take your time. These bowls are handmade.", "천천히 보세요. 이 그릇은 손으로 만든 거예요.", "예쁘네요. 하나에 얼마예요?", "They're lovely. {How much are they} each?", "얼마예요?", ["how much are they", "how much are these", "how much is it", "how much is one", "how much is this", "how much for"]],
      ["Fifteen dollars each.", "하나에 15달러예요.", "세 개 사면 깎아 주실 수 있나요?", "{Can you give me a discount} if I buy three?", "깎아 주실 수 있나요?", ["give me a discount", "a discount", "a better price", "a deal", "come down"]],
      ["Hmm, three for forty.", "음, 세 개에 40달러요.", "좋아요, 그렇게 해요!", "Great, {it's a deal}!", "그렇게 해요", ["it's a deal", "deal", "sounds good", "that works", "sounds great"]],
      ["Are these gifts?", "선물이에요?", "네, 깨지지 않게 싸 주실 수 있어요?", "Yes, could you {wrap them up} so they don't break?", "포장하다", ["wrap them", "wrap it", "wrap these"]]
    ], end: ["No problem. I added a little one for you.", "그럼요. 작은 거 하나 더 넣었어요."] },
    { id: "parcel", icon: "📦", pic: "door dana happy", title: "잘못 온 택배 돌려주기", role: "a friendly next-door neighbor named Dana", me: "새 이웃에게 인사하고 택배를 전해 주기", t: [
      ["Hi! Can I help you?", "안녕하세요! 무슨 일이세요?", "안녕하세요, 저 옆집에 막 이사 왔어요.", "Hi, {I just moved in} next door.", "막 이사 왔어요", ["i just moved in", "i've just moved in", "i moved in"]],
      ["Oh, welcome! I'm Dana.", "아, 반가워요! 저는 다나예요.", "이 택배가 실수로 저희 집에 왔어요.", "This package {came to my place by mistake}.", "실수로 저희 집에 왔어요", ["by mistake", "by accident", "to my place", "wrong address"]],
      ["I've been waiting for this! Thank you.", "이거 기다리고 있었어요! 고마워요.", "별말씀을요. 겉에 이름이 있더라고요.", "{No problem at all}. Your name was on it.", "별일 아니에요", ["no problem", "not at all", "don't mention it", "my pleasure", "you're welcome"]],
      ["How do you like the neighborhood?", "동네는 마음에 들어요?", "아직 알아 가는 중이에요. 근처에 괜찮은 빵집 있어요?", "{I'm still getting to know it}. Is there a good bakery nearby?", "아직 알아 가는 중이에요", ["still getting to know", "getting to know", "still getting used to", "still learning"]],
      ["Yes, the one by the park. Want to go together sometime?", "네, 공원 옆에 있는 데요. 언제 같이 갈래요?", "좋아요! 언제든 문 두드리세요.", "I'd like that! {Knock on my door} anytime.", "우리 집 문을 두드리세요", ["knock on my door", "knock anytime", "just knock", "come by anytime", "i'd like that", "i'd love to"]]
    ], end: ["Will do. See you around!", "그럴게요. 또 봐요!"] },
    { id: "gym", icon: "🏋️", pic: "gym ben happy", title: "헬스장 회원권 잠시 멈추기", role: "a gym front desk worker", me: "회원권을 멈추고 시작일과 확인 메일 챙기기", t: [
      ["Hey! Checking in?", "안녕하세요! 입장하세요?", "사실은 회원권을 잠시 멈추고 싶어요.", "Actually, {I'd like to pause} my membership.", "~를 잠시 멈추고 싶어요", ["like to pause", "want to pause", "like to freeze", "want to freeze", "on hold"]],
      ["Okay. For how long?", "네. 얼마 동안이요?", "적어도 두 달 동안이요.", "{For at least} two months.", "적어도 ~ 동안", ["at least", "about two months", "two months"]],
      ["Can I ask why?", "이유를 여쭤봐도 될까요?", "요즘 일이 많아서 올 시간이 없어요.", "{I've had a lot going on}, so I don't have time to come.", "요즘 일이 많았어요", ["a lot going on", "been really busy", "been busy", "been so busy", "too busy", "have a lot of work"]],
      ["I see. There's a five-dollar monthly fee.", "그렇군요. 한 달에 5달러가 들어요.", "괜찮아요. 언제부터 시작되나요?", "That's fine. {When does it start}?", "언제부터 시작되나요?", ["when does it start", "when does that start", "when will it start", "when does it begin"]],
      ["From the first of next month.", "다음 달 1일부터요.", "좋아요. 그걸 이메일로 보내 주실 수 있나요?", "Great. {Could you email me that}?", "이메일로 보내 주실래요?", ["could you email me", "can you email me", "send me an email", "could you send", "can you send", "could you email that", "email that to me"]]
    ], end: ["Sure, it's on its way. See you in two months!", "네, 보냈어요. 두 달 뒤에 봬요!"] },
    { id: "haircut", icon: "💇", pic: "salon ada happy", title: "원하는 머리 모양 설명하기", role: "a hairdresser who likes to chat", me: "원하는 길이를 말하고 가볍게 수다 나누기", t: [
      ["Have a seat. What are we doing today?", "앉으세요. 오늘은 어떻게 해 드릴까요?", "다듬기만 해 주세요.", "{Just a trim}, please.", "다듬기만요", ["just a trim", "a trim", "just trim"]],
      ["How much should I take off?", "얼마나 자를까요?", "옆은 짧게, 위는 그대로 두세요.", "Short on the sides, but {leave the top as it is}.", "위는 그대로 두세요", ["leave the top", "keep the top", "don't touch the top"]],
      ["Got it. How does that look?", "알겠어요. 어때요?", "앞쪽을 조금만 더 짧게 해 주실래요?", "{Could you go a little shorter} in the front?", "조금만 더 짧게 해 주실래요?", ["a little shorter", "a bit shorter", "slightly shorter"]],
      ["Sure. Any big plans today?", "네. 오늘 무슨 계획 있으세요?", "친구 결혼식에 가요.", "{I'm going to} a friend's wedding.", "~에 가요", ["going to a friend's", "friend's wedding", "have a wedding", "going to a wedding"]],
      ["Nice! Here, take a look at the back.", "좋네요! 자, 뒤쪽도 보세요.", "딱 제가 원하던 거예요.", "{That's exactly what I wanted}.", "딱 제가 원하던 거예요", ["exactly what i wanted", "just what i wanted", "what i was looking for", "it's perfect"]]
    ], end: ["Glad you like it. Have fun at the wedding!", "마음에 드신다니 다행이에요. 결혼식 재밌게 보내세요!"] },
    { id: "fridge", icon: "🥛", pic: "kitchen kit worry", title: "사라진 요거트 행방 묻기", role: "an easygoing roommate", me: "화내지 않고 묻고, 냉장고 규칙 정하기", t: [
      ["", "", "혹시 내 요거트 먹었어?", "{Did you happen to} eat my yogurt?", "혹시 ~했어?", ["did you happen to", "did you eat", "by any chance", "have you seen my"]],
      ["Oh no. The strawberry one? I thought it was mine.", "이런. 딸기 맛? 내 건 줄 알았어.", "괜찮아. 별일 아니야.", "That's okay. {It's no big deal}.", "별일 아니야", ["no big deal", "not a big deal", "no worries", "don't worry about it"]],
      ["I'll buy you a new one tonight.", "오늘 밤에 새로 사다 줄게.", "우리 물건에 이름을 써 두는 건 어때?", "{How about we} write our names on things?", "우리 ~하는 게 어때?", ["how about we", "why don't we", "what if we", "we should", "maybe we could", "how about writing"]],
      ["Good idea. We could split the shelves, too.", "좋은 생각이야. 선반도 나누자.", "그래. 위쪽은 네가 써.", "Sure. {You can have} the top one.", "~는 네가 써", ["you can have", "you can take", "you take", "you can use"]],
      ["Deal. What about the milk?", "좋아. 우유는?", "우유는 같이 마시자.", "{Let's share} the milk.", "같이 쓰자", ["let's share", "we can share", "we could share", "share the milk"]]
    ], end: ["Perfect. Whoever finishes it buys the next one.", "완벽해. 다 마신 사람이 다음 거 사기."] },
    { id: "aircon", icon: "❄️", pic: "living kit calm", title: "에어컨 온도 맞추기", role: "a roommate who is always hot", me: "추운 걸 말하고 중간 온도로 맞추기", t: [
      ["Is it just me, or is it hot in here?", "나만 그런가, 여기 덥지 않아?", "정말? 난 사실 얼어 죽겠어.", "Really? {I'm actually freezing}.", "사실 엄청 추워", ["i'm actually freezing", "i'm freezing", "i'm actually cold", "i'm cold", "i'm actually really cold"]],
      ["I can't sleep when it's hot.", "난 더우면 잠을 못 자.", "그럼 중간으로 맞추자.", "Then {let's meet in the middle}.", "중간에서 맞추자", ["meet in the middle", "meet halfway", "compromise"]],
      ["Hmm, that's still warm for me.", "음, 그래도 나한테는 더운데.", "밤에는 선풍기를 켜면 되잖아.", "{You could always} turn on a fan at night.", "언제든 ~하면 되잖아", ["you could always", "you can always", "you could turn on", "you can turn on", "why don't you"]],
      ["True. And it would save money.", "맞아. 돈도 아끼고.", "내 말이 그 말이야. 지난달 요금이 엄청났잖아.", "{That's what I'm saying}. Last month's bill was huge.", "내 말이 그 말이야", ["that's what i'm saying", "that's my point", "exactly", "that's what i mean"]],
      ["Okay, let's try it for a week.", "좋아, 일주일만 해 보자.", "좋아. 안 되면 다시 얘기하자.", "Sounds good. {If it doesn't work}, we'll talk again.", "안 되면", ["if it doesn't work", "if that doesn't work", "we can talk again", "we'll talk again", "talk about it again"]]
    ], end: ["Fair enough. I'll go find the fan.", "그래. 선풍기 찾으러 갈게."] },
    { id: "guest", icon: "🛋️", pic: "living kit happy", title: "친구 불러도 되는지 물어보기", role: "a roommate who has an exam on Saturday", me: "허락을 구하고, 사정을 듣고 날짜 바꾸기", t: [
      ["", "", "금요일에 친구 몇 명 불러도 괜찮아?", "{Is it okay if} I have some friends over on Friday?", "~해도 괜찮아?", ["is it okay if", "is it all right if", "is it alright if", "would it be okay if", "do you mind if", "can i have", "can i invite", "is it cool if"]],
      ["Friday? I have an exam on Saturday morning.", "금요일? 나 토요일 아침에 시험 있어.", "아, 완전히 깜빡했어. 그럼 다음 주로 옮길게.", "Oh, {I totally forgot}. I'll move it to next week.", "완전히 깜빡했어", ["i totally forgot", "i forgot", "completely forgot", "slipped my mind"]],
      ["You don't have to do that.", "그렇게까지 안 해도 돼.", "아니야, 정말 괜찮아. 네 시험이 먼저지.", "No, {I don't mind at all}. Your exam comes first.", "정말 괜찮아", ["don't mind at all", "don't mind", "it's fine", "it's totally fine", "it's really fine", "it's okay"]],
      ["Thanks. That really helps.", "고마워. 정말 도움 돼.", "다음 주에 너도 같이 놀자.", "{You should join us} next week.", "너도 같이 하자", ["join us", "you should come", "hang out with us"]],
      ["I'd love to! What should I bring?", "좋지! 뭐 가져갈까?", "네가 잘 만드는 그 브라우니 어때?", "{How about} your famous brownies?", "~ 어때?", ["how about", "what about", "maybe your", "bring your"]]
    ], end: ["Ha, deal. I'll make a double batch.", "하하, 좋아. 두 배로 만들게."] },
    { id: "plant", icon: "🪴", pic: "living kit calm", title: "집 비우는 동안 화분 부탁하기", role: "a helpful roommate", me: "여행 가는 동안 화분을 돌봐 달라고 자세히 부탁하기", t: [
      ["Are you all packed for your trip?", "여행 짐은 다 쌌어?", "거의. 부탁 하나 해도 될까?", "Almost. {Could you do me a favor}?", "부탁 하나 들어줄래?", ["do me a favor", "ask you a favor", "ask a favor", "ask you for a favor"]],
      ["Sure, what is it?", "그럼, 뭔데?", "나 없는 동안 화분에 물 좀 줄래?", "Could you water my plants {while I'm away}?", "나 없는 동안", ["while i'm away", "while i'm gone", "when i'm away", "when i'm gone"]],
      ["No problem. Every day?", "문제없지. 매일?", "아니, 이틀에 한 번이면 돼.", "No, {every other day} is enough.", "이틀에 한 번", ["every other day", "every two days"]],
      ["Got it. What about the big one by the window?", "알겠어. 창가에 있는 큰 건?", "그건 물을 너무 많이 주지 않게 조심해.", "{Be careful not to} water it too much.", "~하지 않게 조심해", ["be careful not to", "don't water it too much", "try not to", "make sure not to", "make sure you don't"]],
      ["Okay. I'll send you pictures.", "알았어. 사진 보내 줄게.", "네가 최고야! 선물 사 올게.", "{You're the best}! I'll bring you something.", "네가 최고야", ["you're the best", "you're awesome", "i owe you one"]]
    ], end: ["Have a great trip! Your plants are safe with me.", "여행 잘 다녀와! 화분은 나한테 맡겨."] },
    { id: "party", icon: "🎂", pic: "kitchen kit happy", title: "친구 깜짝 파티 꾸미기", role: "a roommate helping plan a surprise party for your friend Mina", me: "친구 몰래 생일 파티를 나눠 준비하기", t: [
      ["", "", "있잖아, 미나 생일이 다가오고 있어.", "Guess what? Mina's birthday {is coming up}.", "다가오고 있어", ["coming up", "is coming soon", "is next week"]],
      ["Right! Should we throw a party?", "맞다! 파티 열어 줄까?", "응, 근데 비밀로 하자.", "Yes, but {let's keep it a secret}.", "비밀로 하자", ["keep it a secret", "keep it secret", "make it a surprise", "a secret"]],
      ["A surprise party! I love it. Who's getting the cake?", "깜짝 파티! 너무 좋다. 케이크는 누가 사?", "케이크는 내가 맡을게.", "{I'll take care of} the cake.", "~는 내가 맡을게", ["take care of", "i'll handle", "i'll get the cake", "i'll buy the cake", "i'll get it", "leave the cake to me"]],
      ["Then I'll decorate. How do we get her here?", "그럼 난 꾸밀게. 미나를 어떻게 데려오지?", "그냥 저녁 먹으러 오라고 하면 돼.", "{We can just} invite her for dinner.", "그냥 ~하면 돼", ["we can just", "we could just", "just invite her", "just ask her", "just tell her"]],
      ["Smart. What if she finds out?", "똑똑한데. 들키면 어쩌지?", "걱정 마. 내가 알아서 할게.", "Don't worry. {I've got it covered}.", "내가 알아서 할게", ["got it covered", "i've got this", "i got this", "i'll handle it", "i'll take care of it", "leave it to me"]]
    ], end: ["Okay. I can't wait to see her face!", "좋아. 미나 표정 빨리 보고 싶다!"] }
  ],

  /* 에피소드를 이어 주는 이야기. lead는 그 화를 시작할 때 보여 주는 한 줄 */
  stories: [
    { id: "trip", theme: "여행", icon: "🧳", title: "꼬여도 괜찮은 여행", sub: "비행기를 놓치고 시작된 닷새", eps: [
      ["flight", "첫 비행기가 늦게 도착했어요. 환승 창구로 뛰어갑니다."],
      ["taxi", "하루 늦게 도착한 도시. 공항 앞에서 택시를 잡았어요."],
      ["hotel", "이제 쉬기만 하면 되는데, 호텔에 내 예약이 없다고 하네요."],
      ["restaurant", "한숨 자고 나온 저녁, 주문한 것과 다른 접시가 나왔어요."],
      ["lost", "마지막 날, 기차에서 내리고 보니 등이 허전합니다."]
    ] },
    { id: "town", theme: "일상", icon: "🌱", title: "낯선 동네가 우리 동네로", sub: "이사 첫 주부터 단골 미용실까지", eps: [
      ["repair", "이사 온 지 이틀째, 주방 바닥이 흥건해요."],
      ["parcel", "현관 앞에 모르는 이름이 적힌 상자가 놓여 있어요."],
      ["neighbor", "옆집과는 친해졌는데, 이번엔 밤마다 천장이 쿵쿵거립니다."],
      ["plans", "정신없는 한 주가 끝나고, 공원에서 친구를 만났어요."],
      ["gym", "이사 전에 끊어 둔 헬스장, 도무지 갈 틈이 없어요."],
      ["haircut", "결혼식을 앞두고 동네 미용실 문을 처음 열었어요."]
    ] },
    { id: "launch", theme: "업무", icon: "🚀", title: "출시까지 남은 4주", sub: "말 한마디로 팀을 움직이는 법", eps: [
      ["smalltalk", "휴가를 마치고 돌아온 월요일 아침, 복도에서 동료를 만났어요."],
      ["disagree", "회의에 들어가자마자 이번 주에 출시하자는 말이 나왔어요."],
      ["clarify", "출시가 한 주 미뤄진 대신, 급한 지시가 전화로 쏟아집니다."],
      ["decline", "내 일도 벅찬데 옆 팀에서 부탁이 들어왔어요."],
      ["deadline", "결국 고객에게 보낼 보고서가 늦어지고 말았어요."],
      ["feedback", "드디어 마지막 발표. 끝나고 후배가 조심스럽게 물어봅니다."]
    ] },
    { id: "island", theme: "여행", icon: "🏝️", title: "섬에서 보낸 일주일", sub: "계획에 없던 일이 더 재밌는 휴가", eps: [
      ["rental", "섬에 내리자마자 들른 렌터카 창구, 직원이 난처한 표정을 지어요."],
      ["tour", "내일 배를 타기로 했는데 하늘이 심상치 않아요."],
      ["photo", "바람이 센 등대 언덕. 둘이 같이 나온 사진이 한 장도 없네요."],
      ["pharmacy", "어제 바다에서 너무 오래 놀았나 봐요. 어깨가 화끈거립니다."],
      ["market", "떠나기 전날, 시장에서 마음에 드는 그릇을 발견했어요."]
    ] },
    { id: "room", theme: "일상", icon: "🏠", title: "룸메이트와 잘 사는 법", sub: "작은 일로 싸우지 않는 대화", eps: [
      ["fridge", "아침에 먹으려던 요거트가 사라졌어요."],
      ["aircon", "화해 기념 영화를 보는데, 거실이 냉장고처럼 추워요."],
      ["guest", "이제 꽤 친해졌어요. 금요일에 친구들을 부르고 싶은데요."],
      ["plant", "며칠 집을 비우게 됐어요. 창가의 화분들이 걱정입니다."],
      ["party", "여행에서 돌아오니 곧 친구 생일이에요."]
    ] },
    { id: "career", theme: "업무", icon: "🪪", title: "새 회사 첫 달", sub: "면접부터 첫 도움 요청까지", eps: [
      ["interview", "월요일 아침, 오래 기다린 면접 날입니다."],
      ["firstday", "합격! 새 회사에서 맞는 첫날이에요."],
      ["askhelp", "첫 일을 맡았는데, 한 시간째 같은 화면에서 멈춰 있어요."]
    ] }
  ],

  grammar: [
    { id: "g01", title: "현재완료와 과거", rule: "끝난 시점(yesterday, in 2020)이 있으면 과거, 지금까지 이어지거나 경험이면 have + p.p.", ask: "지금까지 해 본 경험 하나를 have + p.p.로 써 보세요.", re: "\\b(have|has|i've|we've|they've|you've|he's|she's)\\b.*\\b(\\w+ed|been|done|seen|gone|made|taken|met|read|had|written|eaten|known|found|heard|lost|won|tried|come|become|given|got|gotten|run|bought|left|kept|learned|learnt|spoken|driven|flown|taught|thought|built)\\b", items: [
      { ko: "저는 이 회사에서 3년째 일하고 있어요.", a: "I have worked|at this company|for three years", x: ["since three years"], alt: ["I've worked at this company for three years", "I have been working at this company for three years", "I've been working at this company for three years"], why: "기간은 for, 시작점은 since. 3년 전에 시작해 지금도 일하므로 현재완료예요." },
      { ko: "어제 그 영화를 봤어요.", a: "I watched|the movie|yesterday", x: ["I have watched"], alt: ["I saw the movie yesterday", "Yesterday I watched the movie", "I watched that movie yesterday", "I saw that movie yesterday"], why: "yesterday처럼 끝난 시점이 있으면 현재완료를 쓸 수 없어요." },
      { ko: "그녀는 아직 답장을 보내지 않았어요.", a: "She|hasn't replied|yet", x: ["already"], alt: ["She has not replied yet", "She hasn't answered yet", "She hasn't sent a reply yet"], why: "'아직 ~ 않았다'는 haven't/hasn't + p.p. + yet." },
      { ko: "런던에 가 본 적 있어요?", a: "Have you|ever been|to London", x: ["gone"], alt: ["Have you been to London", "Have you ever visited London"], why: "다녀온 경험은 have been to. have gone to는 가서 아직 안 온 상태예요." }
    ] },
    { id: "g02", title: "시간 전치사 by / until / for / during", rule: "by는 마감(그때까지 완료), until은 그때까지 계속, for는 길이, during은 무엇을 하는 동안(명사).", ask: "by나 until을 넣어 오늘 할 일을 한 문장으로 써 보세요.", re: "\\b(by|until|till|for|during)\\b", items: [
      { ko: "금요일까지 보고서를 끝내야 해요.", a: "I have to|finish the report|by Friday", x: ["until Friday"], alt: ["I need to finish the report by Friday", "I must finish the report by Friday", "I've got to finish the report by Friday"], why: "끝나는 마감은 by. until은 '그때까지 계속'이라 finish와 맞지 않아요." },
      { ko: "가게는 밤 열 시까지 열어요.", a: "The store|is open|until ten", x: ["by ten"], alt: ["The store is open until ten at night", "The store is open till ten", "The shop is open until ten", "The store is open until ten p.m."], why: "열려 있는 상태가 이어지므로 until." },
      { ko: "회의 동안 전화가 두 번 울렸어요.", a: "My phone|rang twice|during the meeting", x: ["while the meeting"], alt: ["During the meeting my phone rang twice", "The phone rang twice during the meeting"], why: "during + 명사, while + 주어·동사." },
      { ko: "한 시간 동안 기다렸어요.", a: "I waited|for an hour", x: ["during an hour"], alt: ["I waited for one hour", "I've waited for an hour", "We waited for an hour", "I have been waiting for an hour"], why: "시간의 길이는 for." }
    ] },
    { id: "g03", title: "관사 a / the / 없음", rule: "처음 꺼내는 하나는 a, 서로 아는 것은 the, 일반적인 복수나 셀 수 없는 것은 관사 없이.", ask: "a와 the가 모두 들어간 문장을 써 보세요.", re: "\\b(a|an)\\b.*\\bthe\\b|\\bthe\\b.*\\b(a|an)\\b", items: [
      { ko: "새 노트북을 샀는데, 화면이 아주 좋아요.", a: "I bought|a new laptop|and|the screen|is great", w: ["a"], x: ["a screen"], alt: ["I bought a new laptop and the screen is very good", "I bought a new laptop and the screen is really good"], why: "처음 나온 노트북은 a, 그 노트북의 화면은 정해져 있으니 the." },
      { ko: "저는 음악을 들으면서 일해요.", a: "I listen to|music|while I work", x: ["the music"], alt: ["I work while listening to music", "I listen to music while working", "I listen to music when I work"], why: "음악 일반은 관사 없이 music." },
      { ko: "그는 정직한 사람이에요.", a: "He is|an honest|person", x: ["a honest"], alt: ["He's an honest person", "He is an honest man"], why: "honest는 h가 소리 나지 않아 모음으로 시작하므로 an." },
      { ko: "문 좀 닫아 주시겠어요?", a: "Could you|close|the door|please", x: ["a door"], alt: ["Could you close the door", "Would you close the door please", "Can you close the door please", "Could you please close the door"], why: "어느 문인지 서로 알고 있으니 the." }
    ] },
    { id: "g04", title: "셀 수 없는 명사", rule: "information, advice, equipment, feedback, work는 복수형도 a도 없어요. 셀 때는 a piece of.", ask: "advice, feedback, information 중 하나를 넣어 문장을 써 보세요.", re: "\\b(advice|feedback|information|equipment|work|furniture|luggage|news|research|homework|software|traffic)\\b(?!s)", items: [
      { ko: "그녀가 좋은 조언을 몇 가지 해 줬어요.", a: "She gave me|some good|advice", x: ["advices"], alt: ["She gave me good advice", "She gave me a few pieces of good advice"], why: "advice는 셀 수 없어서 advices라고 하지 않아요." },
      { ko: "정보가 더 필요해요.", a: "We need|more|information", x: ["informations"], alt: ["I need more information", "We need some more information"], why: "information도 늘 단수형." },
      { ko: "할 일이 많이 남았어요.", a: "There is|a lot of|work|left", x: ["There are", "works"], alt: ["There's a lot of work left", "There is a lot of work left to do", "There's a lot of work left to do", "I have a lot of work left"], why: "'일'이라는 뜻의 work는 셀 수 없어서 There is." },
      { ko: "피드백 고마워요.", a: "Thank you|for|your feedback", x: ["feedbacks"], alt: ["Thanks for your feedback", "Thank you for the feedback", "Thanks for the feedback"], why: "feedback도 셀 수 없는 명사예요." }
    ] },
    { id: "g05", title: "가정법: 지금과 다른 상상", rule: "If + 과거형, would + 동사원형. 지금 사실이 아닌 일을 상상할 때.", ask: "시간이 더 있다면 하고 싶은 일을 If I had ~로 써 보세요.", re: "\\bif\\b.*\\b(would|could|might|i'd|we'd|he'd|she'd|they'd|you'd)\\b|\\b(would|could|might|i'd|we'd)\\b.*\\bif\\b", items: [
      { ko: "시간이 더 있다면 피아노를 배울 텐데.", a: "If I had|more time|I would learn|the piano", x: ["If I have"], alt: ["If I had more time I'd learn the piano", "I would learn the piano if I had more time", "I'd learn the piano if I had more time", "If I had more time I would learn piano", "If I had more time I would learn to play the piano"], why: "지금 시간이 없으므로 had + would." },
      { ko: "제가 당신이라면 다시 물어볼 거예요.", a: "If I were you|I would|ask again", x: ["I will"], alt: ["If I were you I'd ask again", "I would ask again if I were you", "I'd ask again if I were you"], why: "상상이므로 were, 결과는 would." },
      { ko: "더 싸면 살 텐데요.", a: "I would buy it|if it were|cheaper", x: ["if it will be"], alt: ["I'd buy it if it were cheaper", "I would buy it if it was cheaper", "I'd buy it if it was cheaper", "If it were cheaper I would buy it", "If it were cheaper I'd buy it"], why: "if절에는 will이나 would를 넣지 않아요." },
      { ko: "어디서든 살 수 있다면 어디서 살겠어요?", a: "If you could|live anywhere|where would you|live", x: ["where will you"], alt: ["Where would you live if you could live anywhere"], why: "could도 if절에서 과거형 역할을 해요." }
    ] },
    { id: "g06", title: "가정법: 지나간 일의 후회", rule: "If + had p.p., would have + p.p. 이미 지난 일을 다르게 상상할 때.", ask: "지난주에 다르게 했더라면 좋았을 일을 써 보세요.", re: "\\b(would|could|should|might)(\\s+not|n't)?\\s*('ve|have)\\b", items: [
      { ko: "더 일찍 출발했더라면 기차를 탔을 텐데.", a: "If we had left|earlier|we would have caught|the train", x: ["we would catch"], alt: ["If we had left earlier we would've caught the train", "We would have caught the train if we had left earlier", "If we'd left earlier we would have caught the train", "If we'd left earlier we'd have caught the train"], why: "둘 다 지난 일이라 had left, would have caught." },
      { ko: "먼저 확인했어야 했어요.", a: "I should have|checked|first", x: ["check"], alt: ["I should've checked first", "I should have checked it first", "I should've checked it first"], why: "'~했어야 했는데'는 should have + p.p." },
      { ko: "당신이 아니었으면 저는 포기했을 거예요.", a: "I would have given up|without you", x: ["I would give up"], alt: ["Without you I would have given up", "I would've given up without you", "I'd have given up without you", "If it hadn't been for you I would have given up"], why: "without you 하나로 if절을 대신할 수 있어요." },
      { ko: "그 사실을 알았더라면 말해 줬을 거예요.", a: "If I had known|I would have|told you", x: ["If I knew"], alt: ["If I'd known I would have told you", "If I had known I would've told you", "I would have told you if I had known", "If I had known that I would have told you", "If I had known I'd have told you"], why: "과거에 몰랐으므로 had known." }
    ] },
    { id: "g07", title: "간접의문문", rule: "질문이 문장 안으로 들어가면 주어 + 동사 순서로 돌아와요. do/does/did도 빠져요.", ask: "Do you know ~ 또는 Can you tell me ~로 질문을 만들어 보세요.", re: "\\b(know|tell me|wonder|wondering|remember|idea|ask|explain|understand|sure)\\b.*\\b(what|where|when|why|how|who|which|if|whether)\\b", items: [
      { ko: "역이 어디인지 아세요?", a: "Do you know|where|the station|is", w: ["does"], x: ["is the station"], alt: ["Do you know where the station is located"], why: "where is the station이 안으로 들어가면 where the station is." },
      { ko: "그가 왜 떠났는지 모르겠어요.", a: "I don't know|why|he left", x: ["did he leave"], alt: ["I do not know why he left", "I have no idea why he left", "I'm not sure why he left"], why: "did가 사라지고 동사가 과거형이 돼요." },
      { ko: "이게 얼마인지 알려 주시겠어요?", a: "Could you tell me|how much|this is", w: ["does"], x: ["is this"], alt: ["Can you tell me how much this is", "Could you tell me how much this costs", "Can you tell me how much this costs", "Could you tell me how much it is"], why: "how much is this → how much this is." },
      { ko: "그들이 올지 궁금해요.", a: "I wonder|if|they will come", w: ["that"], x: ["will they come"], alt: ["I wonder if they'll come", "I wonder whether they will come", "I'm wondering if they will come", "I wonder if they are coming", "I wonder if they're coming"], why: "예/아니요 질문은 if나 whether로 이어요." }
    ] },
    { id: "g08", title: "관계대명사로 이어 말하기", rule: "사람은 who, 사물은 which/that. 앞 문장 전체를 받을 때는 , which.", ask: "요즘 만난 사람이나 쓰는 물건을 who/that으로 꾸며 보세요.", re: "\\b(who|which|that|whose|where)\\b", items: [
      { ko: "저를 도와준 사람은 이웃이었어요.", a: "The person|who helped me|was|my neighbor", x: ["which helped me"], alt: ["The person that helped me was my neighbor", "The person who helped me was a neighbor", "The person who helped me was my neighbour"], why: "사람을 꾸미므로 who 또는 that." },
      { ko: "이건 제가 찾던 책이에요.", a: "This is|the book|I was looking|for", x: ["for it"], alt: ["This is the book that I was looking for", "This is the book I've been looking for", "This is the book that I've been looking for", "This is the book which I was looking for"], why: "the book이 이미 목적어라서 뒤에 it을 또 쓰지 않아요." },
      { ko: "비행기가 취소됐는데, 그래서 모든 게 바뀌었어요.", a: "The flight was canceled|which|changed everything", x: ["that"], alt: ["The flight was cancelled which changed everything"], why: "앞 문장 전체를 받을 때는 쉼표 + which. that은 안 돼요." },
      { ko: "아버지가 의사인 친구가 있어요.", a: "I have a friend|whose father|is a doctor", x: ["who father"], alt: ["I have a friend whose dad is a doctor", "I've got a friend whose father is a doctor"], why: "'그의'라는 뜻이 필요하니 whose." }
    ] },
    { id: "g09", title: "to부정사와 동명사", rule: "enjoy, finish, avoid, mind, suggest 뒤는 -ing / want, decide, plan, agree 뒤는 to + 동사.", ask: "avoid, decide, plan 중 하나로 문장을 써 보세요.", re: "\\b(enjoy|finish|avoid|mind|suggest|keep|consider|stop|quit|practice)\\w*\\s+(\\w+\\s+)?\\w+ing\\b|\\b(want|decide|plan|agree|hope|promise|refuse|learn|need|try|manage)\\w*\\s+(not\\s+)?to\\s+\\w+", items: [
      { ko: "그 길은 피해서 운전하는 게 좋아요.", a: "You should avoid|driving|on that road", x: ["to drive"], alt: ["You should avoid driving down that road", "You should avoid driving that road", "You had better avoid driving on that road"], why: "avoid 뒤는 -ing." },
      { ko: "우리는 기다리기로 했어요.", a: "We decided|to wait", x: ["waiting"], alt: ["We've decided to wait", "We have decided to wait"], why: "decide 뒤는 to + 동사." },
      { ko: "창문을 여는 게 괜찮을까요?", a: "Would you mind|opening|the window", x: ["to open"], alt: ["Do you mind opening the window", "Would you mind if I opened the window", "Do you mind if I open the window", "Would you mind me opening the window"], why: "mind 뒤는 -ing." },
      { ko: "문 잠그는 걸 잊지 마세요.", a: "Don't forget|to lock|the door", x: ["locking"], alt: ["Do not forget to lock the door", "Remember to lock the door"], why: "앞으로 할 일은 forget to. forget -ing는 이미 한 일을 잊는 것." }
    ] },
    { id: "g10", title: "used to / be used to", rule: "used to + 동사원형은 '예전에는 ~했다', be/get used to + 명사/-ing는 '~에 익숙하다'.", ask: "예전에는 했지만 지금은 안 하는 일을 used to로 써 보세요.", re: "\\b(used to|use to)\\b", items: [
      { ko: "예전에는 매일 커피를 마셨어요.", a: "I used to|drink|coffee every day", x: ["drinking"], alt: ["I used to have coffee every day", "I used to drink coffee everyday"], why: "used to + 동사원형. 지금은 아니라는 뜻까지 담겨요." },
      { ko: "저는 일찍 일어나는 데 익숙해요.", a: "I'm used to|getting up|early", x: ["get up"], alt: ["I am used to getting up early", "I'm used to waking up early", "I am used to waking up early"], why: "be used to의 to는 전치사라 뒤에 -ing." },
      { ko: "추운 날씨에 점점 익숙해지고 있어요.", a: "I'm getting used to|the cold weather", x: ["I used to"], alt: ["I am getting used to the cold weather", "I'm getting used to cold weather", "I'm getting used to the cold"], why: "익숙해지는 과정은 get used to." },
      { ko: "그는 예전에 담배를 피웠나요?", a: "Did he|use to|smoke", x: ["used to"], alt: ["Did he used to smoke"], why: "did가 과거를 나타내니 use to로 쓰는 게 표준이에요." }
    ] },
    { id: "g11", title: "시키다: make / have / let / get", rule: "make·have·let + 사람 + 동사원형, get + 사람 + to 동사. 맡겨서 한 일은 have + 물건 + p.p.", ask: "누군가에게 맡긴 일을 have + 물건 + p.p.로 써 보세요.", re: "\\b(make|makes|made|have|had|has|let|lets|get|got|gets)\\b\\s+\\w+", items: [
      { ko: "그 영화는 저를 울게 했어요.", a: "The movie|made me|cry", x: ["to cry"], alt: ["That movie made me cry", "The film made me cry"], why: "make + 사람 + 동사원형." },
      { ko: "머리를 잘랐어요. (미용실에서)", a: "I had|my hair|cut", x: ["to cut"], alt: ["I got my hair cut", "I got a haircut", "I had a haircut"], why: "남이 해 준 일은 have/get + 물건 + p.p. I cut my hair는 직접 자른 것." },
      { ko: "동생에게 짐 드는 걸 도와 달라고 했어요.", a: "I got my brother|to help me|with the bags", w: ["helped"], x: ["help me"], alt: ["I asked my brother to help me with the bags", "I had my brother help me with the bags", "I got my brother to help me with my bags", "I asked my brother to help me carry the bags"], why: "get은 뒤에 to가 필요해요." },
      { ko: "제가 설명할게요.", a: "Let me|explain", x: ["to explain"], alt: ["Let me explain it", "Let me explain that", "Let me explain this"], why: "let + 사람 + 동사원형." }
    ] },
    { id: "g12", title: "비교급과 배수", rule: "-er/more ~ than, as ~ as, twice as ~ as. 비교급 강조는 very가 아니라 much/far.", ask: "두 가지를 much + 비교급으로 비교해 보세요.", re: "\\b(than|as\\s+\\w+\\s+as|as\\s+\\w+\\s+\\w+\\s+as)\\b", items: [
      { ko: "새 버전이 훨씬 빨라요.", a: "The new version|is much|faster", x: ["very"], alt: ["The new version is a lot faster", "The new version is far faster", "The new version is way faster"], why: "비교급 앞에는 very가 아니라 much, a lot, far." },
      { ko: "이 방은 저 방보다 두 배 커요.", a: "This room is|twice as big|as|that one", x: ["twice bigger"], alt: ["This room is twice as large as that one", "This room is twice as big as that room", "This room is twice the size of that one"], why: "배수는 twice as ~ as." },
      { ko: "생각보다 어렵지 않았어요.", a: "It wasn't|as hard as|I thought", x: ["than"], alt: ["It was not as hard as I thought", "It wasn't as difficult as I thought", "It was easier than I thought", "It wasn't as hard as I expected"], why: "'~만큼 ~하지 않다'는 not as ~ as." },
      { ko: "많이 연습할수록 더 쉬워져요.", a: "The more|you practice|the easier|it gets", w: ["easy"], x: ["easier"], alt: ["The more you practice the easier it becomes", "The more you practise the easier it gets"], why: "The + 비교급, the + 비교급." }
    ] },
    { id: "g13", title: "수동태로 초점 바꾸기", rule: "누가 했는지 모르거나 중요하지 않으면 be + p.p. 진행 중이면 is being p.p.", ask: "지금 진행 중인 일을 is being + p.p.로 써 보세요.", re: "\\b(am|is|are|was|were|be|been|being|get|got)\\b(\\s+\\w+)?\\s+(\\w+ed|made|done|built|written|sent|held|given|taken|sold|stolen|broken|seen|found|paid|told|known|kept|held|put|set|cut|chosen)\\b", items: [
      { ko: "회의가 다음 주로 미뤄졌어요.", a: "The meeting|was postponed|until next week", w: ["postpone"], x: ["postponed"], alt: ["The meeting has been postponed until next week", "The meeting was pushed back to next week", "The meeting was postponed to next week", "The meeting has been pushed back to next week"], why: "회의는 스스로 미루지 못하니 was postponed." },
      { ko: "도로가 지금 수리 중이에요.", a: "The road|is being|repaired", x: ["is repairing"], alt: ["The road is being fixed", "The road is being repaired now", "The road is being repaired right now", "The road is under repair"], why: "지금 진행 중인 수동태는 is being + p.p." },
      { ko: "이 건물은 1920년에 지어졌어요.", a: "This building|was built|in 1920", x: ["is built"], alt: [], why: "끝난 과거 시점이 있으니 was built." },
      { ko: "아직 결정된 건 없어요.", a: "Nothing|has been decided|yet", w: ["decide"], x: ["has decided"], alt: ["Nothing's been decided yet", "Nothing has been decided so far", "Nothing is decided yet", "Nothing has been determined yet"], why: "지금까지의 상태라 has been + p.p." }
    ] },
    { id: "g14", title: "전환어로 끊어 말하기", rule: "and, but, so로 잇지 말고 문장을 끊은 뒤 However, As a result, For example로 시작하기.", ask: "두 문장을 쓰고 두 번째를 However나 As a result로 시작해 보세요.", re: "[.!?;]\\s*(however|as a result|for example|for instance|in addition|that said|on the other hand|therefore|instead|meanwhile)\\b", items: [
      { ko: "계획은 좋았어요. 하지만 시간이 부족했어요.", a: "The plan was good.|However,|we didn't have|enough time", x: ["Although,"], alt: ["The plan was good. However, we did not have enough time", "The plan was good. However, we ran out of time", "The plan was good. However, we were short on time", "The plan was good. However, there wasn't enough time"], why: "However는 새 문장을 열고 쉼표를 붙여요. Although는 접속사라 쉼표로 끊을 수 없어요." },
      { ko: "눈이 많이 왔어요. 그 결과 학교가 문을 닫았어요.", a: "It snowed heavily.|As a result,|the schools|were closed", x: ["Because of,"], alt: ["It snowed a lot. As a result, the schools were closed", "It snowed heavily. As a result, schools were closed", "It snowed heavily. As a result, the school was closed", "It snowed a lot. As a result, the school was closed", "It snowed a lot. As a result, schools were closed", "It snowed heavily. As a result, the schools closed"], why: "결과를 말할 때 so 대신 As a result." },
      { ko: "저는 단것을 줄이고 있어요. 예를 들어 음료수를 안 마셔요.", a: "I'm cutting back on sugar.|For example,|I don't drink|soda", x: ["Such as,"], alt: ["I'm cutting back on sugar. For example, I do not drink soda", "I am cutting back on sugar. For example, I don't drink soda", "I'm cutting back on sweets. For example, I don't drink soda", "I'm cutting down on sugar. For example, I don't drink soda"], why: "For example은 문장 앞, such as는 명사 앞에 써요." },
      { ko: "비싸긴 해요. 그래도 살 만한 가치가 있어요.", a: "It's expensive.|That said,|it's worth|buying", x: ["to buy"], alt: ["It is expensive. That said, it's worth buying", "It's expensive. That said, it's worth it", "It's expensive. That said, it is worth buying"], why: "That said는 '그렇긴 해도'. be worth + -ing." }
    ] },
    { id: "g15", title: "바람과 선호: wish / would rather / prefer", rule: "wish + 과거형은 지금과 다른 바람, would rather + 동사원형, prefer A to B.", ask: "지금과 달랐으면 하는 일을 I wish I ~로 써 보세요.", re: "\\bwish\\b|\\brather\\b|\\bprefer\\w*\\b", items: [
      { ko: "영어를 더 유창하게 하면 좋을 텐데.", a: "I wish|I spoke|English more fluently", x: ["I speak"], alt: ["I wish I could speak English more fluently", "I wish I spoke more fluent English", "I wish my English were more fluent", "I wish my English was more fluent"], why: "wish 뒤는 한 단계 과거로." },
      { ko: "오늘은 그냥 집에 있을래요.", a: "I'd rather|stay home|today", x: ["staying home"], alt: ["I would rather stay home today", "I'd rather just stay home today", "I'd rather stay at home today", "Today I'd rather stay home"], why: "would rather + 동사원형." },
      { ko: "저는 커피보다 차를 좋아해요.", a: "I prefer|tea|to coffee", x: ["than coffee"], alt: ["I like tea better than coffee", "I like tea more than coffee", "I prefer tea over coffee"], why: "prefer는 than이 아니라 to." },
      { ko: "당신도 여기 있으면 좋을 텐데요.", a: "I wish|you were|here", x: ["you are"], alt: ["I wish you were here too"], why: "지금 없으니까 were." }
    ] },
    { id: "g16", title: "강조해서 말하기", rule: "What I like is ~, It was ~ that ~, do/did + 동사로 힘을 줄 수 있어요.", ask: "What I need / What I like is ~로 문장을 써 보세요.", re: "^\\s*what\\b.*\\b(is|was|are)\\b|^\\s*it\\s*('s|is|was)\\b.*\\b(that|who)\\b|\\b(do|does|did)\\s+(like|want|think|know|need|call|try|feel|love|understand|remember|have)\\b", items: [
      { ko: "제가 필요한 건 잠이에요.", a: "What I need|is|sleep", x: ["That I need"], alt: ["What I need is some sleep", "What I need is to sleep"], why: "What = the thing that. 핵심을 뒤로 보내 강조해요." },
      { ko: "문제를 찾아낸 건 바로 그녀였어요.", a: "It was her|who|found the problem", x: ["which"], alt: ["It was her that found the problem", "It was she who found the problem", "She was the one who found the problem"], why: "It was ~ who/that으로 사람을 강조해요." },
      { ko: "전화했어요, 정말로요.", a: "I did|call you", x: ["called you"], alt: ["I did call", "I really did call you", "I did call you really"], why: "did로 강조하면 동사는 원형으로 돌아와요." },
      { ko: "제가 좋아하는 점은 사람들이 친절하다는 거예요.", a: "What I like|is that|people are kind", w: ["it"], x: ["is what"], alt: ["What I like is that the people are kind", "What I like is that people are friendly", "What I like is that the people are friendly", "What I like about it is that people are kind"], why: "내용이 문장이면 is that + 문장." }
    ] }
  ]
};
