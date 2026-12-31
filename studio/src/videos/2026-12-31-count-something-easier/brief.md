# Builder brief: 2026-12-31-count-something-easier (AMC 10 Core Strategies #5: Count something easier)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7. `narration.json` and `verify.py` are the contract: don't change any maths or meaning; reword a line only
when TTS mishears it, and list every reworded line. The `last-answer` / `challenge` scenes are added by `challenges.py` (never by hand).
Structure, captions, SignOff, Thumb and PauseCard usage: copy from a built Core Strategy video (`2026-11-24-parity`).

Voice: the default (no `voice` in narration.json). `caption_digits` is on; two lines have a `captions` override (keep the keys in step
with any reword). 76 lines, ≈ 7.5 min. No "AMC" on screen or in the voice; badge "Core Strategy".

## Visual language

- **Hard thing** (what the question asks for) = purple `#7b61ff`. **Easy thing** (what we count instead) = green `#0cc281`. These two
  colours keep that meaning in every figure, equation and the summary. Exception: in ex3 and trap 2, red `#ef4343` / blue `#3b82f6` are the
  team / paint colours; there wrong choices are marked by strike and cross, not by red alone.
- Everywhere else red `#ef4343` = trap or wrong choice, success `#21c45d` = the answer. Neutral grey `#94a3b8` = bench / unused.
- **The match line** (signature motion): purple things in a left column, green things in a right column; a line draws from one to the
  other, left → right, then a small pulse runs back right → left ("both ways"), ending in a `1 ↔ 1` badge. Use in `steps` 1, `demo` 2,
  `ex2-solve` 4, `ex3-solve` 1. In trap 1 the pulse back fails (red X).
- **The even stamp** (its partner): each object gets a small count badge `×2` / `×3` that pops onto ALL objects together, then the row
  `total ÷ badge` appears. Use in `demo` 6, `ex1` 4 and 7, `ex3-solve` 8. In trap 2 the badges differ.
- Stage: x 80–1840, y 120–850 (captions below). Figures left, equation rows right (x ≥ 1080), maths ≥ 48 px.

## Scenes (what must be on screen, on which line)

- **intro**: frame 0 = 100 player dots, 20 columns × 5 rows, x = 390 + 60·c, y = 300 + 70·r, radius 20, and the text "100 players · lose once and you're
  out · how many games?". Line 0: dots go grey in seeded order, a crown on the last one. No game count and no "99" here.
  Line 1: a bracket sketch gets crossed out. Line 2: name line. Line 3: title card "Count something easier", a purple tangle → green tidy row.
- **signals**: three cards with the trigger phrase highlighted (Mark sweep): 1 "…digits **go down** from left to right" with 8 5 2;
  2 "how many **edges**…" with a cube, one edge purple and its two faces tinted; 3 "teams with **no names**" / "**order doesn't matter**"
  with AB and BA merging into one chip.
- **steps**: numbered rows: ① What decides one object? Count that. ② Perfect match both ways? → same count ③ Each counted the same
  number of times? → divide. Lines 0, 1 light ①, ②; line 2 adds "same count" to ②; line 3 lights ③.
- **demo**: line 0: the 100 dots return, "one on one · no ties". Line 1: "games" (purple) crossed out, "losers" (green). Line 2: match lines, game 1 ↔ its
  loser, game 2 ↔ its loser, `1 ↔ 1` badge. Line 3: crown on one dot, the others grey: `100 − 1 = 99 losers = 99 games`.
  Line 4: a cube, front face (400,360)–(720,680), back face shifted by (+140, −120); hidden edges dashed. Line 5: the faces tint one after another, each tracing its 4 edges, counter
  4, 8, … 24; `6 × 4 = 24`. Line 6: one edge blinks with its two faces, `×2` on all edges, `24 ÷ 2 = 12`.
- **safe**: left card "perfect match": 5 purple and 5 green items fully joined, "none missed · none twice"; right card "divide":
  every object has the same badge, label "all equal". Line 0 = left, line 1 = right.
