# TOPIK I 문제 은행 작성 지침 (writing guide for new units)

새 문제를 쓰는 사람(또는 AI 도우미)에게 그대로 건네는 지침이다. 2026-12-02에 245문제를 이 지침으로 썼다.
규칙은 `tools/bank-rules.mjs`가 자동으로 검사한다.

## What you are writing

A Korean-learning web app for absolute beginners (learners from Vietnam, Thailand, Myanmar, Laos) has a
TOPIK I practice bank. You add new, original units to it. One unit = one listening script or one reading
passage, 1 or 2 four-option questions, an explanation per question in six languages, and 3 to 4
vocabulary words in six languages. The units are drawn at random into mock exams, so each unit must stand
alone.

## Rules that decide whether a unit can be used

1. Original writing only. Do not look up, quote, paraphrase or imitate real TOPIK past-exam items or
   textbook sentences, and do not use the web. The exam owner forbids reuse of its items; this bank is
   handed out to learners. Use only your general knowledge of the format and level.
2. Level is TOPIK I (levels 1 to 2): everyday words, short sentences. Grammar you may use: -고, -아서/어서,
   -(으)니까, -지만, -(으)면, -(으)려고, -(으)러, -(으)ㄹ 거예요, -고 싶다, -아/어 보다, -(으)ㄹ 수 있다/없다,
   -아/어야 하다, -기 전에, -(으)ㄴ 후에, -(으)면서, -는데, -기로 하다, -(으)ㄴ 지 … 되다, -아/어 주다,
   -(으)ㄹ까요, -(으)ㅂ시다, -지 마세요, -기 때문에, 관형형(-는/-(으)ㄴ/-(으)ㄹ), 못/안, -보다, -마다, -밖에.
   Leave out intermediate forms such as -더라고요, -거든요, -잖아요, -(으)ㄹ 텐데, -도록, -(으)ㄴ/는 편이다,
   -(으)ㄹ 뿐, heavy passive/causative, and hard Sino-Korean words.
3. Exactly one option can be defended as correct. For "same as the content" questions, each wrong option
   must be contradicted by the text (wrong person, day, place, amount, or the opposite fact), not merely
   unmentioned. For main-idea questions, wrong options are things not said, the other speaker's view, or at
   most one small detail.
4. Register: reading passages and every statement-type option use 합니다체 (-습니다/ㅂ니다). Listening dialogues
   use 해요체; announcements use 합니다체.
5. Listening scripts are spoken by the browser's speech engine. No digits, no Latin letters, no symbols.
   Write numbers the way they are said: 열 시 삼십 분, 이천 원, 시월 십이 일, 두 명. Speakers: "M" man,
   "F" woman, "N" announcer. In statement options call them 남자 and 여자.
6. Reading passages may use digits (10월 12일, 3,000원).
7. Names. Korean: 민수, 수진, 지훈, 유나, 영호, 지은, 현우, 소연. Foreign: 마이, 링, 흐엉, 나린, 노이, 아웅, 켄, 안나.
   Use "… 씨". Cities such as 서울, 부산, 제주도 are fine. No brand names, no real people.
8. Explanations (`exp`): one or two short sentences that point to the evidence in the text; you may add why
   a tempting wrong option fails. Six languages: ko, vi, th, my, lo, en. Never refer to option numbers
   (no ①, no "2번"): options may be reordered later. In the five translations write naturally in that
   language; when you quote a Korean phrase, keep the Korean in quotes and give its meaning in parentheses.
   Burmese and Lao: simple polite everyday style, as in the existing units.
9. Vocabulary (`vocab`): the 3 to 4 most useful words of the unit for a beginner, verbs and adjectives in
   dictionary form (가다, 맵다), six languages each, no repeats inside a unit. Skip trivial words (저, 이, 그).
10. Answer positions: spread the correct answers evenly over 1 to 4 across your batch (the checker requires
    17% to 33% for each number). The correct option must not be recognisable by length.
11. Options: four different strings of the same kind and similar length.
12. Do not repeat the content of existing units (look at the bank files first). When a list of topics is
    assigned, follow it; where it names the answer (a place, a topic, a word), that is the correct answer.

## Format by type

Listening units have `script` (no `passage`, no `box`). Reading units have `passage` and `box` (no `script`).
For one-question types the question text `q` is the empty string "".

