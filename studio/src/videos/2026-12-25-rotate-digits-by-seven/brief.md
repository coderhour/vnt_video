# Builder brief: 2026-12-25-rotate-digits-by-seven

Question `amc_practice_amc10_number_theory_template:c4-125` (AMC 10, level 4, no bank figure).
Prompt (on-screen text, exact): "How many three-digit numbers \(\overline{abc}\) have all three of \(100a+10b+c\), \(100b+10c+a\) and \(100c+10a+b\) divisible by \(7\)? (Here \(b\) or \(c\) may be \(0\), and a rotation that starts with \(0\) is just read as a smaller number, so \(070\) means \(70\).)"
Choices A 1 · B 2 · C 3 · **D 4** (correct) · E 8. Variant (4 instead of 7) → **18**.
Core trick: rotating the digits = 10 times the number minus 999a, and 7 does not divide 999, so 7 divides every digit.
Contract: `narration.json` (58 lines) + `verify.py` (asserts every number below, runs from anywhere). `caption_digits` is on: if you reword a line that is a key in `captions`, change the key too.
Hook pattern: **which is bigger / guess first** (as assigned). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Nearest videos: `2026-12-25-flip-a-multiple-of-seven` (REVERSES the digits, difference 99(a − c), only two versions; answer list and method differ) and `2026-12-01-last-digit-up-front`.
Keep this one visually distinct: digits travel around a RING / hop to the back, never a mirror flip.

