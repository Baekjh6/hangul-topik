# 회화 작성 지침 (writing guide for practice dialogues)

새 회화를 쓰는 사람(또는 AI 도우미)에게 그대로 건네는 지침이다. 2026-12-02에 회화 d-07~d-24를, 2026-12-03에 여행 회화 d-25~d-36과
일터 회화 d-37~d-56, 일터 낱말 모음 ws-01~ws-07, 직장 회화 d-57~d-72와 학교 회화 d-73~d-88, 낱말 모음 ws-08~ws-15를
이 지침으로 썼다.
형식 규칙은 `tools/dialogue-rules.mjs`(회화)와 `tools/wordset-rules.mjs`(낱말 모음)가 자동으로 검사한다.

## What you are writing

A Korean-learning web app for adults who start from zero. The first learner is a Vietnamese woman married to a
Korean man; friends from Thailand, Myanmar and Laos use it too. The app has a "회화 연습" (conversation
practice) menu: short dialogues between the learner and her conversation partner (her husband or a friend),
with the learner's and the partner's own names filled in. Every Korean line is shown with a translation in the
learner's language and can be played aloud.

One dialogue has a title, a one-line situation, 8 to 10 lines, and 3 to 5 vocabulary words (the 2026-12-02
set has 5 each), all in six languages: ko, vi, th, my, lo, en.

## Files and commands

- `data/dialogues.json`: the dialogues in the app. They are the model for shape, sentence length, tone and
  translation style. New ids continue the numbering (`d-25`, …).
- Write new dialogues into a separate JSON file outside `data/` (one dialogue as an object, or several as an
  array).
- `node tools/add-dialogues.mjs --check <file>`: checks the format rules. Repeat until it prints `통과`.
- `node tools/add-dialogues.mjs <file>`: puts the dialogues into `data/dialogues.json` (refuses if a rule is
  broken, or an id or a title repeats). Then raise `VERSION` in `sw.js` and run `node --test tests/`.
- Do not copy from the textbook PDF files, and do not use the web.

## Shape

```json
{
  "id": "d-07",
  "rel": "husband",
  "title": {"ko": "저녁 메뉴 정하기", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"},
  "situation": {"ko": "…", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"},
  "lines": [
    {"s": "partner", "t": {"ko": "…", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"}},
    {"s": "learner", "t": {}},
    {"s": "other", "name": {"ko": "직원", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"}, "t": {}}
  ],
  "vocab": [
    {"ko": "…", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"}
  ]
}
```

`rel` is `husband`, `friend` or `both`. Files are UTF-8 without BOM.

A dialogue of a themed set has one more key right after `rel`: `"topic"` with the value `"travel"`, `"work"`,
`"office"` or `"school"`. Everyday dialogues have no `topic`. The app shows each set under its own tab (생활, 여행,
일터, 직장, 학교). See "Themed sets" below. Ids have two digits (`d-88` is the last one used): before writing past
`d-99`, change the id rule in `tools/dialogue-rules.mjs`.

## Rules

1. **Original writing.** Do not quote or imitate textbook dialogues. Write what two real people would say in
   this situation.

2. **Level.** Beginner (TOPIK I, levels 1 to 2). Short sentences, everyday words, one or two sentences per
   line. Grammar you may use: N이에요/예요, 은/는, 이/가, 을/를, 도, 만, 에, 에서, 한테, 하고, (이)랑, (으)로,
   보다, 부터, 까지; -아요/어요, -습니다, -았어요/었어요, -(으)ㄹ 거예요, -(으)ㄹ게요, -고, -지만, -아서/어서,
   -(으)니까, -(으)면, -(으)러, -(으)려고, -고 싶어요, -(으)ㄹ 수 있어요, -고 있어요, -(으)세요, -지 마세요,
   -아/어 주세요, -아/어 보세요, -아야/어야 돼요, -(으)ㄹ까요?, -(으)ㄹ래요?, -네요, -지요?, -아/어도 돼요?,
   안, 못, -지 않아요, noun modifiers (-는, -(으)ㄴ, -(으)ㄹ) in simple phrases, honorific -(으)시- and
   드리다, 계시다, 드시다 where a customer, an elder or a professional is addressed.
   Leave out intermediate forms (-더라고요, -거든요, -잖아요, -(으)ㄹ 텐데, -도록, -(으)ㄴ/는 편이다) and hard
   Sino-Korean words.

