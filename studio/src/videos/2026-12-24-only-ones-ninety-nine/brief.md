# Build brief: 2026-12-24-only-ones-ninety-nine

Question `amc_practice_amc8_mock_test_template:c2-136` (level 4). Answer **C = 18** (index 2). Variant (multiple of 33) answer **6**.
Parent (TWIN): `2026-12-24-all-ones-by-ninety-nine`, the SAME bank question in other words (`mixed_template:c1-298`). Reuse its scenes; most lines are word for word. New: hook, no letter n ("the count" of ones), variant.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 8-style", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A number is written using only the digit \(1\), like \(1111\). What is the fewest number of \(1\)s it can have if it is a multiple of \(99\)?"
Choices: A \(9\), B \(11\), C \(18\), D \(22\), E \(99\).

## Not on screen too early
- Before sol1: no 9 x 11, no digit sum, no signs, no pairs. Never a countable row of 18 tiles before sol1-both L2: use `1 1 1 ... 1`. The example 1111 (four tiles) is fine.
- sol1-both L1 says "the next multiple of nine": show `9, ?`, not 18. The quotient 1122334455667789 only at sol2 L7. Variant: no 6 and no 111111 before variant-answer L3.

## Scenes
- **intro**: ones drop into a row, trailing off with "...", a stop sign waits. **question**: L1 tiles `1111`. L2 "fewest 1s, multiple of 99". L3 choices as read.
- **asked**: L0 `1111`, brace "four 1s". L1 a bar cut into 99s, "nothing left over" (no count).
- **sol1**: as parent; L3 `1 + 1 + ... + 1 = count of 1s`, card 9 "count is a multiple of 9". **sol1-eleven**: as parent, labels say "count" where the parent has n (even row of four -> 0, odd row of five -> 1 left).
- **sol1-both**: L0 cards "multiple of 9" and "even". L1 9 struck out, then "?". L2 18, C green.
- **sol2**: L0 dashed cuts from the right. L1 `100 = 99 + 1`. L2 `1111 = 11 x 100 + 11`. L3 `= 11 x 99 + 11 + 11`, the 11 x 99 block slides away. L4 a row of pair tiles 11 + 11 + ... . L5 `9 x 11 = 99`, `9 pairs = 18 ones`.
  L6 odd row `1 | 11 | 11 | ...`, red. L7 `111111111111111111 / 99 = 1122334455667789`. L8 chip "pairs do both tests".
- **traps**: two lamps per card (test 9, test 11): 9 yes/no, 11 no/no, 22 no/yes, 99 yes/no (L3-L4).
- **variant**: `1 1 1 ... 1`, "multiple of 33". **variant-answer**: L0 `33 = 3 x 11`, "even". L1 "multiple of 3". L2 3 struck out, "?". L3 six tiles, `6`. L4 `33 x 3367 = 111111`.
- **recap**: two test cards with ticks; L1 card 9 "add", card 11 "pair up". L2 `<SignOff text="Catch you next time!" />`.

## Traps in one line each
A 9: passes the nine test only · B 11: the count itself used as the eleven test, but it's odd · D 22: even, digit sum 22 · E 99: mixes up the count with the divisor, and it's odd.

## Thumb
Chip "AMC 8 Practice", hook **"When Do You Stop?"** ("Stop?" red). Figure: `1 1 1 ...` running off the edge toward a "99" tag. No countable row of 9 or 18, no pairs, no signs.

## As built
Changed in review (these win over the scene plan above): question card at frame 182, all five choices by 222 (a violet border marks the one being read); asked and both pauses keep the card, choices and a row of 1s;
asked L1 = five "99" cells + `…`; sol1-eleven says "even count" / "odd count" beside the tiles (no extra digit there); sol1-both and variant-answer use a "?" tile instead of `9, ?` / `3, ?`;
sol2 L0 = `… 1 1 1 1 1 1` cut from the right; "eighteen 1s" brace under the dividend, which leaves together with the quotient at "dividing" in L8; traps show the reason ("odd", "sum 22") beside the failed test.
Before review:
Composition.tsx + parts.tsx copied from the twin and reworded; all cues keyed with `wf()` (words.json). intro: ones drop, "1, 11, 111, 1111…" label, STOP sign at "when". question: tiles `1111` at "like", card at "what", choices as read. asked: `1111` + brace "four 1s", then a bar of six "99" cells + "nothing left over". sol1-both: `9, ?` before 18. sol2 L4 = three `11` tiles + `…`; L5 nine tiles; quotient `= 11 22 … 89` holds until "pairs" in L8. variant: `1 1 1 … 1` + card "multiple of 33". Thumb: "When Do You Stop?" + `1 1 1 …` over "÷ 99".
