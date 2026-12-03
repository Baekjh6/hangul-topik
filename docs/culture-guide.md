# 문화 읽을거리 작성 지침 (writing guide for the "한국 문화" readings)

새 읽을거리를 쓰는 사람(또는 AI 도우미)에게 그대로 건네는 지침이다. 읽을거리 c-01~c-24를 이 지침으로 써서 2026-12-04에 넣었다.
형식 규칙은 `tools/culture-rules.mjs`가 자동으로 검사한다. 맨 아래 "2026-12-04 묶음"에 그때 쓴 주제, 확인한 것과 확인하지 못한 것을 적었다.

## What you are writing

A Korean-learning web app for adults who start from zero (first learners: people from Vietnam, Thailand, Myanmar
and Laos who live in Korea or plan to). The part "한국 문화" has short readings about Korean life and customs.
On the screen every Korean sentence stands on its own row with a listen button, and a translation in the
learner's language sits small under it. **The Korean sentence is the centre of the screen; the translation is a
short helper.** After the text come five words, one question to think about, and three multiple-choice
questions on the text. A question the learner gets wrong goes to the 오답노트 with the whole text as its
passage.

The learner has finished the beginner course (about TOPIK level 2).

## Files and commands

- `data/culture.json`: the readings in the app. They are the model for shape, sentence length, tone and
  translation style. New ids continue the numbering (`c-25`, …; two digits, so `c-99` is the last one the
  rules accept).
- Write new readings into a separate JSON file outside `data/` (one reading as an object, or several as an
  array).
- `node tools/add-culture.mjs --check <file>`: checks the format rules. Repeat until it prints `통과`.
- `node tools/add-culture.mjs <file>`: puts the readings into `data/culture.json` (refuses if a rule is broken,
  an id or a title repeats, or a vocabulary word is already taught by another reading). Then raise `VERSION` in
  `sw.js` and `js/version.js` and run `node --test tests/`.
- Do not copy from a textbook, and do not copy sentences from an encyclopedia or a website.

## Shape

```json
{
  "id": "c-09",
  "theme": "holiday",
  "title": {"ko": "설날", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"},
  "lines": [
    {"ko": "…", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"}
  ],
  "ask": {"ko": "{country}에서는 새해 첫날에 무엇을 해요?", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"},
  "vocab": [
    {"ko": "설날", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"}
  ],
  "quiz": [
    {"q": "이 글의 내용과 같은 것을 고르세요.", "options": ["…", "…", "…", "…"], "answer": 2,
     "exp": {"ko": "…", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"}}
  ]
}
```

Keys in exactly this order. `theme` is one of `manners` (인사와 예절), `food` (음식), `holiday` (명절과 잔치),
`life` (생활), `tradition` (전통), `places` (가 볼 만한 곳). A new theme needs an entry in `CULTURE_THEMES` in
`js/data.js` (the order of the list screen) and a screen text `culture.theme.<name>` in `data/ui.json`.

## Rules for the text (`lines`)

1. **Original writing.** Decide first which facts the reading states (a short list), check each of them
   against a reliable source, and write the text yourself from that list. Do not quote or imitate a textbook
   or an encyclopedia.

2. **7 to 9 lines.** One line is one sentence, or two very short ones. At most 60 Korean letters per line,
   better under 45. The text reads as one small piece: it opens with what the thing is, goes on in a sensible
   order, and the last line rounds it off (no line like "이 글에서는 …"). Explanatory prose in 해요체
   (…이에요/예요, …아요/어요). No "저", no "여러분", no name slots in `lines`.

3. **Facts.** State only facts you have checked. No year, number, date, price, name, origin story or
   "most/first" claim from memory. Leave out what changes quickly (prices, fees, fares) or say it without the
   number. A custom is described as what many people do ("…는 사람이 많아요", "보통 …"), not as a rule
   everyone follows. The fact check of the first set found no wrong statement but thirteen that were stated
   too flatly ("실례가 아니에요", "세 시간이 안 걸려요", "신라 왕들의 무덤"); write the softer form from the
   start.