- **ex1**: a true soccer ball, from coordinates (don't draw it by eye): with φ = (1+√5)/2, take all sign choices and cyclic shifts of (0, 1, 3φ),
  (1, 2+φ, 2φ), (φ, 2, 2φ+1): 60 points; join points at distance 2: 90 seams, 12 pentagons, 20 hexagons (`verify.py` builds them). Orthographic
  view, centre (460, 470), scale 62 px per unit (radius ≈ 307), front faces only, slow turn ≤ 15°. Pentagons dark `#334155`, hexagons white. Seams purple.
  Line 0: `12 pentagons`, `20 hexagons` chips. Line 1: one seam glows, then one point glows; "seams = ?", "points = ?". Line 2: a pentagon and a hexagon
  lift off the ball to (900, 330) and (900, 620), as loose green pieces. Line 3: `12 × 5 = 60`, `20 × 6 = 120`.
  Line 4: `60 + 120 = 180 sides`; two loose sides close into one seam, `×2`. Line 5: `180 ÷ 2 = 90 seams`.
  Line 6: `180 corners` (tick the corners of a loose piece next to its sides). Line 7: zoom one point: one pentagon and two hexagons meet, `×3`,
  `180 ÷ 3 = 60 points`. Line 8: the two rows side by side, divisors 2 and 3 pulsing.
- **ex2 / try2**: a regular 9-gon, centre (620, 470), radius 330, corners 0–8 clockwise from the top: (620,140) (832,217) (945,413) (906,635) (733,780)
  (507,780) (334,635) (295,413) (408,217). All 27 diagonals thin purple; no three meet at one point inside (checked). Line 1: a dented shape with an X as
  "not convex"; "no three through one point". Line 2: crossing dots twinkle. Choices A 126, B 216, C 252, D 351, E 378. PauseCard, `<Countdown seconds={5}>`.
- **ex2-solve**: dim the diagonals. Line 0: one crossing, (668, 413), pulses. Line 1: its diagonals 0–4 and 2–7 light up, then their four ends 0, 2, 4, 7
  turn green. Line 2: clear; corners 1, 3, 5, 8 turn green and join in order into a four-sided shape. Line 3: its diagonals 1–5 and 3–8 cross at (694, 457); the sides
  flash without crossing. Line 4: match-line motion: point ↔ {0, 2, 4, 7}, `1 ↔ 1`. (Corner labels: use dots, no numbers, so that no unexplained number is on screen.)
  Line 5: `crossings = groups of 4 corners = C(9, 4)` as a KaTeX binomial, with "9 choose 4".
  Line 6: `(9 × 8 × 7 × 6) / (4 × 3 × 2 × 1)`. Line 7: `3024 / 24 = 126`, choice A green (strong beat + chime).
- **ex2-check**: line 0: D 351, "all pairs of 27 diagonals" `27 × 26 ÷ 2 = 351`, with a pair that doesn't cross (0–2 and 4–6). Line 1: B 216, `351 − 135 = 216`,
  135 labelled "share a corner", and the same non-crossing pair still in. Line 2: C 252, `2 × 126`, one crossing ticked on both its diagonals.
  Line 3: E 378, `3 × 126`: corners 1, 3, 5, 8 three times: 1–5 & 3–8 (cross), 1–3 & 5–8, 1–8 & 3–5 (don't).
- **ex3 / try3**: six kid tokens (simple round faces, all grey) in a row at y = 330, x = 460 + 200·k. Line 1: "at least 1 kid each · any sizes · no names".
  Line 2: "pairs of teams = ?". Choices A 31, B 62, C 301, D 365, E 602. PauseCard.
- **ex3-solve**: line 0: two blank jerseys become red and blue. Line 1: each kid gets a colour: red, blue, bench, blue, red, bench; the match line joins the row to
  "red {1st, 5th} · blue {2nd, 4th}" drawn with the tokens. Line 2: `3 × 3 × 3 × 3 × 3 × 3 = 3⁶ = 729`. Line 3: "nobody on red": `2⁶ = 64`. Line 4: "nobody on blue": `2⁶ = 64`;
  two overlapping circles, the overlap = all six on the bench; `64 + 64 − 1 = 127`. Line 5: `729 − 127 = 602`.
  Line 6: the two teams swap jerseys (same kids together), a "same pair of teams" bracket. Line 7: "red = blue? never", two different groups, no shared token.
  Line 8: `×2` even stamp, `602 ÷ 2 = 301`, choice C green (strong beat + chime, confetti).
- **ex3-check**: line 0: E 602 "names still on". Line 1: D 365: a team with no kids; `(729 − 1) ÷ 2 + 1 = 365` ("everyone on the bench" is the 1 that is not doubled).
  Line 2: B 62 `2⁶ − 2 = 62` "nobody sits out"; A 31 `62 ÷ 2 = 31`.
- **traps**: line 0: card "one-way match". Line 1: {8, 5, 2} ↔ 852, `C(10, 3) = 120`. Line 2: {0, 1, 2} → `012` red X, the pulse back fails.
  Line 3: digits 1–9 chips, 0 faded, `C(9, 3) = 84`. Line 4: card "uneven counts": a square with a red/blue dot on each corner, turning by 90°.
  Line 5: `16 ÷ 4 = 4` struck out, then the 6 really different squares in a row: 0 red; 1 red; 2 red side by side; 2 red across; 3 red; 4 red.
  Line 6: badges under them ×1 ×4 ×4 ×2 ×4 ×1 (sum 16); point at 1 red (×4), then all red (×1); chip "Core Strategy: Casework". Line 7: "three-digit numbers that contain a 7":
  `900 − 648 = 252`, chip "Core Formula: Complementary Counting".
- **tips**: line 0: a 4-player bracket: 3 games, 3 losers greyed. Line 1: "÷ leaves a remainder" with a stop sign. Line 2: the token row from ex3-solve and the
  four green corners from ex2 as "short descriptions".
- **summary** (screenshot frame): title "Count something easier"; SIGNALS: "a simple choice decides it" · "equal pieces share it" · "no names, no order";
  STEPS: 1 What decides one object? 2 Match both ways → same count 3 All counted equally often → divide. Three reminders: soccer ball
  "sides ÷ 2" · crossings "↔ 4 corners" · two teams "name them, then ÷ 2". Memory hook: "Too hard to count? Count something easier."
  SignOff on the last line, text "Happy counting!".

## Built differently (Dec 31, builder)

- All counted figures live in `geo.ts`; `verify.py` runs that file with node and checks drawn count = spoken count.
- 9-gon: 14 px lower (centre (620, 484)), so its top corner clears the chapter chip.
- ex1: ALL 12 + 20 loose pieces fly to a tray on the right (180 sides and 180 corners really drawn), instead of one of each. A seam closes from two
  sides on the left and lights up once with each piece; the point is a zoom on the real ball.
- demo: every counted edge gets a green mark, so each edge ends with two; on line 3 every loser wears a purple ring, the game they lost.
- ex2-solve line 4: two matches (both pairs of diagonals); lines 5-6 step through groups of 4 corners, line 7 shows all 126 crossings.
- Review: the intro greys only 24 players (99 grey dots would give the answer away; the crown sits next to the question), and ex2 / try2
  blink three sample crossings instead of dotting all 126.
- Thumb: "How Many Games?", 100 equal dots, "100 players", "lose once = out"; no greyed loser, so nothing counts the answer out.

## Thumb and short

- Thumb: chip "AMC 10 Strategy", hook "Skip the **Bracket**" (last word red), figure = the 100 dots with one crown and a tangled bracket. No 99.
- Short (`math-short` + math-formula's differences): chip "Core Strategy". `hook` "Math strategy! One hundred players, lose once and you're out. How many games?" →
  `method` the demo match (don't count games, count losers; 99) → `use` the cube, `24 ÷ 2 = 12` → `reveal` from `challenges.py` (Example 3). Loop back to the 100 dots.

## Choices, by the step that gives them

ex2: A 126 = C(9, 4) ✓ · B 216 = 351 − 135 pairs with no shared corner · C 252 = 2 × 126 · D 351 = C(27, 2) · E 378 = 3 × 126.
ex3: A 31 = (2⁶ − 2) ÷ 2 · B 62 = 2⁶ − 2 · C 301 ✓ · D 365 = empty teams allowed · E 602 = 729 − 127, not halved.
Challenge: A 84 = first team only · B 280 ✓ · C 560 = 1680 ÷ 3 · D 840 = 1680 ÷ 2 · E 1680 = teams still named.
