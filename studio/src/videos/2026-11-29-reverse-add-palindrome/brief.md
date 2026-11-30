# Build brief: 2026-11-29-reverse-add-palindrome

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-745` (difficulty 5). Answer **22** (choice C,
index 2). Variant (for how many two-digit numbers is the THIRD result the first palindrome?) answer **5** (59, 68, 77, 86, 95).
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (a few caption overrides are in `captions`). Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Number-theory video: the visuals are digit tiles that flip (reverse), column-addition
stacks, a "digit total" table and grouped number chips. Nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "Start with a two-digit number and add the number formed by reversing its
digits. Repeat with each new result. For \(57\), the results are \(57 + 75 = 132\), then \(132 + 231 = 363\), so the second
result is the first one that reads the same forwards and backwards. For how many two-digit numbers is this true?"
Choices (in this order): (A) 15, (B) 21, (C) 22, (D) 30, (E) 31. The narration reads them by value only.

Hook pattern: **question-first with the rule as a chant** ("Reverse, add, repeat. How many numbers take exactly two rounds…").
No size claim, rules out no choice, names no method.

## Global rules
- Full question card AND the five-choice row on screen by ~8 s: the card + choice chips appear on question L1
  ("Hi, I'm Vantee.", ~5 s). L6 then highlights the chips one by one as read.
- Pre-pause (intro, question, asked, try1): nothing method-related. No "× 11", no "11 × digit total", no "digit total",
  no 110 / 121 / 143 / 484, no group lists, no carries. Only 57, 75, 132, 231, 363, 44, the round labels 1 / 2 and the choices.
- Never show 22, "9 + 7 + 6", or the group counts 9 / 7 / 6 before sol1-count (9 first in L1, 7 and 6 in L2, 22 in L4).
  The ✓ on the 22 chip only at sol1-count L4.
- Round-2 results for totals 14–18 (605, 726, 847, 968, 1089) never before sol1-second L4–L5.
- Variant: never show 5, the list 59…95, 1111, 506, or the round-3 values 1353 / 1595 / 1837 / 10890 before variant-answer.
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Write "+", "×", "=" and words; no "mod".
- Palindromes get a green outline / mirror shimmer (`#21c45d`); non-palindromes a red tag (`#ef4343`) "not a palindrome".
- Answer reveals (sol1-count L4 "Twenty-two!", variant-answer L5 "Five numbers!"): strong motion beat + chime at the END
  of the line. Trap cards use error red `#ef4343`.

## TTS notes
- Lead-in and answer are separate lines on purpose ("Nine plus seven plus six makes…" / "Twenty-two!"; "That's…" /
  "Five numbers!"). Keep them separate.
- "zero, one, one" (sol1-second L1) must keep all three digits; if a digit drops, reword minimally ("the digits zero, one, one").
- Long number lists (sol1-second L5, variant-answer L3): if `--check` drops or merges a number, split the line in two, don't
  shorten the list.
- question L5: if `--check` hears "fifty sevens", reword to "So for fifty-seven, the second result is the first to read the same both ways."
- sol2 L5: keep "here" — a carry does NOT always break a palindrome (605 + 506 = 1111 carries and is one, variant-answer L2).
  Never render a general "carry = no palindrome" card; label it "carry at total 14–18 → not a palindrome (checked)".
- "NOT" / "IS" (asked L2) and "THIRD" (variant L2) are caps for emphasis.

## Shared visuals
- **Digit tiles**: each number as rounded tiles (~110 px wide, Nunito 800, dark text on light grey). "Reverse" = the tiles
  swap places with a short arc (not a 3-D flip), the reversed copy in purple `#7b61ff`.
- **Round chain**: a horizontal chain `57 → 132 → 363` with small "round 1", "round 2" labels under the arrows.
- **Column stack**: a three-row addition (number / reverse / sum) with column guides, used in sol1-second and sol2.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the tiles `5 7` center stage. On "Reverse" the tiles swap into `7 5` (purple) below; on "add" a `+` and a bar
appear; on "repeat" a circular arrow loops back to the top. "round 1", "round 2" labels pulse on "two rounds" with `?`s
for the results (no 132 / 363 numbers yet, they come in question L3–L4). Numbers on screen: 57, 75, 2.

### question, 6 lines
- L1: card slides in (prompt card left/top, choice row of 5 chips under it, with letters A–E). Tiles shrink to the top
  right as the round chain.
- L2: highlight "add the number formed by reversing its digits" and "Repeat with each new result".
- L3: chain fills: `57 + 75 = 132`. Numbers: 57, 75, 132.
- L4: `132 + 231 = 363`, 363 gets the green mirror shimmer. Numbers: 132, 231, 363.
- L5: highlight "the second result is the first one…" and "For how many two-digit numbers". 132 gets a small red
  "not the same backwards" tag. Numbers: 57 (and "second" = round 2 label).
