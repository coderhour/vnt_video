# Builder brief: 2026-12-22-boxes-find-own-card

Question `amc_practice_amc10_counting_template:c5-071` (AMC 10, level 4): 8 boxes, cards 1–8 placed at random; box k is
good if box (card in box k) holds card k. Expected number of good boxes. Answer **B = 2**. `verify.py` asserts everything
(brute force over all 8! arrangements, the 3-box list, n = 2..8 all give 2, the 9-box variant over all 9! = 3).
Hook pattern: **surprise** ("8 boxes or 8 million: same average", true for every n ≥ 2). Sign-off: "See you at the next one!".
59 lines. Chapters: The question / Solution 1: One Box at a Time / Solution 2: Home Boxes and Swaps / Why It's Always Two /
Common traps / Your turn: a variant / Recap.
Related, not duplicates: 2026-12-22-cycles-of-six-shuffle (expected number of cycles), 2026-12-15-ana-misses-her-hat (conditional fixed points).

Title: "8 Boxes or 8 Million: Same Answer? | AMC 10 Expected Value" (58 chars) · **Thumb hook: "Follow The Card"**
Pairs considered: "8 Boxes, 8 Cards: How Many Come Back?"/"Open Twice?"; "Open a Box, Follow the Card: How Many Good?"/"8 Boxes, 2 Opens"
(too long); "Card 5 in Box 1: Is It Good?"/"Find Your Card"; "Follow the Card Twice: Expected Good Boxes"/"Think It's 1?".
Chosen: it is the video's surprise (the intro hook and its own chapter), reads alone in 34 chars, and the thumb shares no word with it.

## Global rules
- Never show "2" as a result or highlight choice B before sol1-sum line 3 ("Eight boxes times one over four is two. The answer is B!").
  The choice row may show 2 as a plain choice. Intro/question: no "= 2" anywhere; the hook card says "8 boxes = 8 million?" style text, no number result.
- Never show 1/4 (per-box chance) before sol1-ways line 8. Don't show 1/56 or 1/2 swap before their sol2 lines.
- Variant: never show 3 (answer) or 3/9 before variant-answer line 4 / 5 (3/9 on line 4, "= 3" on line 5).
- Spoken numbers = on-screen numbers at the same moment (captions use digits via `caption_digits` + `captions` map).
- Fractions with `\dfrac`, ≥ 48 px. Stage above y ≈ 860. Right panel x ≥ 1000 for maths, row widths end before x ≈ 1880.
- Avoid ambiguity: "box k" / "card k" always show k as an italic letter; boxes are numbered on their FRONT, cards show their number on the card face.

## Shared figure: the box row
8 boxes in one row: box i at x = 150 + 110·(i−1) (i = 1..8, so 150 … 920), y = 360, each a 90×90 rounded square (open-top box look,
number 1–8 in dark text 44–48 px under/at the front). A card is a smaller white rounded rectangle (60×80) that pops up out of its box
with its number in purple #7b61ff. When boxes are "open", the card stands above the box (y ≈ 250).
A jump ("then open the box with that number") is a curved arrow from the card up-and-over to the target box (arc above the row).
Good box = green #0cc281 outline + small ✓; not good = grey. Home box (own card) = green; a swap = a purple #7b61ff bracket/arc
joining the two boxes, both green.

**Example placement used in question / asked / traps** (one fixed arrangement, consistent everywhere it appears):
box→card: 1→4, 2→2, 3→6, 4→5, 5→8, 6→3, 7→1, 8→7 (cards 4,2,6,5,8,3,1,7: all different; checked in verify.py).
Good boxes in it: box 2 (home) and boxes 3, 6 (swap). Do NOT show a "3 good" total (3 is a choice); only mark the boxes the lines talk about.

## Scenes
**intro** (line 0, ≤ 8 s): the 8-box row on the left, closed, with "?" over it; on the right a tiny faded row of many many boxes
fading to "… 8,000,000". Text: "8 boxes  or  8 million" and "same average?" No numbers beyond these.

