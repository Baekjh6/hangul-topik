# 단원 작성 지침 (writing guide for lesson units)

새 단원을 쓰는 사람(또는 AI 도우미)에게 그대로 건네는 지침이다. 2026-12-02에 초급 1의 4~20과를, 2026-12-03에 초급 2의 20개 단원을 이 지침으로 썼다.
형식 규칙은 `tools/lesson-rules.mjs`가 자동으로 검사한다. 뒤쪽의 배정표(단원별 단어, 문법, 회화 상황)는 초급 1과 초급 2의 것이다.
단원의 주제와 단원별 문법 항목은 세종학당 한국어 1·2의 구성표 순서를 따랐고(책과 같이 공부할 수 있게), 문장·대화·설명·문제는 새로 썼다.

초급 1이 책과 다른 점: 3과에서 해요체(-아요/어요)를 먼저 가르치고 합니다체(-습니다)는 5과에서 가르친다. 숫자, 시간, 값 읽기와 불규칙 활용(ㅂ, 으, ㄷ, ㄹ)은 필요한 단원에 문법 꼭지로 넣었다. 14과에 -(으)ㄹ 거예요를 더했다.

초급 2가 책과 다른 점:

- 해요체와 합니다체만 쓴다(책의 몇몇 대화는 반말이다). 반말은 초급 2에서 가르치지 않는다.
- 책 구성표에 있는 께, -지 말다, 에게로는 뺐다. 께와 -지 마세요는 초급 1의 20과와 15과에서 이미 가르쳤다.
- 더한 것: 순서의 -아서/어서(2과), 'ㅎ' 불규칙(3과), '르' 불규칙(5과), -지 말고와 'ㅅ' 불규칙(7과), 대조의 -는데(9과), -았으면/었으면 좋겠어요(15과), -(으)면 돼요/안 돼요(16과), -(으)려면(20과). -기 쉽다/어렵다는 5과의 -기 꼭지에 넣었다.
- 9과의 '-는데 ②'는 문장 끝의 -는데요로 가르치고, 14과의 -(으)ㅁ과 10과의 -(으)ㄹ 것은 안내문과 메모에 쓰는 말로 가르친다(책의 쓰임과 같다).
- 회화 상황은 책의 대화나 앱의 회화 연습과 겹치지 않게 새로 정했다.
- 초급 1에서 가르친 낱말은 초급 2의 단어 목록에 다시 넣지 않는다(`tools/add-lessons.mjs`가 막는다).

## What you are writing

A Korean-learning web app for adults who start from zero. The first learner is Vietnamese; friends from
Thailand, Myanmar and Laos use it too, and each sees every Korean sentence with a translation in their own
language. They live in Korea or are about to, and study with their Korean husband or a friend.

The level 초급 1 has 20 units. Units 1 to 3 exist. You write some of units 4 to 20. One unit has: a title
and goal, 10 to 12 words with an example sentence each, 2 or 3 grammar blocks with 3 examples each, one
dialogue, and 5 check questions. Everything is in six languages: ko, vi, th, my, lo, en.

초급 2 (20 units, ids `b2-u01` to `b2-u20`, file `data/lessons/beginner2.json`) was written with the same
rules. There the learner knows all of 초급 1 from unit 1, and a word taught in 초급 1 is not taught again.

The unit topics and the grammar points per unit follow the order of the learner's textbook series, so the
app works as a companion. The sentences, dialogues, explanations and questions are new.

## Files and commands

- `data/lessons/beginner1.json`: the units in the app. Unit 3 (`b1-u03`) is the model for shape, sentence
  length, tone of the explanations, and translation style in each language.
- Write new units into a separate JSON file outside `data/` (one unit as an object, or several as an array).
- `node tools/check-lesson.mjs <file>`: checks the format rules. Repeat until it prints `단원 N개 통과`.
- `node tools/add-lessons.mjs beginner1 <file>` (or `beginner2`): puts the units into the level file
  (refuses if a rule is broken, an id repeats, or a word is already taught in another unit or in an
  earlier level). Then raise `VERSION` in `sw.js` and `js/version.js` and run `node --test tests/`.
- A new level needs its own file in `data/lessons/`, a `file` entry in `data/levels.json`, and a line in
  the file list of `sw.js`.
- Do not copy from the textbook PDF files, and do not use the web.

## Shape

```json
{
  "id": "b1-u04",
  "title": {"ko": "학교", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"},
  "goal": {"ko": "…", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"},
  "vocab": [
    {"ko": "학교", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "school",
     "ex": {"ko": "…", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"}}
  ],
  "grammar": [
    {"pattern": "N하고 N, N와/과 N",
     "desc": {"ko": "…", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"},
     "examples": [{"ko": "…", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"}, {}, {}]}
  ],
  "dialogue": {
    "situation": {"ko": "…", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"},
    "lines": [
      {"s": "partner", "t": {"ko": "…", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"}},
      {"s": "learner", "t": {}},
      {"s": "other", "name": {"ko": "직원", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"}, "t": {}}
    ]
  },
  "quiz": [
    {"id": "b1-u04-q1", "type": "LQ", "passage": "", "box": false,
     "questions": [{"q": "빈칸에 알맞은 것을 고르세요.\n…(     )…", "options": ["…", "…", "…", "…"], "answer": 2,
       "exp": {"ko": "…", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"}}],
     "vocab": [{"ko": "…", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…"}]}
  ]
}
```

`title.ko`, `goal.ko`, the word list (order included), the grammar `pattern` strings and
`dialogue.situation.ko` come from the syllabus below. Files are UTF-8 without
BOM. Inside Korean text quote with straight single quotes ('먹다') so the JSON needs no escaping.

## Rules

1. **Original writing.** Do not quote, paraphrase or imitate sentences from any textbook. The textbook
   publisher forbids reuse and this app is handed out to learners. Use your own knowledge of Korean.

2. **Grammar scope.** A sentence in unit N uses only grammar taught in units 1 to N (see the syllabus below),
   plus these set phrases at any time: 안녕하세요, 안녕히 가세요/계세요, 감사합니다, 고마워요, 미안해요,
   죄송합니다, 괜찮아요, 네, 아니요, 그래요?, 좋아요, 맞아요, 알겠어요, 여보세요, 어서 오세요, 여기요,
   N 주세요, 뭐예요?, 어때요?, 만나서 반갑습니다, and the words 그리고, 그래서, 하지만, 그런데, 그럼, 같이,
   정말, 아주, 너무, 좀, 지금, 우리, 제, 이/그/저 + noun, 이것/그것/저것, 여기/거기/저기, 뭐, 무슨, 어느,
   누가. Each unit's notes in the syllabus name the traps (for example: no past tense before unit 8, no
   place particle 에/에서 before unit 7).
   This holds for vocabulary examples, grammar examples, dialogue lines, and for quiz questions and all
   four quiz options. `dialogue.situation` and the grammar descriptions are explanations, not study
   sentences, and are free of this limit.

3. **Word scope.** Prefer the unit's own words and the words of earlier units. Another everyday word is
   fine when the sentence needs it (its meaning is clear from the translation), at most one per sentence.
   Every word of the unit appears in its own example in a form the learner has met by this unit; aim to
   use at least six of the unit's words in the dialogue.

4. **Korean must be right.** Check every conjugation, particle choice by final consonant (받침), and
   spacing. Explanations that say "'커피'는 받침이 없어요" must be true. Irregular forms follow the rules in
   the syllabus (덥다 → 더워요, 쓰다 → 써요, 듣다 → 들어요, 살다 → 사세요). Stems ending in ㄹ are not used
   in the -ㅂ니다 or -(으)세요 form before unit 20.

5. **Name slots.** Sentences can carry `{learner}` (the learner's name), `{partner}` (the husband's or
   friend's name), `{country}` (the learner's country), `{age}` (the learner's age, shown as a native
   number). The app fills them in, so the Korean around a slot must work for any name:
   - `{learner}` and `{partner}` are followed by ` 씨` (then any particle: `{partner} 씨는`,
     `{partner} 씨한테`, `{partner} 씨의 가방`), or by `입니다` / `입니까`, or by punctuation.
   - `{country}` is followed by a space or by 에서, 에, 의, 도, 만, 하고 (never 은/는, 이/가, 을/를, 와/과,
     (으)로, (이)랑, 예요/이에요: these change with the final consonant).
   - `{age}` is followed by ` 살`.
   - Each translation has the same slots as its Korean sentence.
   - The learner calls herself 저, never by name. The partner may be her husband or a friend: write nothing
     that fits only one of them (no 여보, no "our child", no "your house / my house" that implies they live
     apart or together).
   - Use slots in two to four vocabulary examples and in one or two grammar examples where it is natural.
     Dialogue lines use `{learner} 씨` / `{partner} 씨` when the speakers address each other.
   - No slots in the title, goal, grammar descriptions, quiz questions, options or explanations. In the
     quiz use the names 민수, 수진, 지훈, 유나, 마이, 링, 나린, 아웅.

6. **Sentences that are read aloud.** Vocabulary examples, grammar examples and dialogue lines are spoken
   by a speech engine: no digits, no Latin letters, no symbols in the Korean. Write numbers as they are
   said (시월 구 일, 오후 세 시 삼십 분, 만 오천 원, 두 개). Translations use digits normally.

7. **Translations.** Natural, simple, and faithful to the Korean sentence; follow the style of unit 3 in
   each language:
   - vi: tôi for 저; names without a title; "patchim (phụ âm cuối)" for 받침.
   - th: neutral polite sentences without ครับ/ค่ะ; ฉัน for 저; คุณ before a name; ตัวสะกด for 받침.
   - my: polite spoken style (…ပါတယ်။ …လား။ …လဲ။); leave the subject out where Burmese does, and write
     ကျွန်တော်/ကျွန်မ only when it is needed; အသတ် for 받침.
   - lo: ຂ້ອຍ for 저; ຕົວສະກົດ for 받침. Lao script only: never mix Thai letters into Lao.
   - en: plain English.
   - Word glosses: dictionary-style (verbs as in unit 3: "to eat", ăn, กิน, စားတယ်, ກິນ). The English
     gloss in the syllabus may be used as it is.
   - When a translation quotes a Korean form, keep the Korean in single quotes and add the meaning in
     parentheses if the reader needs it.

8. **Grammar descriptions (`desc`).** Two to four short sentences in 해요체, like unit 3: when to use the
   form, how to build it (by final consonant or vowel), and the one caution a beginner needs. Cover what
   the syllabus note says. The learner reads the translation, so each translation must be complete and
   clear on its own. The three examples show different sides of the rule (for instance 하고, 와, 과).

9. **Dialogue.** Lines alternate; nobody speaks twice in a row. Without a third speaker: exactly 8 lines
   between `learner` and `partner`. With a third speaker (`other`, named in the syllabus): 8 to 10 lines,
   and both learner and partner still speak. One or two short sentences per line. The dialogue uses each
   grammar block of the unit at least once and sounds like two real people.

10. **Check questions.** Five per unit, ids `<unit id>-q1` … `-q5`, as the syllabus line "Check questions"
    lists them. `q` starts with an instruction line that ends in `고르세요.`; the forms in use:
    - `빈칸에 알맞은 것을 고르세요.\n저는 커피(     ) 마셔요.` (blank = five spaces in parentheses)
    - `질문에 맞는 대답을 고르세요.\n가: 오늘 뭐 해요?\n나: (     )`
    - `맞는 문장을 고르세요.` (four sentences as options)
    - `'먹다'를 알맞게 바꾼 것을 고르세요.\n저는 밥을 (     ).`
    - `바르게 읽은 것을 고르세요.\n3시 30분` (number units)
    Exactly one option is right, and each wrong option is wrong by a rule taught up to this unit, not just
    less natural. Four different options of the same kind. Spread the right answers: no position (1 to 4)
    is the answer more than twice in a unit. `exp` gives the reason in one or two sentences in six
    languages and never names an option by number (no ①, no "2번"). `vocab` holds one to three words that
    occur in that question, each in six languages; for a word of the unit copy its glosses from the unit's
    word list.

## Before a unit goes in

1. Read the finished unit as a strict Korean teacher: every sentence correct and natural, no grammar from a
   later unit, each translation says what the Korean says, slots only in the safe forms.
2. Have someone who has not seen the answers solve the five check questions from the question text and the
   options alone, and compare with `answer`. Fix any question where the answers differ or a second option
   can be defended.
3. Give the quiz words the same glosses as the unit word lists.

## Syllabus: 초급 1 (b1), 20 units

A unit may use the grammar of its own row and of every row above it, nothing from the rows below.

### Units 1 to 3

- **b1-u01 자기소개**. Words: 저, 이름, 나라, 사람, 한국, 직업, 학생, 회사원, 주부, 친구. Grammar: N은/는 / N이에요/예요 (N입니다)
- **b1-u02 가족**. Words: 가족, 아버지, 어머니, 남편, 아내, 아이, 동생, 사진, 누구, 있다. Grammar: N이/가 / N이/가 아니에요
- **b1-u03 일상생활**. Words: 오늘, 밥, 먹다, 마시다, 보다, 만나다, 공부하다, 한국어, 일하다, 요리하다. Grammar: V-아요/어요 (해요) / N을/를, N도

### Units 4 to 20

#### b1-u04 학교

