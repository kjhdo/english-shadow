/* 실전 리스닝·쉐도잉 연습 데이터
   각 문장의 start/end는 해당 영상의 영어 자막 큐에서 초 단위로 확인한 값입니다. */
window.VIDEOS = [
  {
    id: "confidence",
    videoId: "l_NYrWqUR40",
    title: "3 tips to boost your confidence",
    channel: "TED-Ed",
    level: "초급",
    topic: "자신감 · 동기부여",
    accent: "미국식",
    duration: 257,
    desc: "또박또박한 나레이션과 짧은 문장. 처음 시작하기 좋은 영상.",
    sentences: [
      {
        start: 6.39, end: 16.42,
        en: "When faced with a big challenge where potential failure seems to lurk at every corner, maybe you've heard this advice before: \"Be more confident.\"",
        ko: "큰 도전을 앞두고 사방에 실패의 가능성이 도사리고 있을 때, 아마 이런 조언을 들어봤을 겁니다. \"자신감을 가져.\"",
        tip: "lurk는 '도사리다'. at every corner(사방에)와 함께 쓰면 실패가 어디에나 숨어 있다는 뉘앙스가 납니다."
      },
      {
        start: 16.42, end: 22.26,
        en: "And most likely, this is what you think when you hear it: \"If only it were that simple.\"",
        ko: "그리고 그 말을 들을 때 십중팔구 이런 생각이 들죠. \"그렇게 간단하면 얼마나 좋을까.\"",
        tip: "If only + 가정법 과거 = '~하면 얼마나 좋을까'. most likely(십중팔구)는 회화에서 자주 씁니다."
      },
      {
        start: 24.32, end: 40.87,
        en: "Take the belief that you are valuable, worthwhile, and capable, also known as self-esteem, add in the optimism that comes when you are certain of your abilities, and then empowered by these, act courageously to face a challenge head-on.",
        ko: "자신이 가치 있고, 의미 있고, 할 수 있다는 믿음, 즉 자존감을 떠올리고, 자신의 능력을 확신할 때 생기는 낙관을 거기에 더한 뒤, 그 힘을 얻어 용기 있게 도전에 정면으로 맞서는 것.",
        tip: "worthwhile(가치 있는), head-on(정면으로)이 핵심. Take A, add in B, and then act ~ 로 이어지는 명령문 병렬 구조입니다."
      },
      {
        start: 40.87, end: 42.86,
        en: "This is confidence.",
        ko: "이것이 자신감입니다.",
        tip: "정의를 마무리하는 짧은 문장. 강연에서 핵심을 다시 한 번 못 박을 때 씁니다."
      },
      {
        start: 42.86, end: 46.68,
        en: "It turns thoughts into action.",
        ko: "자신감은 생각을 행동으로 바꿉니다.",
        tip: "turn A into B = A를 B로 바꾸다. thoughts into action의 리듬을 그대로 따라 해 보세요."
      },
      {
        start: 46.68, end: 49.48,
        en: "So where does confidence even come from?",
        ko: "그러면 자신감은 대체 어디에서 오는 걸까요?",
        tip: "even은 '대체'라는 뜻으로 의문문을 강조합니다."
      },
      {
        start: 49.48, end: 52.63,
        en: "There are several factors that impact confidence.",
        ko: "자신감에 영향을 주는 요인은 여러 가지입니다.",
        tip: "impact는 동사로 '영향을 주다'. There are ~ that ... 구문으로 목록을 예고합니다."
      },
      {
        start: 52.63, end: 60.47,
        en: "One: what you're born with, such as your genes, which will impact things like the balance of neurochemicals in your brain.",
        ko: "첫째, 유전자처럼 타고나는 것. 뇌 속 신경화학물질의 균형 같은 것에 영향을 줍니다.",
        tip: "what you're born with = '타고나는 것'. which는 앞의 your genes를 받습니다."
      },
      {
        start: 60.47, end: 63.04,
        en: "Two: how you're treated.",
        ko: "둘째, 주변에서 당신을 어떻게 대하는지.",
        tip: "how you're treated = '어떻게 대접받는지'. 전치사 없이 how만 씁니다."
      },
      {
        start: 63.04, end: 66.35,
        en: "This includes the social pressures of your environment.",
        ko: "여기에는 주변 환경의 사회적 압박도 포함됩니다.",
        tip: "social pressure(사회적 압박)는 사회·직장 주제에서 자주 나오는 표현입니다."
      },
      {
        start: 66.35, end: 76.65,
        en: "And three: the part you have control over, the choices you make, the risks you take, and how you think about and respond to challenges and setbacks.",
        ko: "셋째, 내가 통제할 수 있는 부분. 내가 내리는 선택, 감수하는 위험, 그리고 도전과 좌절을 생각하고 대응하는 방식입니다.",
        tip: "have control over(~을 통제하다), setback(좌절). the choices you make / the risks you take처럼 동사를 골라 쓰면 자연스럽습니다."
      },
      {
        start: 76.65, end: 86.04,
        en: "It isn't possible to completely untangle these three factors, but the personal choices we make certainly play a major role in confidence development.",
        ko: "이 세 요인을 완전히 분리해 내는 건 불가능하지만, 우리가 하는 개인적 선택은 자신감을 키우는 데 분명 큰 역할을 합니다.",
        tip: "untangle(얽힌 것을 풀어내다), play a major role in(~에 큰 역할을 하다)."
      }
    ]
  },
  {
    id: "ai-learn",
    videoId: "0yCJMt9Mx9c",
    title: "How does artificial intelligence learn?",
    channel: "TED-Ed",
    level: "중급",
    topic: "테크 · 인공지능",
    accent: "미국식",
    duration: 297,
    desc: "알고리즘·데이터 같은 테크 어휘를 귀로 익히기 좋은 영상.",
    sentences: [
      {
        start: 9.83, end: 20.04,
        en: "Today, artificial intelligence helps doctors diagnose patients, pilots fly commercial aircraft, and city planners predict traffic.",
        ko: "오늘날 인공지능은 의사가 환자를 진단하고, 조종사가 상용 항공기를 조종하고, 도시 계획가가 교통을 예측하도록 돕습니다.",
        tip: "helps A diagnose B 구조. diagnose / fly / predict 세 동사를 병렬로 이어 리듬을 만듭니다."
      },
      {
        start: 20.04, end: 27.04,
        en: "But no matter what these AIs are doing, the computer scientists who designed them likely don't know exactly how they're doing it.",
        ko: "하지만 이런 AI가 무엇을 하든, 그것을 설계한 컴퓨터 과학자들조차 정확히 어떻게 하는지는 모르는 경우가 많습니다.",
        tip: "no matter what(~이 무엇이든), likely(아마 ~일 것이다)."
      },
      {
        start: 27.04, end: 36.87,
        en: "This is because artificial intelligence is often self-taught, working off a simple set of instructions to create a unique array of rules and strategies.",
        ko: "인공지능은 흔히 스스로 학습하는데, 단순한 지침 몇 개에서 출발해 저마다 독특한 규칙과 전략을 만들어 내기 때문입니다.",
        tip: "self-taught(스스로 익힌), work off(~을 바탕으로 하다), a unique array of(독특한 배열의)."
      },
      {
        start: 36.87, end: 39.50,
        en: "So how exactly does a machine learn?",
        ko: "그렇다면 기계는 정확히 어떻게 학습할까요?",
        tip: "exactly를 넣어 '정확히'를 강조. how does ~ learn? 패턴으로 기억해 두세요."
      },
      {
        start: 39.50, end: 42.50,
        en: "There are many different ways to build self-teaching programs.",
        ko: "스스로 학습하는 프로그램을 만드는 방법은 여러 가지입니다.",
        tip: "There are many ways to + 동사원형 구문."
      },
      {
        start: 42.50, end: 51.41,
        en: "But they all rely on the three basic types of machine learning: unsupervised learning, supervised learning, and reinforcement learning.",
        ko: "하지만 모두 세 가지 기본 머신러닝 유형에 기댑니다. 비지도 학습, 지도 학습, 강화 학습입니다.",
        tip: "rely on(~에 의존하다). unsupervised / supervised / reinforcement learning은 AI 기사에 매일 나오는 용어입니다."
      },
      {
        start: 51.41, end: 60.83,
        en: "To see these in action, let's imagine researchers are trying to pull information from a set of medical data containing thousands of patient profiles.",
        ko: "이것이 실제로 어떻게 작동하는지 보기 위해, 연구자들이 수천 명의 환자 정보가 담긴 의료 데이터에서 정보를 뽑아내려 한다고 상상해 봅시다.",
        tip: "in action(실제로 작동하는 모습), pull information from(~에서 정보를 뽑다), profile(개인 정보)."
      },
      {
        start: 61.37, end: 64.50,
        en: "First up, unsupervised learning.",
        ko: "먼저 비지도 학습입니다.",
        tip: "First up = '먼저'. 발표·강의에서 순서를 잡을 때 쓰는 구어 표현입니다."
      },
      {
        start: 64.50, end: 71.45,
        en: "This approach would be ideal for analyzing all the profiles to find general similarities and useful patterns.",
        ko: "이 방식은 모든 정보를 분석해 일반적인 유사점과 유용한 패턴을 찾는 데 이상적입니다.",
        tip: "would be ideal for(~에 이상적일 것이다), similarity(유사점)."
      },
      {
        start: 71.45, end: 78.91,
        en: "Maybe certain patients have similar disease presentations, or perhaps a treatment produces specific sets of side effects.",
        ko: "특정 환자들이 비슷한 질병 양상을 보이거나, 어떤 치료가 특정한 부작용을 낳을 수도 있습니다.",
        tip: "presentation은 의학 문맥에서 '증상 양상'. side effect(부작용)."
      },
      {
        start: 78.91, end: 88.70,
        en: "This broad pattern-seeking approach can be used to identify similarities between patient profiles and find emerging patterns, all without human guidance.",
        ko: "이런 폭넓은 패턴 탐색 방식은 사람의 개입 없이도 환자 정보 간의 유사성을 찾아내고 새로 나타나는 패턴을 발견하는 데 쓰일 수 있습니다.",
        tip: "pattern-seeking(패턴을 찾는), emerging(새로 나타나는), without human guidance(사람의 안내 없이)."
      },
      {
        start: 88.70, end: 91.91,
        en: "But let's imagine doctors are looking for something more specific.",
        ko: "그런데 의사들이 좀 더 구체적인 무언가를 찾고 있다고 해 봅시다.",
        tip: "look for(~을 찾다). something more specific처럼 형용사는 뒤에 붙습니다."
      },
      {
        start: 92.37, end: 97.29,
        en: "These physicians want to create an algorithm for diagnosing a particular condition.",
        ko: "이 의사들은 특정 질환을 진단하는 알고리즘을 만들고 싶어 합니다.",
        tip: "physician(내과 의사), condition(질환). for + 동명사(diagnosing)."
      },
      {
        start: 97.29, end: 105.66,
        en: "They begin by collecting two sets of data—medical images and test results from both healthy patients and those diagnosed with the condition.",
        ko: "먼저 두 가지 데이터를 모읍니다. 건강한 환자와 그 질환을 진단받은 환자 양쪽의 의료 영상과 검사 결과입니다.",
        tip: "begin by + 동명사(~하는 것으로 시작하다), those diagnosed with(~을 진단받은 사람들)."
      }
    ]
  },
  {
    id: "goals",
    videoId: "NHopJHSlVo4",
    title: "Keep your goals to yourself",
    channel: "TED · Derek Sivers",
    level: "중급",
    topic: "일상 · 심리",
    accent: "미국식",
    duration: 226,
    desc: "유머와 반전이 있는 3분 강연. 자연스러운 구어체를 익히기 좋습니다.",
    sentences: [
      {
        start: 16.37, end: 19.39,
        en: "Everyone, please think of your biggest personal goal.",
        ko: "여러분, 모두 자신의 가장 큰 개인적 목표를 떠올려 보세요.",
        tip: "think of(~을 떠올리다). 청중에게 요청하는 부드러운 명령문입니다."
      },
      {
        start: 20.12, end: 23.66,
        en: "For real -- you can take a second. You've got to feel this to learn it.",
        ko: "진짜로요, 잠깐 시간을 드릴게요. 직접 느껴야 배울 수 있거든요.",
        tip: "For real은 '진짜로'라는 구어 강조. You've got to = You have to의 회화형."
      },
      {
        start: 23.69, end: 26.99,
        en: "Take a few seconds and think of your personal biggest goal, okay?",
        ko: "몇 초만 시간을 내서 자신의 가장 큰 목표를 떠올려 보세요, 네?",
        tip: "문장 끝 okay?는 동의를 구하는 구어 습관입니다."
      },
      {
        start: 27.43, end: 30.11,
        en: "Imagine deciding right now that you're going to do it.",
        ko: "지금 당장 그걸 하겠다고 결심하는 모습을 상상해 보세요.",
        tip: "imagine + 동명사(deciding). right now로 즉시성을 강조합니다."
      },
      {
        start: 30.13, end: 33.40,
        en: "Imagine telling someone that you meet today what you're going to do.",
        ko: "오늘 만나는 누군가에게 당신이 하려는 일을 말하는 모습을 상상해 보세요.",
        tip: "tell A(사람) B(내용) 어순. 목적어 뒤에 that you meet today가 붙습니다."
      },
      {
        start: 33.42, end: 37.24,
        en: "Imagine their congratulations, and their high image of you.",
        ko: "그 사람의 축하 인사와, 당신을 높이 보는 시선을 상상해 보세요.",
        tip: "high image of you = '당신에 대한 높은 평가'."
      },
      {
        start: 37.26, end: 39.61,
        en: "Doesn't it feel good to say it out loud?",
        ko: "소리 내어 말하면 기분이 좋지 않나요?",
        tip: "say out loud(소리 내어 말하다). 부정 의문문으로 동의를 유도합니다."
      },
      {
        start: 39.63, end: 44.58,
        en: "Don't you feel one step closer already, like it's already becoming part of your identity?",
        ko: "벌써 한 걸음 더 가까워진 느낌이 들지 않나요? 이미 정체성의 일부가 된 것처럼요.",
        tip: "one step closer(한 걸음 더 가까이), identity(정체성)."
      },
      {
        start: 44.60, end: 52.15,
        en: "Well, bad news: you should have kept your mouth shut, because that good feeling now will make you less likely to do it.",
        ko: "나쁜 소식입니다. 입을 다물고 있었어야 했어요. 지금의 그 좋은 기분이 실제로 할 가능성을 낮추거든요.",
        tip: "should have p.p.(~했어야 했다), keep your mouth shut(입을 다물다), less likely to(~할 가능성이 더 낮은)."
      },
      {
        start: 52.76, end: 58.45,
        en: "The repeated psychology tests have proven that telling someone your goal makes it less likely to happen.",
        ko: "반복된 심리 실험은 목표를 남에게 말하면 그 목표가 실현될 가능성이 낮아진다는 것을 입증했습니다.",
        tip: "prove that ~, make it less likely to happen(~할 가능성을 낮추다)."
      },
      {
        start: 59.37, end: 65.32,
        en: "Any time you have a goal, there are some steps that need to be done, some work that needs to be done in order to achieve it.",
        ko: "목표가 있을 때마다 그것을 이루기 위해 해야 할 단계와 일이 있습니다.",
        tip: "in order to(~하기 위해). some work that needs to be done처럼 수동 부정사가 자연스럽습니다."
      },
      {
        start: 65.35, end: 68.64,
        en: "Ideally you would not be satisfied until you'd actually done the work.",
        ko: "이상적으로는 실제로 그 일을 해내기 전까지는 만족하지 않아야 합니다.",
        tip: "not ~ until ...(~하기 전까지는 ~하지 않다). would는 가정적 어조를 만듭니다."
      },
      {
        start: 68.67, end: 74.47,
        en: "But when you tell someone your goal and they acknowledge it, psychologists have found that it's called a \"social reality.\"",
        ko: "그런데 목표를 누군가에게 말하고 그 사람이 인정해 주면, 심리학자들은 그것을 '사회적 현실'이라고 부릅니다.",
        tip: "acknowledge(인정하다), be called ~(~라고 불리다)."
      },
      {
        start: 74.49, end: 77.50,
        en: "The mind is kind of tricked into feeling that it's already done.",
        ko: "뇌는 마치 이미 다 이룬 것처럼 느끼도록 속아 넘어갑니다.",
        tip: "be tricked into + 동명사(~하도록 속다). kind of는 '어느 정도'."
      },
      {
        start: 77.53, end: 82.75,
        en: "And then because you've felt that satisfaction, you're less motivated to do the actual hard work necessary.",
        ko: "그러면 그 만족감을 이미 느꼈기 때문에, 실제로 필요한 힘든 일을 할 동기가 줄어듭니다.",
        tip: "be motivated to(~할 동기가 있다). necessary는 뒤에서 hard work를 꾸밉니다."
      }
    ]
  },
  {
    id: "grit",
    videoId: "H14bBuluwB8",
    title: "Grit: the power of passion and perseverance",
    channel: "TED · Angela Lee Duckworth",
    level: "중상급",
    topic: "강연 · 교육",
    accent: "미국식",
    duration: 373,
    desc: "실제 강연 톤과 긴 문장 호흡을 연습하기 좋은 영상.",
    sentences: [
      {
        start: 164.80, end: 171.98,
        en: "In all those very different contexts, one characteristic emerged as a significant predictor of success.",
        ko: "그 모든 서로 다른 상황에서 성공을 예고하는 중요한 특성 하나가 떠올랐습니다.",
        tip: "emerge as(~로 드러나다), predictor of success(성공 예측 지표)."
      },
      {
        start: 172.46, end: 174.24,
        en: "And it wasn't social intelligence.",
        ko: "그건 사회적 지능이 아니었습니다.",
        tip: "짧은 부정문으로 긴장을 만든 뒤 다음 문장에서 반전합니다."
      },
      {
        start: 174.66, end: 178.99,
        en: "It wasn't good looks, physical health, and it wasn't IQ.",
        ko: "잘생긴 외모도, 신체 건강도, IQ도 아니었습니다.",
        tip: "and it wasn't ~로 리듬을 이어 강조합니다."
      },
      {
        start: 179.76, end: 180.87,
        en: "It was grit.",
        ko: "그것은 그릿, 즉 끈기였습니다.",
        tip: "grit은 '끈기, 투지'. 발음은 /ɡrɪt/로 짧게 끊습니다."
      },
      {
        start: 181.90, end: 186.53,
        en: "Grit is passion and perseverance for very long-term goals.",
        ko: "그릿은 아주 장기적인 목표를 향한 열정과 끈기입니다.",
        tip: "perseverance(끈기, 인내). passion and perseverance의 두 명사 병렬."
      },
      {
        start: 186.99, end: 188.66,
        en: "Grit is having stamina.",
        ko: "그릿은 지구력을 갖는 것입니다.",
        tip: "stamina(지구력). Grit is + 동명사로 정의를 이어 갑니다."
      },
      {
        start: 189.23, end: 202.13,
        en: "Grit is sticking with your future, day in, day out, not just for the week, not just for the month, but for years, and working really hard to make that future a reality.",
        ko: "그릿은 자신의 미래를 하루하루 붙들고 나아가는 것, 일주일이나 한 달이 아니라 수년간, 그리고 그 미래를 현실로 만들기 위해 정말 열심히 일하는 것입니다.",
        tip: "stick with(~을 포기하지 않다), day in, day out(매일같이). not just ~ but ... 강조 구문."
      },
      {
        start: 202.97, end: 207.24,
        en: "Grit is living life like it's a marathon, not a sprint.",
        ko: "그릿은 인생을 단거리 경주가 아니라 마라톤처럼 사는 것입니다.",
        tip: "marathon과 sprint의 대조. like it's = as if it is의 구어형."
      },
      {
        start: 208.16, end: 212.62,
        en: "A few years ago, I started studying grit in the Chicago public schools.",
        ko: "몇 년 전 저는 시카고 공립학교에서 그릿을 연구하기 시작했습니다.",
        tip: "start + 동명사(studying). public school은 미국에서 '공립학교'."
      },
      {
        start: 213.14, end: 220.64,
        en: "I asked thousands of high school juniors to take grit questionnaires, and then waited around more than a year to see who would graduate.",
        ko: "수천 명의 고등학교 2학년에게 그릿 설문을 받고, 누가 졸업하는지 보려고 1년 넘게 기다렸습니다.",
        tip: "junior는 미국 고교 2학년. ask A to B(A에게 B하도록 요청하다), wait around(기다리며 지내다)."
      },
      {
        start: 221.52, end: 233.00,
        en: "Turns out that grittier kids were significantly more likely to graduate, even when I matched them on every characteristic I could measure, things like family income,",
        ko: "그릿이 강한 아이들이 졸업할 가능성이 훨씬 높았습니다. 가족 소득처럼 제가 측정할 수 있는 모든 특성을 같게 맞춰 비교해도 마찬가지였습니다.",
        tip: "Turns out (that) ~(알고 보니 ~), match A on B(B 기준으로 A를 맞추다), significantly(유의미하게)."
      },
      {
        start: 233.03, end: 238.80,
        en: "standardized achievement test scores, even how safe kids felt when they were at school.",
        ko: "표준화 학업 성취도 점수, 심지어 학교에서 아이들이 느끼는 안전감까지 맞춰 봐도요.",
        tip: "앞 문장과 이어지는 목록입니다. standardized test(표준화 시험), achievement(성취)."
      }
    ]
  }
];
