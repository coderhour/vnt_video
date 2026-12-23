# Build brief: 2026-12-21-palindromes-by-nine

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-303` (difficulty 5). Answer **100** (choice C,
index 2). Variant (five-digit palindromes that START with 5 and are divisible by 9) answer **11**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` override map (digit strings like 25452, `2x + 2y`, `9 + 9`): keep it in sync if a line is reworded. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-18-palindromes-by-11`** (five-digit palindromes divisible by 11). Same topic, different rule and a
flipped twist (there some pairs get NO middle digit; here some get TWO). Keep the visuals different: that video used a
"score" (alternating sum) and a big difference table; do NOT build a table or a "score" here. Our visuals are digit tiles,
a "top-up" bar to the next multiple of 9, and a leftover wheel/row (Solution 2). No letters a, b, c: we use x, y, z.

**No figure.** The bank has no SVG; nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "How many five-digit numbers read the same forwards and backwards and are
divisible by \(9\)?"
Choices (in this order, lettered A–E as usual): 90, 99, 100, 110, 900. The puzzle's digits are x, y, z (lower-case,
italic, never A–E), so choice letters A–E can stay on the chips with no collision.

Hook pattern: **surprise claim** ("Pearl's locker number reads 2, 5, 4, 5, 2. Nine fits into it exactly."). True:
25452 = 9 × 2828, digit sum 18. Makes no size claim, names no method, shows no two-middle-digit case.

## Global rules
- Full question card AND the choice row (A 90, B 99, C 100, D 110, E 900) on screen by ~8 s: show both at question L1
  ("Hi, I'm Vantee."), highlight each chip as it is read on L4.
- Never show 100, a ✓ on chip C, "10 bonus", "90 + 10" before sol1-count L6. "10 bonus" first appears on sol1-count L6;
  "100" / ✓ on chip C only on sol1-count L7 ("One hundred! Choice C.", chime at END of line).
- Before the pause (intro, question, asked, try1): never show a pair with two middle digits (45054 / 45954), the words
  "bonus" or "two middle digits", 18/36 as targets, or the leftover row. Pearl's "digits add to 18" (asked L3) is fine.
- Never show the variant answer 11, "y = 4", 54045 / 54945 or "+ 1 bonus" before variant-answer. The variant and try2
  cards show only the variant question (no choices).
- Shown == said: numbers listed per line are the new numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Use `\dfrac`
  if any fraction (none needed). No "mod", no "≡", no "!": write "leftover" and "÷ 9".
- No chained equations (`2+5+4+5+2 = 18` is fine; never `… = 18 = 9×2`).
- Trap cards use error red `#ef4343`; correct count / ✓ uses success `#21c45d`. Reveals (sol1-count L7, variant-answer L6):
  the one strong motion beat + chime at the end of the line.

## Shared visual: the palindrome tiles
Five big square tiles, ~150 px, centered: `x | y | z | y | x`. Colors: outer x tiles primary green `#0cc281` fill-tint,
inner y tiles violet `#7b61ff` tint, middle z tile amber (`#f5a524` tint). Thin mirror arcs link tile 1↔5 and 2↔4
(the "reads both ways" cue). In examples the letters flip to digits in the same tiles. Reuse at scale ~0.6 at the top
(y ≈ 150) in every solution scene.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the tiles showing 2 5 4 5 2 (big, center) on a little locker door outline with "PEARL" name plate; mirror arcs
draw in. On "Nine fits into it exactly", a chip "÷ 9 ✓" pops beside it (green check = divides; that's the claim, not the
answer). Numbers: 2, 5, 4, 9.

### question, 4 lines
Tiles slide up/shrink; prompt card + choice row appear on L1. L2: "AMC 8-style" chip. L3: highlight "read the same
forwards and backwards" and "divisible by 9". L4: chips light up in turn: 90, 99, 100, 110, 900.

