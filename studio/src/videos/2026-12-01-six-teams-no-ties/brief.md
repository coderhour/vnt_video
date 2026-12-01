# Build brief: 2026-12-01-six-teams-no-ties

AMC 10-style explainer, question `amc_practice_amc10_algebra_template:c7-015` (difficulty 5). Answer **9** (choice C, index 2).
Variant (five teams, same scoring) answer **7**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides for the number-list lines.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920x1080 frame (y down).
Stage above y ~ 860. App-first: no full render (`"mp4": "pending"`).

Bank prompt (verbatim on the question card): "Six teams play a tournament in which every two teams play each other once.
A win earns \(3\) points, a draw earns \(1\) point for each team, and a loss earns \(0\) points. At the end, all six teams
have different point totals. What is the least possible number of points for the team in first place?"
Choices: A 7, B 8, C 9, D 10, E 12 (chips, >= 48 px).

Hook pattern: **real-world setup** (one line of soccer-league story, then the question in kid words).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />` on recap L3.
Thumb hook: **"Is 8 Enough?"** (title: "6 Teams, No Ties: How Low Can the Winner Go? | AMC 10 Logic"; no shared word).

## Global rules
- Full question card + choice chips on screen by ~8 s (card enters at question L1; chips light on L5; L6 "Hi, I'm Vantee." name line).
- No ✓ on C, no green "9" answer badge, no "9" score on any team before sol1-build L2 (the build). The answer badge + chime
  at END of sol1-build L5. Don't let a score readout tween through 8 or 9 early: scores change in whole steps only.
- Variant: no "7" result badge before variant-answer L6 (chime at END of L6). "Top 6" may be shown on L2 and the build's
  badges (A 7) on L5 (the tries, not the reveal), but the green answer badge waits for L6.
- Words on screen: "win", "draw", "loss", "decisive game" (= a game with a winner), "seats", "league total". No "round robin"
  jargon needed beyond the card, no "pigeonhole".
- Scores change only in steps that are real: draw -> win is +2 for the winner and -1 for the loser, at the same moment.

## Figure: the league hexagon (main visual, reused in sol1-build, sol2, sol2-build, traps)
Six team dots (r = 34, filled `#0cc281` outline, white letter 48 px) on a regular hexagon, centre (520, 480), radius 260:
A (520, 220) top, B (745, 350), C (745, 610), D (520, 740) bottom, E (295, 610), F (295, 350).
- All 15 games as faint grey lines (`#cfd6dc`, 3 px) = "draw". The three long diagonals A-D, B-E, C-F meet at the centre;
  keep them faint so the centre doesn't look like a special point.
- A decisive game = that line turns into a bold arrow (6 px) from winner to loser, winner end green `#21c45d`, loser end red
  `#ef4343` (or a single `#7b61ff` arrow). Arrow heads stop at the dot rim.
- Score badge per team, placed radially outside the dot (+80 px along the centre->team direction):
  A (520, 140), B (815, 310), C (815, 650), D (520, 820), E (225, 650), F (225, 310). Badge = rounded pill, number 52 px.
  D's badge bottom must stay above y ~ 860 (shift it to (600, 760) beside the dot if it collides with captions).
- Right panel x 1000-1880 for equation rows / seat cards (one idea per row, rows <= x 1880).

## Scenes

### intro (2 lines, <= 8 s, chapter "The question" at 0:00)
Frame 0: the hexagon with 6 dots and all 15 faint lines already drawn (the figure is on screen from frame 0), a soccer-ball
glyph or "League" tag top-left. L1: lines pulse once (every pair plays). L2: six score pills appear with "?" in each and a
small "no ties" badge (`≠` between pills). No numbers yet.

### question (6 lines)
L1: question card (left/top, the verbatim prompt, KaTeX numbers) slides in; hexagon shrinks to the right (~0.6 scale).
L2: highlight "win 3 / draw 1 each / loss 0" — show a mini legend: W = 3, D = 1 + 1, L = 0.
L3: highlight "all six ... different". L4: highlight "least ... first place". L5: choice chips A 7, B 8, C 9, D 10, E 12.
L6: name line, nothing new.

