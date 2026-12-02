# Build brief: 2026-12-01-ranked-ballots-gap

AMC 10-style explainer, question `amc_practice_amc10_algebra_template:c7-005` (difficulty 5). Answer **8** (Choice C, index 2).
Variant (24 students, A 33, B 22, C 17) answer **5**. `narration.json` (60 lines) and `verify.py` are the contract: don't change
maths or meaning (reword only for TTS, and list every reworded line). `caption_digits` is on. Line numbers are 1-based within
each scene (`at()` is 0-indexed). Coordinates are px on 1920x1080 (y down). Stage above y ~ 860.
App-first: `meta.json` has `"mp4": "pending"`; no full render unless the orchestrator says so. meta.json description ends with a
`CHAPTERS` placeholder line: replace it with the chapter lines `tts.py` prints.

**No figure** in the bank. Visuals: three candidate score bars, ballot cards (a small vertical card with 3 slots: 1st/2nd/3rd,
letters A/B/C in candidate colours), a gap table, inequality rows (KaTeX), a "recipe" stack of ballot piles.

Bank prompt (verbatim on the question card, KaTeX): "Each of \(30\) students ranked three candidates, A, B and C, from first to
third. A candidate got \(2\) points for each first place, \(1\) point for each second place and \(0\) points for each third place.
A got \(37\) points, B got \(30\) points and C got \(23\) points. What is the least possible number of students who ranked B above A?"
Choices (A-E): 0, 7, 8, 12, 15. Header "AMC 10-style".

Hook pattern: **real-world setup** (class president vote), as assigned.

## Global rules
- Candidate colours (consistent everywhere): A = primary `#0cc281`, B = secondary `#7b61ff`, C = amber `#f59e0b`
  (C is not a trap, so not red). Traps `#ef4343`, correct `#21c45d`.
- Never show 8 as the answer, a check on choice C, or the recipe before its line: "k >= 8" first appears at sol1-bound L6;
  choice C turns green at sol1-build L6 (chime at END of L6). Before the pause: no gap numbers, no k.
- Variant scenes: never show 5, 13/3 or the variant recipe before variant-answer L3/L4. variant/try2 card: question only, no choices.
- Shown == said: every number spoken is on screen on that line. Numbers >= 48 px, KaTeX rows >= 56 px, rows end before x ~ 1880.
- Ballot notation on screen: a ballot card reads top-to-bottom 1st, 2nd, 3rd; in text rows write "B > C > A" or card stacks,
  never "BCA" glued (spoken "B, C, A").
- "Ballot" = one student's ranking. Use the same word on screen.

## Shared visual: ballot card
Card 120 w x 220 h, rounded 16, white with grey border; three rows (letters 60 px, coloured) with tiny grey "2", "1", "0"
point labels at the right of each row. Six-ballot order used everywhere (left to right):
A>B>C, A>C>B, C>A>B | B>A>C, B>C>A, C>B>A (the first three = "A above B", the last three = "B above A").

## Scenes

### intro (chapter "The question", 0:00), 2 lines, <= 8 s
From frame 0: three podium score bars at center (x ~ 760, 960, 1160, bars grow from baseline y ~ 640, heights proportional
to 37/30/23, max 360 px), labelled A, B, C below and 37, 30, 23 on top; small stack of ballot cards (fanned, 5 visible)
at left x ~ 380 with a "x30" chip. L1: bars grow, chip "30 students". L2: A's bar gets a crown/star; a "B above A?" tag pops
next to B with a "?" (purple). No answer.

### question, 6 lines (full card by ~8 s)
Question card top (y 60-430), choice row (5 chips, y ~ 520) up by L1-L2. L2: show "1st = 2, 2nd = 1, 3rd = 0" mini legend.
L3: highlight 37, 30, 23 (Mark sweep). L4: highlight "least possible" and "B above A". L5: choices pulse in order.
L6 "Hi, I'm Vantee." no new visual.

### asked, 2 lines
L1: one ballot card with its "2 + 1 + 0 = 3"; then "30 x 3 = 90" row. L2: goal row "Goal: as FEW ballots with B above A
as possible" with FEW in purple.

### try1 (pause, hold 5): PauseCard, Countdown seconds=5, question card + choices still visible (dimmed).

### sol1-gap (chapter "Solution 1: watch the score gap"), 2 lines
L1: big label row "gap = B's points - A's points" (B purple, A green). L2: row "total gap = 30 - 37 = -7" (B's 30, A's 37
taken from the score bars, which can sit small top-right).

### sol1-table, 5 lines
Six ballot cards in a row, x centers 260, 470, 680 | 1240, 1450, 1660, y ~ 360; divider at x 960. Group labels above:
left "A above B" (green tint), right "B above A" (purple tint) - left label on L1, right label on L4.
Under each card its gap chip (y ~ 560, 56 px): -1, -2, -1 | +1, +2, +1. L2: left three chips appear one by one with the
words (A>B>C -1, A>C>B -2, C>A>B -1). L3: box "best: -1" under the left group (y ~ 660). L4: right three chips appear
(+1, +2, +1). L5: box "best: +2" under the right group, the B>C>A card glows.