## Packaging
Title (57 chars): **abc, bca, cab: All Divisible by 7? | AMC 10 Number Theory**. Thumb hook: **"Survive two spins?"**
Pairs considered: (1, chosen) above; (2) "Spin the Digits: Still Divisible by 7?" / "Just one?"; (3) "Rotate a Multiple of 7 Twice" / "Most or few?"; (4) "714, 147, 471: One Breaks the Rule" / "Spot it!"; (5) "Why 999 Pins Down Every Digit" / "Zero or what?".
(1) beats (2): abc / bca / cab IS the puzzle, it holds the search words "divisible by 7", and it is not the sibling's "Reverse a Multiple of 7" again; no word is shared with the thumb.
Thumb (`ThumbFrame`): chip "AMC 10 Practice"; lines "Survive", "two", "spins?" ("spins?" in red #ef4343). Figure (right half): three rows of digit tiles 7 1 4, 1 4 7, 4 7 1,
a curved hop arrow between rows, green ticks beside the first two rows, a big red "?" beside the third. No choices, no "4" as a count, no 700 / 707 / 770 / 777.

## Shared visuals
- **Digit tile:** white rounded square 130 × 130, 16 px gaps (three tiles = 422 wide), digit ≥ 72 px Nunito bold. From sol1-rule on: a purple `#7b61ff`, b amber, c green `#0cc281`; neutral before.
- **Spin move (the one motion of the video):** the front tile lifts, arcs over the other two and lands at the back while they slide one slot left. Copy the row first when both versions must stay visible. Never a mirror flip, never overlapping tiles.
- **Three-row stack:** version 1, 2, 3 at tile centres y = 270, 440, 610, tiles from x = 200 (x centres 265, 411, 557), a "÷ 7" result slot at x ≥ 700. A return arrow from row 3 back to row 1 only in sol1-all line 2.
- Maths ≥ 48 px, everything above y 860, KaTeX rows end before x 1880.

## Global rules
- Never show 700, 707, 770, 777 or "digits are 0 or 7" before sol1-all line 3 (index 2) / sol1-count. Exception: 070 = 70 in the question text and asked line 4.
- Never highlight choice D or show 4 as the count before sol1-count (2 × 2 = 4 on line index 1; D highlighted on index 4).
- 999 and the −1000 + 1 step never before sol1-spin index 2 / 3.
- Never show 18, or "0, 4, 8", before variant-answer index 2 / 3.
- A, B, C, E trap stories are "what you'd get if…", never a claim about what students do.

## Scenes (line indices 0-based)
- **intro** (≤ 8 s): from frame 0 tiles 7 1 4 big in the centre, above them "128 three-digit multiples of 7" (100 … 999). Index 1: one spin to 1 4 7, then "Most?" and "Just a few?" as two pills. No tick or cross.
- **question**: full question card and choices A–E at once, prompt as above. 0: highlight "three-digit numbers", tiles a b c. 1: spins on the tiles a b c → b c a → c a b (three-row stack, small). 2: "all three … divisible by 7" lit. 3: choices pulse in turn, neutral. 4: shared name line.
- **asked**: three-row stack with 714. 0: `714 = 7 × 102` ✓. 1: spin, `147 = 7 × 21` ✓. 2: spin, `471 = 7 × 67 + 2` ✗ red, then the whole stack greys. 3: separate card: tiles 0 7 0 = 70.
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-spin** (chapter): tiles 1 6 8, place-value columns (thousands, hundreds, tens, ones). 0: 168. 1: every digit shifts one column left, 0 fills the ones: `10 × 168 = 1680`. 2: the 1 in the thousands leaves (`− 1000`), lands in the ones (`+ 1`).
  3: `1680 − 1000 + 1 = 681`, then `1680 − 999 = 681`, 999 boxed.
- **sol1-rule**: 0: `− 1000a + a = − 999a`. 1: big row `spin = 10 × number − 999a`; below, small, `100b + 10c + a = 10(100a + 10b + c) − 999a`. Keep the row docked at the top for sol1-divide.
- **sol1-divide**: 0: "÷ 7" ticks over `spin` and `number`. 1: tick over `10 × number`; then `999a = 10 × number − spin`, tick over 999a. 2: `999 = 7 × 142 + 5`, red "not a multiple of 7". 3: `999 · a`: 7 tries 999 (✗), then a (✓); badge "7 divides a".
- **sol1-all**: three-row stack with letters a b c / b c a / c a b. 0: row 2's front tile b lights up; `row 3 = 10 × row 2 − 999b`; "7 divides b". 1: row 3's front tile c; return arrow to row 1; `row 1 = 10 × row 3 − 999c`; "7 divides c". 2: digits 0–9 in a line, all grey but 0 and 7.
- **sol1-count**: 0: slot a: 0 struck, 7 stays. 1: slots b and c each show 0 / 7; `1 × 2 × 2 = 4`. 2: four cards 700, 707, 770, 777 on the words. 3: their spins under each card, all ticked: 700 → 007 = 7 → 070 = 70; 707 → 077 = 77 → 770; 770 → 707 → 077 = 77; 777 → 777 → 777.
  4: Answer badge, choice D, chime at the END of the line.
- **sol2-weights** (chapter): 0: `100 = 98 + 2`, `10 = 7 + 3` (98 = 7 × 14), leftovers 2, 3, 1 sit over the three slots as weights. 1: `100a + 10b + c → 2a + 3b + c` ("same remainder ÷ 7"). 2: three rows, columns aligned BY LETTER: `2a + 3b + c`; `a + 2b + 3c`; `3a + b + 2c`; "÷ 7" tick on each.
  3: column totals a: 2 + 1 + 3 = 6, b: 3 + 2 + 1 = 6, c: 1 + 3 + 2 = 6; `6(a + b + c)`. 4: 6 crossed out, `7 divides a + b + c`.
- **sol2-trim**: 0: subtract a + b + c from the three aligned rows (one a, one b, one c fade from each). 1: rows become `a + 2b`, `b + 2c`, `c + 2a`; note "a multiple of 7 minus a multiple of 7". 2: `(a + 2b) − 2(b + 2c) = a − 4c`, 2b struck twice. 3: `(a − 4c) + 4(c + 2a) = 9a`; in-between row `a − 4c + 4c + 8a`, both 4c struck. 4: `9 · a`: 9 ✗, a ✓.
  5: a → b → c → a letter ring; "b, c: 0 or 7", "a: only 7", `1 × 2 × 2 = 4`, soft chime. 6: two mini cards "Spin rule: faster" / "Remainders: a backup when you see no link".
- **traps** (chapter), one red card each. 0: A 1: cards 700, 707, 770 struck, each with its zero-front spin (007, 077, 077), 777 left. 1: B 2: slot b `0 / 7`, slot c blank "?"; `2, not 2 × 2`. 2: C 3: 700, 707, 770 ticked, 777 in a dashed red outline. 3: E 8: `2 × 2 × 2 = 8`, cards 000, 007, 070, 077 struck.
  4: warning card `999 = 3 × 333`. 5: stack 126, 261, 612 with `3 × 42`, `3 × 87`, `3 × 204` ticks; digits 1 and 2 ringed "not multiples of 3". (6 IS one: do not ring it.)
- **variant** (chapter): card "How many three-digit numbers abc have abc, bca and cab all divisible by 4? (A rotation may start with 0.)"; 7 morphs into 4 on index 0. No choices, no answer.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-answer**: 0: `spin = 10 × number − 999a`. 1: `999 is odd`, `4 = 2 × 2`, "no shared factor besides 1" → "4 divides a, b, c". 2: digit line 0–9 with 0, 4, 8 lit; sample 480 → 804 → 048 = 48, all ticked (`4 × 120`, `4 × 201`, `4 × 12`). 3: slots a: 4 / 8, b: 0 / 4 / 8, c: 0 / 4 / 8; `2 × 3 × 3 = 18`, badge, chime at end.
- **recap** (chapter): 0: tiles spin once, `spin = 10 × number − 999 × front digit`. 1: checklist "divides every spin" + "shares no factor besides 1 with 999" → "divides every digit". 2: `<SignOff>` as above.

## Notes
- Voice watch: "c, a, b" and single letters; if `--check` flags one, add the noun ("the digit c").
- Chapters ≥ 10 s each: raise the recap `hold` if `tts.py` warns. Replace the `CHAPTERS` line in `videos/2026-12-25-rotate-digits-by-seven/meta.json` with the list from `tts.py`.
- App-first (`"mp4": "pending"`): no video.mp4 render.