### asked, 3 lines
- L1: the word "palindrome"; tiles become `x y z y x` (colors above). Letters x, y, z only.
- L2: a 0 drops into the first x tile, shakes red, falls out ("0 _ _ _ 0" crossed): "first digit ≠ 0". Numbers: 0, 5.
- L3: row "Test for 9: add the digits → multiple of 9". Then Pearl's row `2 + 5 + 4 + 5 + 2 = 18` and "18 = multiple of 9 ✓"
  as a separate row. Numbers: 9, 18.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-topup (chapter "Solution 1: top up the middle"), 6 lines
Left: tiles at top. Right/center: a vertical "top-up" bar: a tall gauge with ticks at 9, 18, 27, 36 (only label the ones
spoken). The outer sum fills it green; the middle digit fills the rest amber up to the next tick.
- L1: row `x + y + z + y + x = 2x + 2y + z` (the two x terms glide together, then the two y terms). Numbers: 2.
- L2: bracket the four outer tiles; label "outer sum = 2x + 2y". Numbers: 2.
- L3: the gauge appears; amber segment labelled "middle digit" tops a green bar up to a tick. No numbers.
- L4: tiles become 1 2 _ 2 1; gauge fills green to 6, amber adds 3 to reach the 9 tick; z tile shows 3 → 12321.
  Numbers: 1, 2, 6, 3, 9 (tick label).
- L5: tiles 3 7 _ 7 3; green to 20, amber +7 to the 27 tick; z tile shows 7. Numbers: 3, 7, 20, 27.
- L6: caption row "top-up: 0 to 8 → one middle digit". Numbers: 0, 8.

### sol1-bonus, 3 lines
- L1: tiles 4 5 _ 5 4; green bar lands EXACTLY on the 18 tick (tick flashes). Numbers: 4, 5, 18.
- L2: two amber options: +0 stays at 18, +9 reaches the 27 tick. Numbers: 0, 18, 9, 27.
- L3: two numbers side by side, `45054` and `45954`, each with a green "÷ 9 ✓"; a "2 middle digits!" sticker. Numbers:
  45054, 45954 (as digits), 2.

### sol1-count (chapter "Solution 1: count the bonus pairs"), 7 lines
- L1: a 9 × 10 dot grid (rows first digit 1–9, columns second digit 0–9) fills in; label `9 × 10 = 90 pairs`. Numbers: 9, 10, 90.
- L2: row "each pair: 1 middle digit, + 1 bonus if the outer sum is a multiple of 9". Numbers: 1, 9.
- L3: number line 2 … 36 with even ticks; 18 and 36 glow. Numbers: 2, 36, 9, 18.
- L4: on the dot grid, the anti-diagonal x + y = 9 lights violet: (1,8), (2,7) … (9,0); counter "9 pairs". Numbers: 18, 9,
  1, 8, 2, 7, 0.
- L5: the corner dot (9,9) lights; "x + y = 18 → 1 pair". Numbers: 36, 18, 9, 1.
- L6: row `90 + 10` with "10 bonus" chip under the 10 dots; NO result yet. Numbers: 10, 90.
- L7: `= 100` lands (separate row: `90 + 10 = 100`), chip C gets ✓ in success green. Numbers: 100.

### sol2 (chapter "Solution 2: choose the inside first"), 6 lines
Tiles at top with the y and z tiles lit first, x tiles dimmed.
- L1: y and z tiles glow; x tiles grey "?". No numbers.
- L2: `10 × 10 = 100 insides`. Numbers: 10, 100.
- L3: a row of 9 cards, one per spoken value of 2x for x = 1…9: `2, 4, 6, 8, 10, 12, 14, 16, 18` (each card pops as
  it is said). Numbers: 2, 4, 6, 8, 10, 12, 14, 16, 18.
- L4: "÷ 9": under each card its leftover drops in as said: `2 4 6 8 1 3 5 7 0`. Then the leftovers slide into a sorted
  0–8 row, each slot filled exactly once (the aha beat). Numbers: 9, 2, 4, 6, 8, 1, 3, 5, 7, 0.