**question**: full question card (prompt text, compact) at top right or top; box row visible from line 0.
- L1–L2: boxes numbered, then cards drop into boxes one by one (staggered, ~0.15 s each, placement above).
- L3: box 3 opens, card 6 pops up (highlight "open box k and read its card").
- L4: arrow from card 6 to box 6; box 6 opens, card 3 shows → box 3 gets ✓ green.
- L5: box 2 opens showing card 2 → green ✓ "own card counts". Then the question line "expected number of good boxes?" highlighted.
- L6 "Hi, I'm Vantee.": hold.
- L7: choices row A 1 · B 2 · C 3 · D 4 · E 8 (plain, no highlight).
**asked**: L1 two-step icon: "① open box k → ② open box (its card)" ; L2 the 3↔6 swap: box 6 gets ✓ too, purple arc 3–6 ("both good");
L3: "Expected = average number of good boxes over every placement" (no 40,320: it isn't spoken).
**try1**: pause card, countdown 5 (= hold), question + choices still visible.

**sol1-ways** (chapter): a fresh, empty box row (NOT the example placement: here box 1 holds card 5); focus on box 1 (others dim).
- L1: box 1 highlighted, two branches drawn: "Way 1" / "Way 2".
- L2: Way 1: box 1 with card 1 → `\dfrac18`.
- L3: Way 2: box 1 with card 5 (5 = example of "some other card") → `\dfrac78`.
- L4: arrow from card 5 to box 5, "need card 1 here".
- L5: the 7 remaining cards (1,2,3,4,6,7,8) fanned out above box 5; card 5 shown greyed/"taken" in box 1.
- L6: card 1 highlighted among the 7 → `\dfrac17`.
- L7: `\dfrac78 \times \dfrac17 = \dfrac18` with the two 7s struck (\cancel on both).
- L8: `\dfrac18 + \dfrac18 = \dfrac14` boxed.
**sol1-sum**: L1: all 8 boxes each get a "1/4" tag (slide one tag through the boxes with ghosts, ×8 counter, not all at once).
L2: each box shows "1 or 0" toggle; "average count = sum of chances". L3: `8 \times \dfrac14 = 2`, choice B highlights green, chime at line end.
L4: small note "boxes affect each other — averages still add".

**sol2** (chapter): box row again, empty.
- L1–L2: two cards: "Home box" (box with own card, green) and "Swap" (two boxes holding each other's cards, purple arc).
- L3: one box home, `\dfrac18`. L4: `8 \times \dfrac18 = 1` → "1 home box on average".
- L5: `\binom82 = 28` pairs (show as "8 choose 2 = 28"). L6: boxes 1 & 2: box 1 holds card 2, `\dfrac18`.
- L7: box 2 holds card 1, `\dfrac17`. L8: `\dfrac18 \times \dfrac17 = \dfrac1{56}`.
- L9: `28 \times \dfrac1{56} = \dfrac12` "half a swap". L10: "TWO" big, `2 \times \dfrac12 = 1`. L11: `1 + 1 = 2` (green).
- L12: two mini cards "Way 1: quicker" / "Way 2: shows the structure".

**surprise** (chapter "Why It's Always Two"): 3 boxes. Six placements in a 3×2 grid of mini box-rows (box→card):
123 (3 good), 132, 213, 321 (each 1 home + 1 swap = 3 good), 231 and 312 (loops, 0 good).
- L1: grid appears (empty count tags). L2: 123 tag "3"; the three one-swap rows tag "3" each (step them in one at a time).
- L3: the two loop rows tag "0" (red/grey loop arrow 1→2→3→1). L4: `3 + 3\times3 = 12`, `\dfrac{12}{6} = 2`.
- L5: general row: with n boxes, way 1 `\dfrac1n`, way 2 `\dfrac{n-1}{n}\cdot\dfrac1{n-1} = \dfrac1n`. Say "number of boxes" = n on screen.
- L6: `n \times \dfrac2n = 2` then "8 boxes = 8 million" callback to the intro graphic.

**traps** (chapter): one trap card per choice, red #ef4343 header, sums on the cards:
- A 1: "home boxes only → 1" — misses swaps (purple arc crossed out).
- C 3: "home boxes counted twice: 2 + 1 = 3".
- D 4: "8 × 1/2 = 4" (L3), L4 replaces 1/2 with the real `\dfrac14`.
- E 8: L5 a chain 1→4→5→8→7→1 (from the example placement) loops back home: "always gets home"; L6 counts opens: 5 opens > 2 → not good.
  (Check: in the example, box 1→4, box 4→5, box 5→8, box 8→7, box 7→1: card 1 found on the 5th open.)

**variant** (chapter): 9-box row (x = 140 + 100·(i−1), i = 1..9), "lucky = card k within the first 3 opens". No answer shown.
**try2**: pause, countdown 5.
**variant-answer**: three-branch tree: open 1 `\dfrac19`; open 2 `\dfrac89\cdot\dfrac18 = \dfrac19`;
open 3 `\dfrac89\cdot\dfrac78\cdot\dfrac17 = \dfrac19` (label "7/8 = miss card k again"); L4 `3 \times \dfrac19 = \dfrac39`; L5 `9 \times \dfrac39 = 3` green + chime.
**recap**: "Expected count = add up each item's chance" card; "works even when items affect each other"; L3 `<SignOff text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Follow The Card" (96 px, dark, "Card" in purple). Figure: big row of 8 boxes with box 3 open showing card 6
and a fat curved arrow from card 6 to box 6, box 6 shut with a "?" over it. No numbers like 2, no ✓ marks, no choice row.
