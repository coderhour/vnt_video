# Brief: 2026-12-25-candy-bag-forever

Question `amc_practice_amc10_algebra_template:c2-040` (AMC 10, level 4): Ann, Ben and Cara sit in a circle and pass a bag of candy. Ann starts with
the bag. Each time a person gets the bag, they take out the same fraction of the candy that is in it, then pass the bag on: Ann to Ben, Ben to Cara
and Cara to Ann. This goes on forever. In the end, Ann has 90 grams more than Cara, and Ben has 40 grams more than Cara. How many grams of candy were
in the bag at the start?
Choices (A) 360 (B) 450 (C) 610 (D) 650 (E) 730. Answer **C, 610** (`verify.py`: simulated turn by turn, plus a scan over the fraction; correct_index 2).
Core trick: same fraction around a cycle, so the totals are 1 : q : q² and the neighbor gaps 50 and 40 give q = 40/50 = 4/5.
Totals: Ann 250, Ben 200, Cara 160. Variant (juice): gaps 250 and 100, neighbor gaps 150 and 100, q = 2/3, totals 450, 300, 200, **950 ml**.
Hook: "surprise" (as assigned). Sign-off: "See you at the next one!". App-first (`"mp4": "pending"`).
q is always the fraction LEFT in the bag (4/5), never the fraction taken (1/5).

Fixed colours: Ann / Dan = purple `#7b61ff`, Ben / Eva = green `#0cc281`, Cara / Finn = amber `#e08a00`, bag / jug = grey-brown, gaps = `#333` brackets,
traps red `#ef4343`. Lines are L0, L1, … inside each scene. Maths ≥ 48 px, `\dfrac` for fractions, everything above y ≈ 860.

Circle figure (intro, question, asked): centre (480, 480), radius 250; Ann at the top (480, 230), Ben lower right (697, 605), Cara lower left (263, 605),
clockwise arrows Ann → Ben → Cara → Ann. The bag travels along the arrows, stops at each person, and one scoop goes to that person's pile. A named circle per
person (initial + name), no faces needed. The bag gets smaller but never shows a number.

Generic pictures (s1-turns only): use q = 0.7 so nobody can measure 4/5. Bag columns 400, 280, 196 px high for Ann, Ben, Cara; the scoop on top of each is
120, 84, 59 px; label them only "q ×".

To-scale bars (from s1-gaps on): horizontal, left edge x = 260, 3 px per gram, 80 px high. Ann y = 220, width 750 (ends 1010); Ben y = 340, width 600 (860);
Cara y = 460, width 480 (740). Gap spans: Ann–Cara 740…1010 (270 px), Ben–Cara 740…860 (120), Ann–Ben 860…1010 (150). Equation rows at x ≥ 1120.
Variant bars: left edge x = 260, 1.6 px per ml: Dan 720 (ends 980), Eva 480 (740), Finn 320 (580); gaps 580…980 (400), 580…740 (160), 740…980 (240).

## Global rules
- "Neighbor gap" in this brief means first to second and second to third in passing order. Cara and Ann also sit side by side, so do not put "neighbor" on screen.
- Never show the gap 50 before s1-gaps L1, q = 4/5 before s1-gaps L4, or any total before its line in s1-totals.
- Never show 610 as the answer before s1-answer L2 (it is only a neutral choice before that). Choice rows stay neutral until then.
- No bag, scoop or slider readout may show grams or a fraction value. The 1/2 in `asked` L0 is an example, labelled "example".
- Variant: never show 150, 2/3 or 950 before their lines in variant-sol.

## Scenes
**intro** (L0–1): circle figure moving from frame 0, bag label "? g". L1: tags "clue 1" and "clue 2" pop next to Ann and Ben (no numbers yet).

**question** (L0–6): the full question card (right side, x ≥ 860) is up from L0. L1: names light up. L2: highlight "Ann starts" and "the same fraction".
L3: the bag does one lap, "forever" highlighted. L4: highlight both gap facts; tags `+90 g` at Ann and `+40 g` at Ben, both "more than Cara".
L5: highlight "in the bag at the start". L6: choice row 360, 450, 610, 650, 730, neutral, each lit as read.

**asked** (L0–1): L0: labelled "example": a big bag and a small bag, `1/2` of each shaded, the big half is clearly larger. L1: chips `Ann − Cara = 90`,
`Ben − Cara = 40`, `fraction = ?`, goal chip `starting bag = ? g`.

**try1** (pause, hold 5): question + choices, `<Countdown seconds={5}>`.