- L5: "every inside → exactly 1 outer digit", with `10 × 10 = 100` beside it. Numbers: 1.
- L6: tip card "One digit hits every leftover exactly once → just multiply". No numbers.

### traps (chapter "Common traps"), 6 lines
Choice chips row on top; each trap card red.
- L1: chip A 90 → card "1 middle digit per pair". Numbers: 90, 1.
- L2: 45054 / 45954 pair again with "missed!" Numbers: 4, 5, 0, 9.
- L3: chip B 99 → `90 + 9 = 99` with "missed 9 + 9". Numbers: 99, 9.
- L4: chip D 110 → `90 + 20 = 110`, "2 extra per bonus pair". Numbers: 110, 90, 20, 2.
- L5: chip E 900 → `9 × 10 × 10 = 900` "every palindrome, no ÷ 9 test" (900 as its own result row). Numbers: 900, 9.
- L6: habit card (green): "Topping up a total? Check if a second digit fits." No numbers.

### variant (chapter "Your turn: palindromes starting with 5"), 1 line + try2 (pause, hold 5)
Card: "How many five-digit palindromes start with 5 and are divisible by 9?" Tiles `5 y z y 5`. try2: pause card +
`<Countdown seconds={5}>`, same card visible.

### variant-answer, 6 lines
- L1: `outer sum = 5 + 5 + 2y = 10 + 2y` (two rows if needed: `5 + 5 = 10`, then `outer sum = 10 + 2y`). Numbers: 10, 2.
- L2: "1 middle digit for each y: 10 choices". Numbers: 1, 10.
- L3: number line 10 … 28, even ticks; 18 glows (27 greyed: odd); `10 + 2 × 4 = 18` → "y = 4". Numbers: 10, 2, 28, 18, 4.
- L4: `54045` and `54945` with green "÷ 9 ✓". Numbers: 0, 9 and the two numbers.
- L5: row `10 + 1` (no result). Numbers: 10, 1.
- L6: `= 11` (as `10 + 1 = 11`), success green, chime at end. Numbers: 11.

### recap (chapter "Recap"), 3 lines
- L1: key-idea card: "Fix the other digits. One digit tops the total up to a multiple of 9." Numbers: 9.
- L2: "One choice… or two?" with the 18-tick gauge showing both amber options. No new numbers.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Spot a palindrome on a receipt this week? Add up its digits. Talk soon!" />`
  (sign-off spoken line: "Spot a palindrome on a receipt this week? Add up its digits. Talk soon!").

## TTS notes
- Digit strings with commas ("two, five, four, five, two") must keep every digit; if one drops, reword as "the number
  two, five, four, five, two" and list the change.
- "x, y, z" must not be heard as "ex why zed"-garbled; if `--check` fails, write "the digits x, y and z". No line starts
  with a bare letter.

## Title + thumb (5 pairs)
1. "Palindromes Divisible by 9: How Many? | AMC 8 Number Theory" (59) + thumb "Same Both Ways?" ← PICK
2. "25452 Divides by 9. How Many More Do? | AMC 8 Number Theory" (59) + "Pearl's Locker"
3. "Mirror Numbers and the Rule for 9 | AMC 8 Number Theory" (55) + "Reads Both Ways"
4. "Read Both Ways, Divisible by 9: How Many? | AMC 8 Number Theory" (63, too long) + "Top It Up?"
5. "5-Digit Palindromes Divisible by 9: How Many? | AMC 8 Number Theory" (67, too long) + "Mirror + Nine?"
Pick 1 over 2: it carries the exact search words parents type ("palindromes divisible by 9", "AMC 8") in 59 chars; 2 is
catchier but "25452" means nothing in a search.

**Thumb** (`ThumbFrame`, chip "AMC 8 Practice"): hook "Same Both Ways?" at 96 px; figure = the five tiles 2 5 4 5 2
with the mirror arcs and a "÷ 9" chip. No answer, no choices, no captions.
