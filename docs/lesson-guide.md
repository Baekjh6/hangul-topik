# 단원 작성 지침 (writing guide for lesson units)

새 단원을 쓰는 사람(또는 AI 도우미)에게 그대로 건네는 지침이다. 2026-12-02에 초급 1의 4~20과를 이 지침으로 썼다.
형식 규칙은 `tools/lesson-rules.mjs`가 자동으로 검사한다. 뒤쪽의 배정표(단원별 단어, 문법, 회화 상황)는 초급 1의 것이다.
단원의 주제와 단원별 문법 항목은 세종학당 한국어 1의 구성표 순서를 따랐고(책과 같이 공부할 수 있게), 문장·대화·설명·문제는 새로 썼다.
책과 다른 점: 3과에서 해요체(-아요/어요)를 먼저 가르치고 합니다체(-습니다)는 5과에서 가르친다. 숫자, 시간, 값 읽기와 불규칙 활용(ㅂ, 으, ㄷ, ㄹ)은 필요한 단원에 문법 꼭지로 넣었다. 14과에 -(으)ㄹ 거예요를 더했다.

## What you are writing

A Korean-learning web app for adults who start from zero. The first learner is Vietnamese; friends from
Thailand, Myanmar and Laos use it too, and each sees every Korean sentence with a translation in their own
language. They live in Korea or are about to, and study with their Korean husband or a friend.

The level 초급 1 has 20 units. Units 1 to 3 exist. You write some of units 4 to 20. One unit has: a title
and goal, 10 to 12 words with an example sentence each, 2 or 3 grammar blocks with 3 examples each, one
dialogue, and 5 check questions. Everything is in six languages: ko, vi, th, my, lo, en.

The unit topics and the grammar points per unit follow the order of the learner's textbook series, so the
app works as a companion. The sentences, dialogues, explanations and questions are new.

## Files and commands

- `data/lessons/beginner1.json`: the units in the app. Unit 3 (`b1-u03`) is the model for shape, sentence
  length, tone of the explanations, and translation style in each language.
- Write new units into a separate JSON file outside `data/` (one unit as an object, or several as an array).
- `node tools/check-lesson.mjs <file>`: checks the format rules. Repeat until it prints `단원 N개 통과`.
- `node tools/add-lessons.mjs beginner1 <file>`: puts the units into the level file (refuses if a rule is
  broken, an id repeats, or a word is already taught in another unit). Then raise `VERSION` in `sw.js` and
  run `node --test tests/`.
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

