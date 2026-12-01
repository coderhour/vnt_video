# Build brief: 2026-12-01-base-six-digit-sum-ten

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c4-119` (difficulty 5). Answer **73**
(Choice C, index 2). Variant (n < 4^4 = 256, base-4 digit sum 6, divisible by 6) answer **22**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860.
App-first: `meta.json` has `"mp4": "pending"`; no full render unless the orchestrator says so.

**No figure** in the bank. Number-theory video: visuals are a four-tile base-6 digit strip, a place-value row, a pair table,
three case cards, a mirror flip, and stars and bars.

Bank prompt (verbatim on the question card, KaTeX): "How many positive integers less than \(6^4=1296\) have base-\(6\) digits
that add up to \(10\) and are divisible by \(10\)?"  Choices (A-E): 21, 36, 73, 104, 146. Card header "AMC 10-style".

Hook pattern: **which is bigger / guess first** ("More even numbers, or more odd ones?"). Payoff in sol2-mirror (they tie).

## Global rules
- Full question card AND choice row on screen by ~8 s (question L1-L3).
- Never show 73, a check on C, or "tie" before their lines: 73 first appears at sol1-count L5; C turns green at L6 (chime at END of L6).
  "Evens and odds tie" only at sol2-mirror L5. Before the pause: no even/odd colouring of the last digit, no case cards.
- Variant scenes: never show 22, 10 or 12 (as counts) before variant-answer L3-L5. variant/try2 card: question only, no choices.
- Shown == said: every number spoken is on screen on that line. Numbers >= 48 px, KaTeX rows >= 56 px, rows end before x ~ 1880.
- Colours: even last digits / even numbers = primary `#0cc281`; odd = secondary `#7b61ff`; traps `#ef4343`; correct `#21c45d`.
- Base-6 numerals always carry a subscript 6 (`2341_6`), base-4 a subscript 4; base-10 values never do.

## Shared visual: the digit strip
Four tiles 170x170, gap 24: centers x = 669, 863, 1057, 1251 (strip x 584-1336), center y 330; subscript "6" at x ~ 1365,
y ~ 400. Letters a b c (grey, above tiles 1-3, y ~ 220) and "last" above tile 4, from sol1-split L1 on.
Place-value row under the tiles (y ~ 480, 52 px): 216, 36, 6, 1. Park the strip scaled 0.6 at top (y ~ 140) during table scenes.

## Scenes

### intro (chapter "The question", 0:00), 2 lines
Frame 0: strip showing `2 3 4 1` (subscript 6) and under it `2 + 3 + 4 + 1 = 10` (y ~ 480).
- L1: tiles step (discrete swaps/changes, every resting state has digit sum 10) through 2341 -> 5500 -> 1324 -> 0055 -> 2341;
  the sum row stays "= 10". Two buttons at y ~ 660: "more even" (x 700, green outline) / "more odd" (x 1220, purple outline), neither picked.
- L2: "Guess now!" pill pops between the buttons.

### question, 4 lines
Strip shrinks to top; prompt card (KaTeX) under it on L1, header "AMC 10-style".
- L1: highlight "less than 6^4 = 1296". L2: highlight "base-6 digits that add up to 10" and "divisible by 10".
- L3: choice chips A 21, B 36, C 73, D 104, E 146 slide in one per value as said. L4 ("Hi, I'm Vantee."): card holds.

### asked, 3 lines
- L1: strip back at center with `6^4` faded in at right (x ~ 1600, y 330) and the label "at most 4 digits" over the strip.
  Leading zeros allowed (tile 1 can show 0).
- L2: under each tile "0-5"; row "sum = 10".
- L3: badge "divide by 10 (ordinary ten)" at y ~ 640.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible.