4. **Level.** Short sentences. Grammar you may use: N이에요/예요, 은/는, 이/가, 을/를, 도, 만, 에, 에서, 에게,
   한테, 께, 하고, 와/과, (이)나, (으)로, 보다, 부터, 까지, 마다, 처럼, 같은 N; -아요/어요, -았어요/었어요,
   -(으)ㄹ 거예요, -고, -지만, -아서/어서, -(으)니까, -(으)면, -(으)러, -(으)려고, -(으)려면, -고 싶어요/싶어 해요,
   -(으)ㄹ 수 있어요/없어요, -고 있어요, -아야/어야 돼요/해요, -(으)면 돼요, -(으)면 안 돼요, -아도/어도 돼요,
   -지 않아요, -지 못해요, 안, 못, -기도 해요, -(으)ㄹ 때, -기 전에, -(으)ㄴ 후에, -(으)면서, -기 때문에/때문이에요,
   -거나, -는 것, -기가 쉬워요/어려워요, -(으)ㄹ 것 같아요, -(으)ㄴ 적이 있어요, -게 (깨끗하게, 따뜻하게),
   -게 해요 (잡게 해요), -아/어 주다, -아/어 보다, -아/어 있어요, -아/어 두다, noun modifiers (-는, -(으)ㄴ,
   -(으)ㄹ), honorific -(으)시- and 드리다 for elders, -아지다/어지다 (따뜻해져요, 많아져요, 달라져요),
   -았으면/었으면 좋겠어요 (a wish).
   For naming and explaining you may also use these fixed patterns: **N(이)라고 해요 / N(이)라고 불러요**,
   **'…'라는 뜻이에요 / …라는 뜻이 있어요**, **…는 말이 있어요**, **…다고/(이)라고 생각해요**, and a quoted
   greeting followed by **하고 인사해요 / 하고 물어봐요**.
   **Leave out**: other reported speech (-대요, -래요, -다고 해요 "people say"), the quoted command
   -(으)라는 (not "잘 풀리라는 뜻" but "'잘 풀렸으면 좋겠어요'라는 뜻"), the connective -아야/어야 "only if"
   (not "먹어야 한 살 더 먹는다" but "먹으면 …"), -거든요, -잖아요, -더라고요,
   -(으)ㄹ 텐데, -도록, -는 편이다, -(으)ㄹ 뿐만 아니라, -(으)ㄴ 덕분에, -아도/어도 "even if", passive
   -어지다 forms of verbs other than the everyday 만들어지다, written endings (-ㄴ다, -습니다), 반말, and
   hard Sino-Korean words other than the culture words the topic needs.

5. **The lines are read aloud** by a speech engine: only Hangul, spaces, `. , ? !` and straight single quotes
   `'…'` around a quoted greeting or a word being explained. **No digits, no Latin letters, no brackets,
   dashes, tildes or double quotes.** Write numbers as they are said (팔월 십오 일, 시월 구 일, 천 원, 오만 원,
   열네 개, 한 시간, 세 시간, 두 번째). Every line ends with `.`, `?` or `!`.

6. **Korean must be right**: conjugation, particles by final consonant, spacing, natural word choice. Every one
   of the five vocabulary words must appear in the lines (in any conjugated form).

## The closing question (`ask`)

One friendly question to the learner about her own country or her own experience, in 해요체, ending with `?`.
It is shown under the heading "생각해 보기" and is read aloud (rule 5 applies). Where it fits, name her country
with the slot `{country}`; the app fills it in ("베트남", "태국" …). Because countries end in different sounds,
`{country}` may be followed only by a space or by 에서, 에, 의, 도, 만, 하고 (never 은/는, 이/가, 을/를, 와/과,
(으)로): "{country}에서는 …", "{country}에도 …", "{country} 사람들은 …". No other slot. Each translation of
`ask` has `{country}` exactly where the Korean has it. A question about her experience ("김치를 먹어 봤어요?")
needs no slot.

## Vocabulary (`vocab`)

