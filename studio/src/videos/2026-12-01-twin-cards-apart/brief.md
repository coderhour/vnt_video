# Build brief: 2026-12-01-twin-cards-apart

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-013` (difficulty 5). Answer **864** (choice B,
index 1). Variant (seven cards 1,1,2,2,3,3,4) answer **246**. App-first: `meta.json` has `"mp4": "pending"` (description has
a `CHAPTERS` placeholder line: replace it with the tts.py chapter list).
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860.

Bank prompt (verbatim on the question card): "Eight cards are numbered \(1,1,2,2,3,3,4,4\) and put in a row. Cards with the
same number look the same. In how many different orders do no two neighboring cards show the same number?"
Choices A-E: 840, 864, 1008, 1080, 1260.

Hook pattern: **surprise** (assigned; fits: 2520 - 4x630 = 0 is true arithmetic that sounds wrong, since good rows exist).
Sign-off: `<SignOff start={at(recap, 2, 0.1)} text="See you at the next one!" />`.
Thumb hook: **"Twins Can't Touch!"** (title "Eight Cards, No Equal Neighbors? | AMC 10 Counting"; no shared words).
Why this title beat the runner-up ("2520 Minus 2520 = 0? Not So Fast | AMC 10 Counting"): it carries the search words
("eight cards", "equal neighbors", "counting") and reads alone at 40 chars; the zero surprise lives in the intro instead.

## Visual vocabulary
- **Card**: rounded rect 110 x 150 px, white fill, 3 px border in the card's colour, number 72 px Nunito bold. Twins share a
  colour: 1 = primary `#0cc281`, 2 = secondary `#7b61ff`, 3 = orange `#f59e0b`, 4 = blue `#3b82f6` (number text `#333`).
  Main row (8 cards): card i (i = 0..7) left edge x = 100 + 130 i, top y = 150 (x 100..1120).
- **Glued card**: two cards drawn touching (no 20 px gap) inside one rounded outline 220 x 150, a small "glue" bar across the
  seam. When the script glues, animate the twins sliding together (one step, not a smooth pass through other positions).
- **Touch mark**: red `#ef4343` small bracket under two equal neighbours. **OK mark**: green `#21c45d` check above a good row.
- Mini cards (sol2, variant): 70 x 96 px, 48 px digits, spacing 82 px.
- Right panel x 1200..1880 for KaTeX rows (>= 52 px, `\dfrac`). Long rows: split as listed per scene; check they end before 1880.
- Colours: text `#333`; traps `#ef4343`; correct `#21c45d`.

## Global rules
- No 864 anywhere except the choice row until sol1-sum L2 (boxed `864`, check on choice B, chime at END of L2). sol2-drop
  L4 shows 864 again (chime at END of L4). Running totals 1080, 840 appear first in sol1-sum (1080 as a term in sol1-fix L4
  is "6 x 180 = 1080", fine: it is a term, not a total).
- Variant: never show 246 or 540 before variant-ans; 246 first on variant-ans L3 (chime at end).
- Pre-pause scenes show only 2520, 4 x 630 and 0 from the working (intro), nothing else.

## Scenes
**intro** (figure from frame 0): main row shows the good example 1 2 1 2 3 4 3 4 (coloured). Right panel row
`2520 - 4 \times 630 = 0` writes in on L1; the `0` gets a big red "?" / wobble. L2: green check above the row, each of the 7
neighbour boundaries gets a tiny green tick in sequence (no match anywhere). Keep both on screen to the end of the scene.

**question**: L1 name line. L2-L4 question card (prompt verbatim, KaTeX) top; under it the main row in sorted order
1 1 2 2 3 3 4 4. L3: pulse each twin pair as read. L4: highlight "no two neighboring cards". L5-L7 choice chips A-E (840,
864, 1008, 1080, 1260), each lighting as read.

**asked**: L1: twins: thin coloured arcs link the two 1s, two 2s, etc. "twins" label; red "never touch" tag. L2: swap the two
1s (animate them trading places); a "= same row" badge. L3: example row 1 2 1 2 3 4 3 4 under it as "a row of numbers".

**try1**: pause card, question + choices visible, `<Countdown seconds={5}>`.

**sol1-total** (chapter "Solution 1: glue the twins"): L1 strategy pill "All rows - bad rows". L2: give the 8 cards subscripts
(1a 1b 2a 2b ...) to show "all different"; row `8! = 40320`. L3: arrows swapping each twin pair, "\div 2" four times, written
`\div 2^4 = \div 16`. L4: row `\dfrac{40320}{16} = 2520` (2520 boxed in neutral grey: "all rows").

**sol1-glue**: L1: the two 1s slide together, glued card [1 1]. L2: 7-item row: [1 1] 2 2 3 3 4 4. L3: rows `7! = 5040`,
`\div 2^3 = \div 8` with the three loose pairs 2,3,4 each ticked. L4: `\dfrac{5040}{8} = 630` (label "ones touch"). L5: four
small chips "1s touch 630", "2s touch 630", "3s touch 630", "4s touch 630".