### sol1-five (chapter "Solution 1: five for free, then count"), 6 lines
- L1: row `÷ 10  =  ÷ 5  and  even` (two boxes "÷ 5" and "even" that the next scenes tick).
- L2: under place values 6 and 36 write `5 + 1`, `35 + 1` (52 px, green "+1").
- L3: under 216 write `215 + 1`; under 1 write `0 + 1`; bracket all four: "multiple of 5, plus 1".
- L4: two remainder rows: `n ÷ 5  ->  remainder r` / `digit sum ÷ 5  ->  same r` (an "=" link between the two r's).
- L5: `digit sum = 10 = 5 × 2` -> "÷ 5" box gets a green tick, "free!" tag.
- L6: worked row: `2341_6 = 2·216 + 3·36 + 4·6 + 1` then `= 432 + 108 + 24 + 1 = 565`, then `565 ÷ 5 ✓`.
  (Only say/show 565 and 5 as the result: don't show 113.)

### sol1-even, 3 lines
- L1: place values 216, 36, 6 tinted green with tag "multiples of 6 -> even"; the 1 stays neutral.
- L2: last tile glows; digit chips 0 2 4 (green) vs 1 3 5 (purple, faded) under it. "even box" ready.
- L3: back to 565 / `2341_6`: last tile "1" turns purple, red "odd, doesn't count" tag.

### sol1-split, 3 lines
Strip to top. Three case cards at y ~ 430, centers x = 380, 960, 1540 (width 480):
- L1: letters a b c appear over tiles 1-3.
- L2: cards appear one per clause: "ends in 0: a + b + c = 10", "ends in 2: a + b + c = 8", "ends in 4: a + b + c = 6".
- L3: in card 1, "a" boxed and "b + c" bracketed: "fix a, count pairs (b, c)".

### sol1-pairs, 3 lines
Pair table across the stage (y ~ 560-700): top row "pair sum" 0 1 2 ... 10, bottom row "ways". Column x from 360 step 120 (0 at 360 ... 10 at 1560).
- L1: sum 0 column fills "1", small note "0 + 0".
- L2: columns 1-5 fill 2, 3, 4, 5, 6 one by one (stepwise, no tween through invalid numbers).
- L3: columns 6-10 fill 5, 4, 3, 2, 1; under sum 10 note "5 + 5". Table stays (scaled to 0.7 at y ~ 230) for sol1-count.

### sol1-count, 6 lines
Three columns (same x as the case cards), each a mini table "a | pair sum | ways" read off the pair table (highlight the used columns in the pair table as each row is said).
- L1: card "sum 10": a = 0..5 -> pair sums 10, 9, 8, 7, 6, 5.
- L2: ways 1, 2, 3, 4, 5, 6 -> total `21` (green).
- L3: card "sum 8": pair sums 8..3 -> ways 3, 4, 5, 6, 5, 4 -> `27`.
- L4: card "sum 6": pair sums 6..1 -> ways 5, 6, 5, 4, 3, 2 -> `25`.
- L5: big row `21 + 27 + 25 = 73` (y ~ 760).
- L6: answer reveal (strong motion beat): chip C 73 green with check; chime at END of line.

### sol2-mirror (chapter "Solution 2: the mirror trick"), 6 lines
- L1: the two guess buttons from the intro return (more even / more odd); a vertical dashed "mirror" line at x = 960.
- L2: left strip `2 3 4 1_6` (x 300-1000 at 0.8 scale), right strip `3 2 1 4_6`; each tile shows "5 − d" as it flips (2->3, 3->2, 4->1, 1->4).
- L3: row `(5−a)+(5−b)+(5−c)+(5−d) = 20 − 10 = 10`.
- L4: last tiles highlighted: 1 (purple, odd) <-> 4 (green, even); a small table 0<->5, 2<->3, 4<->1 (even <-> odd).
- L5: "even" column and "odd" column of a few example numbers joined by pair lines; badge "TIE" between the two guess buttons (both light up).
- L6: row `answer = (all numbers with digit sum 10) ÷ 2`.

### sol2-total, 7 lines
- L1: 13 slots in a row (x 300-1620, y ~ 400): 10 stars and 3 bars, e.g. `★★ | ★★★ | ★★★★ | ★` with "2, 3, 4, 1" under the groups (matches 2341_6).
- L2: `C(13, 3) = 286` (write as KaTeX \binom{13}{3} = 286), bars hop between slots stepwise to show choices.
- L3: one digit's group pre-loaded with 6 grey stars (red outline "6+"), 4 stars + 3 bars left to share.
- L4: `\binom{7}{3} = 35`, `35 × 4 = 140` (4 = which digit is too big).
- L5: `6 + 6 = 12 > 10` -> "only one digit can be too big".
- L6: `286 − 140 = 146`, then `146 ÷ 2 = 73` (73 green).
- L7: tip card "Pick it when a flip swaps the two kinds you count."

### traps (chapter "Common traps"), 5 lines
Four red trap cards, one per line group, each with its sum:
- L1-L2: card A 21: "ends in 0 only" -> "= multiples of 10_6 = 6"; then green chips 2 and 4 pop under "even endings too".
- L3: card B 36: "multiples of 20, not 10" (36 < 73, "too small").
- L4: card D 104: `104 > 146 ÷ 2 = 73` with the mirror icon "impossible".
- L5: card E 146: "all digit sums of 10, even rule forgotten" (`146 = 286 − 140`).

### variant (chapter "Your turn: a variant"), 2 lines
Card (KaTeX): "How many positive integers less than \(4^4 = 256\) have base-\(4\) digits that add up to \(6\) and are divisible by \(6\)?"
Highlight 4^4 = 256 on L1, "base-4 ... add up to 6" and "divisible by 6" on L2. No choices.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` with the variant card.

### variant-answer, 5 lines
Four-tile strip with subscript 4 at top (digits 0-3), place values 64, 16, 4, 1.
- L1: `4 = 3 + 1` -> `digit sum 6 = 3 × 2` -> "÷ 3 free".
- L2: last tile chips 0, 2 green; 1, 3 purple.
- L3: card "ends in 0: a + b + c = 6": pair sums 6, 5, 4, 3 -> ways 1, 2, 3, 4 -> `10`.
- L4: card "ends in 2: a + b + c = 4": pair sums 4, 3, 2, 1 -> ways 3, 4, 3, 2 -> `12`.
- L5: `10 + 12 = 22` (green, chime at END), then mirror row `3 − d: 44 numbers in all, 44 ÷ 2 = 22`.

### recap (chapter "Recap"), 3 lines
- L1: rule card: "base 6: n and its digit sum leave the same remainder ÷ 5".
- L2: second row "any base b: works for b − 1"; third row "then sort by the last digit, and count".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px, 4 words): **"More Evens or Odds?"** ("Evens" green, "Odds" purple). Figure: the
four-tile strip big (tiles 200 px) showing `? ? ? ?` with subscript 6, under it `sum = 10` and a badge `÷ 10?`. No 73, no choices.
Title "Base 6 Digits Add to 10: How Many? | AMC 10 Number Theory" shares no key word with the hook.