Exactly five words per reading, six languages each, and a word is taught by one reading only. A gloss is what a
learner's dictionary gives: one or two short equivalents, lower case, verbs as plain verbs ("to bow (one's
head)"). A culture word with no equivalent (세배, 송편, 온돌 …) is glossed with its usual spelling in that
language plus a short explanation in brackets ("sebae (lạy chào người lớn vào ngày Tết)"). A word that the app
already teaches elsewhere (lesson units, dialogues, word sets) takes the glosses it has there: the 단어장 keeps
one gloss per Korean word.

## The three questions (`quiz`)

They test whether the learner understood **this text**. A learner who reads the text carefully can answer all
three; a learner who has not read it should not be able to pick the answer from general knowledge alone.

- `q`: the first line is the instruction and ends with "고르세요." A second line (after `\n`) may give a sentence
  with a blank `(     )` or the thing asked about.
  - Question 1 is always: `이 글의 내용과 같은 것을 고르세요.`
  - Questions 2 and 3: choose from these kinds, two different ones per reading:
    `이 글의 내용과 다른 것을 고르세요.` / `빈칸에 알맞은 것을 고르세요.\n…(     )…` /
    `…은/는 무엇입니까? 알맞은 것을 고르세요.` (or 언제, 어디, 왜 …) /
    `이 글은 무엇에 대한 글입니까? 알맞은 것을 고르세요.`
- `options`: four different Korean options in 해요체 at the same level as the text (short: under 30 letters;
  for a blank, a word or phrase). Digits are allowed here but write numbers the way the text does.
- **Exactly one option is right, and the text itself decides it.**
  - For "같은 것": the right option restates something the text says in other words. Each wrong option
    **contradicts the text** (says the opposite, swaps two things, changes who/when/what). Never use as a wrong
    option a statement that is simply not mentioned, and never one that is true in real life.
  - For "다른 것": three options restate the text, one contradicts it.
  - For a "왜 …" question: every option must sound like a possible reason. If only one option can be a reason
    at all, the learner picks it without reading.
  - For a blank followed by a particle that changes with the final consonant ("(     )라고 해요"), all four
    options must take the same form of the particle; otherwise the particle gives the answer away.
  - Do not copy a whole line of the text as an option; reword it.
- `answer`: 1 to 4. Spread the right answers over the four positions across a set (the three answers of one
  reading must not all be the same number).
- `exp`: one or two sentences in six languages that say why the answer is right, pointing at what the text
  says. Do not mention option numbers (no ①, no "2번"). No name slots anywhere in `quiz`.

## Translations

Natural, simple, faithful to the Korean: a translation says what the Korean says, no more and no less. Do not
add explanations the Korean sentence does not have.

- Korean culture words keep their usual spelling in each language (vi: Seollal, Chuseok, hanbok, kimchi,
  taekwondo, Hangul, vua Sejong, Seoul, Busan, đảo Jeju, Gyeongju; th, my, lo: the usual spelling in that
  script). A quoted Korean greeting in a line ('새해 복 많이 받으세요') is translated by its meaning inside the
  same kind of quotes.
- vi: neutral prose ("người Hàn Quốc …"). In `ask` and where the learner is addressed, use "bạn".
- th: neutral polite prose without ครับ/ค่ะ; "คุณ" for the learner in `ask`.
- my: polite spoken style (…ပါတယ်။ …လား။ …လဲ။).
- lo: Lao script only, never mix Thai letters into Lao; "ເຈົ້າ" for the learner in `ask`.
- en: plain English.

## Before you hand in

Read each text aloud in your head as a Korean speaker: is it right and natural, does it flow as one piece? Does
every sentence state only checked facts? Is every form in rule 4? Then solve your own three questions using
only the text: is exactly one option right, and is every wrong option contradicted by the text?

## 2026-12-04 묶음 (c-01~c-24)

주제는 세종한국문화 1·2(두 판)의 주제 목록에서 골랐다. 책의 글과 문장은 옮기지 않았고, 쓰는 쪽에는 주제와
위의 지침만 주었다.