3. **Speakers.** `learner` and `partner` both speak. Lines alternate: nobody speaks twice in a row.
   - Two speakers: 8 lines between learner and partner.
   - With a third speaker (`other`, with a `name` such as 직원, 의사, 약사, 가게 주인, 기사님): 8 to 10
     lines; the partner speaks at least once (they came along).
   - Staff, doctors, drivers and shopkeepers speak politely to customers (-(으)세요, -습니다, 드릴게요).
   - `rel: "husband"`: the partner is the learner's Korean husband; they live together and talk warmly in
     해요체 with "{partner} 씨" / "{learner} 씨" (no 여보, no 반말).
   - `rel: "friend"`: the partner is a friend whose gender is unknown; say nothing that fixes it.
   - `rel: "both"`: write nothing that fits only a husband or only a friend.

4. **Name slots.** `{learner}` (the learner's name), `{partner}` (the partner's name), `{country}` (the
   learner's country), `{age}` (her age). The app fills them in, so the Korean around a slot must work for any
   name:
   - `{learner}` and `{partner}` are followed by ` 씨` (then any particle: `{partner} 씨는`) or by `입니다`, or
     by punctuation.
   - `{country}` is followed by a space or by 에서, 에, 의, 도, 만, 하고 (never 은/는, 이/가, 을/를, 와/과,
     (으)로, (이)랑, 예요).
   - `{age}` is followed by ` 살`.
   - Each translation has the same slots as its Korean line.
   - The learner calls herself 저. Use `{learner} 씨` / `{partner} 씨` two to four times per dialogue, where
     people really would say a name.

5. **Lines are read aloud** by a speech engine: no digits, no Latin letters, no symbols in the Korean lines.
   Write numbers as they are said (오천 원, 세 번, 일곱 시, 이 호선). Translations use digits normally.

6. **Korean must be right**: conjugation, particles by final consonant, spacing, natural word choice. The
   dialogue has a small beginning, middle and end.

7. **Vocabulary.** Words or short expressions that appear in the dialogue and are worth learning; verbs and
   adjectives in dictionary form (사다, 맵다). Six languages each. Do not pick 저, 네, 이, 그.

8. **Translations.** Natural, simple, faithful to the Korean line; follow the existing dialogues:
   - vi: `husband`: the couple say "anh" (husband) and "em" (wife), and she calls him "Anh {partner}".
     `friend`: "mình" / "bạn" between the two friends. `both`: "tôi" / "bạn". When 친구 means some other
     friend, write "bạn tôi" or "bạn mình", because bare "bạn" reads as "you". Staff and customers: "tôi",
     and "anh/chị" or "quý khách" for the customer.
   - th: neutral polite sentences without ครับ/ค่ะ; ฉัน for 저.
   - my: polite spoken style (…ပါတယ်။ …လား။ …လဲ။); write ကျွန်တော်/ကျွန်မ only when the subject is needed.
   - lo: ຂ້ອຍ for 저. Lao script only: never mix Thai letters into Lao.
   - en: plain English.
   - Word glosses: dictionary style.

## Themed sets

A themed set gathers the situations of one special-purpose course. The first is `travel` (2026-12-03): the
learner travels in Korea together with the partner. The list of situations follows the order of situations in
the Sejong "여행 한국어" course book (airport, transport, lodging, meals, shopping, sightseeing); every sentence
is new writing.

- `rel` is `"both"`: the partner may be a husband or a friend, so write nothing that fits only one of them.
- Most travel dialogues have a third speaker who works there (`other`): 8 to 10 lines, the learner does most
  of the talking with the staff, and the partner speaks at least once. The name of the third speaker is a short
  role noun: 직원, 역 직원, 호텔 직원, 식당 직원, 가게 직원, 안내소 직원. One role per dialogue.
- Put the sentences a traveller really needs into the learner's mouth: … 주세요, … 어디예요?, … 얼마예요?,
  … 있어요?, … 어떻게 가요?, … 해 주세요, … 돼요?
- Real, well-known place names are fine (서울역, 부산, 제주도, 경복궁). No brand, company or product names.
- Numbers are spelled as they are said: 칠백오 호, 삼 호선, 열 시 반, 만 이천 원, 두 장, 이 인분.
- Same level as the everyday dialogues (rule 2). Words a beginner has not met may appear when the situation
  needs them (예약, 여권, 영수증, 교환, 환불, 승강장, 매진); put those in `vocab`.

### The work set (`work`, 2026-12-03)

The learner has a job in Korea (a factory, a farm) and talks with the people there. The list of situations
follows the topic areas of the EPS-TOPIK "한국어 표준교재 익힘책 2" (workplace culture, the shop floor, safety,
contract and pay, law and paperwork) and of the Sejong farm-work course book; every sentence is new writing.

- `rel` is `"both"`. **The partner need not appear**: the husband or friend of the app is not at the workplace.
  Most dialogues are the learner and one third speaker (`other`), 8 to 10 lines. A few are the learner and the
  partner at home (the evening before the first day, payday), and one has both (the immigration office).
- Third speakers and their names: 반장님 (Team leader), 선배 (Senior coworker), 사장님 (Farm owner), 사무실 직원
  (Office clerk), 관리인 (Dorm manager), 상담원 (Counselor), 직원 (Clerk). One role per dialogue; the whole `name`
  object is the same in every dialogue that uses the role. The dialogue screen shows the Korean name with its
  translation small beside it (반장님 Tổ trưởng), so the `name` translations are read by the learner.
- How they talk: the team leader, the farm owner, the senior coworker and office staff speak kindly in 해요체
  with -(으)세요 and call the learner "{learner} 씨". The learner says 반장님, 사장님, 선배님 and uses the set
  phrases 알겠습니다, 감사합니다, 죄송합니다, 잘 부탁드립니다. No 반말, although real workplaces use it.
- Level: the end of the beginner course. On top of rule 2 the grammar of 초급 2 may be used (-(으)면 돼요/안 돼요,
  -(으)려면, -(으)ㄹ 때, -기 전에, -(으)ㄴ 후에, -다가, -는데, -(으)ㄹ 것 같아요, -지 말고, 밖에, -게, -아/어
  있어요, -(으)ㅂ시다 …). Still left out: reported speech (-다고/-라고/-자고 하다), -거든요, -잖아요, -도록,
  -아/어 놓다, -는지, -아도/어도 in the sense "even if".
- Facts: invented workplaces. No company or brand name, no phone number other than 119, no amount of pay, fee
  or tax, no statement about what the law says. Working hours, the payday and room numbers are examples.
- Vocabulary: exactly 5 words per dialogue. Workplace words the learner has not met (안전모, 지게차, 급여 명세서,
  체류 기간) go there.
- Vietnamese: the learner says "tôi"; 반장님 is "tổ trưởng", the farm owner "sếp" when addressed, 선배님 is
  "anh/chị"; people at work, the office clerk of the learner's own workplace included, call the learner by
  name or "bạn". Staff of an outside office or centre (the counselor, the immigration clerk) say "anh/chị".

### The office and school sets (`office`, `school`, 2026-12-03)

`office` (직장, d-57 to d-72): the learner looks for a job and then works in the sales team of a Korean trading
company. `school` (학교, d-73 to d-88): she prepares for a Korean university and then studies there as an
international student. The situations follow the unit titles of "바로 배워 바로 쓰는 비즈니스 한국어 1" (job
hunting, interview, departments and ranks, first greetings, office life, business calls, leave, receiving
visitors, meetings, business trips, reporting) and the unit topics of "세종학당 유학 한국어 1" (preparing to study
abroad, counselling, information sessions, scholarships, choosing a major, the welcome party, the campus, clubs
and festivals, exams and vacation). Only the topics were used: the writers were given situation names and
words and were told not to open the books. Every sentence is new writing.

- `rel` is `"both"` and, as in the work set, **the partner need not appear** (`PARTNER_OPTIONAL` in
  `tools/dialogue-rules.mjs`). Each set opens and closes with a dialogue at home with the partner (exactly 8
  lines, no third speaker); the other fourteen are the learner and one third speaker, 8 to 10 lines.
- Third speakers and their names. Office: 면접관 (Interviewer), 팀장님 (Team manager), 선배 (Senior coworker),
  동료 (Coworker), 거래처 직원 (Client company staff), 손님 (Visitor). School: 선생님 (Teacher), 교수님
  (Professor), 선배 (Senior student), 반 친구 (Classmate), 룸메이트 (Roommate), 학생 (Student), 대학교 직원
  (University staff), 도서관 직원 (Library staff). One role per dialogue, the same `name` object everywhere.
- How they talk, office: the manager, the senior and the coworker speak kindly in 해요체 and say
  "{learner} 씨"; the learner says 팀장님, 선배님, uses 해요체 with coworkers and more 합니다체 (-습니다,
  -겠습니다) to the manager, the interviewer, a visitor and on the business phone.
- How they talk, school: the Korean teacher (a woman) and the professor (a man) speak kindly in 해요체; the
  learner is polite to them with -(으)세요 forms. Seniors, classmates and the roommate speak in friendly 해요체.
  No 반말 anywhere, although students of the same year really use it.
- Level: after 초급 2, the same allowed grammar as the work set plus -(으)ㄴ 적이 있어요, -기로 했어요, -게
  됐어요, -는 동안, -기 때문에, -거나, -(으)ㄴ 지 … 됐어요, N 중이에요, 드리다/계시다/말씀드리다/뵙다. Still left
  out: reported speech, -거든요, -잖아요, -더라고요, -(으)ㄹ 텐데, -도록, -는 편이다, -아/어 놓다, -아/어 보이다,
  -는지, 덕분에, -아야겠다/어야겠다, -아지다/어지다 on an adjective (the fixed verbs 친해지다, 없어지다 are used).
- Facts: an invented company and an invented university. No company, university or brand name, no personal
  name other than the slots, no phone number, no amount of pay, tuition, fee or scholarship, no statement about
  what the law or a visa allows, and no admission requirement stated as a general fact about Korea.
- Exams are 중간고사 and 기말고사, the names students and academic calendars mostly use (중간시험 and 기말시험
  are also correct Korean).
- Vietnamese, office: the learner says "tôi" to everyone; 팀장님 is "trưởng nhóm", 선배님 "anh/chị", a coworker
  "bạn"; they call the learner by name or "bạn". The visitor, the client on the phone and the learner call each
  other "anh/chị". 부서 is "phòng" where the dialogue is about the 영업부-type departments ("phòng kinh doanh").
- Vietnamese, school: to the teacher the learner says "em" / "cô", to the professor "em" / "thầy", to a senior
  "em" / "anh/chị"; classmates, the roommate and an unknown student say "mình" / "bạn" on both sides; to
  university and library staff the learner says "em" and "anh/chị", the staff say "tôi" / "em" (the admissions
  staff say "chúng tôi" when they speak for the university). With the partner at home: "tôi" / "bạn".
- Ranks do not map one to one onto Vietnamese job titles. The glosses used: 부장님 "trưởng phòng", 과장님
  "trưởng bộ phận (cấp dưới trưởng phòng)", 대리님 "trợ lý (chức vụ trên nhân viên, dưới trưởng bộ phận)",
  팀장님 "trưởng nhóm". Some Vietnamese word lists give 과장 as "trưởng phòng"; the choice here was made by the
  second reader from memory and was not checked against an outside source.
- Checked: every Korean line read once (three lines changed); Vietnamese compared line by line by a second
  reader (529 dialogue items, 106 word-set items; 11 dialogue lines and 3 glosses changed). Thai, Burmese and
  Lao were not compared with the Korean. The Burmese and Lao speaker labels were not checked by anyone.

### Word sets (`data/wordsets.json`)

A themed set may have word lists, shown under the dialogues of its tab. The work set has seven (ws-01 to ws-07:
protective gear, tools and machines, verbs for work, safety signs, farm and sea, pay and contract, leave and
documents). The office set has four (ws-08 to ws-11: departments and ranks, the office, things you do at the
office, greetings used at the office) and the school set four (ws-12 to ws-15: university and people, campus,
classes and exams, admission and school life). ws-11 is a list of set phrases (수고하셨습니다, 먼저
퇴근하겠습니다, 다녀오겠습니다 …), each glossed with what one says in that language in the same moment.

```json
{"id": "ws-01", "topic": "work", "title": {"ko": "보호구와 작업복", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"},
 "words": [{"ko": "보호구", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"}]}
```

- 8 to 14 words per set, six languages each, no example sentence, no name slots. A word appears in one set only.
- A gloss is what a learner's dictionary gives: one or two short equivalents. For words printed on signs
  (위험, 출입 금지) the gloss is the wording such a sign carries in that language.
- The same Korean word has the same glosses in the word sets and in the vocabulary of that set's dialogues
  (the learner's word list keeps one meaning per Korean word); `node --test tests/` checks this.
- No homonyms of words the app already teaches with another meaning (배 is taught as "stomach", so the boat is
  고기잡이배; 씨 would collide with "씨" after a name, so the seed is 씨앗).
- `node tools/add-wordsets.mjs --check <file>`, then `node tools/add-wordsets.mjs <file>`.
- 포장하다 is in ws-03 with the workplace sense (to pack goods), while lesson b2-u05 teaches it as "to pack food
  to take out". The learner's word list keeps whichever was starred first.
- Glosses the writer marked as unsure, to look at first when a native speaker can check: Burmese 귀마개, 앞치마,
  명찰, 지게차, 화기 엄금, 축사, 수당, 퇴직금, 급여 명세서; Lao 장화, 스패너, 나사, 지게차, 삽, 비닐하우스, 그물,
  감전 주의; Thai 안전대, 호미, 수당. Vietnamese was checked by a second reader (no change), who could not
  confirm the sign wording for 추락 주의 ("Cẩn thận ngã cao") against an outside source.
- Office and school sets, marked as unsure by the writers (nobody has checked these):
  - Word sets: 대리님 (Thai, Lao), 총무부 (Lao, Burmese), 사장님 (Burmese), 복사기 (Lao), 파일 (glossed as a
    computer file only, in every language), 출장을 가다 (Thai, Lao), 야근하다 (Burmese), 수고하셨습니다 and
    다녀오겠습니다 (Thai, Lao), 잘 부탁드립니다 (Burmese), 대학원 (Lao, Burmese), 조교 and 동기 (Burmese),
    학생회관 and 정문 (Burmese), 캠퍼스 (Thai, Lao), 중간고사, 기말고사, 과제 and 학점 (Burmese), 휴학 (Lao).
  - Dialogue vocabulary: 이력서 (Burmese, Lao), 부 as a counter for copies (Burmese), 수강 신청 and 필수
    (Burmese), 복도 (Lao), 필기 and 신나다 (Burmese, Lao), 학번 (all five languages: no one-word equivalent).
  - Dialogue lines: d-61 line 6 (the copier's 문 translated as "cover": Thai, Lao), d-65 (green tea: Burmese),
    d-67 line 8 ("by Friday": Burmese), d-69 line 5 (Burmese), d-80 line 8 (roll call: Burmese, Lao), d-82
    line 4 (Lao).
  - The Vietnamese of 수고하셨습니다, 다녀오겠습니다, 학생회관 and 휴학 was also marked by the writers; the
    second reader read them and left them as they are.
- A dialogue word that is also taught elsewhere in the app keeps the gloss of the first place (lesson lists,
  then other dialogues); three Burmese glosses were left in the spoken style of these sets instead (출근하다,
  확인하다, 힘들다: the TOPIK bank has them in the literary "…သည်" form).

## Before a dialogue goes in

Read each dialogue as a Korean speaker with sample names filled in: is every line something a person would
say here? Does each translation say what the Korean line says? Are the slots only in the safe forms?

## 지금 들어 있는 상황 (생활 24개, 여행 12개, 일터 20개, 직장 16개, 학교 16개)

- 남편과: 아침 인사와 오늘 할 일, 장보기 부탁, 저녁 메뉴 정하기, 부모님 댁에 가는 날, 집안일 나누기, 남편의 생일,
  고향에 전화하기, 한국어 숙제
- 친구와: 주말 약속, 안부 전화, 카페에서 주문하기, 옷 가게에서, 한국어 수업 이야기, 친구 집 찾아가기, 고향 음식
  대접하기, 같이 운동하기
- 누구와도: 처음 만나서 자기소개하기, 어디 아파요?, 병원에서, 약국에서, 시장에서 과일 사기, 택시 타기, 은행에서
  통장 만들기, 날씨와 우산
- 여행(`topic: "travel"`, d-25~d-36): 여행 계획 세우기, 공항에서 탑승 수속하기, 공항버스 표 사기, 지하철 타기,
  기차표 사기, 호텔 체크인하기, 호텔에 부탁하기, 식당에서 주문하기, 산 옷 바꾸기, 고궁 구경하기, 관광 안내소에서,
  잃어버린 물건 찾기
- 일터(`topic: "work"`, d-37~d-56): 첫 출근 전날, 첫 출근 인사, 기계 켜고 끄기, 도구 빌리기, 상자 옮기기, 창고에서
  개수 세기, 농장에서 일하기, 보호구 쓰기, 위험한 곳 조심하기, 일하다가 다쳤을 때, 늦을 때 전화하기, 휴가 신청하기,
  연장 근무 부탁받기, 근로 계약서 읽기, 급여 명세서 확인하기, 기숙사에서, 회식, 상담 센터에 전화하기, 체류 기간
  연장하기, 월급날
- 직장(`topic: "office"`, d-57~d-72): 일자리 찾기, 면접 보기, 입사 첫날, 부서와 사람들, 복사기 쓰기, 동료와 점심 먹기,
  전화 받고 메모하기, 휴가 전에 일 부탁하기, 손님 맞이하기, 회의 준비하기, 회의에서 의견 말하기, 출장 준비하기, 출장
  보고하기, 실수했을 때, 먼저 퇴근하기, 회사 이야기
- 학교(`topic: "school"`, d-73~d-88): 유학 이야기, 선생님과 상담하기, 입학 설명회에서, 장학금 물어보기, 전공 정하기,
  신입생 환영회, 수강 신청하기, 강의실 찾기, 도서관에서 책 빌리기, 기숙사 룸메이트, 동아리 가입하기, 축제 구경하기,
  교수님께 질문하기, 조별 발표 준비하기, 시험공부 하기, 방학 계획

여행 묶음을 쓰면서 나온 것(다음 묶음을 쓸 때 정할 것): 직원이 손님을 이름으로 부르는 말("… 님")은 이름 자리 규칙에
없어서 쓰지 않았다. "신분증이나 여권"처럼 (이)나가 필요한 말은 두 사람의 말로 나누었다. 제3자 이름의 영어는
Clerk, Station staff, Hotel clerk, Server, Shop clerk, Information clerk로 썼다.
