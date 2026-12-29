# Build brief: 2026-12-24-frog-first-reaches-thirty
Question `amc_practice_amc8_mock_test_template:c2-749`. Answer **59** (choice C, index 2). Variant (first at −24) answer **48**.
Parent (NEAR): `2026-12-01-frog-zigzag-hops` (same frog, other question: there you count landings below −10). Reuse FrogSvg, Fig (number line + arcs), Table, QCard, ChoiceRow, StepArrow, TrapCard, Eq. Remove its "−10" band everywhere.
`narration.json` and `verify.py` are the contract (reword only for TTS). `caption_digits` on. Lines are 1-based within a scene (`at()` is 0-based).
Badge "AMC 8-style · Level 4".

Prompt (verbatim on the card): "A frog starts at 0 on a number line. It jumps 1 unit right, then 2 units left, then 3 units right, then 4 units left, and so on, each jump 1 unit longer than the one before. After which jump is the frog at 30 for the first time?"
Choices A–E: 30, 58, 59, 60, 61.

Lines kept word for word from it: name line, puzzle opener, the 4 table lines, "Pair up the jumps…", "So after an even jump…", both pause lines. Odd jumps green, even jumps violet, as there.

## Scenes
- **intro** (parent Intro): first 3 hops, a flag "30" far right behind a break mark (≈) in the line.
- **question** (parent Question): new card text + choices 30, 58, 59, 60, 61. L3 animate jumps 1–4. L4 arcs grow, labels 1 2 3 4. L5 flag 30 pulses. L6 pulse choices.
- **asked**: L1 flag 30 at the end of the line, frog hops 1–4. L2 two chips: "jump number" (circled ?) and "spot: 30".
- **try1**: PauseCard, countdown 5.
- **sol1-table** (parent SolTable unchanged): rows 1→1, 2→−1, 3→2, 4→−2, 5→3, 6→−3.
- **sol1-even** (parent SolPairs L1–L2): pair brackets "−1". L3 even rows: "left of 0", the even rows dim, odd rows glow.
- **sol1-odd**: L1 odd rows 1→1, 3→2, 5→3. L2 "+1" steps between them (−2 +3, −4 +5). L3 `(5 + 1) ÷ 2 = 3`. L4 reversed: `30 × 2 = 60`, `60 − 1 = ?`. L5 `59`, choice C green, chime.
- **sol2**: line from 0. L1 frog on 1, chip "jump 1". L2 pairs (−2 +3), (−4 +5), each "+1". L3 `30 − 1 = 29 pairs`. L4 `2 × 29 = 58`, `58 + 1 = 59 ✓`.
  L5 the middle landings −1, −2, −3 … all left of 0. L6 "When to use it" pill.
- **traps**: number line with the frog. L1 A 30: jump 30 → −15. L2 B 58: → −29. L3 D 60: → −30, mirror arrow to +30. L4 E 61: → 31, with 59 → 30 beside it.
- **variant**: flag at −24, left side, break mark. **try2**: PauseCard, countdown 5.
- **variant-answer**: L1 odd = right (dim), even = left (glow). L2 chip "even jump n → −n ÷ 2". L3 `2 × 24 = ?`. L4 `48`, chime. L5 jump 47 → +24, struck.
- **recap**: L1 pair bracket. L2 the two sides of zero, flags 30 and −24. L3 `<SignOff start={at(scene, 2, 0.1)} text="Hop to it!" />`.

## Traps, one line each
A 30 = spot taken as the jump number. B 58 = one jump early (at −29). D 60 = double 30, but at −30. E 61 = at 31, too late.

## Never on screen before
The table, any pair bracket or "odd/even" tag: before Solution 1. 59 (choice row aside): before sol1-odd L5. 48: before variant-answer L4.
Before the pause only jumps 1–4 are drawn and the flag 30 sits behind a break mark (≈), so counting or measuring gives nothing.

## Thumb
Frog in mid-hop, 3 arcs, a flag "30" on the right. Hook: **"Which Jump?"** (never write "30!": it reads as a factorial). Do not reuse the parent's −10 thumb.

## As built
- question / asked: the "each jump: 1 longer" and "the answer: a jump number" chips sit right of the choices; the break mark is two slashes, before-pause figures are off-scale (checked in verify.py).
- sol1: the table fills the left half, the number line and the working the right half. The even and odd rules stay on screen until the next working starts.
- The frog is shown (not hopping) at far spots such as 30, −29 and −24: no arc is drawn for skipped jumps, and a "jump N" tag always names the jump. Jump 61 (−30 → 31) is one real hop, so it is drawn.
- traps: cards strike the wrong choice; the line is to scale from −31 to 31. variant-answer: line to scale from −25 to 25.
