# Builder brief: 2026-11-30-three-way-quiz-scores

Question `amc_practice_amc10_algebra_template:c7-003` (AMC 10, level 5). Answer **28 = choice B** (choices A 21, B 28, C 36, D 49, E 126).
verify.py asserts everything below (run: `python3 studio/src/videos/2026-11-30-three-way-quiz-scores/verify.py`).
59 narration lines. Hook pattern: real-world setup. Sign-off: "Happy solving!" (`<SignOff text="Happy solving!" />`).

Notation on screen: a mix = (r right, w wrong, b blank), r + w + b = 20, score = 5r − 2w.
Colours: trade/arrows primary `#0cc281`; chain starts green `#21c45d`; top dots secondary `#7b61ff`; traps/too-many `#ef4343`.

## Shared figure: the dot triangle (maths plane, y up)
One dot per (r, w) with r + w ≤ 20 (231 dots). r across, w up. Spacing s = 34 px:
x = 140 + 34·r, y = 800 − 34·w. So (0,0) at (140,800), (20,0) at (820,800), (0,20) at (140,120).
Axis labels "right r →" under the bottom edge (y ≈ 840, keep above 860) and "wrong w ↑" by the left edge, ≥ 48 px.
Dots r ≈ 6 px, grey `#c9c9c9`. Right panel x 960–1880 for KaTeX rows / chips.
Score is constant along a line of slope 5/2 (a trade arrow). No misleading coincidences: the triangle is right-angled
by construction (r, w ≥ 0); nothing else should look perpendicular.

Key points (px):
- (0,0) → (140,800); (2,5) → (208,630); (4,10) → (276,460); ghost (6,15) → (344,290) (OUTSIDE: r+w = 21, red, dashed).
- Start triangle r+w ≤ 6: corners (0,0) (140,800), (6,0) (344,800), (0,6) (140,596). 28 dots.
- Top triangle R ≥ 4, W ≥ 10, R+W ≤ 20: corners (4,10) (276,460), (10,10) (480,460), (4,16) (276,256). 28 dots, rows (W = 10..16) of 7,6,5,4,3,2,1.
  It is exactly the start triangle shifted by two arrows (+4, +10).

## Scenes

**intro** (chapter "The question", ≤ 8 s) — figure from frame 0: a quiz card "20 questions" with three score chips
`right +5` (green), `wrong −2` (red), `blank 0` (grey). Line 1: the `wrong −2` chip pulses. Line 2: two small answer-sheet
icons (kid A, kid B) with different ✓/✗ patterns slide in, both under the same "score = 0" badge (do not show any count/answer).

**question** — full question card by ~8 s (KaTeX: 20 questions, +5 / −2 / 0, "exactly three different ways?") with the
choice row A 21 · B 28 · C 36 · D 49 · E 126 (≥ 48 px). Highlight each part as read. Line "Hi, I'm Vantee." plain.

**asked** — line 1: a mix row `(right, wrong, blank)` with `r + w + b = 20`. Line 2: Mark-sweep "exactly three"; small
chips "2 ✗  3 ✓  4 ✗".

**try1** — PauseCard `<Countdown seconds={5}>`, question still visible.

**sol1-zero** (chapter "Solution 1: find the trade") — right panel builds a table of mixes scoring 0, one row per line:
- L1 heading "score = 0?"
- L2 row `0 right, 0 wrong, 20 blank → 0` ✓ (way 1)
- L3 row `2 right, 5 wrong → +10 − 10 = 0` ✓ (way 2; show +10 and −10 separately)
- L4 row `4 right, 10 wrong → +20 − 20 = 0` ✓ (way 3)
- L5 row `6 right, 15 wrong: 6 + 15 = 21 > 20` ✗ in red; then badge "score 0: exactly 3 ways".
(No dot triangle yet, or a faint one on the left with the three dots lighting up green — your call.)

**sol1-trade** —
- L1 a "trade" pack: `+2 right (+10)` and `+5 wrong (−10)` merge into `= 0`.
- L2 label it "TRADE: +2 right, +5 wrong, score unchanged".
- L3 question mark: "the only way to tie?"
- L4 KaTeX `5\,(r' - r) = 2\,(w' - w)` with words under each side ("change in right" / "change in wrong").
- L5 highlight `2(w'-w)` = "even" → so `r' - r` is even: `0, 2, 4, …`.
- L6 row: `+2 right ↔ +5 wrong, +4 ↔ +10, …` then a chain diagram: three boxes linked by arrows labelled "trade".