### sol1-bound, 6 lines
Keep the two "best" boxes small at top. Rows on the right half (or centered), one per line:
L1: "k ballots: B above A", "30 - k ballots: A above B".
L2: "+2 each" next to k, "-1 each" next to 30-k.
L3: row `\text{gap} \le 2k - (30 - k) = 3k - 30`.
L4: row `3k - 30 \ge -7`.
L5: rows `3k \ge 23`, `k \ge 23/3 = 7\tfrac{2}{3}` (use \dfrac). 
L6: number line 7 to 9 with a dot at 7 2/3 (open), arrow to 8: "k >= 8" box (no green check on choice yet).

### sol1-build, 6 lines
Recipe: four ballot piles (stacked cards with a count chip) at x ~ 300, 650, 1000, 1350, y ~ 330:
L2: B>C>A x8 (purple glow). L3: A>B>C x14, C>A>B x7, A>C>B x1 appear in that order. L4: "8 + 14 + 7 + 1 = 30" row,
then A's score row "A: 14x2 + 7x1 + 1x2 = 28 + 7 + 2 = 37". L5: rows "B: 8x2 + 14x1 = 16 + 14 = 30" and
"C: 8x1 + 7x2 + 1x1 = 8 + 14 + 1 = 23". Score rows at y ~ 600-760, 52 px. L6: only the x8 pile stays bright (others dim),
"B above A: 8"; choice chip C (8) turns green, Answer badge, chime at END of L6.

### sol2-pairs (chapter "Solution 2: head-to-head matchups"), 3 lines
L1: one ballot card B>C>A with arrows: from B to C and B to A ("beats"). L2: labels "1st beats 2 = 2 pts", "2nd beats 1 =
1 pt", "3rd beats 0 = 0 pts". L3: row "A's 37 = (A over B) + (A over C)".

### sol2-counts, 4 lines
Three matchup boxes (pairs) at y ~ 300: "A vs B", "A vs C", "B vs C", each a split bar summing to 30.
L1: A vs B: "B over A = k" | "A over B = 30 - k". L2: row "(30 - k) + (A over C) = 37" -> A vs C box "A over C = 7 + k".
L3: A vs C other side "C over A = 23 - k" (30 - (7 + k)). L4: row "k + (B over C) = 30" -> "B over C = 30 - k",
B vs C other side "C over B = k" (highlight). Keep all three boxes visible for the next scene.

### sol2-squeeze, 5 lines
L1: the three ballots with C above A (B>C>A, C>B>A, C>A>B) appear. L2: B>C>A and C>B>A tagged "B above A"; C>A>B tagged
"C above B" (C>B>A gets both tags). L3: two overlapping circles/piles "B above A (k)" and "C above B (k)" with the three
ballots dropped into them. L4: row `23 - k \le k + k = 2k`, then `3k \ge 23`, `k \ge 8`. L5: tip card
"Points from places -> head-to-head wins".

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice (center, ~1100 w), previous card shrinks left:
- 0 (L1-L2): A>B>C, A>C>B, C>A>B cards with B's points 1, 0, 0; L2: "30 x A>B>C" -> "C = 0, not 23" (red X).
- 7 (L3-L4): "7 2/3 -> 7 (rounded down)" crossed, "students come whole: round UP"; L4: "37 - 30 = 7 points, not students".
- 12 (L5-L6): C>A>B card crossed out (faded); L6 row "23 - k <= k -> k >= 11.5 -> 12" in red.
- 15 (L7): "15: possible, not least" plus "recipe: C above A = 7 + 8 = 15" (from C>A>B x7 + B>C>A x8).

### variant (chapter "Your turn: a variant"), 2 lines
Card: "24 students rank A, B, C (2, 1, 0 points). A 33, B 22, C 17. Least number with B above A?" plus three score bars.

### try2 (pause, hold 5): Countdown seconds=5, variant card visible.

### variant-answer, 5 lines
L1: "gap = 22 - 33 = -11". L2: `2k - (24 - k) = 3k - 24`. L3: `3k - 24 \ge -11`, `3k \ge 13`, `k \ge 4\tfrac{1}{3}` -> "5"
(green). L4: piles B>C>A x5, A>B>C x12, C>A>B x5, A>C>B x2. L5: rows "A: 24 + 5 + 4 = 33", "B: 10 + 12 = 22",
"C: 5 + 10 + 2 = 17" (all green) and "Five!".

### recap (chapter "Recap"), 3 lines
L1: card "A place point = a rival beaten" + two icons "score gap" / "head-to-head". L2: "Build one real example".
L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`)
ThumbFrame, chip "AMC 10 Practice", hook **"Who Beat Whom?"** (96 px; shares no word with the title). Figure: the three score
bars A 37 (green), B 30 (purple), C 23 (amber) big on the right, with two ballot cards (B>C>A and A>B>C) leaning at left
and a purple "?" over B. No answer, no 8, no choice row.

## Title / thumb pairs considered
1. "37, 30, 23 Points: How Few Ranked B Over A? | AMC 10 Logic" + "Who Beat Whom?"  <- chosen
2. "Ranked Ballots: How Few Put B Above A? | AMC 10 Logic" + "37 · 30 · 23"
3. "Think Nobody Ranked B Over A? | AMC 10 Logic" + "Check the Points"
4. "30 Ballots, 3 Candidates, One Gap | AMC 10 Logic" + "Fewest B Fans?"
5. "A Wins by 7 Points. How Many Liked B More? | AMC 10 Logic" + "Count the Ballots"
Pick 1: the problem's own numbers lead (numbers beat adjectives) and it states the exact question; #3 is a softer trap
(the 0 trap) and #5 hints at the 7 trap but reads longer.