### asked (2 lines)
L1: goal pill "winner's score: as SMALL as possible" (Mark sweep on SMALL).
L2: two-sided tug: left tag "low winner -> many draws", right tag "draws -> ties" with a red `=` between two pills.

### try1 (pause, hold 5)
PauseCard with `<Countdown seconds={5}>`, question card + chips visible.

### sol1-points (chapter "Solution 1: count the points", 9 lines)
Right panel rows:
- L1: `6 × 5 / 2 = 15 games` (small note under it: "each team plays 5; each game counted twice").
- L2: game chips: "win/loss game: 3 + 0 = 3 points", "draw: 1 + 1 = 2 points".
- L3: `league total = 45 − (number of draws)`.
- L4: `all draws: 15 × 2 = 30` — every grey line on the hexagon blinks.
- L5: try 7: `7 + 6 + 5 + 4 + 3 + 2`  (bars or pills).
- L6: `= 27 < 30` -> red ✗ on "7".
- L7: try 8: `8 + 7 + 6 + 5 + 4 + 3`.
- L8: `= 33`, then `45 − draws ≤ 33`.
- L9: `draws ≥ 12` -> `decisive games ≤ 3` (box this row, it carries into the next scene).

### sol1-seats (8 lines) — the key "aha" scene
Left: hexagon with all lines faint. Right panel: three game cards ("Game 1", "Game 2", "Game 3"), each with TWO seat slots
(rounded squares) = 6 seats total; counter "seats: 6".
- L1: label "decisive game = a game with a winner"; three cards appear.
- L2: one team dot (say F) with 5 grey lines -> badge "5" (5 draws = 5 × 1).
- L3: a team with one decisive game: 4 draws + win = 4 + 3 = 7; 4 draws + loss = 4 + 0 = 4. Show both as two mini rows.
- L4: three badges "5", "7", "4", each with "only one team" tag (a second "5" pill appears and gets a red `=` + ✗ to show a tie).
- L5: remaining "3+ teams" -> each needs "2+ seats".
- L6: highlight the 6 seat slots (2 per card), counter "6 seats".
- L7: tally row `1 + 1 + 2 + 2 + 2 = 8 seats needed` (seats fill the 6 slots; 2 extra spill out red).
- L8: `8 > 6` -> red ✗ on "8" (top score 8 impossible).

### sol1-build (5 lines)
Hexagon full size, all lines grey, score badges blank ("?"). "9" first appears on A's badge at L3.
- L1: "Try 9" pill.
- L2: draw arrows one by one with the words: A->B, A->C, B->C, D->E. Every other line stays grey with a small "draw" tag.
- L3: A's badge 9, with a mini row `3 + 3 + 1 + 1 + 1 = 9` (two wins, three draws).
- L4: all badges fill: A 9, B 6, C 3, D 7, E 4, F 5; then a sorted strip `9 > 7 > 6 > 5 > 4 > 3` with green ✓ "all different".
- L5: answer badge "9" + choice C chip highlighted, chime at END of the line.

### sol2 (chapter "Solution 2: start from all draws", 4 lines)
- L1: hexagon reset: all 15 lines grey.
- L2: every badge 5, total pill "league total 30".
- L3: animate ONE line (D-E) turning into an arrow: D badge 5 -> 7 (+2 green), E 5 -> 4 (−1 red), total 30 -> 31 (+1).
  Then reset that line to grey (this is a demo of the rule). Rule row: `score = 5 + 2 × wins − 1 × losses`.
- L4: `top 8 -> total ≤ 33 = 30 + 3` -> "only 3 decisive games" (box links back to the seat argument).

