/* 🎯 약점 훈련 문제 은행 — 링글 1:1 수업(2026.09~2026.12, 실제 진행 27회)에서 받은
   튜터·AI 교정 문장을 훈련용으로 다듬은 것입니다. 실명·회사명·개인 일정은 넣지 않았고,
   문장은 누구에게나 있는 일반적인 상황(회사·여행·운동·집)으로 바꿨습니다.

   fixes  : 실수 교정 — 틀린 문장(실제 발화)을 바른 문장으로 고치기
   chunks : 직역체 → 원어민 표현(콜로케이션)
   splits : and/but/so로 길게 이어진 문장을 끊고 전환어 넣기
   topics : 1분 스피킹 주제 + 2문장 구조 가이드 */
window.WEAK = {
  fixes: [
    {
      "id": "f01",
      "tag": "동사 형태",
      "wrong": "I have been make healthcare AI.",
      "ko": "나는 헬스케어 AI를 계속 만들어 오고 있다.",
      "answers": [
        "I have been developing healthcare AI.",
        "I've been developing healthcare AI.",
        "I have been making healthcare AI."
      ],
      "point": "현재완료 진행은 have been + -ing. '제품·기술을 만들다'는 make보다 develop을 씁니다.",
      "hint": "have been 뒤에 올 동사 모양은? '개발하다'는 make가 아니라 develop.",
      "src": "10.21 AI 분석"
    },
    {
      "id": "f02",
      "tag": "비교급",
      "wrong": "The things may be slow than current developed AI.",
      "ko": "그것들은 지금 개발된 AI보다 느릴 수 있다.",
      "answers": [
        "The things may be slower than currently developed AI.",
        "Those things may be slower than currently developed AI.",
        "They may be slower than currently developed AI."
      ],
      "point": "형용사 비교에서는 than 앞에 비교급을 씁니다(slow → slower). developed를 꾸미는 부사는 currently.",
      "hint": "than 바로 앞 형용사에 -er, '현재 개발된'의 current는 부사형으로.",
      "src": "10.21 AI 분석"
    },
    {
      "id": "f03",
      "tag": "형용사",
      "wrong": "I have homesick when I travel alone.",
      "ko": "혼자 여행하면 향수병이 난다(마음이 허전해진다).",
      "answers": [
        "I feel homesick when I travel alone.",
        "I get homesick when I travel alone.",
        "I am homesick when I travel alone."
      ],
      "point": "homesick은 형용사입니다. have로 받지 않고 feel / get / be를 씁니다.",
      "hint": "형용사 앞에 오는 동사 — feel, get, be 중 하나.",
      "src": "10.02 튜터 교정"
    },
    {
      "id": "f04",
      "tag": "명사 수일치",
      "wrong": "I want to improve my English skill and my speaking skill.",
      "ko": "영어 실력과 말하기 실력을 늘리고 싶다.",
      "answers": [
        "I want to improve my English skills and my speaking skills.",
        "I want to improve my English skills and speaking skills."
      ],
      "point": "실력을 여러 영역으로 말하면 skills(복수)가 자연스럽습니다. 셀 수 있는 명사는 단수·복수를 정해 두면 문장이 흔들리지 않습니다.",
      "hint": "skill 두 곳 모두 — 실력이 한 덩어리가 아니죠.",
      "src": "12.11 AI 분석"
    },
    {
      "id": "f05",
      "tag": "부사",
      "wrong": "I just read very fastly.",
      "ko": "나는 그냥 아주 빨리 읽는다.",
      "answers": [
        "I just read very fast.",
        "I just read really fast."
      ],
      "point": "fastly는 없는 단어입니다. 부사 fast는 형태가 형용사와 같습니다.",
      "hint": "-ly를 붙이면 안 되는 부사도 있어요.",
      "src": "12.11 AI 분석"
    },
    {
      "id": "f06",
      "tag": "동사 패턴",
      "wrong": "I ask my wife for buying a robot vacuum cleaner.",
      "ko": "아내에게 로봇청소기를 사 달라고 부탁했다.",
      "answers": [
        "I asked my wife to buy a robot vacuum cleaner.",
        "I asked my wife to buy me a robot vacuum cleaner.",
        "I asked my wife to buy a robotic vacuum cleaner."
      ],
      "point": "ask + 사람 + to부정사. 지난 일이므로 asked(과거).",
      "hint": "ask 다음에 사람, 그다음은 for -ing가 아니라 to + 동사원형.",
      "src": "12.11 튜터 교정"
    },
    {
      "id": "f07",
      "tag": "접속사",
      "wrong": "We moved to this city four years ago since we got married.",
      "ko": "결혼했을 때 이 도시로 이사 왔다.",
      "answers": [
        "We moved to this city four years ago when we got married.",
        "We moved to this city when we got married four years ago."
      ],
      "point": "since는 '~한 뒤 지금까지'라 ago와 같이 쓰면 어색합니다. 그때라는 한 시점은 when.",
      "hint": "과거의 한 점을 가리키는 접속사로 바꿔 보세요.",
      "src": "11.20 튜터 교정"
    },
    {
      "id": "f08",
      "tag": "과거 습관",
      "wrong": "I don't use to like exercise.",
      "ko": "예전에는 운동을 좋아하지 않았다.",
      "answers": [
        "I never used to like exercise.",
        "I didn't use to like exercise.",
        "I never used to like exercising."
      ],
      "point": "used to의 부정은 didn't use to / never used to. don't use to는 쓰지 않습니다.",
      "hint": "부정문이니 didn't + use to, 또는 never used to.",
      "src": "10.26 튜터 교정"
    },
    {
      "id": "f09",
      "tag": "감정동사",
      "wrong": "When I told them, they surprised a lot.",
      "ko": "그들에게 말했더니 많이 놀랐다.",
      "answers": [
        "When I told them, they were surprised.",
        "When I told them, they were very surprised.",
        "When I told them, they were really surprised."
      ],
      "point": "surprise는 타동사 — 놀란 사람을 주어로 쓰면 be surprised(수동). '많이'는 very/really.",
      "hint": "be 동사를 넣고, a lot 대신 very.",
      "src": "10.26 튜터 교정"
    },
    {
      "id": "f10",
      "tag": "시간 표현",
      "wrong": "Two days before, I had to attend my cousin's wedding.",
      "ko": "이틀 전에 사촌 결혼식에 가야 했다.",
      "answers": [
        "Two days ago, I had to attend my cousin's wedding.",
        "I had to attend my cousin's wedding two days ago."
      ],
      "point": "지금을 기준으로 한 과거는 ago. before는 다른 과거 시점을 기준으로 할 때 씁니다.",
      "hint": "지금부터 이틀 전 — before가 아니라 ago.",
      "src": "10.26 튜터 교정"
    },
    {
      "id": "f11",
      "tag": "수일치",
      "wrong": "The pros is that we work faster, but some cons is we hire less people.",
      "ko": "장점은 일이 빨라진다는 것이고, 단점은 사람을 덜 뽑는다는 것이다.",
      "answers": [
        "The pros are that we work faster, but the cons are that we hire fewer people.",
        "The pros are that we work faster, but a con is that we hire fewer people."
      ],
      "point": "pros/cons는 복수 취급(are). '사람이 더 적다'는 fewer people — less는 셀 수 없는 명사에.",
      "hint": "동사 두 개(is → ?)와 people 앞의 형용사(fewer/less).",
      "src": "11.02 튜터 교정"
    },
    {
      "id": "f12",
      "tag": "시제",
      "wrong": "Our previous project we make general AI.",
      "ko": "지난 프로젝트에서는 범용 AI를 만들었다.",
      "answers": [
        "In our previous project, we made general AI.",
        "Our previous project involved general AI.",
        "For our previous project, we made general AI."
      ],
      "point": "끝난 과거 프로젝트는 과거시제(made / involved). 문장 앞에 놓는 상황 표현은 In / For + 명사구로 받습니다.",
      "hint": "make의 과거형 + 문장 앞에 전치사.",
      "src": "11.02 튜터 교정"
    },
    {
      "id": "f13",
      "tag": "동명사",
      "wrong": "I don't like post anything about my private life.",
      "ko": "내 사생활을 올리는 건 좋아하지 않는다.",
      "answers": [
        "I don't like posting anything about my private life.",
        "I don't like to post anything about my private life."
      ],
      "point": "like는 동명사(-ing)를 주로 받습니다. like + posting.",
      "hint": "post를 -ing 모양으로.",
      "src": "10.26 튜터 교정"
    },
    {
      "id": "f14",
      "tag": "전치사·관사",
      "wrong": "I have been preparing some performance because I joined in acting club in my company.",
      "ko": "회사 연극 동아리에 들어가서 공연을 준비해 왔다.",
      "answers": [
        "I have been preparing for a performance because I joined an acting club at my company.",
        "I've been preparing for a performance because I joined an acting club at my company."
      ],
      "point": "prepare for + 행사, 동아리 가입은 join an acting club(활동 참여는 join in). 동아리 앞에는 관사 a/an이 필요합니다.",
      "hint": "prepare 뒤 전치사, join 뒤 전치사, acting club 앞 관사.",
      "src": "12.15 AI 분석"
    },
    {
      "id": "f15",
      "tag": "어휘",
      "wrong": "I already remembered all the lines of me.",
      "ko": "내 대사는 이미 다 외웠다.",
      "answers": [
        "I already memorized all my lines.",
        "I've already memorized all my lines.",
        "I already memorized all of my lines."
      ],
      "point": "'대사를 외우다'는 memorize. remember는 '기억하다'. '내 대사'는 my lines.",
      "hint": "외우다(memorize)와 기억하다(remember)를 구별하고, '내'는 소유격으로.",
      "src": "12.15 AI 분석"
    },
    {
      "id": "f16",
      "tag": "비교급 강조",
      "wrong": "The mile or a kilometer was really long, really longer than usual.",
      "ko": "1마일이나 1킬로미터가 평소보다 훨씬 길게 느껴졌다.",
      "answers": [
        "The mile or a kilometer felt really long, much longer than usual.",
        "The mile or a kilometer felt really long, far longer than usual.",
        "The mile or a kilometer felt really long, a lot longer than usual."
      ],
      "point": "비교급 강조는 much / far / a lot. really longer ✗. '느껴졌다'는 felt.",
      "hint": "비교급 앞에 오는 강조어와, was 대신 '느껴졌다' 동사.",
      "src": "12.15 AI 분석"
    },
    {
      "id": "f17",
      "tag": "관사",
      "wrong": "I usually run marathon for fun, and last year I attended to Chicago marathon.",
      "ko": "나는 재미로 마라톤을 하고, 작년에는 시카고 마라톤에 나갔다.",
      "answers": [
        "I usually run marathons for fun, and last year I ran the Chicago Marathon.",
        "I usually run marathons for fun, and last year I participated in the Chicago Marathon."
      ],
      "point": "일반적인 마라톤은 복수(marathons), 특정 대회는 the. attend는 타동사라 to를 쓰지 않습니다.",
      "hint": "marathon 두 곳의 관사/복수, attend 뒤 전치사.",
      "src": "11.20 튜터 교정"
    },
    {
      "id": "f18",
      "tag": "한정사",
      "wrong": "When I was in 30s, I sometimes selected to quit.",
      "ko": "30대였을 때 나는 가끔 그만두곤 했다.",
      "answers": [
        "When I was in my 30s, I sometimes chose to quit.",
        "When I was in my 30s, I sometimes chose to give up."
      ],
      "point": "나이대는 in my 30s(소유격). '고르다·결심하다'의 과거는 chose.",
      "hint": "30s 앞에 소유격, select의 자연스러운 동사는 choose.",
      "src": "12.15 AI 분석"
    },
    {
      "id": "f19",
      "tag": "동사 패턴",
      "wrong": "I said my wife that I will be late.",
      "ko": "아내에게 늦는다고 말했다.",
      "answers": [
        "I told my wife that I would be late.",
        "I told my wife I would be late."
      ],
      "point": "say는 사람을 목적어로 바로 받지 못합니다 → tell + 사람 + that. 간접화법에서는 보통 시제를 한 단계 뒤로(would).",
      "hint": "say 대신 tell, will 대신 과거형 조동사.",
      "src": "09.18 튜터 교정"
    },
    {
      "id": "f20",
      "tag": "수일치",
      "wrong": "That is the big, one of the biggest, running event in South Korea.",
      "ko": "그건 한국에서 가장 큰 러닝 대회 중 하나다.",
      "answers": [
        "That is one of the biggest running events in South Korea.",
        "It is one of the biggest running events in South Korea."
      ],
      "point": "one of the + 최상급 + 복수명사(events).",
      "hint": "one of the biggest 뒤 명사를 복수로.",
      "src": "12.15 AI 분석"
    },
    {
      "id": "f21",
      "tag": "혼동 어휘",
      "wrong": "I was tempted to forgive, but I kept going.",
      "ko": "포기하고 싶은 순간이 있었지만 계속 해냈다.",
      "answers": [
        "I was tempted to give up, but I kept going."
      ],
      "point": "forgive는 '용서하다', 포기하다는 give up입니다. '포기하고 싶었다'는 I was tempted to give up.",
      "hint": "forgive(용서하다) 대신 '포기하다' 구동사로.",
      "src": "통화 복습 03"
    },
    {
      "id": "f22",
      "tag": "어휘 선택",
      "wrong": "The app made booking tickets much more comfortable.",
      "ko": "그 앱 덕분에 표 예매가 훨씬 편리해졌다.",
      "answers": [
        "The app made booking tickets much more convenient."
      ],
      "point": "comfortable은 몸이나 마음이 편안함, 절차나 기능이 '편리하다'는 convenient입니다.",
      "hint": "편안함(comfortable)이 아니라 편리함(c_________).",
      "src": "통화 복습 03"
    }
  ],

  chunks: [
    {
      "id": "c01",
      "wrong": "work on remote",
      "ko": "재택으로 일하다",
      "answers": ["work remotely", "work from home"],
      "point": "remote는 형용사 — 동사를 꾸미면 remotely. 집에서 일한다는 뜻을 분명히 하려면 work from home.",
      "hint": "work + 부사(-ly) 또는 집에서 일하다(from home).",
      "src": "09.17 튜터 교정"
    },
    {
      "id": "c02",
      "wrong": "don't stand with unexpected things",
      "ko": "예상치 못한 일에 대처하다",
      "answers": ["deal with unexpected situations", "deal with unexpected things"],
      "point": "'대처하다'는 deal with. stand는 '서다·견디다'라 뜻이 어긋납니다.",
      "hint": "d___ w___ + unexpected situations",
      "src": "09.17 튜터 교정"
    },
    {
      "id": "c03",
      "wrong": "do regular exercise",
      "ko": "규칙적으로 운동하다",
      "answers": ["exercise regularly", "work out regularly"],
      "point": "문법은 맞아도 'do + 형용사 + 명사' 어순이 한국어식입니다. '규칙적으로'는 부사 regularly로 뒤에 붙입니다.",
      "hint": "동사(exercise / work out) + 부사(-ly).",
      "src": "09.17 튜터 교정"
    },
    {
      "id": "c04",
      "wrong": "enjoy the time with my wife",
      "ko": "아내와 좋은 시간을 보내다",
      "answers": ["spend quality time with my wife", "have a good time with my wife"],
      "point": "문장은 맞지만 어색합니다. 원어민이 즐겨 쓰는 덩어리는 spend quality time with + 사람.",
      "hint": "s____ q______ time with my wife",
      "src": "10.23 튜터 교정"
    },
    {
      "id": "c05",
      "wrong": "my body condition has changed",
      "ko": "몸이 예전 같지 않다",
      "answers": ["my body doesn't feel the way it used to", "my body doesn't feel the same as it used to"],
      "point": "condition을 몸 상태로 쓰면 어색합니다. '예전 같지 않다'는 doesn't feel the way it used to.",
      "hint": "my body + doesn't f___ the w__ it u___ to",
      "src": "09.22 튜터 교정"
    },
    {
      "id": "c06",
      "wrong": "nothing is too late",
      "ko": "늦은 때는 없다",
      "answers": ["it's never too late", "it is never too late"],
      "point": "관용 표현은 it's never too late.",
      "hint": "it's n____ t__ l___",
      "src": "09.22 튜터 교정"
    },
    {
      "id": "c07",
      "wrong": "from now",
      "ko": "지금부터 (앞으로)",
      "answers": ["from this moment forward", "from now on"],
      "point": "from now alone은 어색합니다. from now on(앞으로) 또는 격식 있는 from this moment forward.",
      "hint": "from t___ m_____ f______ 또는 from now o_",
      "src": "10.14 튜터 교정"
    },
    {
      "id": "c08",
      "wrong": "have many trouble understanding",
      "ko": "이해하는 데 많이 애먹다",
      "answers": ["have a lot of trouble understanding"],
      "point": "trouble은 불가산 — many trouble ✗, a lot of trouble. 뒤에는 -ing.",
      "hint": "have a l__ o_ trouble understanding",
      "src": "11.13 튜터 교정"
    },
    {
      "id": "c09",
      "wrong": "prepare for launching",
      "ko": "출시를 준비하다",
      "answers": ["prepare to launch", "prepare for the launch"],
      "point": "launch를 명사로 쓰면 the launch — prepare for the launch. 동사로 쓰면 prepare to launch.",
      "hint": "prepare + to 동사원형 또는 for t__ launch",
      "src": "10.12 튜터 교정"
    },
    {
      "id": "c10",
      "wrong": "make a medical AI",
      "ko": "의료 AI를 개발하다",
      "answers": ["develop a medical AI product", "develop medical AI"],
      "point": "기술·제품은 make보다 develop. 제품 단위면 a medical AI product.",
      "hint": "make 대신 d______ + a medical AI product",
      "src": "10.12 튜터 교정"
    },
    {
      "id": "c11",
      "wrong": "make some occasion for team dinner",
      "ko": "회식 자리를 마련하다",
      "answers": ["organize a team dinner", "arrange a team dinner"],
      "point": "'자리를 만들다'를 make로 옮기면 어색합니다. 행사를 준비해 마련하는 건 organize / arrange.",
      "hint": "o_______ (또는 a______) a team dinner",
      "src": "11.18 튜터 교정"
    },
    {
      "id": "c12",
      "wrong": "three day vacation",
      "ko": "3일 휴가",
      "answers": ["a three-day break", "three days off"],
      "point": "하이픈 형용사 three-day + 명사, 또는 three days off.",
      "hint": "a t____-d__ b____ 또는 three days o__",
      "src": "10.12 튜터 교정"
    },
    {
      "id": "c13",
      "wrong": "did the race",
      "ko": "(대회를) 뛰었다 · 참가했다",
      "answers": ["ran the race", "ran a race", "participated in a race"],
      "point": "'대회를 하다'를 그대로 옮긴 do a race보다 ran a race / participated in a race가 자연스럽습니다.",
      "hint": "do의 과거 대신 r__ (또는 p___________ in) a/the race",
      "src": "10.12 튜터 교정"
    },
    {
      "id": "c14",
      "wrong": "professional domain",
      "ko": "전문 분야",
      "answers": ["specialized field", "area of expertise"],
      "point": "'전문 분야'는 specialized field, 또는 area of expertise. domain은 주로 시스템·영역 단위에 씁니다.",
      "hint": "s__________ f____ 또는 area of e________",
      "src": "10.12 튜터 교정"
    },
    {
      "id": "c15",
      "wrong": "I'm a tutor every Saturdays",
      "ko": "토요일마다 강의한다",
      "answers": ["I teach every Saturday", "I teach on Saturdays"],
      "point": "강의는 teach. every 뒤에는 단수 명사(Saturdays ✗).",
      "hint": "I t____ every S_______",
      "src": "10.12 튜터 교정"
    },
    {
      "id": "c16",
      "wrong": "they never imagine",
      "ko": "그들은 도무지 이해를 못 했다 (받아들이지 못했다)",
      "answers": ["they couldn't wrap their heads around it", "they couldn't get their heads around it"],
      "point": "원어민이 즐겨 쓰는 관용구 wrap one's head around = 이해하다. 부정이면 '도무지 이해 못 하다'.",
      "hint": "they couldn't w___ their h____ around it",
      "src": "10.23 튜터 교정"
    },
    {
      "id": "c17",
      "wrong": "I very want to be polite",
      "ko": "아주 예의 바르게 하고 싶다",
      "answers": ["I really want to be polite"],
      "point": "very는 동사를 꾸미지 못합니다 → really / so.",
      "hint": "very 대신 r_____",
      "src": "11.18 튜터 교정"
    },
    {
      "id": "c18",
      "wrong": "do it until the end",
      "ko": "끝까지 해내다",
      "answers": ["follow through", "see it through"],
      "point": "시작한 일을 끝까지 밀고 나가는 건 follow through / see it through. 구동사 하나로 끝납니다.",
      "hint": "구동사 f_____ t______ (또는 s__ i_ t______)",
      "src": "09.16 튜터 교정"
    },
    {
      "id": "c19",
      "wrong": "Can you ask it more easily?",
      "ko": "그 질문을 다른 말로 쉽게 해 주실래요?",
      "answers": [
        "Could you ask that a different way?",
        "Could you say that again?"
      ],
      "point": "질문을 더 쉽게 바꿔 달라고 할 때는 Could you ask that a different way? 같은 말을 다시 듣고 싶을 때는 Could you say that again?",
      "hint": "Could you a__ that a d________ w__?",
      "src": "통화 복습 02"
    },
    {
      "id": "c20",
      "wrong": "My memory is different from yours.",
      "ko": "저는 다르게 기억해요.",
      "answers": [
        "I remember it differently."
      ],
      "point": "기억이 다를 때 부드럽게 확인하는 한 문장: I remember it differently. (예: I remember it differently. I thought it was at three.)",
      "hint": "I r_______ it d__________.",
      "src": "통화 복습 02"
    },
    {
      "id": "c21",
      "wrong": "I don't know if we understood the same.",
      "ko": "서로 같은 뜻으로 이해했는지 모르겠어요.",
      "answers": [
        "I'm not sure we're on the same page.",
        "I am not sure we are on the same page."
      ],
      "point": "업무에서 이해가 일치하는지 부드럽게 확인할 때 on the same page를 씁니다. (다음 문장: Let's check the calendar.)",
      "hint": "I'm not sure we're on the s___ p___.",
      "src": "통화 복습 02"
    },
    {
      "id": "c22",
      "wrong": "I made my highest record.",
      "ko": "개인 최고 기록을 세웠어요.",
      "answers": [
        "I set a new personal best.",
        "I broke my personal record."
      ],
      "point": "기록을 세울 때는 make 대신 set a new personal best 또는 break my personal record를 씁니다. (예: I set a new personal best in the 10K.)",
      "hint": "I s__ a new p_______ b___ (또는 b____ my personal r_____).",
      "src": "통화 복습 03"
    },
    {
      "id": "c23",
      "wrong": "I wanted to forgive in the middle.",
      "ko": "포기하고 싶은 순간이 있었어요.",
      "answers": [
        "I was tempted to give up."
      ],
      "point": "'~하고 싶은 유혹이 들었다'는 be tempted to. (예: I was tempted to give up, but I kept going. forgive는 용서하다.)",
      "hint": "I was t______ to g___ u_.",
      "src": "통화 복습 03"
    },
    {
      "id": "c24",
      "wrong": "It made things much more comfortable.",
      "ko": "훨씬 편리해졌어요.",
      "answers": [
        "It made things much more convenient."
      ],
      "point": "기능·절차가 편리해진 건 convenient, 몸·마음이 편안한 건 comfortable입니다. (예: The app made booking tickets much more convenient.)",
      "hint": "It made things much more c_________.",
      "src": "통화 복습 03"
    }
  ],

  splits: [
    {
      "id": "s01",
      "run": "AI makes everyday tasks much easier especially writing emails and translating things but I am worried that I rely on it too heavily and I cannot improve my English and I cannot develop my own skills.",
      "ko": "AI는 일상 일을 훨씬 쉽게 해 준다. 특히 메일 쓰기와 번역. 하지만 너무 의존해서 영어도 못 늘고 내 실력도 못 키우는 게 걱정이다.",
      "model": [
        "AI makes everyday tasks much easier, especially writing emails and translating things. However, I'm worried that relying on it too heavily could prevent me from improving my English and developing my own skills."
      ],
      "note": "However로 두 아이디어를 끊고, 겹치는 'I cannot' 두 개는 prevent A from -ing로 묶었습니다.",
      "src": "11.23 AI 분석"
    },
    {
      "id": "s02",
      "run": "My company stopped to hire a new employee because the productivity of each employee has increased using AI and I think AI is very helpful for our work and we can save time and we can focus on more important things.",
      "ko": "AI로 생산성이 올라서 회사가 신규 채용을 줄였다. AI는 일에 도움이 되고, 시간을 아껴 더 중요한 일에 집중할 수 있다.",
      "model": [
        "My company has slowed down hiring because AI has made our existing employees much more productive. As a result, we save time and can focus on more important work."
      ],
      "note": "원인과 결과를 As a result로 연결. '채용을 줄이다'는 slow down hiring.",
      "src": "10.02 튜터 교정"
    },
    {
      "id": "s03",
      "run": "Two days before I had to attend my cousin's wedding and they surprised because I ran a marathon and the autumn is the perfect season for running and recently I have been participating many kinds of marathon events.",
      "ko": "이틀 전 사촌 결혼식에 갔더니 내가 마라톤을 뛴 걸 알고 다들 놀랐다. 가을은 달리기 좋은 계절이라 요즘 여러 대회에 나가고 있다.",
      "model": [
        "Two days ago, I attended my cousin's wedding. They were surprised because I had run a marathon. Since autumn is the perfect season for running, I've been entering all kinds of marathon events."
      ],
      "note": "ago / be surprised / had run까지 한 번에 정리됩니다. Since로 계절과 최근 행동을 잇습니다.",
      "src": "10.26 튜터 교정"
    },
    {
      "id": "s04",
      "run": "Yesterday my colleague was very angry and his voice expression was so soft than yesterday and I could know that he tried to control his emotion and that was very impressive.",
      "ko": "어제 동료가 화가 났는데 목소리는 어제보다 훨씬 부드러웠다. 감정을 누르려는 게 보여서 인상적이었다.",
      "model": [
        "Yesterday my colleague was angry. However, his voice was much softer than usual. I could tell he was trying to control his emotions, which was impressive."
      ],
      "note": "However로 대비를 만들고, 비교급은 much softer than. '알 수 있었다'는 could tell.",
      "src": "10.08 튜터 교정"
    },
    {
      "id": "s05",
      "run": "I used to hate drinking alcohol and I very want to do very politely in my corporate office but at home I really like doing prank to my wife and my teammates only see my specific personality.",
      "ko": "술은 별로 안 좋아하지만 회사에서는 예의 바르게 하고 싶다. 반면 집에서는 아내에게 장난치는 걸 좋아하고, 팀원들은 내 그런 모습은 모른다.",
      "model": [
        "I don't really enjoy drinking, but I want to stay very professional at the office. At home, though, I love playing pranks on my wife — my teammates only ever see my serious side."
      ],
      "note": "though를 문장 중간에 넣으면 대비가 부드럽습니다. '장난치다'는 play pranks on + 사람.",
      "src": "11.18 튜터 교정"
    },
    {
      "id": "s06",
      "run": "I have several morning routines and I really loved sleeping in the bed but now my body condition has changed and I wake up early and I run before work and I feel better than before.",
      "ko": "아침 루틴이 여러 개 있다. 예전엔 늦잠을 좋아했는데 지금은 몸이 예전 같지 않아 일찍 일어나 출근 전에 달리고, 그전보다 컨디션이 좋다.",
      "model": [
        "My mornings used to be slow — I loved sleeping in. These days, however, my body doesn't feel the way it used to, so I get up early, run before work, and feel much better."
      ],
      "note": "used to로 과거 습관, so로 결과 연결. 나열은 콤마로 묶어 and를 한 번만 씁니다.",
      "src": "09.22 튜터 교정"
    }
  ],

  topics: [
    {
      "id": "t01",
      "cat": "IT",
      "en": "How has AI changed the way your team works?",
      "ko": "AI가 팀의 일하는 방식을 어떻게 바꿨나요?",
      "words": ["speed up", "rely on", "hands-on"]
    },
    {
      "id": "t02",
      "cat": "일상",
      "en": "What does a perfect weekend look like for you?",
      "ko": "완벽한 주말은 어떤 모습인가요?",
      "words": ["wind down", "quality time", "sleep in"]
    },
    {
      "id": "t03",
      "cat": "리더십",
      "en": "What makes a good team leader?",
      "ko": "좋은 팀 리더의 조건은 무엇인가요?",
      "words": ["set an example", "give credit", "clear expectations"]
    },
    {
      "id": "t04",
      "cat": "IT",
      "en": "Is it better to work remotely or from the office?",
      "ko": "재택근무와 출근, 어느 쪽이 더 좋나요?",
      "words": ["focus better", "collaborate", "commute"]
    },
    {
      "id": "t05",
      "cat": "여행",
      "en": "What is the best trip you have ever taken?",
      "ko": "가장 좋았던 여행은 어디였나요?",
      "words": ["off the beaten path", "worth every penny", "get around"]
    },
    {
      "id": "t06",
      "cat": "운동",
      "en": "Why do people run marathons?",
      "ko": "사람들은 왜 마라톤을 뛸까요?",
      "words": ["push yourself", "cross the finish line", "out of shape"]
    },
    {
      "id": "t07",
      "cat": "일상",
      "en": "How do you deal with stress at work?",
      "ko": "직장 스트레스는 어떻게 푸나요?",
      "words": ["let off steam", "step back", "cope with"]
    },
    {
      "id": "t08",
      "cat": "리더십",
      "en": "How do you give tough feedback to a teammate?",
      "ko": "팀원에게 힘든 피드백은 어떻게 전하나요?",
      "words": ["in private", "come across", "take it on board"]
    },
    {
      "id": "t09",
      "cat": "업무·확인",
      "en": "How do you clarify a missed question or a different meeting time at work?",
      "ko": "업무 중 질문을 놓쳤거나 회의 시간 기억이 다를 때 어떻게 확인하나요?",
      "words": ["ask that a different way", "remember it differently", "on the same page"]
    },
    {
      "id": "t10",
      "cat": "성취·경험",
      "en": "What's something you achieved recently, and what helped you keep going?",
      "ko": "최근에 이룬 성취가 있다면 무엇이고, 포기하지 않고 계속하게 해 준 건 무엇인가요?",
      "words": ["set a new personal best", "tempted to give up", "much more convenient"]
    }
  ]
};