**s1-turns** (chapter "Compare the gaps"):
- L0: Ann's bag column; her scoop lifts off; what is left slides over and becomes Ben's column (same height as Ann's leftover).
- L1: on each column split "takes" / "leaves"; the "leaves" part is labelled `q` on all three.
- L2: arrow Ann's column → Ben's column `× q`; arrow Ann's scoop → Ben's scoop `× q`.
- L3: laps 1, 2, 3, … as small scoop pairs, each with `× q`; they stack up: `Ben = q × Ann`. L4: the same from Ben to Cara: `Cara = q × Ben`.
- L5: three bars, each a shrunken copy of the last (generic lengths 700, 490, 343), arrows `× q`, `× q`.

**s1-gaps**: to-scale bars, names on the left, no totals.
- L0: dashed bracket "?" between Ann's and Ben's ends. L1: brackets 90 and 40 appear, then `90 − 40 = 50` on the dashed one.
- L2: row `q × Ann = Ben`, `q × Ben = Cara`. L3: `q × (Ann − Ben) = Ben − Cara`, then `50 × q = 40`; the 50 and 40 brackets light up.
- L4: `q = 40/50 = 4/5`, gold chip that stays to s1-answer.

**s1-totals**: L0: Ann's bar cut into 5 equal pieces (150 px each); Ben's bar lines up with 4 of them; the fifth piece = `50 g`.
L1: every piece shows 50; `5 × 50 = 250`. L2: `250 − 50 = 200`, `200 − 40 = 160`.

**s1-answer**: L0: the bag shrinks turn by turn, `× 4/5` on each arrow, heights only, toward empty. L1: the three bars join end to end into one "starting bag" bar
(scale to 2 px per gram: 500 + 400 + 320 = 1220 px). L2: `250 + 200 + 160 = 610` in `Answer`; chip C goes green, chime at the END of the line. Hold 1.5.

**s2-setup** (chapter "Divide the clues"): L0: `Ann = x`. L1: `Ben = xq`, `Cara = xq²`. L2: `x − xq² = 90`. L3: `xq − xq² = 40`.

**s2-divide**: L0: `(x − xq²)/(xq − xq²) = 90/40`, then x struck everywhere: `(1 − q²)/(q − q²) = 9/4` (show `x(1 − q²)` over `x(q − q²)` in between).
- L1: `(1 − q)(1 + q) / (q(1 − q)) = 9/4`, both `(1 − q)` coloured. L2: note `q ≠ 1`; strike both `(1 − q)`. L3: `(1 + q)/q = 9/4`.
- L4: `4(1 + q) = 9q`, `4 + 4q = 9q`, `4 = 5q`, `q = 4/5`.

**s2-parts**: L0: `1 : 4/5 : 16/25`, then × 25: `25 : 20 : 16`, as rows of small unit blocks; side notes `25 × 4/5 = 20`, `20 × 4/5 = 16`.
L1: Ann's 9 extra blocks light up; `25 − 16 = 9 parts = 90 g`, `1 part = 10 g`. L2: `25 + 20 + 16 = 61 parts`, `61 × 10 = 610 g` with a green tick.

**s2-when** (L0): two method cards, "Compare the gaps: faster" and "Algebra: when the gaps are hard to spot".

**traps** (chapter "Common traps"): choice row on top, one red card per wrong choice.
- L0, A: `200 + 160 = 360`, Ann's 250 greyed "left out". L1, B: `250 + 200 = 450`, Cara's 160 greyed "left out".
- L2, D: `250 + 200 + 200 = 650`, Cara's 200 in red, note `200 − 200 = 0, not 40`.
- L3, E: `290 + 240 + 200 = 730`, Cara's 200 in red. L4: `290 → 240 → 200`, gaps 50 and 40 ✓ but `240/290 ≈ 0.828`, `200/240 ≈ 0.833`, "not equal" ✗.

**variant** (chapter "Your turn: a variant", L0–3): circle figure with a jug, Dan / Eva / Finn, full variant text up from L0. L2: tags `+250 ml`, `+100 ml`
"more than Finn". L3: goal chip `jug = ? ml`.
**try2** (pause, hold 5): variant card visible, `<Countdown seconds={5}>`.
**variant-sol**: variant bars. L0: `250 − 100 = 150`. L1: `150 × q = 100`, `q = 100/150 = 2/3`. L2: Dan's bar in 3 pieces of 240 px, each 150; `3 × 150 = 450`.
L3: `450 − 150 = 300`, `300 − 100 = 200`. L4: `450 + 300 + 200 = 950 ml` (green, chime at line end). Hold 1.5.

**recap** (chapter "Recap", hold 2): L0: bars with `× q`, `× q`. L1: `q = gap 2 ÷ gap 1`, gap 1 = first to second person, gap 2 = second to third.
L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Voice notes
`caption_digits: true`, with fraction and equation captions in `captions` (a reworded line needs its key updated too).
`--check` may hear "Cara" as "Kara" or "Ann" as "Anne": same sound, but follow §4b (reword or list it, never skip it silently).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Only 2 Clues?"** ("2" in red). Figure: the circle with a big candy bag in the middle marked "? g", clockwise arrows,
Ann tagged `+90`, Ben tagged `+40`, Cara with no tag. No totals, no 4/5, no choice row. No words shared with the title.

## Title choice (5 pairs considered)
1. "This Candy Bag Goes Around FOREVER | AMC 10 Word Problem" / "Only 2 Clues?"  ← chosen
2. "How Much Candy Was in the Bag? | AMC 10 Word Problem" / "It Never Stops!"
3. "+90, +40: Find the Whole Bag | AMC 10 Algebra" / "Passed Forever"
4. "3 Friends Share Candy Forever | AMC 10 Algebra" / "What's the Total?"
5. "Same Fraction, Endless Turns | AMC 10 Ratios" / "Who Got How Much?"
#1 beat #2: "forever" is the surprise, and the thumb then promises that two clues are enough.