**sol1-chain** — show the chain as rows: `(r, w)` → `(r+2, w+5)` → `(r+4, w+10)`.
- L1 highlight the first box "fewest right: r right, w wrong".
- L2 under each arrow "+7 answered (2 + 5)".
- L3 "+14 answered" bracket over both arrows.
- L4 `r + w + 14 \le 20`; L5 → `r + w \le 6` (boxed).
- L6 a fourth box `(r+6, w+15)` in red: `r + w + 21 > 20` ✗.
- L7 a box BEFORE the chain `(r−2, w−5)` greyed: needs `r ≥ 2, w ≥ 5` so `r + w ≥ 7` ✗ (contradicts ≤ 6).

**sol1-count** — dot-triangle corner (or a standalone small triangle of dots) for r + w ≤ 6, filled row by row along
diagonals "answered = 0, 1, …, 6":
- L1 heading "starts: r + w ≤ 6".
- L2 diagonal 0 → 1 dot (0,0); diagonal 1 → 2 dots (1,0) "1 right", (0,1) "1 wrong".
- L3 diagonals 2..6 fill in, the last with 7 dots.
- L4 sum row `1 + 2 + 3 + 4 + 5 + 6 + 7 = 28` (term by term as said).
- L5 Answer reveal: "28" + choice B chip green, `Answer` with chime at END of line. One strong motion beat here.

**sol2** (chapter "Solution 2: a triangle of dots") — the full dot triangle (coordinates above).
- L1 dots appear (seeded/left-to-right sweep, not all at once), axis labels "right →", "wrong ↑".
- L2 shade triangle, draw the long edge with label `r + w = 20`.
- L3 one arrow (0,0)→(2,5) (two across, five up), label "same score". Then repeat from (2,5)→(4,10); ghost (6,15) outside in red.
- L4 colour the top triangle (corners (4,10), (10,10), (4,16)) purple; label "R ≥ 4, W ≥ 10".
- L5 pick one top dot e.g. (7,12) (px 378,392): two arrows back → (5,7) (310,562) → (3,2) (242,732), both inside, green ticks.
  (Do NOT use (4,10) here — it is the corner; an interior one reads better.)
- L6 pulse the purple corner triangle; optionally slide a copy of the green start triangle (r+w ≤ 6) up by two arrows onto it.
- L7 row counts beside rows W = 10..16: 7, 6, 5, 4, 3, 2, 1 → "= 28".
- L8 caption chip "pick it when: every mix fits on one picture".

**traps** (chapter "Common traps") — one red trap card per choice, with its sum:
- L1 D 49: "exactly 2 ways → 49 scores" (not 3).
- L2 E 126: "every reachable score → 126".
- L3 A 21: `1 + 2 + … + 6 = 21` (stopping at 5 answered).
- L4 fix: `6 + 14 = 20 ≤ 20` ✓ green (six answered still fits).
- L5 C 36: `1 + 2 + … + 8 = 36` (allowing 7 answered).
- L6 `7 + 14 = 21 > 20` ✗.

**variant** (chapter "Your turn: a variant") — card: 14 questions, right +3, wrong −2, blank 0; "exactly three ways?"
**try2** — PauseCard `<Countdown seconds={5}>`, variant card visible.
**variant-answer** —
- L1 `2 right = +6`, `3 wrong = −6` → "trade: +2 right, +3 wrong".
- L2 `+5 answered per trade`, `2 trades = 10`.
- L3 `r + w + 10 \le 14 \Rightarrow r + w \le 4`.
- L4 `fourth way: 15 > 14` ✗.
- L5 `1 + 2 + 3 + 4 + 5 = 15` → green "15".

**recap** (chapter "Recap") — L1 key-idea card: "Ties come from one trade, repeated. Find the trade, count the chains."
L2 `<SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Which Totals Tie?"** (no word shared with the title).
Figure: the dot triangle (big, left/right half) with ONE trade chain highlighted: (0,0) → (2,5) → (4,10) green arrows,
plus small chips "+5 ✓" "−2 ✗". No answer (no 28, no corner-triangle count), no choice row.

## Title
"+5 Right, -2 Wrong: One Quiz Score, 3 Ways? | AMC 10 Algebra" (60 chars). Chapter lines go where meta.json says CHAPTERS.