**sol1-fix**: L1: row `2520 - 4 \times 630 = 0` reappears; 0 in red with the intro's "?" (the surprise callback).
L2: show a row where 1s and 2s both touch, e.g. 1 1 2 2 3 4 3 4, and flash it inside BOTH the "1s touch" and "2s touch" chips
(two red minus marks: "taken away twice"). L3: glue two pairs: [1 1][2 2] 3 3 4 4 (6 items, 2 loose pairs). L4: rows
`\dfrac{6!}{4} = \dfrac{720}{4} = 180`, `\binom{4}{2} = 6` pairs (list 12 13 14 23 24 34 small), `6 \times 180 = 1080`.
L5: a row with exactly three touching pairs: **4 1 1 2 2 3 3 4** (touches 11, 22, 33; the 4s are apart; NOT
1 1 2 2 3 3 4 4, which has four touches). Tally beside
it: "-3, +3" (taken away 3 times, added back 3 times). L6: tally gets "-1"; glue three: [1 1][2 2][3 3] 4 4;
rows `\dfrac{5!}{2} = 60`, `4 \times 60 = 240`. L7: four blocks [1 1][2 2][3 3][4 4]; `4! = 24`; a sign strip
"- + - +" flipping under the four steps.

**sol1-sum**: L1-L2: one KaTeX line built term by term (split in two rows if > 680 px):
`2520 - 2520 + 1080` / `- 240 + 24 = 864`. Boxed 864 + check on choice B at L2; chime at END of L2.

**sol2-setup** (chapter "Solution 2: drop in the fours"): L1: mini row of six cards, e.g. 1 2 3 1 3 2 (no touch). L2: 7 gap
slots (small dashed arrows) between and at both ends of the six cards, numbered 1-7. L3: two 4 cards hover; show them in the
same gap -> red "4 4 touch" x; then in different gaps -> fine; then a row with a touch (1 1 2 3 2 3): a 4 drops between the
1s and the red bracket turns green. L4: header "sort by touches" with four columns 0 / 1 / 2 / 3 touches (empty counts).

**sol2-sort**: fill the table right to left. L1: column "3 touches": [1 1][2 2][3 3], `3! = 6`, red "can't fix" (2 fours,
3 touches). L2: column "2 touches": pick loose pair (3 ways), items [1 1], [2 2], 3, 3 shown as a bank, then one placement with the 3s apart,
e.g. 3 [1 1] 3 [2 2]. L3: `\dfrac{4!}{2} - 3! = 12 - 6 = 6`,
`3 \times 6 = 18`. L4: column "1 touch": items [1 1], 2, 2, 3, 3 (bank), e.g. 2 [1 1] 3 2 3; 3 ways. L5: `30 - 12 - 12 + 6 = 12` (label each: all / 2s
touch / 3s touch / both), `3 \times 12 = 36`. L6: `\dfrac{6!}{8} = 90`, `90 - 6 - 18 - 36 = 30` into column "0 touches".
Table now: 0 -> 30, 1 -> 36, 2 -> 18, 3 -> 6.

**sol2-drop**: add a "ways to drop the 4s" row under the table. L1: 0 touches: 4s in any 2 of 7 gaps, `\binom{7}{2} = 21`,
`30 \times 21 = 630`. L2: 1 touch: one 4 forced into the touching gap (highlight it), other in one of 6 other gaps:
`36 \times 6 = 216`. L3: 2 touches: both gaps forced, `18 \times 1 = 18` (3 touches: 0). L4: `630 + 216 + 18 = 864`, boxed,
chime at END. L5: pill "pick it when: the last pair drops into a smaller row".

**traps** (chapter "Common traps"): L1: a running-total ladder: 2520 -> 0 -> 1080 -> 840 -> 864, each step labelled with
its term (-2520, +1080, -240, +24). L2: red card A "840 = 864 - 24" pointing at the 840 rung ("forgot + 24").
L3: red card D "1080: stopped after + 1080" pointing at that rung (skipped -240, +24). L4: red card E
"1260 = 2520 / 2" (half of all rows; a guess). L5: red card C "1008: not on the ladder"; green 864 rung pulses.

**variant** (chapter "Your turn: a variant"): mini row 1 1 2 2 3 3 4 (the single 4 has no twin, plain border). L2 the
question text "no two neighbors match?".
**try2**: pause card with the variant visible, `<Countdown seconds={5}>`.
**variant-ans**: L1: `\dfrac{7!}{8} = 630`; glue one: `\dfrac{6!}{4} = 180`, `\times 3`. L2: glue two: `\dfrac{5!}{2} = 60`,
`\times 3`; glue three: `4! = 24`. L3: `630 - 540 + 180 - 24 = 246` boxed, chime at END.

**recap** (chapter "Recap"): L1: glued [1 1] card + "glue the twins that touch". L2: the sign strip "- + - +" with the four
terms. L3: SignOff card ("See you at the next one!").

## Thumb (`Thumb` export, 1280x720, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: **"Twins Can't Touch!"**. Figure: eight coloured cards in the row **1 2 1 3 3 4 2 4** (only the
3s touch), big (about 120 x 165 each), with a red bracket + red X under the touching 3s; thin twin arcs over the 1s and the 4s.
No numbers 864/246, no choices, no captions.