| 묶음 | 글 |
|---|---|
| 인사와 예절 | c-01 고개를 숙여 인사해요, c-02 나이를 왜 물어봐요?, c-03 식사할 때의 예절, c-04 신발을 벗고 들어가요 |
| 음식 | c-05 밥과 반찬, c-06 김치와 김장, c-07 생일에는 미역국, c-08 배달 음식 |
| 명절과 잔치 | c-09 설날, c-10 추석, c-11 아기의 첫 생일, 돌잔치, c-12 결혼식에 가는 날 |
| 생활 | c-13 버스와 지하철, c-14 한국의 사계절, c-15 찜질방, c-16 한국의 돈 |
| 전통 | c-17 한글과 세종 대왕, c-18 한복, c-19 한옥과 온돌, c-20 태권도 |
| 가 볼 만한 곳 | c-21 서울, c-22 부산, c-23 제주도, c-24 경주 |

### 확인한 것

문제, 한국어, 사실, 베트남어는 쓴 쪽과 다른 검토자(AI 도우미)가 보았고, 낱말 맞추기와 화면은 글을 넣는
쪽이 보았다. 사람이 다시 본 것은 아니다.

- **문제**: 정답을 가린 문제지로 72문제를 풀어 정답표와 대조했다. 72개 모두 일치.
- **한국어**: 같은 검토자가 글과 보기를 읽고 18곳을 표시했다. 13곳을 고쳤다: 초급을 넘는 문법(c-04의
  "-(으)라는 뜻", c-09의 이어 주는 "-아야/어야"), 어색한 표현(c-01, c-08, c-10), 앞뒤가 맞지 않는 "그래서"
  (c-24), 글을 읽지 않아도 풀리는 문제(c-14, c-16, c-21의 문제나 보기를 바꿈). 고치지 않은 5곳: 지침이
  허용하는 "-기도 해요"와 "만들어지다"(c-15, c-17), 한 줄에 짧은 문장 둘(c-12), 초급 낱말만 알아도 풀리는
  문제 둘(c-02의 오빠·형, c-03의 "잘 먹겠습니다". 바꿀 만한 물음이 다른 문제와 겹쳐서 그대로 두었다).
- **사실**: 검토자 둘이 글의 진술을 공공기관·사전·백과·언론 자료와 대조해 77건을 기록했다. 맞음 64,
  너무 단정적임 13, 틀림 0. 13곳은 아래처럼 고쳤다(보기와 해설, 번역도 함께).

  | 글 | 처음 쓴 것 | 고친 것 |
  |---|---|---|
  | c-01 | 어른과 악수할 때는 한 손으로만 하지 않는다 | 고개를 조금 숙인다. 왼손을 오른팔에 대는 사람이 많다 |
  | c-01 | 친구와는 악수하지 않는 것처럼 읽히는 보기 | 보기를 "'안녕하세요?' 하고 인사해요"로 바꿈 |
  | c-02 | 나이를 묻는 것은 실례가 아니다 | 실례라고 생각하지 않는 사람이 많다 |
  | c-02 | 나이가 많은 사람은 이름으로 부르지 않는다 | 이름만 부르지 않는다. 언니·오빠·누나·형은 친한 사이에서 |
  | c-05 | 요즘은 찌개를 덜어서 먹는다 | 덜어서 먹는 사람이 많다 |
  | c-08 | 배달비를 따로 내야 할 때가 많다 | 따로 내야 할 때가 있다 |
  | c-09 | 절을 하면서 "새해 복 많이 받으세요" 하고 인사한다 | 절을 한다(세배). 새해 인사도 한다 |
  | c-11 | 손님들은 금반지나 아기 옷을 선물한다 | 가족과 손님들은 금반지나 아기 옷, 돈을 선물한다 |
  | c-12 | 결혼식은 한 시간이 안 걸린다 | 보통 한 시간이 안 걸린다 |
  | c-20 | 태권도는 한국의 전통 무술 | 한국에서 시작된 무술 |
  | c-22 | 서울에서 부산까지 고속 열차로 세 시간이 안 걸린다 | 보통 세 시간이 안 걸린다 |
  | c-23 | 한라산은 한국에서 가장 높은 산 | 남한에서 가장 높은 산 |
  | c-24 | 신라 왕들의 큰 무덤 | 신라 시대의 큰 무덤 |