### sol2-build (4 lines)
- L1: D->E arrow: D 5 -> 7, E 5 -> 4.
- L2: A->B (A 7, B 4), A->C (A 9, C 4), B->C (B 6, C 3) in that order, each step changes two badges at once.
  Intermediate badges: after A->B: A 7, B 4; after A->C: A 9, C 4; after B->C: B 6, C 3. (Two teams briefly show the same
  number mid-build — that's fine; only the end state must be all different.)
- L3: F badge pulses 5; sorted strip `9, 7, 6, 5, 4, 3` with green ✓ "no ties"; total pill `30 + 4 = 34`.
- L4: tip card "Draws allowed? Start from all draws, count the changes."

### traps (chapter "Common traps", 7 lines)
Trap cards (red header `#ef4343`, the sum on the card):
- L1-L3: card "B: 8" — `8 + 7 + 6 + 5 + 4 + 3 = 33 ≥ 30` with a grey ✓ "points OK" (L2), then `only 3 decisive games -> 6 seats < 8`
  with red ✗ (L3).
- L4: card "A: 7" — `7 + 6 + 5 + 4 + 3 + 2 = 27 < 30` red ✗.
- L5-L6: card "D: 10" — "forgot draws: 15 × 3 = 45" (L5), `10 + 9 + 8 + 7 + 6 + 5 = 45` with "top ≥ 10" (L6). Mark it as
  "what you'd get if", not as the answer.
- L7: card "E: 12" — `4 wins × 3 = 12`, "but 9 works" with a small green 9 (already revealed).

### variant (chapter "Your turn: five teams", 2 lines)
Pentagon of five dots A-E, centre (520, 480), radius 240 (A top (520, 240), then clockwise B (748, 406), C (661, 674),
D (379, 674), E (292, 406)); all 10 lines faint grey. L1: "5 teams, win 3 / draw 1 / loss 0, all totals different".
L2: "least score for first place?" chips not needed (no choices given in narration).

### try2 (pause, hold 5)
PauseCard `<Countdown seconds={5}>`, the variant card visible.

### variant-answer (chapter "Five teams: the answer", 6 lines)
- L1: `5 × 4 / 2 = 10 games`, all draws: each team 4 (badges "4"), `total = 20`.
- L2: `top ≤ 6: 6 + 5 + 4 + 3 + 2 = 20`.
- L3: row `total = 20 + (decisive games)` -> "any winner -> total > 20".
- L4: all 10 lines grey, all badges 4 with red `=` ties -> ✗ "impossible".
- L5: arrows A->B, A->C, B->C, D->A (in that order). End badges: A 7, B 5, C 2, D 6, E 4.
- L6: sorted strip `7, 6, 5, 4, 2`, green answer badge 7, chime at END of the line.
(Pentagon: A-C, B-D etc. are diagonals; D->A is a diagonal too. Check arrow heads don't overlap badges.)

### recap (chapter "Recap", 3 lines)
- L1: card "1. Count the points the games must hand out -> forces draws".
- L2: card "2. Can the few decisive games still pull every team apart?" (small hexagon with 4 arrows as the icon).
- L3: SignOff "See you at the next one!" at `at('recap', 2, 0.1)`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook **"Is 8 Enough?"** at 96 px with "8" in red `#ef4343`. Figure: the hexagon of six team dots
(A-F) with all 15 faint lines and two or three bold arrows (e.g. A->B, D->E), and score pills showing "?" only. No 9,
no answer, no captions, no choice row.

## Facts (all asserted in verify.py)
- 15 games; total = 45 − draws = 30 + decisive games; all draws = 30, each team 5.
- Top 7: sum ≤ 27 < 30. Top 8: sum ≤ 33 -> ≥ 12 draws -> ≤ 3 decisive games; brute force: no outcome with ≤ 3 decisive
  games has six different totals; seat count 1 + 1 + 2·3 = 8 > 6.
- Build: A>B, A>C, B>C, D>E, rest draws -> A 9, B 6, C 3, D 7, E 4, F 5 (sum 34). Fewest decisive games for top 9 is 4,
  and every such league gives exactly 9, 7, 6, 5, 4, 3.
- Trap 10: 6M − 15 ≥ 45 -> M ≥ 10. Trap 12: 4 × 3.
- Variant (5 teams): 10 games, all draws 20; top ≤ 6 sum ≤ 20 forces all draws -> all tie at 4; build A>B, A>C, B>C, D>A
  -> 7, 5, 2, 6, 4; brute-force least top = 7.