- L6: choice chips highlight one at a time: 15, 21, 22, 30, 31.

### asked, 2 lines
Right panel "What we know".
- L1: row "palindrome = reads the same both ways", with two examples: `363` and `44`, each with a mirror line down the
  middle. Numbers: 363, 44.
- L2: two goal rows: "round 1: NOT a palindrome" (red ✗ icon) and "round 2: IS a palindrome" (green ✓ icon). No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-eleven (chapter "Solution 1: sort by digit total"), 3 lines
Place-value blocks: tens as purple rods, ones as small teal cubes.
- L1: `57 = 5 tens + 7 ones`, then under it `75 = 7 tens + 5 ones`. Numbers: 57, 5, 7, 75.
- L2: rods and cubes merge: `12 tens + 12 ones`, then `= 12 × 10 + 12 = 12 × 11 = 132`. Numbers: 12, 11, 132.
- L3: `12 = 5 + 7` labelled "digit total". Then a general row under it with blank purple tiles: `[a][b] + [b][a] =
  11 × (a + b)` and a big boxed card "round 1 = 11 × digit total" (the aha beat of this chapter). Numbers: 12, 5, 7, 11.

### sol1-first, 3 lines
A table with one row per digit total 1…18 (two compact columns, 1–9 and 10–18), column "round 1".
- L1: header "digit total", range labels: `10 → 1` and `99 → 18`. Numbers: 1, 10, 18, 99.
- L2: rows 1–9 fill with 11, 22, …, 99 (fast stagger), all go green-shimmer then grey out with tag "palindrome already".
  Numbers: 1, 9, 11, 22, 99 (the other multiples 33…88 appear in the stagger as "and so on").
- L3: row 11 shows `121`, tag "palindrome too soon", grey out. Rows 10 and 12–18 stay bright (their round-1 values
  110, 132…198 are NOT shown yet; show only the totals). Numbers: 11, 121, 10, 12, 18.

### sol1-second, 6 lines
Table rows 10, 12–18 get a "round 2" column, each filled as spoken, with a column stack beside the current row.
- L1: row 10: round 1 `110`. Stack shows `110` and the reversed tiles `0 1 1` that collapse into `11` (the leading zero
  fades out) with a small label "110 reversed = 011 = 11". Numbers: 10, 110, 0, 1, 11.
- L2: `110 + 11 = 121`, green shimmer, ✓ on row 10. Numbers: 110, 11, 121.
- L3: row 12: `363` (with a tiny "57's example" tag), ✓; row 13: `143 + 341 = 484`, ✓. Numbers: 12, 363, 13, 143, 341, 484.
- L4: row 14: `154 + 451 = 605`, red tag "not a palindrome", ✗. Numbers: 14, 154, 451, 605.
- L5: rows 15–18 fill: 726, 847, 968, 1089, each with ✗. Show only those results (not the addends). Numbers: 15, 18,
  726, 847, 968, 1089.
- L6: rows 10, 12, 13 glow green; the rest dim. Numbers: 3, 10, 12, 13.

### sol1-count, 4 lines
Three groups of number chips, color per group (10 teal `#0cc281`, 12 purple `#7b61ff`, 13 amber).
- L1: group "total 10": chips 19, 28, … 91 step in one at a time (all 9 shown: 19 28 37 46 55 64 73 82 91), counter
  "9 numbers". Spoken: 10, 19, 28, 91, 9.
- L2: group "total 12": 39 … 93 (39 48 57 66 75 84 93), "7 numbers"; group "total 13": 49 … 94 (49 58 67 76 85 94),
  "6 numbers". Spoken: 12, 39, 93, 7, 13, 49, 94, 6.
- L3: row `9 + 7 + 6 =` with an empty answer box. Numbers: 9, 7, 6.
- L4: `= 22`; the 22 chip in the choice row turns green with a ✓ (strong beat, chime at line end). Numbers: 22.

### sol2 (chapter "Solution 2: watch the middle digit"), 6 lines
Big column stack, center.
- L1: `132` over `231` (reverse tiles slide in from the swap). Numbers: 132, 231.
- L2: outside columns light up: `1 + 2 = 3` and `2 + 1 = 3`; the middle `3 + 3 = 6`; result row `363` with mirror line.
  Tag "no carries". Numbers: 3, 6 (the 363 result row is the sum of digits already on screen).
- L3: general stack: round 1 for totals 10–18 is `1 | total − 9 | total − 10` (show as tiles labelled in words).
  Outside columns: `1 + (total − 10)` with a note "always under 10". Middle tile highlighted: "total − 9". Numbers: 10, 9.