- **고친 뒤 다시 풀기**: 위의 수정으로 글이나 문제가 바뀐 16편(48문제)을 또 다른 검토자가 정답을 가리고
  다시 풀었다. 48개 모두 일치. 그때 표시된 한 곳(c-02 "나이가 많은 사람은 이름만 부르지 않아요"가 "나이가
  많은 사람은 남을 이름으로 부르지 않는다"로 읽힐 수 있음)을 "…사람을 부를 때는 …"으로 고쳤다.
- **베트남어**: 검토자 둘이 455개 항목을 한국어와 한 줄씩 대조해 33곳을 고쳤다. 한국어에 없는 말을
  더했거나 있는 말을 뺀 곳, 같은 낱말을 글마다 다르게 옮긴 곳, 어색한 표현이다. 그 뒤 "요즘"의 번역을
  "ngày nay"로 맞췄다(4곳). 검토 뒤에 한국어를 고치면서 번역을 새로 쓴 30개 항목은 또 다른 검토자가
  다시 대조해 3곳을 고쳤다(c-02 "자기보다"가 빠진 곳 둘, c-09 "새해 인사").
- **낱말**: 단어 120개 가운데 앱의 다른 곳(단원, 회화, 단어 모음)에 이미 있는 낱말은 그쪽 뜻풀이와 같게
  맞췄다(한 낱말의 태국어·미얀마어·라오스어 뜻풀이를 바꿈).
- **화면**: 폰 크기(375×812)와 노트북 크기(1280×800)에서 목록, 글, 듣기 단추, 번호 키로 답하기, 점수,
  오답노트에 들어가는 것, 미얀마어·라오스어 글자가 넘치지 않는 것을 확인했다.

### 확인하지 못한 것 (확인 안 됨)

- 태국어·미얀마어·라오스어 번역은 한국어와 대조하지 않았다. 특히 한국 문화 낱말을 그 글자로 적은 표기
  (언니·오빠·누나·형, 수저, 집들이, 찌개, 깍두기, 야식, 세뱃돈, 송편, 떡국, 돌잔치·돌잡이, 환승, 장마,
  단풍, 찜질방·찜질복·식혜, 세종 대왕·신사임당·이이·이황·이순신, 저고리, 경복궁·창덕궁, 한옥·온돌·마루,
  자갈치·해운대, 돌하르방·해녀·한라산, 불국사·석굴암·첨성대)는 쓴 쪽만 보았고, 검토 뒤에 한국어를
  고치면서 새로 쓴 30개 항목의 태국어·미얀마어·라오스어 번역은 고친 쪽만 보았다.
- 인사말은 뜻으로 옮겼다("잘 먹겠습니다", "새해 복 많이 받으세요"). 세제는 빨래 세제로, 축의금은 소리가
  아니라 뜻으로 옮겼다. 그 나라 말로 더 흔한 표현이 있는지는 확인하지 않았다.
- 사실 확인의 출처 가운데 세 곳(시험 날 미역국 기사, 2019년 배달 음식 설문, 국립국어원 2011년 교육
  자료)은 검색 요약으로만 읽었다. 태권도 띠의 색은 공식 자료가 아니라 매체 글이 근거다.
- "휴지는 일이 잘 풀리라는 뜻"과 "미역국을 먹으면서 어머니께 고마운 마음을 가진다"는 널리 쓰이는
  풀이이고, 기록으로 남은 유래는 아니다. 글에서도 유래라고 적지 않았다.

### 때가 지나면 달라질 수 있는 내용

새 글을 넣을 때나 한 해에 한 번 다시 확인한다. 날짜는 2026-12-03에 확인한 것이다.

- c-18 한복을 입으면 고궁 입장료를 내지 않는다: 시행 중이지만 국가유산청이 2026년 10월부터 제도를 다시
  검토하고 있다. 없어지면 그 줄과 확인 문제 2번을 고쳐야 한다.
- c-08 배달비: 배달 앱의 회원 무료 배달 정책에 따라 달라진다.
- c-22 서울~부산 고속 열차 시간, 부산이 두 번째로 큰 도시라는 것(세 번째인 인천과 차이가 줄고 있다).
- c-05 식당의 반찬 더 주기, c-16 현금을 덜 쓴다는 것, c-11 돌 선물, c-17 한글날이 쉬는 날이라는 것.