- goal.ko (use exactly): 학교에 있는 것과 누구의 물건인지 말할 수 있어요.
- Words, in this order (10): 학교 (school), 교실 (classroom), 도서관 (library), 선생님 (teacher), 책 (book), 가방 (bag), 읽다 (to read), 배우다 (to learn), 많다 (to be many, much), 재미있다 (to be fun, interesting)
- Grammar blocks, patterns exactly as written:
  1. `N하고 N, N와/과 N`: 'and' between two nouns. 하고: after any noun, spoken style. 와 after a vowel, 과 after a final consonant. Also 'N하고 (같이)' = with someone: 친구하고 공부해요. The three examples show 하고, 와 and 과 once each.
  2. `N의`: Possession ('s / of). Pronounced [에]. 저의 becomes 제. Often dropped in speech (선생님 책). With names: '{partner} 씨의 가방'.
- dialogue.situation.ko (use exactly): {partner} 씨가 {learner} 씨의 한국어 교실에 처음 왔어요. 두 사람이 교실과 도서관을 구경해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: Not yet available: place particles 에/에서 (unit 7), past tense (unit 8), 안/-지 않다 (unit 5). Build sentences with '여기는/여기가 N이에요', 'N이/가 있어요', 'N이/가 많아요', 'N을/를 읽어요/배워요', '누구의 N이에요?'.
- Check questions: One question each on: 와/과; 하고; 의; an answer to 누구의 …?; a vocabulary-in-context blank (for example 책이 많아요. 여기는 (     )이에요.).

#### b1-u05 날씨

- goal.ko (use exactly): 날씨와 계절을 말할 수 있어요.
- Words, in this order (12): 날씨 (weather), 봄 (spring), 여름 (summer), 가을 (autumn), 겨울 (winter), 비 (rain), 눈 (snow), 오다 (to come (비가 오다: it rains)), 덥다 (to be hot (weather)), 춥다 (to be cold (weather)), 따뜻하다 (to be warm), 좋다 (to be good, nice)
- Grammar blocks, patterns exactly as written:
  1. `V/A-습니다/ㅂ니다, -습니까/ㅂ니까?`: Formal polite ending (news, weather forecasts, announcements, presentations, written test passages). Stem with final consonant: -습니다 (먹습니다, 좋습니다, 덥습니다). Stem ending in a vowel: -ㅂ니다 (옵니다, 봅니다, 공부합니다, 따뜻합니다). Question: -습니까?/-ㅂ니까? Do not use stems ending in ㄹ (살다, 만들다, 알다, 달다, 멀다) in this form anywhere before unit 20.
  2. `안 V/A, V/A-지 않아요`: Negation. 안 goes right before the verb or adjective (안 와요, 안 추워요). 'N하다' verbs: N + 안 해요 (공부 안 해요), but 하다-adjectives keep together (안 따뜻해요). -지 않아요 attaches to the stem (춥지 않아요, 오지 않아요). 있다 becomes 없다 and N이에요 becomes N이/가 아니에요, never 안.
  3. `'ㅂ' 불규칙: 덥다 → 더워요`: Stems ending in ㅂ change ㅂ to 우 before -어요: 덥다 → 더워요, 춥다 → 추워요 (later 맵다 → 매워요, 고맙다 → 고마워요). The -습니다 form does not change: 덥습니다, 춥습니다.
- dialogue.situation.ko (use exactly): 두 사람이 오늘 날씨와 {country}의 날씨를 이야기해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: Still no past tense, no 에/에서. Say '{country} 날씨는 어때요?', '한국의 겨울은 추워요', '{country}도 추워요?'. '어때요?' is allowed as a set phrase.
- Check questions: One question each on: -습니다 or -ㅂ니다; where 안 goes (공부 안 해요); -지 않아요; the ㅂ change (춥다 → 추워요); a season or weather word in context.

#### b1-u06 친구

- goal.ko (use exactly): 친구한테 선물을 주고 편지를 쓰는 일을 말할 수 있어요.
- Words, in this order (10): 선물 (present, gift), 주다 (to give), 받다 (to receive), 편지 (letter), 쓰다 (to write), 전화하다 (to phone, call), 꽃 (flower), 좋아하다 (to like), 고맙다 (to be thankful), 자주 (often)
- Grammar blocks, patterns exactly as written:
  1. `N한테, N에게`: 'to' a person, with 주다, 쓰다, 전화하다. 한테 in speech, 에게 in writing. No change by final consonant. After a name slot write '{partner} 씨한테'. (With 받다, 한테 means 'from': keep that out of the quiz.)
  2. `N만`: 'only'. Takes the place of 을/를 and 이/가 (물만 마셔요), or follows another particle (친구한테만 줘요).
  3. `'으' 탈락: 쓰다 → 써요`: Stems ending in ㅡ drop ㅡ before -아요/어요: 쓰다 → 써요, 크다 → 커요. If the syllable before has ㅏ or ㅗ, add 아요: 바쁘다 → 바빠요, 아프다 → 아파요. Otherwise 어요: 예쁘다 → 예뻐요. The -습니다 form does not change: 씁니다.
- dialogue.situation.ko (use exactly): {learner} 씨가 고향 친구한테 편지를 써요. {partner} 씨가 그것을 보고 물어봐요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: Present tense only (past is unit 8). 고맙다 → 고마워요 follows the ㅂ rule from unit 5. 주다 → 줘요.
- Check questions: One question each on: 한테; 만; the ㅡ drop (쓰다 → 써요 or 바쁘다 → 바빠요); 주다 or 받다 in context; an answer to a question such as 누구한테 편지를 써요?

#### b1-u07 위치

- goal.ko (use exactly): 사람과 물건이 어디에 있는지, 어디에서 무엇을 하는지 말할 수 있어요.
- Words, in this order (12): 어디 (where), 집 (house, home), 방 (room), 회사 (company, office), 가다 (to go), 없다 (to not have, there is not), 위 (on, above), 아래 (under, below), 앞 (front), 뒤 (behind), 옆 (beside, next to), 안 (inside)
- Grammar blocks, patterns exactly as written:
  1. `N에 있어요/없어요, N에 가요/와요`: 에 marks the place where a person or thing is (책이 가방 안에 있어요), and the place you go or come to (학교에 가요).
  2. `N에서 V`: Place where an action happens: 도서관에서 책을 읽어요. Contrast with 에: 집에 있어요 / 집에서 요리해요.
- dialogue.situation.ko (use exactly): {partner} 씨가 {learner} 씨한테 전화해요. 지금 어디에 있는지, 뭐 하는지 이야기해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: Still no past tense. Set phrases allowed: 여보세요, 지금. Extra nouns you may use with a translation: 책상 (desk), 의자 (chair).
- Check questions: Two questions on 에 against 에서; one on a position word (위, 아래, 앞, 뒤, 옆, 안) decided by a short description; one answer to 어디에 있어요? or 어디에 가요?; one on 있다/없다.

#### b1-u08 날짜

- goal.ko (use exactly): 날짜와 요일을 말하고, 지난 일을 말할 수 있어요.
- Words, in this order (12): 날짜 (date), 월 (month), 일 (day (of the month)), 요일 (day of the week), 며칠 (what date, how many days), 언제 (when), 어제 (yesterday), 내일 (tomorrow), 주말 (weekend), 생일 (birthday), 지난주 (last week), 다음 주 (next week)
- Grammar blocks, patterns exactly as written:
  1. `V/A-았어요/었어요`: Past. Stem vowel ㅏ or ㅗ: -았어요 (받았어요, 좋았어요). Other vowels: -었어요 (먹었어요, 읽었어요). 하다 → 했어요. Contracted forms: 가다 → 갔어요, 오다 → 왔어요, 보다 → 봤어요, 만나다 → 만났어요, 마시다 → 마셨어요, 배우다 → 배웠어요, 주다 → 줬어요, 쓰다 → 썼어요, 덥다 → 더웠어요. Nouns: N이었어요/였어요.
  2. `N에 (시간)`: Time particle: 주말에, 토요일에, 시월 구 일에, 생일에. Not used with 오늘, 어제, 내일, 지금, 언제, 매일.
  3. `숫자 1: 일, 이, 삼 … 과 날짜`: Sino-Korean numbers. The description lists them with digits: 1 일, 2 이, 3 삼, 4 사, 5 오, 6 육, 7 칠, 8 팔, 9 구, 10 십, 11 십일, 20 이십, 31 삼십일. Dates: N월 N일. 6월 is 유월 and 10월 is 시월. Ask '몇 월 며칠이에요?' and '무슨 요일이에요?'. Days: 월요일, 화요일, 수요일, 목요일, 금요일, 토요일, 일요일.
- dialogue.situation.ko (use exactly): 두 사람이 지난 주말에 한 일과 생일 날짜를 이야기해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: In every sentence that is read aloud, write numbers in Hangul (시월 구 일, 십이월 이십오 일). Digits may appear in the grammar description and in quiz questions.
- Check questions: One question each on: a past form (-았어요/-었어요/했어요); time 에 (including a word that takes no 에); reading a date (for example '6월 6일' → 유월 육 일); an answer to 생일이 언제예요? or 어제 뭐 했어요?; 맞는 문장.

#### b1-u09 운동

- goal.ko (use exactly): 잘하는 운동과 못하는 운동, 운동하는 때를 말할 수 있어요.
- Words, in this order (12): 운동하다 (to exercise), 수영하다 (to swim), 축구 (soccer), 테니스 (tennis), 치다 (to play (tennis, piano), to hit), 자전거 (bicycle), 타다 (to ride, get on), 잘 (well), 조금 (a little), 매일 (every day), 아침 (morning, breakfast), 저녁 (evening, dinner)
- Grammar blocks, patterns exactly as written:
  1. `못 V, V-지 못해요`: 'cannot'. 못 goes right before the verb (못 가요, 못 타요, 못 먹어요); with 'N하다' verbs: N + 못 해요 (운동 못 해요). -지 못해요 attaches to the stem (타지 못해요). For skill say 'N을/를 잘해요 / 잘 못해요 / 못해요' (수영을 잘해요, 테니스를 못해요). 안 = do not, 못 = cannot.
  2. `N부터 N까지`: 'from … until …' for time: 월요일부터 금요일까지, 아침부터 저녁까지, 오늘부터. Clock times come in unit 10, so do not use 시 here.
- dialogue.situation.ko (use exactly): 두 사람이 무슨 운동을 하는지 이야기하고, 주말에 같이 운동하기로 해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: Suggest with -아요/어요 ('토요일에 같이 자전거를 타요') because -(으)ㄹ까요 is unit 10. 축구는 '하다', 테니스는 '치다', 자전거는 '타다'. Do not make a quiz question depend on the spacing of 못해요 / 못 해요.
- Check questions: One question each on: where 못 goes (자전거를 못 타요); -지 못해요; 부터/까지; the right verb for a sport (테니스를 쳐요, 자전거를 타요); an answer to 무슨 운동을 해요? or 수영을 잘해요?

#### b1-u10 약속

- goal.ko (use exactly): 시간을 말하고 약속을 정할 수 있어요.
- Words, in this order (12): 약속 (appointment, promise), 시간 (time), 몇 (how many, what (number)), 시 (o'clock), 분 (minute), 오전 (a.m., morning), 오후 (p.m., afternoon), 점심 (lunch), 같이 (together), 기다리다 (to wait), 늦다 (to be late), 괜찮다 (to be okay, fine)
- Grammar blocks, patterns exactly as written:
  1. `V-(으)ㄹ까요?, V-(으)ㅂ시다`: 'Shall we …?' Stem with final consonant: -을까요 (먹을까요). Vowel stem: -ㄹ까요 (만날까요, 볼까요). A usual answer: '네, 좋아요. 같이 봐요.' -(으)ㅂ시다 means 'let's' in a formal tone (먹읍시다, 갑시다); it is not used to elders. Do not use 듣다, 걷다 or ㄹ stems here.
  2. `V/A-고`: 'and': joins two actions or states. 밥을 먹고 영화를 봐요. 오늘은 춥고 눈이 와요. The first verb takes no tense ending.
  3. `숫자 2: 하나, 둘, 셋 … 과 시간`: Native Korean numbers: 하나, 둘, 셋, 넷, 다섯, 여섯, 일곱, 여덟, 아홉, 열, 열하나, 열둘. Before 시 they are 한 시, 두 시, 세 시, 네 시, 다섯 시 … 열두 시. Minutes use the numbers of unit 8: 십 분, 삼십 분 (also 반). '몇 시예요?' '오후 세 시 삼십 분이에요.' Time takes 에: 세 시에 만나요.
- dialogue.situation.ko (use exactly): 두 사람이 토요일에 만날 시간과 장소를 정해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: Write clock times in Hangul in spoken sentences (오후 두 시 삼십 분). Digits may appear in the grammar description and in quiz questions.
- Check questions: One question each on: -을까요 or -ㄹ까요; -고; reading a time ('3시 30분' → 세 시 삼십 분); an answer to 몇 시에 만날까요?; 맞는 문장.

#### b1-u11 음식

- goal.ko (use exactly): 먹고 싶은 음식과 맛을 말하고 주문할 수 있어요.
- Words, in this order (12): 음식 (food), 식당 (restaurant), 메뉴 (menu), 주문하다 (to order), 맛 (taste), 맛있다 (to be delicious), 맵다 (to be spicy), 짜다 (to be salty), 달다 (to be sweet), 물 (water), 비빔밥 (bibimbap (rice mixed with vegetables)), 불고기 (bulgogi (marinated grilled beef))
- Grammar blocks, patterns exactly as written:
  1. `V/A-아서/어서 (이유)`: Reason: 'because, so'. Same vowel rule as -아요/어요: 맛있어서, 좋아서, 매워서 (맵다), 바빠서. No past ending before it (먹었어서 is wrong; say 먹어서). Not used when the second half is a request or a suggestion.
  2. `V-고 싶어요`: 'want to': the speaker's wish, or a question to the listener. 비빔밥을 먹고 싶어요. 뭐 먹고 싶어요? For another person the form is -고 싶어 해요 (mention it in one short clause only).
- dialogue.situation.ko (use exactly): 두 사람이 식당에서 메뉴를 보고 음식을 주문해요.
- Third speaker: `other` with name.ko "직원"
- Notes: The staff member (other: 직원) says one or two lines with set phrases such as '어서 오세요.', '주문하시겠어요?', '네, 알겠습니다.' Order with 'N 주세요': '비빔밥 하나하고 불고기 하나 주세요.' 달다 → 달아요 (do not use the -ㅂ니다 form of 달다).
- Check questions: One question each on: an -아서/어서 form (맵다 → 매워서); -고 싶어요; choosing the matching reason and result; an answer to 뭐 먹고 싶어요?; 맞는 문장 (past ending before -아서 is wrong).

#### b1-u12 쇼핑

- goal.ko (use exactly): 값을 묻고, 물건을 비교해서 살 수 있어요.
- Words, in this order (12): 쇼핑하다 (to shop), 사다 (to buy), 얼마 (how much), 원 (won (Korean money)), 싸다 (to be cheap), 비싸다 (to be expensive), 옷 (clothes), 운동화 (sneakers), 시장 (market), 가게 (shop, store), 크다 (to be big), 작다 (to be small)
- Grammar blocks, patterns exactly as written:
  1. `V/A-지만`: 'but': 이 옷은 예쁘지만 비싸요. 운동화가 싸지만 작아요. Past: -았/었지만.
  2. `N보다 (더)`: 'than': 시장이 가게보다 (더) 싸요. Pattern: A이/가 B보다 (더) + adjective.
  3. `가격과 개수: 백·천·만 원, 한 개·두 개`: Prices use the numbers of unit 8 with 백 (100), 천 (1,000), 만 (10,000): 오백 원, 천 원 (not 일천 원), 삼천오백 원, 만 원 (not 일만 원), 이만 오천 원. '얼마예요?' Counting things uses the numbers of unit 10 with 개: 한 개, 두 개, 세 개, 네 개, 다섯 개. Order: 사과 두 개.
- dialogue.situation.ko (use exactly): 두 사람이 시장에서 운동화를 사요.
- Third speaker: `other` with name.ko "가게 주인"
- Notes: The shopkeeper (other: 가게 주인) says two or three lines ('어서 오세요.', '삼만 원이에요.'). 크다 → 커요 (unit 6 rule). Prices in spoken sentences are written in Hangul. Digits may appear in the grammar description and in quiz questions.
- Check questions: One question each on: -지만 against -고 by meaning; 보다; reading a price ('15,000원' → 만 오천 원); a counter ('사과 2개' → 사과 두 개); an answer to 얼마예요? or 맞는 문장.

#### b1-u13 취미

- goal.ko (use exactly): 취미와 할 수 있는 것, 요즘 하고 있는 것을 말할 수 있어요.
- Words, in this order (12): 취미 (hobby), 노래하다 (to sing), 음악 (music), 듣다 (to listen), 춤추다 (to dance), 그림 (picture, painting), 그리다 (to draw, paint), 찍다 (to take (a photo)), 피아노 (piano), 등산하다 (to hike, climb a mountain), 게임 (game), 요즘 (these days)
- Grammar blocks, patterns exactly as written:
  1. `V-(으)ㄹ 수 있어요/없어요`: 'can / cannot'. Stem with final consonant: -을 수 (읽을 수 있어요, 찍을 수 있어요). Vowel stem: -ㄹ 수 (칠 수 있어요, 그릴 수 있어요). 듣다 → 들을 수 있어요.
  2. `V-고 있어요`: 'be doing' now, or these days: 지금 음악을 듣고 있어요. 요즘 피아노를 배우고 있어요.
  3. `'ㄷ' 불규칙: 듣다 → 들어요`: In 듣다 and 걷다 (to walk), ㄷ becomes ㄹ before an ending that starts with a vowel: 들어요, 들었어요, 들을까요, 걸어요. Before a consonant nothing changes: 듣고, 듣습니다, 듣지만. 받다 is regular: 받아요.
- dialogue.situation.ko (use exactly): 두 사람이 서로 취미를 묻고, 같이 할 수 있는 것을 찾아요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: 사진을 찍다, 그림을 그리다, 피아노를 치다, 게임을 하다.
- Check questions: One question each on: -을 수 or -ㄹ 수; -고 있어요; 듣다 → 들어요; the right verb for a hobby (사진을 찍어요, 그림을 그려요); an answer to 취미가 뭐예요?

#### b1-u14 여행

- goal.ko (use exactly): 여행 계획과 여행 전에 할 일을 말할 수 있어요.
- Words, in this order (12): 여행 (trip, travel), 바다 (sea), 산 (mountain), 고향 (hometown), 비행기 (airplane), 호텔 (hotel), 표 (ticket), 예약하다 (to reserve, book), 구경하다 (to look around, sightsee), 휴가 (vacation, leave), 준비하다 (to prepare), 짐 (luggage)
- Grammar blocks, patterns exactly as written:
  1. `V-(으)ㄹ 거예요`: Future plan: 'will, be going to'. Stem with final consonant: -을 거예요 (먹을 거예요). Vowel stem: -ㄹ 거예요 (갈 거예요, 예약할 거예요). 듣다 → 들을 거예요.
  2. `V-기 전에`: 'before doing': 여행을 가기 전에 호텔을 예약해요. With a noun: 여행 전에.
  3. `V-(으)려고 (해요)`: 'intend to / in order to': 표를 사려고 해요. 바다를 보려고 제주도에 가요. Stem with final consonant: -으려고 (먹으려고). Vowel stem: -려고.
- dialogue.situation.ko (use exactly): 두 사람이 휴가 계획을 이야기해요. {learner} 씨는 {country}에 갈 거예요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: 짐을 싸다 (to pack) may be used with a translation. '{country}에 갈 거예요', '{country}의 바다' are safe forms.
- Check questions: One question each on: -을 거예요 or -ㄹ 거예요; -기 전에 (which thing comes first); -(으)려고; an answer to 휴가에 뭐 할 거예요?; 맞는 문장.

#### b1-u15 건강

- goal.ko (use exactly): 아픈 곳을 말하고, 조언하는 말을 이해할 수 있어요.
- Words, in this order (12): 건강 (health), 아프다 (to be sick, to hurt), 머리 (head), 배 (stomach, belly), 목 (throat, neck), 감기 (a cold), 열 (fever), 약 (medicine), 병원 (hospital, clinic), 약국 (pharmacy), 쉬다 (to rest), 푹 (deeply, fully (rest, sleep))
- Grammar blocks, patterns exactly as written:
  1. `V-(으)세요, V-지 마세요`: Polite request or advice: 'please do / please don't'. Stem with final consonant: -으세요 (읽으세요, 받으세요). Vowel stem: -세요 (쉬세요, 가세요). 먹다 and 마시다 → 드세요 (special form). 듣다 → 들으세요. Negative: -지 마세요 (가지 마세요, 먹지 마세요).
  2. `V-(으)ㄴ 후에`: 'after doing'. Stem with final consonant: -은 후에 (먹은 후에). Vowel stem: -ㄴ 후에 (쉰 후에, 본 후에). With a noun: 식사 후에.
- dialogue.situation.ko (use exactly): {learner} 씨가 감기에 걸렸어요. {partner} 씨가 걱정해서 말해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: Expressions with a translation: 머리가 아파요, 열이 나요, 감기에 걸렸어요, 약을 먹다 (advice form: 약을 드세요). 아프다 → 아파요 (unit 6 rule).
- Check questions: One question each on: -으세요 or -세요; -지 마세요 by meaning; -은 후에 or -ㄴ 후에; 약국 or 병원 in context; an answer to 어디가 아파요?

#### b1-u16 교통

- goal.ko (use exactly): 가는 방법과 걸리는 시간을 묻고 말할 수 있어요.
- Words, in this order (12): 교통 (transportation, traffic), 버스 (bus), 지하철 (subway), 택시 (taxi), 기차 (train), 역 (station), 정류장 (bus stop), 내리다 (to get off), 갈아타다 (to transfer, change (lines)), 걸리다 (to take (time)), 가깝다 (to be near, close), 어떻게 (how)
- Grammar blocks, patterns exactly as written:
  1. `N에서 N까지`: 'from (place) to (place)': 집에서 회사까지 지하철을 타요. With 걸리다: 삼십 분 걸려요. '얼마나 걸려요?' (For time, 부터 … 까지 from unit 9.)
  2. `V-(으)십시오`: Formal polite command, used in announcements, signs and written instructions. Stem with final consonant: -으십시오 (앉으십시오, 읽으십시오). Vowel stem: -십시오 (내리십시오, 기다리십시오). Negative: -지 마십시오. In conversation people say -(으)세요.
- dialogue.situation.ko (use exactly): {learner} 씨가 서울역에 가려고 해요. {partner} 씨한테 가는 방법을 물어요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: The dialogue stays in 해요체; -(으)십시오 appears in the grammar examples as announcement or sign sentences (다음 역에서 내리십시오. 잠시만 기다리십시오.). 가깝다 → 가까워요 (unit 5 rule). 멀다 (to be far) → 멀어요 may be used with a translation. Do not write 'N(으)로' for means of transport: it is unit 18. Say 버스를 타요, 지하철을 타고 가요.
- Check questions: One question each on: 에서 … 까지; an -(으)십시오 form; an answer to 얼마나 걸려요? or 어떻게 가요?; 역 or 정류장 in context; 맞는 문장.

#### b1-u17 집들이

- goal.ko (use exactly): 집들이에 초대하고, 해야 하는 일을 말할 수 있어요.
- Words, in this order (12): 집들이 (housewarming party), 초대하다 (to invite), 이사하다 (to move (house)), 새 (new), 손님 (guest), 휴지 (toilet paper, tissue), 세제 (detergent), 만들다 (to make), 청소하다 (to clean), 축하하다 (to congratulate), 필요하다 (to be needed, necessary), 먼저 (first, beforehand)
- Grammar blocks, patterns exactly as written:
  1. `V/A-아야/어야 돼요`: 'must, have to'. Stem vowel ㅏ or ㅗ: -아야 돼요 (가야 돼요, 사야 돼요). Other vowels: -어야 돼요 (먹어야 돼요, 만들어야 돼요). 하다 → 해야 돼요. -아야/어야 해요 means the same.
  2. `V/A-고요`: Adds one more thing to what was just said, in conversation: '집이 넓어요. 방도 많고요.' '네, 음식도 만들었고요.'
- dialogue.situation.ko (use exactly): 두 사람이 친구 지은 씨의 집들이에 초대를 받았어요. 무엇을 사 가야 하는지 이야기해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: In Korea people often bring 휴지 or 세제 to a housewarming: let the dialogue show it. '사 가다' (to buy and take) may be used with a translation. '이사를 축하해요.' Do not use the -ㅂ니다 or -(으)세요 form of 만들다 (ㄹ rule is unit 20).
- Check questions: One question each on: an -아야/어야 돼요 form (청소하다 → 청소해야 돼요); -고요 as a follow-up; 집들이 or 손님 in context; an answer to 집들이에 뭘 사 가야 돼요?; 맞는 문장.

#### b1-u18 여가

- goal.ko (use exactly): 여가 시간에 하는 일과 이유를 말하고, 무엇으로 가는지 말할 수 있어요.
- Words, in this order (12): 여가 (leisure, free time), 공연 (performance, show), 콘서트 (concert), 박물관 (museum), 산책하다 (to take a walk), 길 (road, street), 막히다 (to be jammed, blocked), 일찍 (early), 보통 (usually), 가끔 (sometimes), 심심하다 (to be bored), 바쁘다 (to be busy)
- Grammar blocks, patterns exactly as written:
  1. `N(으)로 (수단·방향)`: 'by' a means of transport or a tool, and 'toward' a direction. No final consonant, or final ㄹ: 로 (버스로, 택시로, 지하철로). Other final consonants: 으로 (오른쪽으로, 박물관으로).
  2. `V/A-(으)니까`: Reason: 'because, since', used especially before a suggestion or a request: 길이 막히니까 지하철로 갑시다. 시간이 없으니까 택시를 탈까요? Stem with final consonant: -으니까. Vowel stem: -니까. 덥다 → 더우니까, 듣다 → 들으니까. Past: -았/었으니까. (-아서/어서 cannot be followed by a suggestion or a command.)
- dialogue.situation.ko (use exactly): 두 사람이 주말에 콘서트에 가기로 해요. 무엇을 타고 갈지 정해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: -(으)러 is unit 19: say '콘서트에 갈까요?', '공연을 볼까요?'. 바쁘다 → 바빠요 (unit 6 rule).
- Check questions: One question each on: 로 or 으로; -(으)니까 against -아서/어서 before a suggestion; a -(으)니까 form (막히다 → 막히니까); 보통, 가끔 or another word in context; an answer to 주말에 보통 뭐 해요?

#### b1-u19 길 찾기

- goal.ko (use exactly): 길을 묻고, 가는 길을 설명할 수 있어요.
- Words, in this order (12): 오른쪽 (right side), 왼쪽 (left side), 똑바로 (straight), 건너다 (to cross), 횡단보도 (crosswalk), 사거리 (intersection), 은행 (bank), 편의점 (convenience store), 우체국 (post office), 근처 (nearby, vicinity), 찾다 (to look for, find), 걷다 (to walk)
- Grammar blocks, patterns exactly as written:
  1. `V-(으)러 가요/와요`: 'go / come in order to do'. Stem with final consonant: -으러 (먹으러, 찾으러). Vowel stem or ㄹ stem: -러 (사러, 보러, 만들러). Only before verbs of movement (가다, 오다).
  2. `N(이)랑`: 'and / with', casual spoken style, same meaning as 하고. With final consonant: 이랑 (동생이랑). Without: 랑 (친구랑).
- dialogue.situation.ko (use exactly): {learner} 씨가 우체국을 찾고 있어요. {partner} 씨한테 전화해서 길을 물어요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: Directions: 똑바로 가세요, 사거리에서 오른쪽으로 가세요, 횡단보도를 건너세요, 은행 옆에 있어요. 걷다 → 걸어요 (unit 13 rule); '걸어서 오 분 걸려요' is fine. Do not use 돌다 (its -(으)세요 form needs the ㄹ rule of unit 20).
- Check questions: One question each on: -으러 or -러; 이랑 or 랑; a direction decided by a short description; a place word in context (편지를 보내러 (     )에 가요.); an answer to 우체국이 어디에 있어요?

#### b1-u20 방문

- goal.ko (use exactly): 어른께 높임말로 말하고, 어른에 대해 높여서 말할 수 있어요.
- Words, in this order (12): 방문하다 (to visit), 부모님 (parents), 할머니 (grandmother), 할아버지 (grandfather), 댁 (home (honorific)), 계시다 (to be, stay (honorific)), 드시다 (to eat, drink (honorific)), 주무시다 (to sleep (honorific)), 드리다 (to give (to an elder)), 살다 (to live), 인사하다 (to greet), 처음 (first, for the first time)
- Grammar blocks, patterns exactly as written:
  1. `V/A-(으)시- (-(으)세요, -(으)셨어요)`: Honorific for the person who does the action (elders, guests, people you respect). Present: -(으)세요 (가세요, 읽으세요, 좋아하세요). Past: -(으)셨어요 (가셨어요, 읽으셨어요). Formal: -(으)십니다. Never used about yourself.
  2. `N께서, 높임 낱말`: 께서 is the honorific form of 이/가 (어머니께서). 께 is the honorific form of 한테 (할머니께 선물을 드려요). Special words: 있다 → 계시다, 먹다/마시다 → 드시다, 자다 → 주무시다, 주다 → 드리다 (when you give to an elder), 집 → 댁.
  3. `'ㄹ' 탈락: 살다 → 사세요, 삽니다`: Stems ending in ㄹ drop ㄹ before ㄴ, ㅂ, ㅅ: 살다 → 사세요, 삽니다 (but 살아요, 살고). 만들다 → 만드세요, 만듭니다. 알다 → 아세요, 압니다.
- dialogue.situation.ko (use exactly): {learner} 씨가 {partner} 씨의 부모님 댁을 방문해요. {partner} 씨의 어머니와 이야기해요.
- Third speaker: `other` with name.ko "어머니"
- Notes: The mother (other: 어머니) speaks warmly in 해요체; {learner} uses honorific forms about and to her. Set phrases with a translation: 처음 뵙겠습니다, 어서 와요. {partner} speaks at least one line. This dialogue may have up to 10 lines.
- Check questions: One question each on: an honorific -(으)세요 form; a special word (자다 → 주무세요, 있다 → 계세요); 께서 or 께; 드리다 against 주다; the ㄹ drop (살다 → 사세요).

## Syllabus: 초급 2 (b2), 20 units

Everything of 초급 1 is known from unit 1. A unit may also use the grammar of its own row and of every 초급 2
row above it, nothing from the rows below.

#### b2-u01 날씨

- goal.ko (use exactly): 날씨를 보고 느낀 것을 말하고, 일기 예보를 듣고 이해할 수 있어요.
- Words, in this order (12): 맑다 (to be clear, sunny), 흐리다 (to be cloudy), 구름 (cloud), 바람 (wind), 불다 (to blow), 우산 (umbrella), 기온 (temperature), 일기 예보 (weather forecast), 시원하다 (to be cool, refreshing), 쌀쌀하다 (to be chilly), 그치다 (to stop (rain, snow)), 장마 (rainy season)
- Grammar blocks, patterns exactly as written:
  1. `V/A-겠- (추측)`: A guess from what the speaker sees or knows now, and the style of weather forecasts: 곧 비가 오겠어요. 내일은 전국이 맑겠습니다. 와, 맛있겠어요! Stem + 겠 + 어요/습니다, no change by final consonant (춥겠어요, 불겠어요). For something already over: -았겠어요/었겠어요 (어제 많이 추웠겠어요). The learner has met 겠 inside set phrases (알겠습니다, 처음 뵙겠습니다): say in one clause that there it only sounds polite. The use for the speaker's own will (제가 하겠습니다) is not practised in this unit.
  2. `V/A-네요`: Said when the speaker notices something just now and reacts to it (mild surprise or admiration): 비가 많이 오네요. 오늘 날씨가 정말 좋네요. Stem + 네요, no change by final consonant (춥네요, 맑네요). ㄹ stems drop ㄹ: 불다 → 부네요, 살다 → 사네요, 멀다 → 머네요. Past: -았네요/었네요 (눈이 왔네요). Noun: N(이)네요 (벌써 가을이네요). Not for something the speaker has known for a long time.
- dialogue.situation.ko (use exactly): 두 사람이 같이 밖에 나가려고 해요. 하늘이 흐려서 일기 예보를 들어요.
- Third speaker: `other` with name.ko "일기 예보" (8 to 10 lines)
- Notes: The forecast (other: 일기 예보; its name in the other languages means 'Weather forecast') says exactly one line, in the -겠습니다 style. The other lines are learner and partner. Expressions with a translation: 비가 그치다, 바람이 불다, 구름이 많다, 하늘 (sky), 우산을 가져가다 (to take along). Temperatures in spoken sentences are written in Hangul (기온이 삼십 도예요; 도 = degree, with a translation). 불다 → 불어요, 붑니다, 부네요. Not yet available: noun modifiers (맑은 날, 시원한 바람: unit 3), so say 날씨가 맑아요, 바람이 시원해요; -아/어 보다 (unit 2); -는데 (unit 4); -(으)ㄹ게요 (unit 5); -(으)면 (unit 15); -(으)ㄹ 것 같다 (unit 20).
- Check questions: One question each on: -겠- as a guess from a clue (하늘이 흐려요. 곧 비가 (     ).); -네요 as the reaction to something just seen; the ㄹ drop before -네요 (불다 → 부네요); a weather word in context (우산, 그치다, 맑다 or 구름); 맞는 문장 or an answer to 오늘 날씨가 어때요?

#### b2-u02 쇼핑

- goal.ko (use exactly): 물건을 사기 좋은 곳을 추천하고, 한번 해 보라고 권할 수 있어요.
- Words, in this order (12): 백화점 (department store), 마트 (supermarket), 서점 (bookstore), 물건 (thing, goods), 가격 (price), 종류 (kind, type), 다양하다 (to be various, diverse), 복잡하다 (to be crowded, complicated), 조용하다 (to be quiet), 유명하다 (to be famous), 넓다 (to be spacious, wide), 추천하다 (to recommend)
- Grammar blocks, patterns exactly as written:
  1. `N한테서, N에게서`: 'from' a person, with 받다, 배우다, 듣다 and 빌리다 (to borrow; with a translation): 친구한테서 선물을 받았어요. 동생한테서 그 이야기를 들었어요. 한테서 mainly in speech, 에게서 in speech and writing; no change by final consonant. In speech 서 is often dropped (친구한테 들었어요). After a name slot: '{partner} 씨한테서'. For an elder 께 is used (할머니께 받았어요): one clause at most.
  2. `V-아/어 보다 (-아/어 보세요)`: 'try doing' something. With -(으)세요 it recommends: 남대문 시장에 가 보세요. 이 옷을 한번 입어 보세요. In the past it tells that one has tried it: 그 백화점에 가 봤어요. 아직 안 가 봤어요. Same vowel rule as -아요/어요: 가 보다, 먹어 보다, 해 보다, 들어 보다 (듣다), 걸어 보다 (걷다), 써 보다. Written with a space. The verb 보다 itself is not used in this form.
  3. `V-아서/어서 (순서)`: Two actions in order by the same person, where the second happens in the place or state reached by the first: 시장에 가서 과일을 사요. 친구를 만나서 같이 쇼핑했어요. 여기 앉아서 기다리세요. Usual first verbs: 가다, 오다, 만나다, 사다, 만들다, 앉다, 내리다. No tense on the first verb (갔어서 is wrong). Unlike the reason -아서/어서 of 초급 1, a request or suggestion may follow: 백화점에 가서 구경해 보세요. -고 only lists two separate actions: 밥을 먹고 영화를 봤어요.
- dialogue.situation.ko (use exactly): {learner} 씨가 고향 가족한테 보낼 선물을 사려고 해요. {partner} 씨가 좋은 곳을 추천해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: Real, well-known place names are fine (남대문 시장, 명동, 인사동); no brand or shop names. Noun modifiers come in unit 3: not 유명한 시장 but 그 시장은 유명해요. 넓다 → 넓어요. 종류가 다양하다, 가격이 싸다, 물건이 많다, 사람이 많아서 복잡하다. 한번 (once, just) may be used with a translation. Not yet: -는데 (unit 4), -(으)ㄹ게요 (unit 5), -(으)면 (unit 15), -아/어 주다 (unit 12), -(으)ㄹ래요 (unit 8).
- Check questions: One question each on: 한테서 (with 받다 or 배우다; 한테 must not be among the options); an -아/어 보세요 form (입다 → 입어 보세요, 듣다 → 들어 보세요); -아서/어서 for order (가다 → 가서; a past ending before it is wrong); a place-state word in context (조용하다, 복잡하다, 유명하다, 넓다); an answer to a request for a recommendation (선물을 사고 싶어요. 어디가 좋아요?).

#### b2-u03 외모

- goal.ko (use exactly): 사람의 외모와 옷 색깔을 설명할 수 있어요.
- Words, in this order (12): 키 (height), 얼굴 (face), 생기다 (to look (a certain way)), 닮다 (to resemble, take after), 길다 (to be long), 짧다 (to be short), 예쁘다 (to be pretty), 멋있다 (to be stylish, cool), 색깔 (color), 빨갛다 (to be red), 파랗다 (to be blue), 하얗다 (to be white)
- Grammar blocks, patterns exactly as written:
  1. `A-(으)ㄴ N`: An adjective in front of a noun. Final consonant: -은 (작은 가방, 짧은 머리, 좋은 사람). Vowel: -ㄴ (큰 키, 예쁜 얼굴, 유명한 배우). ㄹ stem: drop ㄹ, add ㄴ (길다 → 긴 머리, 달다 → 단 음식). ㅂ irregular: -운 (춥다 → 추운 날씨, 맵다 → 매운 음식, 가깝다 → 가까운 곳). Adjectives with 있다/없다 take -는: 맛있는 음식, 멋있는 사람, 재미없는 영화. 어떤 N = what kind of N (어떤 사람이에요?).
  2. `V-는 N`: A verb (happening now, or usual) in front of a noun: 저기 가는 사람, 제가 좋아하는 색깔, 안경을 쓰고 있는 사람. Stem + 는, no change by final consonant (먹는, 읽는). ㄹ stems drop ㄹ: 살다 → 사는 집, 만들다 → 만드는 음식, 알다 → 아는 사람. 있다/없다: 있는, 없는. -는 is not put on an adjective (작는, 예쁘는 are wrong).
  3. `'ㅎ' 불규칙: 빨갛다 → 빨간, 빨개요`: Colour adjectives ending in ㅎ (빨갛다, 파랗다, 하얗다, and 노랗다 yellow, 까맣다 black) and 어떻다, 이렇다, 그렇다. Before -(으)ㄴ the ㅎ drops: 빨간, 파란, 하얀, 노란, 까만, 어떤. Before -아요/어요 the ㅎ drops and the vowel becomes ㅐ: 빨개요, 파래요, 노래요, 까매요, 어때요, 그래요 (하얗다 → 하얘요). Past: 빨갰어요. Before a consonant nothing changes: 빨갛습니다, 파랗고, 하얗지만. 좋다, 많다, 괜찮다, 넣다 are regular: 좋은, 좋아요.
- dialogue.situation.ko (use exactly): 두 사람이 {learner} 씨의 가족사진을 봐요. 누가 누구인지, 어떻게 생겼는지 이야기해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: The people in the photo are the learner's family (어머니, 아버지, 동생 from 초급 1); nothing is said about whether the partner has met them. Expressions with a translation: 키가 크다/작다, 머리가 길다/짧다 (머리 = hair here), 눈이 크다 (눈 = eye here; 초급 1 taught 눈 as snow, so the translation must make it clear), 옷을 입다 (to wear; a word of unit 16, usable here with its translation), 안경을 쓰다, 모자를 쓰다. For what someone has on: 빨간 옷을 입고 있어요, 하얀 모자를 쓰고 있는 사람. '어떻게 생겼어요?' asks what someone looks like. 닮다 is said in the past form for a present likeness: 저는 어머니를 닮았어요. 예쁘다 → 예뻐요, 길다 → 길어요, 깁니다. Not yet: the past and future verb modifiers (어제 만난 사람, 안경을 쓴 사람: unit 12; 만날 사람: unit 20); -는데 (unit 4); -(으)ㄹ게요 (unit 5); -지요? (unit 14).
- Check questions: One question each on: -은 or -ㄴ after an adjective (짧다 → 짧은, 길다 → 긴); -는 after a verb (제가 (     ) 색깔: 좋아하는); an adjective with 있다 (맛있는, 멋있는) against -은; a ㅎ form (빨갛다 → 빨간, or 파랗다 → 파래요); an answer to 그 사람은 어떻게 생겼어요?

#### b2-u04 장보기

- goal.ko (use exactly): 필요한 식재료를 말하고, 무엇을 만들어 먹을지 제안할 수 있어요.
- Words, in this order (12): 장을 보다 (to go grocery shopping), 고기 (meat), 생선 (fish (as food)), 채소 (vegetables), 과일 (fruit), 계란 (egg), 소금 (salt), 설탕 (sugar), 간장 (soy sauce), 냉장고 (refrigerator), 신선하다 (to be fresh), 넣다 (to put in)
- Grammar blocks, patterns exactly as written:
  1. `V-는데, A-(으)ㄴ데 (배경)`: Gives the background first; then comes a question, a suggestion, a request or the main point: 지금 마트에 가는데 뭐 필요해요? 냉장고에 고기가 없는데 같이 장을 보러 갈까요? 날씨가 좋은데 산책할까요? Verb and 있다/없다: -는데 (가는데, 먹는데, 있는데; ㄹ stem 만드는데). Adjective: -(으)ㄴ데 (좋은데, 비싼데, 매운데; ㄹ stem 단데, 먼데). Noun: N인데. Past: -았는데/었는데.
  2. `V-는 것 (-는 게 어때요?)`: Makes a verb work as a noun, 'doing': 저는 요리하는 것을 좋아해요. 혼자 장을 보는 것은 힘들어요. In speech 것이 → 게, 것을 → 걸, 것은 → 건, 것이에요 → 거예요. To suggest: V-는 게 어때요? (불고기를 만드는 게 어때요?). ㄹ stems drop ㄹ: 만드는 것, 노는 것.
- dialogue.situation.ko (use exactly): 두 사람이 마트에서 장을 봐요. {learner} 씨가 저녁에 {country} 음식을 만들려고 해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: '{country} 음식' is a safe form (a space after the slot). Only the background use of -는데 here: the sentence-final -는데요 and the contrast use ('but') are unit 9, so do not end a sentence in -는데요 and do not write a sentence where -는데 means 'but'. Expressions with a translation: 만들어 먹다 (to make and eat), 다 떨어지다 (to run out: 계란이 다 떨어졌어요), 힘들다 (to be hard, tiring). Counting with 개 from 초급 1 (계란 열 개). 신선한 채소, 맛있는 과일 are fine now (unit 3). 넣다 → 넣어요 (regular). Not yet: -(으)ㄹ게요 (unit 5), -(으)ㄹ래요 (unit 8), -(으)면 (unit 15), N(이)나 (unit 19), -아/어 주다 (unit 12).
- Check questions: One question each on: -는데 after a verb (가다 → 가는데); -(으)ㄴ데 after an adjective (좋다 → 좋은데, 비싸다 → 비싼데); -는 것 (저는 (     )을 좋아해요: 요리하는 것); an answer to a suggestion made with -는 게 어때요?; a food word in context (소금, 냉장고, 채소, 과일).

#### b2-u05 주문

- goal.ko (use exactly): 식당에서 음식을 고르고, 주문하고, 계산할 수 있어요.
- Words, in this order (12): 고르다 (to choose), 시키다 (to order (food)), 계산하다 (to pay (the bill)), 카드 (card), 현금 (cash), 숟가락 (spoon), 젓가락 (chopsticks), 그릇 (bowl, dish), 반찬 (side dish), 포장하다 (to pack up (to take out)), 배부르다 (to be full), 모르다 (to not know)
- Grammar blocks, patterns exactly as written:
  1. `V-(으)ㄹ게요`: The speaker decides or promises something now, said to the listener: 제가 계산할게요. 저는 비빔밥으로 할게요. 조금 이따가 다시 올게요. Final consonant: -을게요 (먹을게요). Vowel: -ㄹ게요 (갈게요). ㄹ stem: 만들게요. 듣다 → 들을게요. Said [ㄹ께요]. Only about 'I/we', only with verbs, never a question. A plan made earlier is -(으)ㄹ 거예요.
  2. `V-기 (-기가 쉬워요/어려워요/편해요/싫어요)`: Makes a verb into a noun, the name of an action, mostly before 쉽다, 어렵다, 편하다 (to be comfortable, easy), 힘들다, 좋다, 싫다 (to dislike, not want): 젓가락으로 먹기가 어려워요. 이 식당은 주문하기가 편해요. 오늘은 요리하기 싫어요. Stem + 기, no change (먹기, 만들기, 듣기). 가 is often dropped. Also in titles and lists: 듣기, 읽기, 쓰기. (-기 전에 of 초급 1 is the same -기.)
  3. `'르' 불규칙: 고르다 → 골라요`: Stems ending in 르: before -아요/어요 the ㅡ drops and ㄹ is doubled. Vowel before 르 is ㅏ or ㅗ → -ㄹ라요: 고르다 → 골라요, 모르다 → 몰라요, 빠르다 → 빨라요, 다르다 → 달라요. Otherwise → -ㄹ러요: 부르다 → 불러요, 배부르다 → 배불러요. Past: 골랐어요, 몰랐어요, 배불렀어요. With -아서/어서: 몰라서, 배불러서. Before a consonant or 으 nothing changes: 고르고, 모릅니다, 고르세요, 고를게요.
- dialogue.situation.ko (use exactly): 두 사람이 식당에서 메뉴를 고르고 주문해요. 다 먹은 후에 {learner} 씨가 계산해요.
- Third speaker: `other` with name.ko "직원" (8 to 10 lines)
- Notes: The staff member (other: 직원) speaks politely: '주문하시겠어요?', '네, 알겠습니다.', '맛있게 드세요.' (set phrase), '카드로 계산하시겠어요?'. Order with 'N 주세요' or 'N(으)로 할게요'. -아/어 주세요 is unit 12: not 포장해 주세요 but 이거 포장할 수 있어요? Counting dishes: 비빔밥 한 그릇, 두 그릇. Expressions with a translation: 배가 고프다, 더 (more), 이따가 (a little later). 시키다 means 주문하다 in everyday speech. No 르 verb was used in the -아요/어요 form before this unit. Not yet: -(으)ㄹ래요 (unit 8), -(으)면 (unit 15), -(으)ㄴ 적 (unit 6).
- Check questions: One question each on: -을게요 or -ㄹ게요 (form); 맞는 문장 about who can use -(으)ㄹ게요 (wrong options: a question, another person as subject, an adjective); -기 (젓가락으로 (     )가 어려워요: 먹기); a 르 form (고르다 → 골라요, 모르다 → 몰라요, or 배부르다 → 배불러요); a word in context (계산하다, 반찬, 숟가락, 현금).

#### b2-u06 휴가

- goal.ko (use exactly): 해 본 일을 말하고, 하기로 한 휴가 계획을 말할 수 있어요.
- Words, in this order (12): 보내다 (to spend (time); to send), 계획 (plan), 관광지 (tourist attraction), 경치 (scenery, view), 아름답다 (to be beautiful), 섬 (island), 해외 (abroad, overseas), 묵다 (to stay (overnight)), 출발하다 (to depart, leave), 도착하다 (to arrive), 작년 (last year), 내년 (next year)
- Grammar blocks, patterns exactly as written:
  1. `V-(으)ㄴ 적이 있어요/없어요`: Experience: 'have done / have never done'. 제주도에 간 적이 있어요. 한국에서 기차를 탄 적이 없어요. Final consonant: -은 적 (먹은 적, 묵은 적). Vowel: -ㄴ 적 (간 적, 본 적). ㄹ stem: 만든 적, 산 적 (살다). 듣다 → 들은 적. Often with -아/어 보다: 가 본 적이 있어요. Not for things people do every day.
  2. `V-기로 했어요`: A decision or an arrangement already made: 이번 휴가에 강릉에 가기로 했어요. 친구하고 토요일에 만나기로 했어요. Stem + 기로, then 하다, usually in the past. Deciding not to: 안 가기로 했어요 / 가지 않기로 했어요. Fixing something together: 그럼 같이 가기로 해요.
- dialogue.situation.ko (use exactly): 두 사람이 이번 휴가를 어떻게 보낼지 이야기해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: Place names are fine (제주도, 강릉, 경주, 여수). '{country}에 간 적이 있어요?' is a safe form (the partner is asked). 아름답다 → 아름다워요, 아름다운 (ㅂ rule). 묵다: 호텔에서 이틀 묵었어요 (이틀 = two days, with a translation). 이번 (this, this time) with a translation. The verb past modifier in general (간 곳, 본 영화) is unit 12: -(으)ㄴ 적 is learned here as one fixed form. Not yet: -(으)ㄹ래요 (unit 8), -(으)면 (unit 15), -(으)ㄹ 때 (unit 17), -는데요 at the end of a sentence and contrast -는데 (unit 9).
- Check questions: One question each on: -은 적 or -ㄴ 적 (먹다 → 먹은 적, 가다 → 간 적); an answer to a question about experience (제주도에 가 봤어요?); -기로 했어요; 출발하다/도착하다 or 작년/내년 in context; 맞는 문장.

#### b2-u07 건강

- goal.ko (use exactly): 병원에서 증상을 말하고, 의사의 말을 이해할 수 있어요.
- Words, in this order (12): 의사 (doctor), 증상 (symptom), 기침 (cough), 콧물 (runny nose), 심하다 (to be severe), 낫다 (to get better, recover), 붓다 (to swell), 다치다 (to get hurt), 주사를 맞다 (to get an injection), 처방전 (prescription), 차갑다 (to be cold (to the touch)), 조심하다 (to be careful)
- Grammar blocks, patterns exactly as written:
  1. `V/A-게`: Two uses. With an adjective it says how something is done, 'in a … way': 옷을 따뜻하게 입으세요. 크게 말하세요. 어제 늦게 잤어요. With a verb, most often -지 않게, it gives the aim, 'so that': 감기에 걸리지 않게 조심하세요. 늦지 않게 일찍 가세요. Stem + 게, no change (맵게, 짧게, 예쁘게, 맛있게). Some adverbs are words of their own: 많이 (not 많게), 빨리, 일찍, 조용히.
  2. `V-지 말고`: 'Don't do A; do B instead': 차가운 물을 마시지 말고 따뜻한 물을 드세요. 걱정하지 말고 푹 쉬세요. The second half is a request, a suggestion or the speaker's will: 택시를 타지 말고 걸어갈까요? It grows from -지 마세요 of 초급 1.
  3. `'ㅅ' 불규칙: 낫다 → 나아요`: In 낫다 (to get better), 붓다 (to swell), 짓다 (to build; to make rice or a name) the ㅅ drops before a vowel: 나아요, 나았어요, 나으세요, 나을 거예요, 나아서; 부어요, 부었어요; 지어요. The two vowels stay apart (나아요, not 나요). Before a consonant nothing changes: 낫고, 낫습니다, 낫지만. 웃다, 씻다, 벗다 are regular: 웃어요, 씻어요, 벗어요.
- dialogue.situation.ko (use exactly): {learner} 씨가 며칠 전부터 기침이 심하고 콧물이 나요. {partner} 씨와 같이 병원에 가서 의사와 이야기해요.
- Third speaker: `other` with name.ko "의사" (8 to 10 lines)
- Notes: The doctor (other: 의사) speaks politely: '어디가 아프세요?', '언제부터 아프셨어요?', '주사를 맞고 가세요.', '약은 하루에 세 번 드세요.' (하루 = a day, with a translation), '처방전을 드릴게요.' {partner} speaks at least one line. Expressions with a translation: 기침이 나다, 콧물이 나다, 목이 붓다, 다리를 다치다, 감기가 낫다, '빨리 나으세요.' (Get well soon). 차갑다 → 차가워요, 차가운 물 (ㅂ rule). Not yet: -(으)면 (unit 15: not 약을 먹으면 나아요 but 약을 먹고 푹 쉬세요. 금방 나을 거예요.), -(으)ㄹ 때 (unit 17), -아/어 주세요 (unit 12), -(으)ㄹ래요 (unit 8), -는데요 at the end of a sentence (unit 9).
- Check questions: One question each on: the adjective + 게 form in a sentence (따뜻하다 → 따뜻하게); -지 않게 or -지 말고 chosen by meaning; a ㅅ form (낫다 → 나았어요 or 나으세요); a symptom word in context (기침, 콧물, 붓다, 다치다); an answer to 어디가 아프세요?

#### b2-u08 영화

- goal.ko (use exactly): 보고 싶은 영화를 고르고 표를 예매하고, 영화를 본 느낌을 말할 수 있어요.
- Words, in this order (12): 영화 (movie), 영화관 (movie theater), 예매하다 (to book (a ticket) in advance), 자리 (seat), 매진 (sold out), 배우 (actor), 슬프다 (to be sad), 무섭다 (to be scary), 웃기다 (to be funny), 지루하다 (to be boring), 울다 (to cry), 웃다 (to laugh, smile)
- Grammar blocks, patterns exactly as written:
  1. `V-(으)ㄹ래요(?)`: Asks what the listener feels like doing, or says what the speaker feels like doing; friendly and informal: 오늘 저녁에 뭐 할래요? 같이 영화 볼래요? 저는 이 영화를 볼래요. 저는 안 볼래요. Final consonant: -을래요 (먹을래요, 앉을래요). Vowel: -ㄹ래요 (갈래요, 볼래요). ㄹ stem: 만들래요, 울래요. 듣다 → 들을래요, 걷다 → 걸을래요. Only verbs. To an elder or a customer say -(으)시겠어요? instead.
  2. `N밖에 (안/못/없다)`: 'only, nothing but', always followed by a negative word: 자리가 두 개밖에 없어요. 영화관까지 십 분밖에 안 걸려요. 너무 무서워서 조금밖에 못 봤어요. It feels like 'so few / so little'. 만 goes with a positive sentence: 두 개만 있어요. No change by final consonant.
- dialogue.situation.ko (use exactly): 두 사람이 오늘 저녁에 볼 영화를 고르고 표를 예매해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: The counter 장 for tickets (표 두 장) may be used with a translation. 매진이에요 / 매진됐어요 (sold out). 슬프다 → 슬퍼요, 슬픈 영화 (으 drop); 무섭다 → 무서워요, 무서운 영화 (ㅂ rule); 울다 → 울어요, 우는 아이; 웃기는 영화, 지루한 영화. No titles of real films, no real actors, no cinema brands. Not yet: -는데요 at the end and contrast -는데 (unit 9), -(으)면서 (unit 13), -(으)면 (unit 15), -(으)ㄹ 때 (unit 17), -거나 and (이)나 (unit 19).
- Check questions: One question each on: -을래요 or -ㄹ래요 (form); 밖에 with a negative ending (자리가 한 개(     ) 없어요, against 만, 도, 하고); a feeling word chosen from a result (영화가 너무 (     ) 많이 울었어요: 슬퍼서); 예매하다, 매진 or 자리 in context; an answer to 같이 영화 볼래요? or 뭐 볼래요?

#### b2-u09 휴일

- goal.ko (use exactly): 쉬는 날에 하는 일과 얼마나 자주 하는지 말하고, 서로 다른 점을 비교해서 말할 수 있어요.
- Words, in this order (12): 휴일 (holiday, day off), 늦잠 (sleeping in late), 낮잠 (nap), 자다 (to sleep), 일어나다 (to get up), 드라마 (TV drama), 낚시하다 (to fish, go fishing), 항상 (always), 거의 (almost; hardly), 전혀 (not at all), 일주일 (one week), 번 (time(s) (counter))
- Grammar blocks, patterns exactly as written:
  1. `V-는데요, A-(으)ㄴ데요`: At the end of a sentence. The speaker states a fact softly and waits for the listener's reaction, often to decline or disagree gently: 저는 추운 날씨를 안 좋아하는데요. 그날은 약속이 있는데요. It can also show admiration or surprise: 와, 경치가 정말 좋은데요! Forms as in unit 4: verb and 있다/없다 -는데요 (가는데요, 재미있는데요), adjective -(으)ㄴ데요 (좋은데요, 먼데요), noun N인데요, past -았는데요/었는데요.
  2. `V-는데, A-(으)ㄴ데 (대조)`: In the middle of a sentence it can set two things against each other, 'but / while': 저는 일찍 일어나는데 동생은 늦잠을 자요. 평일에는 바쁜데 휴일에는 시간이 많아요. 어제는 추웠는데 오늘은 따뜻해요. The two things compared usually take 은/는. It sounds softer than -지만.
  3. `N마다`: 'every, each': 주말마다 산에 가요. 아침마다 산책해요. 일요일마다 늦잠을 자요. 사람마다 취미가 달라요. No change by final consonant. 날마다 means 매일.
- dialogue.situation.ko (use exactly): 두 사람이 휴일을 어떻게 보내는지 이야기해요. 서로 다른 점이 많아요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: How often: 일주일에 한 번, 한 달에 두 번 (달 = month, with a translation), 하루에 세 번. 거의 and 전혀 go with a negative (거의 안 봐요, 전혀 안 해요); 항상 with a positive. 늦잠을 자다, 낮잠을 자다. 자다 → 자요, 잤어요; the honorific 주무시다 is from 초급 1. 평일 (weekday) with a translation. 다르다 → 달라요 (르 rule, unit 5). Not yet: -(으)면서 (unit 13), -(으)면 (unit 15), -(으)ㄹ 때 (unit 17), -거나 (unit 19).
- Check questions: One question each on: -는데요 / -(으)ㄴ데요 at the end as a soft reply (form: 있다 → 있는데요, 좋다 → 좋은데요); -는데 as contrast (choose the second half that contrasts, or the form after a past: 추웠는데); 마다; a frequency word with the right ending (전혀 → 안 해요; 항상; 거의); an answer to 휴일에 보통 뭐 해요? or to 얼마나 자주 …?

#### b2-u10 학교생활

- goal.ko (use exactly): 교실과 기숙사의 규칙을 읽고 이해하고, 어쩔 수 없이 해야 하는 일을 말할 수 있어요.
- Words, in this order (12): 수업 (class, lesson), 숙제 (homework), 시험 (exam, test), 기숙사 (dormitory), 규칙 (rule), 지키다 (to keep, follow (a rule)), 결석하다 (to be absent), 지각하다 (to be late (for class or work)), 제출하다 (to hand in, submit), 떠들다 (to make noise, talk loudly), 조용히 (quietly), 학기 (semester, term)
- Grammar blocks, patterns exactly as written:
  1. `V-(으)ㄹ 것`: The ending of written rules, notices and memos, an instruction 'Do …': 밤 열 시 이후에는 조용히 할 것. 숙제는 금요일까지 제출할 것. Not to do: -지 말 것 (교실에서 떠들지 말 것). Final consonant: -을 것 (읽을 것). Vowel: -ㄹ 것 (지킬 것). ㄹ stem: 만들 것. Only in writing; when speaking say -(으)세요 or -지 마세요.
  2. `V/A-(으)ㄹ 수밖에 없어요`: 'have no choice but to', or 'it cannot be otherwise': 내일 시험이 있어서 오늘은 공부할 수밖에 없어요. 버스가 없어서 걸어갈 수밖에 없었어요. 숙제가 많아서 바쁠 수밖에 없어요. It is -(으)ㄹ 수 (초급 1) + 밖에 (unit 8) + 없다. Final consonant: -을 수밖에. Vowel or ㄹ stem: -ㄹ 수밖에 (만들 수밖에). 듣다 → 들을 수밖에.
- dialogue.situation.ko (use exactly): {learner} 씨가 한국어 교실에서 받은 규칙 안내문을 {partner} 씨와 같이 읽어요. 다음 주에는 시험도 있어요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: The dialogue stays in 해요체; a rule may be read aloud inside a line in single quotes ('수업 시간에 떠들지 말 것'). The three grammar examples of block 1 are rule or notice sentences. N 이후 (after N), 휴대폰 (mobile phone), 안내문 (notice) may be used with a translation. 떠들다 → 떠들어요, 떠드는 사람, 떠들지 마세요. 숙제를 하다/제출하다, 시험을 보다, 수업을 듣다 (들어요), 규칙을 지키다, 수업에 지각하다/결석하다. Not yet: -(으)면 안 되다 (unit 16), -기 때문에 (unit 14), -(으)면 (unit 15), -아/어 주세요 (unit 12).
- Check questions: One question each on: the -(으)ㄹ 것 form (제출하다 → 제출할 것); -지 말 것 chosen for a notice that forbids something; -(으)ㄹ 수밖에 없어요 chosen from a reason; a school word in context (결석하다, 지각하다, 숙제, 시험); 맞는 문장.

#### b2-u11 공공서비스

- goal.ko (use exactly): 잃어버린 물건을 설명하고, 어디에서 어떻게 잃어버렸는지 말할 수 있어요.
- Words, in this order (12): 잃어버리다 (to lose), 지갑 (wallet), 휴대폰 (mobile phone), 열쇠 (key), 신분증 (ID card), 분실물 센터 (lost and found center), 경찰서 (police station), 신고하다 (to report), 놓다 (to put down, leave), 떨어뜨리다 (to drop), 넘어지다 (to fall down), 돌아오다 (to come back)
- Grammar blocks, patterns exactly as written:
  1. `V-다가`: One action is going on and breaks off or turns into another (same person): 학교에 가다가 친구를 만났어요. 영화를 보다가 잤어요. 집에 가다가 다시 돌아왔어요. Also for something unwanted that happens in the middle: 뛰다가 넘어졌어요. 요리하다가 손을 다쳤어요. Stem + 다가, no change (먹다가, 만들다가, 걷다가).
  2. `N에서부터`: The starting point, 'from … on', stronger than 에서 and often paired with 까지: 집에서부터 걸어왔어요. 공원에서부터 휴대폰이 없었어요. 여기에서부터 경찰서까지 십 분 걸려요. It is 에서 + 부터. With a time word 부터 alone is usual (아침부터).
- dialogue.situation.ko (use exactly): {learner} 씨가 공원에서 자전거를 타다가 휴대폰을 잃어버렸어요. {partner} 씨와 같이 경찰서에 가서 신고해요.
- Third speaker: `other` with name.ko "경찰관" (8 to 10 lines)
- Notes: The police officer (other: 경찰관) speaks politely: '어떻게 오셨어요?', '어디에서 잃어버리셨어요?', '휴대폰이 무슨 색깔이에요?', '여기에 이름하고 전화번호를 쓰세요.' (전화번호 with a translation), '찾은 후에 연락드리겠습니다.' (연락드리다 with a translation; not 찾으면: -(으)면 is unit 15). {partner} speaks at least one line. Describe the lost thing with colours and adjectives (까만 휴대폰, 작은 지갑); the verb past modifier (어제 산 휴대폰) is unit 12. Expressions with a translation: 공원 (park), 뛰다 (to run), 버스에 놓고 내리다 (to leave on the bus). Not yet: -아/어 주세요 (unit 12: not 찾아 주세요 but 휴대폰을 찾고 싶어요), -(으)면 (unit 15), -(으)ㄹ 때 (unit 17).
- Check questions: One question each on: -다가 chosen by meaning (make sure no other option also fits: for 학교에 (     ) 친구를 만났어요 the form 가서 would fit too, so do not offer it); what happened in the middle (뛰다가 → 넘어졌어요); 에서부터; a word in context (신분증, 열쇠, 분실물 센터, 경찰서); an answer to 어디에서 잃어버렸어요?

#### b2-u12 대인관계

- goal.ko (use exactly): 사람의 성격을 말하고, 부탁하는 말과 도와주겠다는 말을 할 수 있어요.
- Words, in this order (12): 성격 (personality), 친절하다 (to be kind), 착하다 (to be good-natured, nice), 활발하다 (to be lively, outgoing), 성실하다 (to be diligent, sincere), 친하다 (to be close (as friends)), 사귀다 (to make friends with; to date), 돕다 (to help), 부탁하다 (to ask a favor), 빌리다 (to borrow), 소개하다 (to introduce), 이웃 (neighbor)
- Grammar blocks, patterns exactly as written:
  1. `V-(으)ㄴ N`: A verb for something already done, in front of a noun: 어제 만난 사람, 제가 만든 음식, 지난주에 본 영화, 친구한테서 받은 선물. Final consonant: -은 (받은, 읽은). Vowel: -ㄴ (만난, 본). ㄹ stem: drop ㄹ (만든, 산). 듣다 → 들은, 돕다 → 도운. Compare: 지금 먹는 음식 (now) / 어제 먹은 음식 (already eaten). For adjectives the same ending is the present (작은 가방, unit 3).
  2. `V-아/어 주다 (-아/어 주세요, -아/어 줄게요)`: Doing something for someone. Request: -아/어 주세요 (좀 도와주세요. 천천히 말해 주세요. 사진을 찍어 주세요.). Offer: -아/어 줄게요, -아/어 줄까요? (제가 도와줄게요); to an elder or a customer -아/어 드릴게요 (제가 들어 드릴게요). Told as a fact: 이웃이 저를 도와줬어요. Same vowel rule as -아요/어요: 가르쳐 주다, 빌려주다, 써 주다, 들어 주다. 돕다 → 도와주다.
- dialogue.situation.ko (use exactly): {learner} 씨가 새로 사귄 이웃 이야기를 해요. 그 이웃이 어떤 사람인지, 무엇을 도와줬는지 말해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: The neighbour is 옆집에 사는 분 (분 = person, honorific; with a translation) or has one of the quiz names with 씨; nothing about whose home it is. 돕다 → 도와요, 도왔어요, 도와주다 (ㅂ rule, but 와). 빌리다 (to borrow) / 빌려주다 (to lend). 친구를 사귀다, 이웃하고 친하다, 성격이 좋다/활발하다. 천천히 (slowly) with a translation. Thanks: '도와줘서 고마워요.' / '도와주셔서 감사합니다.' as set phrases. Not yet: -(으)면 (unit 15), -(으)ㄹ 때 (unit 17), the future modifier (unit 20), -(으)면서 (unit 13).
- Check questions: One question each on: -(으)ㄴ against -는 before a noun, decided by a time word (어제 (     ) 영화: 본); the -(으)ㄴ form of a ㄹ stem or of 듣다 (만들다 → 만든); a request form (돕다 → 도와주세요, or 빌리다 → 빌려주세요); -아/어 줄게요 against -아/어 드릴게요 (to 할머니); a personality word in context (친절하다, 활발하다, 성실하다).

#### b2-u13 가정생활

- goal.ko (use exactly): 집안일을 나누어 하자고 말하고, 동시에 하는 두 가지 일을 말할 수 있어요.
- Words, in this order (12): 집안일 (housework), 빨래하다 (to do the laundry), 설거지하다 (to do the dishes), 세탁기 (washing machine), 청소기 (vacuum cleaner), 돌리다 (to run (a machine); to turn), 쓰레기 (trash, garbage), 버리다 (to throw away), 닦다 (to wipe, clean), 정리하다 (to tidy up, organize), 나누다 (to divide, share), 깨끗하다 (to be clean)
- Grammar blocks, patterns exactly as written:
  1. `V-는 동안(에)`: 'while': the stretch of time in which something goes on; the two halves may have different people: 제가 설거지하는 동안 {partner} 씨는 청소기를 돌려요. 세탁기를 돌리는 동안 방을 정리했어요. Stem + 는 동안, ㄹ stems drop ㄹ (만드는 동안, 사는 동안). With a noun: N 동안 (일주일 동안, 휴가 동안).
  2. `V-(으)면서`: One person does two things at the same time: 음악을 들으면서 청소해요. 드라마를 보면서 빨래를 정리했어요. Final consonant: -으면서 (먹으면서, 닦으면서). Vowel or ㄹ stem: -면서 (보면서, 만들면서). 듣다 → 들으면서, 돕다 → 도우면서. Both halves have the same person.
- dialogue.situation.ko (use exactly): 손님이 오기 전에 두 사람이 같이 집을 청소해요. 집안일을 나눠서 해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: Do not say whose home it is (it must fit a husband and a friend). 세탁기를 돌리다, 청소기를 돌리다, 쓰레기를 버리다, 창문을 닦다 (창문 = window, with a translation), 방을 정리하다, 일을 나누다 → 나눠서 하다. 깨끗하게 (unit 7). Offers and requests with -아/어 줄게요, -아/어 주세요 are fine now. The dialogue is in 해요체 (no 반말). Not yet: -(으)면 (unit 15: -(으)면서 is a different form), -(으)ㄹ 때 (unit 17), -거나 (unit 19), -(으)면 되다 (unit 16).
- Check questions: One question each on: -는 동안 (two different people; -(으)면서 among the wrong options); -(으)면서 (one person, two actions); the -(으)면서 form (듣다 → 들으면서, or 닦다 → 닦으면서); the right verb for a chore (쓰레기를 버려요, 세탁기를 돌려요, 설거지를 해요); an answer to a question about sharing chores (누가 설거지를 해요?).

#### b2-u14 생활 편의시설

- goal.ko (use exactly): 편의 시설을 이용하면서 필요한 것을 묻고, 이유를 분명하게 말할 수 있어요.
- Words, in this order (12): 찜질방 (jjimjilbang (Korean sauna house)), 목욕탕 (public bath), 미용실 (hair salon), 세탁소 (dry cleaner's, laundry), 이용하다 (to use (a facility, a service)), 요금 (fee, charge), 편리하다 (to be convenient), 불편하다 (to be inconvenient, uncomfortable), 열다 (to open), 닫다 (to close), 맡기다 (to leave (something with someone)), 자르다 (to cut)
- Grammar blocks, patterns exactly as written:
  1. `V/A-지요?`: Asks the listener to confirm something the speaker already believes: 오늘 좀 덥지요? 여기가 미용실이지요? 이 미용실은 처음이지요? Stem + 지요, no change (먹지요, 열지요). Past: -았지요/었지요? Noun: N(이)지요? In speech it shortens to -죠. With a question word it is a soft question: 요금이 얼마지요?
  2. `V/A-기 때문에`: Gives the reason clearly, a little more formal than -아서/어서: 요금이 싸기 때문에 자주 이용해요. 주말이기 때문에 사람이 많아요. Stem + 기 때문에; past -았기/었기 때문에 (늦게 왔기 때문에 못 들어갔어요); noun N이기 때문에. Not followed by a request or a suggestion (then -(으)니까). After a noun alone: N 때문에 (비 때문에 못 갔어요).
  3. `V/A-(으)ㅁ`: A noun-like ending used as a short written ending for memos, notices and records: 오늘 쉼. 주차장 없음. 예약이 필요함. 요금을 받았음. Final consonant: -음 (없음, 있음, 받았음). Vowel: -ㅁ (쉼, 필요함, 편리함). ㄹ stem: 만들다 → 만듦. Noun: N임 (휴일임). Only in writing; in speech say -아요/어요 or -습니다.
- dialogue.situation.ko (use exactly): {learner} 씨가 머리를 자르려고 해요. {partner} 씨가 자주 이용하는 미용실에 같이 가요.
- Third speaker: `other` with name.ko "미용사" (8 to 10 lines)
- Notes: The hairdresser (other: 미용사) speaks politely: '어서 오세요. 처음 오셨지요?', '어떻게 해 드릴까요?', '가방은 여기에 맡기세요.', '요금은 만 오천 원입니다.' {learner} asks with -아/어 주세요 (조금만 잘라 주세요. 너무 짧지 않게 잘라 주세요.). {partner} speaks at least one line. 머리를 자르다 (잘라요, 잘랐어요: 르 rule), 문을 열다/닫다 (열어요, 엽니다, 여는 시간; 닫아요 is regular), 옷을 세탁소에 맡기다. The three grammar examples of block 3 are memo or notice sentences. Opening hours in Hangul (아침 열 시부터 저녁 여덟 시까지). Not yet: -(으)면 (unit 15), -아도/어도 되다 (unit 16), -(으)ㄹ 때 (unit 17), -(으)ㄹ 것 같다 (unit 20).
- Check questions: One question each on: -지요? as a request to confirm (choose the fitting sentence, or the fitting answer); -기 때문에 (the form after a past, 왔기 때문에, or -기 때문에 against -아서 before a plain statement only if one option alone is right); the -(으)ㅁ form (없다 → 없음, 필요하다 → 필요함); the right facility for a need (머리를 자르고 싶어요 → 미용실; 옷을 맡겨요 → 세탁소); 열다/닫다 or 요금 in context.

#### b2-u15 배달

- goal.ko (use exactly): 전화로 배달 음식을 주문하고, 조건과 바라는 것을 말할 수 있어요.
- Words, in this order (12): 배달 (delivery), 치킨 (fried chicken), 피자 (pizza), 떡볶이 (tteokbokki (spicy rice cakes)), 마리 (counter for animals), 인분 (portion, serving), 병 (bottle), 잔 (glass, cup (counter)), 주소 (address), 추가하다 (to add), 따로 (separately), 배고프다 (to be hungry)
- Grammar blocks, patterns exactly as written:
  1. `N에다가`: Adds one thing on top of another, 'A and on top of that B', often with 까지 or 도: 치킨에다가 떡볶이까지 시켰어요. 피자에다가 콜라도 주세요. It also marks the thing or place something is put, written or added to: 떡볶이에다가 치즈를 추가했어요. 여기에다가 주소를 쓰세요. Short form: 에다. No change by final consonant.
  2. `V/A-(으)면`: A condition, 'if / when': 비가 오면 배달이 늦어요. 배고프면 먼저 드세요. 시간이 있으면 같이 먹어요. Final consonant: -으면 (먹으면, 있으면). Vowel or ㄹ stem: -면 (오면, 만들면, 멀면). 듣다 → 들으면, 덥다 → 더우면, 낫다 → 나으면. Noun: N(이)면.
  3. `V/A-았으면/었으면 좋겠어요`: A wish or hope: 음식이 빨리 왔으면 좋겠어요. 내일 날씨가 좋았으면 좋겠어요. 저도 한국어를 잘했으면 좋겠어요. The past stem + 으면 좋겠어요 (가다 → 갔으면, 먹다 → 먹었으면, 하다 → 했으면), although the meaning is not past.
- dialogue.situation.ko (use exactly): 두 사람이 배가 고파서 음식을 배달시켜요. {learner} 씨가 전화로 주문해요.
- Third speaker: `other` with name.ko "직원" (8 to 10 lines)
- Notes: The shop staff (other: 직원) is on the phone: '네, 치킨집입니다.', '주소가 어떻게 되세요?' (set phrase with a translation), '삼십 분쯤 걸립니다.' (쯤 = about). Counting: 치킨 한 마리, 떡볶이 이 인분, 콜라 두 병 (콜라 with a translation), 물 한 잔. The address is invented and spoken in Hangul (행복아파트 백이 동 오백삼 호); no real address, no brand names. 배달시키다 (to have food delivered), 배달이 오다. 소스는 따로 주세요. 문 앞에 놓아 주세요. 배고프다 → 배고파요, 배고파서 (으 drop). Not yet: -(으)면 되다 / 안 되다 (unit 16), -(으)려면 (unit 20), -(으)ㄹ 때 (unit 17).
- Check questions: One question each on: the -(으)면 form (덥다 → 더우면, or 먹다 → 먹으면); -(으)면 by meaning (choose the second half); 에다가; a counter (치킨 두 (     ): 마리; 콜라 한 (     ): 병); the -았으면/었으면 좋겠어요 form.

#### b2-u16 의복

- goal.ko (use exactly): 옷 가게에서 입어 봐도 되는지 묻고, 해도 되는 일과 하면 안 되는 일을 말할 수 있어요.
- Words, in this order (12): 입다 (to wear, put on (clothes)), 벗다 (to take off), 신다 (to put on (shoes, socks)), 모자 (hat, cap), 바지 (pants, trousers), 치마 (skirt), 원피스 (dress), 구두 (dress shoes), 양말 (socks), 사이즈 (size), 어울리다 (to suit, look good on), 탈의실 (fitting room)
- Grammar blocks, patterns exactly as written:
  1. `N처럼`: 'like N': 모델처럼 멋있어요. 가수처럼 노래를 잘해요. 이 구두는 새 구두처럼 깨끗해요. No change by final consonant. After a name slot: '{partner} 씨처럼'.
  2. `V-아도/어도 돼요(?)`: Permission, 'may I / it is all right to': 이 치마를 입어 봐도 돼요? 여기에 앉아도 돼요? 네, 입어 보셔도 돼요. Same vowel rule as -아요/어요: 가도, 앉아도, 먹어도, 신어도, 해도, 들어도 (듣다), 써도. 되다 → 돼요, 됩니다.
  3. `V-(으)면 돼요, V-(으)면 안 돼요`: -(으)면 돼요: 'it is enough to / you only have to': 이 옷은 손으로 빨면 돼요. 탈의실은 저쪽으로 가시면 돼요. -(으)면 안 돼요: 'must not': 여기에서 사진을 찍으면 안 돼요. 신발을 신고 들어가면 안 돼요. It is also the 'no' to a permission question. Forms as in unit 15: 먹으면, 가면, 만들면, 들으면.
- dialogue.situation.ko (use exactly): 두 사람이 옷 가게에 갔어요. {learner} 씨가 치마를 입어 보고 구두도 신어 봐요.
- Third speaker: `other` with name.ko "직원" (8 to 10 lines)
- Notes: The shop staff (other: 직원) speaks politely: '어서 오세요. 뭐 찾으세요?', '네, 입어 보셔도 됩니다. 탈의실은 저쪽입니다.', '사이즈가 어떻게 되세요?'. Each thing worn has its own verb: 옷/바지/치마/원피스를 입다, 구두/양말/운동화를 신다, 모자/안경을 쓰다 (쓰다 with a translation); 벗다 for all of them. 잘 어울려요. 이 색깔이 {learner} 씨한테 잘 어울리네요. 더 큰 사이즈 있어요? 빨다 (to wash clothes), 신발 (shoes), 모델, 가수 with a translation. Not yet: -(으)ㄹ 때 (unit 17), -(으)ㄹ 것 같다 (unit 20: not 클 것 같아요 but 좀 크네요), -거나 and (이)나 (unit 19).
- Check questions: One question each on: the -아도/어도 form (입다 → 입어도, 신다 → 신어 봐도); -(으)면 안 돼요 chosen for a sign or a rule (against -아도 돼요); 처럼; the right verb for what is worn (모자를 써요, 구두를 신어요, 바지를 입어요); an answer to 이 옷을 입어 봐도 돼요?

#### b2-u17 취미

- goal.ko (use exactly): 언제 취미 활동을 하는지, 어떻게 그 취미를 시작하게 됐는지 말할 수 있어요.
- Words, in this order (12): 기타 (guitar), 악기 (musical instrument), 연주하다 (to play (an instrument), perform), 동호회 (club (hobby group)), 가입하다 (to join, sign up), 관심 (interest), 시작하다 (to start, begin), 연습하다 (to practice), 실력 (skill, ability), 늘다 (to improve, increase), 스트레스 (stress), 풀다 (to relieve; to solve, undo)
- Grammar blocks, patterns exactly as written:
  1. `V/A-(으)ㄹ 때`: The time when something happens, 'when': 시간이 있을 때 기타를 연습해요. 심심할 때 음악을 들어요. 스트레스가 많을 때 노래해요. Final consonant: -을 때. Vowel or ㄹ stem: -ㄹ 때 (갈 때, 만들 때, 살 때). 듣다 → 들을 때, 덥다 → 더울 때. For a time already over: -았을/었을 때 (처음 한국에 왔을 때, 어렸을 때). With a noun: N 때 (휴가 때, 점심 때).
  2. `V-게 됐어요`: Something came about through circumstances, not only by the speaker's own will, 'came to / ended up': 친구 때문에 기타를 배우게 됐어요. 한국에 살게 됐어요. 이제 매운 음식도 잘 먹게 됐어요. Stem + 게 되다 (no change), usually in the past: -게 됐어요 / -게 되었습니다.
- dialogue.situation.ko (use exactly): 두 사람이 요즘 하는 취미를 이야기해요. {learner} 씨는 이웃의 소개로 노래 동호회에 가입하게 됐어요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: 기타를 치다 (치다 from 초급 1), 악기를 연주하다, 동호회에 가입하다, N에 관심이 있다/많다, 실력이 늘다 (늘어요, 늘었어요, 느는), 스트레스를 풀다 (풀어요, 풉니다, 푸세요), 스트레스가 풀리다 (to be relieved; with a translation). 어리다 (to be young), 처음에는 (at first) with a translation. -기가 쉽다/어렵다 from unit 5 fits here (기타는 배우기가 어려워요). The future modifier before other nouns (배울 악기) is unit 20: -(으)ㄹ 때 is learned as one fixed form. Not yet: -(으)ㄴ 지 (unit 18), -거나 (unit 19), -(으)ㄹ 것 같다 (unit 20).
- Check questions: One question each on: the -(으)ㄹ 때 form of a ㄹ stem or of 듣다 (만들다 → 만들 때, 듣다 → 들을 때); -(으)ㄹ 때 chosen by meaning (against -기 전에, -(으)ㄴ 후에, -(으)면서: only one may fit); -게 됐어요; a collocation (스트레스를 풀다, 기타를 치다, 실력이 늘다, 동호회에 가입하다); an answer to 언제 기타를 연습해요? or 어떻게 시작하게 됐어요?

#### b2-u18 모임

- goal.ko (use exactly): 모임에서 오랜만에 만난 사람과 인사하고, 얼마나 됐는지와 지금 어떤 상태인지 말할 수 있어요.
- Words, in this order (12): 모임 (gathering, get-together), 돌잔치 (first-birthday party), 결혼식 (wedding ceremony), 태어나다 (to be born), 벌써 (already), 오랜만 (after a long time), 반갑다 (to be glad (to see someone)), 기쁘다 (to be glad, happy), 앉다 (to sit), 서다 (to stand), 모이다 (to gather), 남다 (to be left, remain)
- Grammar blocks, patterns exactly as written:
  1. `V-(으)ㄴ 지 (시간이) 됐어요`: How long it has been since something was done: 한국에 온 지 일 년이 됐어요. 결혼한 지 삼 년 됐어요. 점심을 먹은 지 한 시간이 지났어요. To ask: 한국에 온 지 얼마나 됐어요? Final consonant: -은 지. Vowel: -ㄴ 지. ㄹ stem: 산 지, 만든 지. 듣다 → 들은 지. 지 is written apart from the stem ending and from what follows.
  2. `V-아/어 있어요`: A state that stays after the action is finished: 사람들이 의자에 앉아 있어요. 문 앞에 서 있어요. 손님이 벌써 다 모여 있어요. 음식이 많이 남아 있어요. Mostly with verbs that take no object: 앉다, 서다, 모이다, 남다, 오다 (와 있다), 가다 (가 있다), 피다 (꽃이 피어 있다). An action in progress is -고 있어요 (밥을 먹고 있어요), and clothes take -고 있어요 (모자를 쓰고 있어요). For an elder: 앉아 계세요.
  3. `V-는군요, A-군요`: Said when the speaker has just learned or realised a fact: 벌써 일 년이 됐군요. 신부가 정말 아름답군요. 한국어를 잘하시는군요. Verb in the present: -는군요 (ㄹ stem: 사는군요, 만드는군요). Adjective, past and noun: -군요 (좋군요, 왔군요, 학생이군요). It sounds more thoughtful than -네요.
- dialogue.situation.ko (use exactly): 두 사람이 친구 지은 씨의 결혼식에 갔어요. 거기에서 오랜만에 친구 민호 씨를 만나서 인사해요.
- Third speaker: `other` with name.ko "민호" (8 to 10 lines)
- Notes: 민호 (other: name.ko '민호'; a man, a friend of both) speaks in 해요체. His name in the other languages is the romanised or transcribed name (vi Min-ho, en Min-ho, th มินโฮ, my မင်ဟို, lo ມິນໂຮ). 지은 is the bride and does not speak. '오랜만이에요.' '정말 반가워요.' '결혼을 축하해요.' 신부 (bride), 신랑 (groom), 사람들 (people), 의자 (chair), 아기 (baby), 딸 (daughter) with a translation. A 돌잔치 is the party for a baby's first birthday: its word example must make that clear in the translation. Numbers in Hangul (일 년, 삼 년, 한 시간, 두 달). 반갑다 → 반가워요, 반가운; 기쁘다 → 기뻐요, 기뻐서; 서다 → 서요, 서 있어요; 앉다 → 앉아요, 앉으세요. Not yet: -거나 and (이)나 (unit 19), -(으)ㄹ 것 같다 (unit 20), the future modifier (unit 20).
- Check questions: One question each on: -(으)ㄴ 지 (한국에 (     ) 일 년이 됐어요: 온 지); -아/어 있어요 against -고 있어요 (의자에 앉아 있어요 / 밥을 먹고 있어요): only one may fit; -는군요 against -군요 by word class (verb or adjective); 오랜만, 벌써, 모이다 or 남다 in context; an answer to 한국에 온 지 얼마나 됐어요?

#### b2-u19 집

- goal.ko (use exactly): 살고 싶은 집과 집의 구조를 말하고, 둘 중 하나를 고르는 말과 아직 정하지 않은 계획을 말할 수 있어요.
- Words, in this order (12): 아파트 (apartment), 주택 (house (detached)), 원룸 (studio apartment), 거실 (living room), 부엌 (kitchen), 화장실 (bathroom, restroom), 침실 (bedroom), 층 (floor, story), 월세 (monthly rent), 부동산 (real estate agency), 계약하다 (to sign a contract), 좁다 (to be narrow, cramped)
- Grammar blocks, patterns exactly as written:
  1. `V/A-거나`: 'or' between two verbs or adjectives: 휴일에는 집에서 쉬거나 친구를 만나요. 방이 좁거나 월세가 비싸면 살기 어려워요. Stem + 거나, no change (먹거나, 만들거나, 듣거나). Past: -았거나/었거나.
  2. `N(이)나`: 'or' between two nouns: 아파트나 주택에서 살고 싶어요. 토요일이나 일요일에 집을 보러 가요. 버스나 지하철을 타세요. After a final consonant: 이나. After a vowel: 나.
  3. `V-(으)ㄹ까 봐요`: The speaker is thinking of doing something but has not decided: 회사 근처로 이사할까 봐요. 오늘은 집에서 쉴까 봐요. 부동산에 한번 가 볼까 봐요. Final consonant: -을까 봐요. Vowel or ㄹ stem: -ㄹ까 봐요 (만들까 봐요). 듣다 → 들을까 봐요. Only about the speaker's own action; less decided than -(으)려고 해요.
- dialogue.situation.ko (use exactly): 두 사람이 부동산 앞에서 집 광고를 봐요. 어떤 집이 살기 좋은지 이야기해요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: The two only look and talk; nobody says who is moving or whose home it is (it must fit a husband and a friend). In the dialogue -(으)ㄹ까 봐요 is about a small action (들어가서 한번 물어볼까 봐요). 방 두 개, 삼 층, 화장실 하나; 역에서 가깝다/멀다 (멀어요, 먼 집); 월세가 비싸다/싸다, 한 달에 오십만 원; 넓은 거실, 좁은 부엌; 밝다 (to be bright), 광고 (advertisement) with a translation. 집을 계약하다. 좁다 → 좁아요, 좁은 (regular). Not yet: -(으)ㄹ 것 같다 (unit 20), the future modifier (이사할 집: unit 20), -(으)려면 (unit 20).
- Check questions: One question each on: -거나 between verbs (with 이나/나 among the wrong options); (이)나 between nouns (with -거나 among the wrong options); 이나 or 나 by final consonant; -(으)ㄹ까 봐요 chosen for an undecided plan of the speaker; a room word in context (요리해요 → 부엌, 자요 → 침실).

#### b2-u20 약속

- goal.ko (use exactly): 약속을 정하고 바꾸고, 부드럽게 거절하거나 짐작해서 말할 수 있어요.
- Words, in this order (12): 정하다 (to decide, set), 바꾸다 (to change), 취소하다 (to cancel), 미루다 (to postpone, put off), 연락하다 (to contact), 일정 (schedule), 장소 (place), 갑자기 (suddenly), 급하다 (to be urgent), 아마 (probably), 꼭 (surely, without fail), 잊어버리다 (to forget)
- Grammar blocks, patterns exactly as written:
  1. `V-(으)ㄹ N`: A verb for something not yet done, in front of a noun: 내일 만날 사람, 주말에 할 일, 저녁에 먹을 음식, 오늘은 쉴 시간이 없어요. Final consonant: -을 (먹을, 읽을). Vowel: -ㄹ (만날, 볼). ㄹ stem: 만들 음식, 살 집. 듣다 → 들을. The three verb forms side by side: 어제 본 영화 (unit 12) / 지금 보는 영화 (unit 3) / 내일 볼 영화.
  2. `V/A-(으)ㄹ 것 같아요`: A guess, 'I think it will / it looks like': 내일 비가 올 것 같아요. 길이 막혀서 좀 늦을 것 같아요. It also softens a refusal: 죄송하지만 일요일은 어려울 것 같아요. 못 갈 것 같아요. Final consonant: -을 것. Vowel or ㄹ stem: -ㄹ 것 (만들 것 같아요, 멀 것 같아요). 듣다 → 들을 것, 춥다 → 추울 것. In one clause: a guess about now is V-는 것 같아요, A-(으)ㄴ 것 같아요 (비가 오는 것 같아요. 좀 바쁜 것 같아요.).
  3. `V-(으)려면`: 'if you want to / in order to': 늦지 않으려면 지금 출발해야 돼요. 일정을 바꾸려면 미리 연락하세요. 약속 장소에 가려면 여기에서 버스를 타면 돼요. Final consonant: -으려면 (먹으려면). Vowel or ㄹ stem: -려면 (가려면, 만들려면). 듣다 → 들으려면. The second half usually has -아야/어야 돼요, -(으)세요 or -(으)면 돼요.
- dialogue.situation.ko (use exactly): 두 사람이 이번 일요일에 같이 영화를 보기로 했어요. 그런데 {partner} 씨한테 갑자기 급한 일이 생겨서 약속을 바꿔요.
- Third speaker: none (8 lines, learner and partner in turn)
- Notes: It must fit a husband and a friend: an outing together, no word about where each lives. 약속을 정하다/바꾸다/취소하다/미루다, 약속 시간, 약속 장소, 일이 생기다 (something comes up; with a translation), 미리 (in advance) with a translation, 잊어버리지 마세요, 꼭 연락할게요, 아마 괜찮을 것 같아요. 급하다 → 급한 일, 급해요. Everything of 초급 1 and 초급 2 may be used.
- Check questions: One question each on: -(으)ㄹ before a noun against -는 and -(으)ㄴ, decided by a time word (내일 (     ) 사람: 만날); the -(으)ㄹ 것 같아요 form (늦다 → 늦을 것 같아요, or 춥다 → 추울 것 같아요); a soft refusal or a guess chosen as the answer to an invitation; -(으)려면; a word in context (취소하다, 미루다, 잊어버리다, 갑자기).