| type | text | questions |
|---|---|---|
| L1 answer a question | 1 line: a question (M or F) | 4 short answers; one answers the question. Wrong ones: wrong yes/no logic, answer to another question word, other content |
| L2 what comes next | 1 line: a greeting, thanks, apology, request, news | 4 set phrases or short replies; one fits |
| L3 place | 2 lines (M and F) typical of the place. Do not say the place name | 4 place nouns |
| L4 topic | 2 lines (M and F). Do not say the topic word | 4 short nouns |
| L6 same as the dialogue | 4 lines, M and F alternating | 4 statements about 남자/여자; one true |
| L7 the woman's main idea | 4 lines, M and F alternating; the woman gives an opinion and a reason | 4 opinion statements (-아/어야 합니다, -는 것이 좋습니다); one is her point |
| L8 announcement, 2 questions | 5 to 7 lines, all "N", 합니다체 | Q1 `"어떤 이야기를 하고 있는지 고르십시오."` with 4 noun phrases (축제 안내), or `"왜 이 이야기를 하고 있는지 고르십시오."` with 4 phrases ending -(으)려고. Q2 `"들은 내용과 같은 것을 고르십시오."` with 4 statements |
| L9 dialogue, 2 questions | 6 lines, M and F alternating | Q1 `"두 사람이 무엇에 대해 이야기하고 있는지 고르십시오."` with 4 noun phrases. Q2 `"들은 내용과 같은 것을 고르십시오."` |
| L10 dialogue, 2 questions | 6 lines, M and F alternating (a phone call or a counter) | Q1 `"남자가 전화한 이유를 고르십시오."` or `"여자가 전화한 이유를 고르십시오."` with 4 phrases in one form (-고 싶어서 or -(으)려고). Q2 `"들은 내용과 같은 것을 고르십시오."` |
| R1 topic | 2 short sentences, `box: false`. The answer word does not appear in the passage | 4 short nouns |
| R2 fill the blank | 1 or 2 short sentences with exactly one blank written `(     )` (five spaces). A particle blank attaches to the noun: `친구(     ) 만납니다.` `box: false` | 4 words of one kind (particles, nouns, verbs in -습니다 form, adjectives, adverbs). No second option may also fit |
| R3 notice, what does NOT match | 4 to 7 lines joined with `\n` (notice, ad, ticket, message, menu, table), `box: true` | 4 statements: three true, one false. The false one is the answer |
| R4 same as the text | 3 sentences, `box: false` | 4 statements; one true (reworded, not copied), three contradicted |
| R5 main idea | 3 sentences, `box: false` | 4 statements; one is the main idea |
| R6 passage, 2 questions | 5 to 6 sentences with exactly one blank `( ㉠ )`, `box: false` | Q1 `"㉠에 들어갈 알맞은 말을 고르십시오."` Q2 is `"이 글의 내용과 같은 것을 고르십시오."` (most units) or `"무엇에 대한 이야기인지 맞는 것을 고르십시오."` (then 4 noun phrases such as 우산을 빌리는 방법) |
| R7 sentence order | 4 lines `(가) …\n(나) …\n(다) …\n(라) …`: one short story in mixed order. Connectives and reference words must allow only one order | 4 orders written `(다)-(라)-(가)-(나)` |
| R8 insert a sentence, 2 questions | 5 to 6 sentences with four marks `( ㉠ )` `( ㉡ )` `( ㉢ )` `( ㉣ )` in this order between sentences, `box: false` | Q1 `"다음 문장이 들어갈 곳을 고르십시오.\n『넣을 문장.』"`, options exactly `["㉠","㉡","㉢","㉣"]`; the sentence fits one place only. Q2 `"이 글의 내용과 같은 것을 고르십시오."` |
| R9 e-mail or board post, 2 questions | header lines (받는 사람 / 보내는 사람 / 제목, or 제목 / 글쓴이), an empty line, then 4 to 6 sentences, `box: true` | Q1 `"왜 이 글을 썼는지 고르십시오."` with 4 phrases in one form (-고 싶어서 or -(으)려고). Q2 `"이 글의 내용과 같은 것을 고르십시오."` |
| R10 passage, 2 questions | 6 to 7 sentences, a little harder (level 2), exactly one `( ㉠ )`, `box: false` | Q1 `"㉠에 들어갈 알맞은 말을 고르십시오."` Q2 `"이 글의 내용으로 알 수 있는 것을 고르십시오."` (the answer rewords or follows from the text) |

## JSON shape

Key order: `id`, `type`, `script` or (`passage`, `box`), `questions`, `vocab`. Listening example:

```json
{
  "id": "t1-L3-01",
  "type": "L3",
  "script": [
    { "s": "F", "t": "이 약은 하루에 세 번, 밥을 먹은 후에 드세요." },
    { "s": "M", "t": "네, 알겠습니다. 모두 얼마예요?" }
  ],
  "questions": [
    {
      "q": "",
      "options": ["약국", "식당", "서점", "우체국"],
      "answer": 1,
      "exp": { "ko": "…", "vi": "…", "th": "…", "my": "…", "lo": "…", "en": "…" }
    }
  ],
  "vocab": [
    { "ko": "약", "vi": "thuốc", "th": "ยา", "my": "ဆေး", "lo": "ຢາ", "en": "medicine" }
  ]
}
```

`answer` is the 1-based position of the correct option. Inside Korean text use ' ' for quoting so that the
JSON needs no escaping. Files are UTF-8 without BOM.

## Steps

1. Look at the existing units of the type you write in `data/topik/topik1-listening.json` or
   `data/topik/topik1-reading.json`: the exact shape, the tone of the explanations, and what is taken.
   New ids continue the numbering of the type (for example `t1-L6-29`).
2. Write the new units into a separate JSON file (one array), outside `data/`.
3. `node tools/check-batch.mjs <file>` until it prints `통과`.
4. Have someone who has not seen the answers solve every question from the text and options alone, and
   compare with the key. Fix any question where the answers differ or a second option can be defended.
5. `node tools/add-to-bank.mjs <file>` puts the units into the bank. Then raise `VERSION` in `sw.js` and run
   `node --test tests/`.