- L4: a mini table: total 10 → middle 1 → doubled 2; 12 → 3 → 6; 13 → 4 → 8 (all green). Then the row
  "under 10 only up to 13". Numbers: 10, 13 (the mini-table digits are visual support; keep them small, ≤ 56 px, or drop
  them if they feel unsaid).
- L5: total 14: middle 5 → `5 + 5 = 10`, a red "carry 1" hops left, result `605` with a red broken mirror line.
  Numbers: 14, 10 (605 was shown in sol1).
- L6: "When to use it" pill: "spot a carry instead of adding big numbers". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its choice value; the voiced card full opacity, others dimmed.
- L1–L2 (30): `22 + 8 = 30` with the total-11 group chips 29 38 47 56 65 74 83 92 (8 chips) in red outline.
  L2: `11 × 11 = 121` with green mirror shimmer + tag "palindrome at round 1", then strike the `22 + 8 = 30` row.
  Numbers L1: 30, 11, 22, 8, 29, 92. L2: 11, 121, 1.
- L3–L4 (31): `22 + 9 = 31` with a note "total 11 given 9 numbers, like total 10". L4: tiles `[1][10]` with the 10 in red,
  tag "not a digit"; then the 11 group card from L1 flashes "out anyway"; strike `22 + 9 = 31`.
  Numbers L3: 31, 9, 11, 10. L4: 1, 10, 11.
- L5–L6 (21): `22 − 1 = 21`, the 55 chip with a "same reversed" tag. L6: `55 + 55 = 110`, then `110 + 11 = 121` (green);
  55 chip back in the group with a ✓ "it counts"; strike `22 − 1 = 21`.
  Numbers L5: 21, 55 (22 and 1 are visual support for the row; keep `22 − 1` small). L6: 55, 110, 121.
- L7 (15): `9 + 6 = 15`, the total-12 group shown greyed with 57 highlighted ("the example"). Strike `9 + 6 = 15`.
  Numbers: 15, 12, 9, 6.

### variant (chapter "Your turn: three rounds"), 2 lines
Variant card: the round chain with three slots `? → ? → ?`, labels round 1 / round 2 / round 3, the third slot outlined
green. L1: "reverse, add, repeat" chant (reuse the intro motion). L2: card text "For how many two-digit numbers is the THIRD
result the first palindrome?". Numbers: none besides "3"/"third". No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Three rounds: the answer"), 5 lines
Reuse the digit-total table (rows 1–18) with a third column "round 3".
- L1: rows 1–9 and 11 tagged "round 1"; rows 10, 12, 13 tagged "round 2"; all dim. Numbers: 9, 11, 1, 10, 12, 13, 2.
- L2: row 14: `605`, then stack `605 + 506 = 1111`, green shimmer, tag "round 3!". Numbers: 14, 605, 506, 1111, 3.
- L3: rows 15–18 round 3: 1353, 1595, 1837, 10890, each ✗. Numbers: 15, 18, 1353, 1595, 1837, 10890.
- L4: chips 59, 68, 77, 86, 95 step in under row 14. Numbers: 14, 59, 68, 77, 86, 95.
- L5: big green "5 numbers" badge (chime at line end). Numbers: 5.

### recap (chapter "Recap"), 3 lines
- L1: card "number + its reverse = 11 × digit total" (with `[a][b] + [b][a]` tiles). Numbers: 11.
- L2: three step pills: "sort by digit total" → "test each total once" → "count each group". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Meet me at the next one!" />`.

## Titles (5 title + thumb pairs)
1. `2 Rounds to a Palindrome: How Many? | AMC 8 Number Theory` (57) + thumb **"Flip, Add, Repeat"**  ← picked
2. `57 + 75 = 132, Then 363. Who Else? | AMC 8 Number Theory` (56) + thumb "Mirror Number?"
3. `Flip and Add Twice to Get a Palindrome | AMC 8 Number Theory` (60) + thumb "Like 57?"
4. `Like 57: Palindrome on Round 2? | AMC 8 Number Theory` (53) + thumb "Reverse It!"
5. `Reverse, Add, Mirror: How Many Numbers? | AMC 8 Number Theory` (61, over) + thumb "Two Tries?"
Picked 1 over 2: it carries the search word "palindrome" (query test: "AMC 8 palindrome problem", "reverse and add
palindrome") and states the puzzle in ~35 chars; 2 is concrete but has no searchable word. Thumb hook shares no word with
title 1.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Flip, Add, Repeat"**. Figure: the round chain big: tiles `5 7` → `1 3 2` → `3 6 3`
with the swap arcs (purple) and the 363 in green with a mirror line, plus a `?` badge "how many?" icon (no words beyond the
hook). Never 22, no choice row, no "11 ×", no group chips.
