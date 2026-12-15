# Build brief: 2026-12-14-three-turn-paths

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-581` (difficulty 5). Answer **18** = choice **D**
(index 3). Variant ((0,0) to (6,3), exactly three turns) answer **20**. Hook payoff: four turns on the 4×4 grid also gives 18 (a tie).
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-11-30-five-turn-paths` (AMC 10, runs + "middle corner" under a diagonal
wall; its intro also opened on two turn counts tying) and `2026-11-19-paths-under-diagonal` (counting table + mirror).
Don't reuse their scene code or look: here the core visual is the **step strip with gaps and cuts** (Solution 1) and the
**3×3 block of inside dots, each sprouting two paths** (Solution 2). No counting table, no diagonal wall, no staircase art.

Bank prompt (verbatim on the question card): "A path goes from \((0,0)\) to \((4,4)\), moving one unit right or one unit up
at a time. How many such paths change direction exactly \(3\) times?"
Choices (in this order): A 6, B 9, C 12, D 18, E 36.

Hook pattern: **guess-first / which is bigger** ("Would four turns give more paths, or fewer? Guess!"). It compares
3-turn and 4-turn counts, names no number and no method, so it can't rule out a choice. It is paid off in scene `payoff`.

## Global rules
- **Full question card AND the choice row go up at the START of `question` (L1, ~7 s), not when "Here are the choices" is
  spoken (L3).** The intro has only the grid + Gemma's path.
- Before the pause (intro, question, asked, try1): show ONLY Gemma's one path. No run counts, no gap marks, no highlighted
  inside dots, no 3×3, no 9, no 18, no second path.
- Never show 18, a ✓ on D, or "9 + 9" before sol1-flip L3; the 18 itself appears on L4 ("Eighteen!"). L3 may show
  "9 + 9 =" with the result hidden.
- No four-turn count (9, 18, "tie") before `payoff`. The intro's "4 turns?" chip shows no number of paths.
- Never show 20, "5 × 2", 10 or "5 gaps" before `variant-answer`. The variant and try2 cards show only the variant
  question and an empty 6×3 grid (no choices).
- **Off-scale rule does not apply**: this is counting on an exact lattice grid; the grid IS the problem. Draw it exactly.
- Shown == said: numbers listed per line are the new numbers on screen for that line.
- Numbers ≥ 48 px, KaTeX ≥ 56 px, `\dfrac` never `\tfrac`. No chained equations (`3×3=9` and `9+9=18` are separate rows).
- Trap cards red `#ef4343`; correct 18 success `#21c45d`. Right steps / right runs in primary green `#0cc281`,
  up steps / up runs in violet `#7b61ff` everywhere (strip tiles, path segments, arrows).
- Answer reveals (sol1-flip L4, variant-answer L4): soft chime at the END of the line.
- `SignOff` text: "Sketch a path with five turns tonight, then count its runs. Until next time!" (last line of recap).

## Shared visual: the grid
Maths plane, y up. 4×4 grid of unit squares, 5×5 dots. Unit = 120 px. Main position: origin (0,0) at screen (300, 800),
so (4,4) is at (780, 320). Dots 12 px radius, light grid lines. Label "(0,0)" below-left of the origin and "(4,4)"
above-right of the far corner (48 px).
**Gemma's path**: (0,0) → (1,0) → (1,3) → (4,3) → (4,4), i.e. right 1, up 3, right 3, up 1. Right segments green, up
segments violet, 10 px stroke, drawn as it's spoken. Its turns are at (1,0), (1,3), (4,3); its middle turn (1,3) is an inside dot.
A small "Gemma" name tag near the start (no avatar).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the grid, centred, with Gemma's path already drawn. On "turns three times": three small numbered badges
1, 2, 3 pop on its three corners. On "four turns": a chip "4 turns?" fades in beside the grid; on "more … or fewer": two
pills "more" / "fewer" with a "?" between. "Guess!" pill pulses. Numbers: 3, 4.

### question, 4 lines
L1 start: grid slides left (origin → (160, 800), unit 110), the full prompt card (right half, x 900–1860) AND the choice
row (5 chips A 6 · B 9 · C 12 · D 18 · E 36, under the card) appear together. L1 highlights "(0,0)" and "(4,4)" on the card
and pulses those two grid corners. L2: highlight "one unit right or one unit up"; two small arrows → (green) and ↑ (violet)
by the grid. L3: highlight "change direction exactly 3 times"; choice chips do a gentle one-by-one bounce. L4 ("Hi, I'm
Vantee."): nothing new.

### asked, 4 lines
Card shrinks to a top strip; grid stays left. Right panel "What we know":
- L1: Gemma's path re-draws step by step with a step counter 1…8; row "8 steps: 4 right, 4 up" (tiles: 4 green →, 4 violet ↑).
  Numbers: 8, 4, 4.
- L2: row "Turn = switch between → and ↑"; flash a ring on corner (1,0).
- L3: ring each corner of Gemma's path in order on "right, then up, then right, then up"; badges 1, 2, 3. Row "Gemma: 3 turns". Numbers: 3.
- L4: row "Goal: count every path with exactly 3 turns".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row + Gemma's grid visible, calm.

### sol1-runs (chapter "Solution 1: runs and cuts"), 4 lines
Grid small on the left (unit 90). Gemma's path.
- L1: Gemma's path splits into 4 coloured runs with a soft gap at each corner; label "run" on one of them.
- L2: run lengths aren't spoken, so DON'T label them. Show "3 turns → 4 runs". Numbers: 3, 4.
- L3: two pattern rows of arrow chips: `→ ↑ → ↑` and `↑ → ↑ →` (green/violet). No numbers.
- L4: dim the second row; first row glows. Row "2 right runs, 2 up runs". Numbers: 2, 2.

### sol1-cuts, 5 lines (the key visual: the step strip)
Centre stage: a strip of 4 green → tiles with 3 gap slots between them (small dashed slots).
- L1: tiles slide in; the 3 gaps glow, numbered ①②③. Numbers: 4, 3.
- L2: a red/neutral cut bar (a vertical "scissors" line) drops into gap ①, then hops ② and ③ (step gap to gap, never
  tween through tiles). Counter "3 ways". Numbers: 3.
- L3: three rows of the strip, each with its cut: `→ | → → →` "1 + 3", `→ → | → →` "2 + 2", `→ → → | →` "3 + 1".
  Then two faded "×" ghosts at the ends (cut at an end = empty run) with "each run ≥ 1 step". Numbers: 1, 3, 2, 2, 3, 1.
- L4: same three rows for a violet ↑ strip, beside the green ones. "3 ways". Numbers: 4, 3.
- L5: lines connect every green split to every violet split (3×3 web), row `3 × 3 = 9`; then a 3×3 gallery of nine mini
  4×4 grids, each with its start-right 3-turn path (right a, up b, right 4−a, up 4−b; a = column 1–3, b = row 1–3).
  Numbers: 3, 3, 9.

### sol1-flip, 4 lines
- L1: the gallery's mini paths reflect across each mini grid's main diagonal (a dashed diagonal appears, then the path
  flips: green ↔ violet swap). A second 3×3 gallery appears to the right.
- L2: label "→ becomes ↑, ↑ becomes →", count "9 more". Numbers: 9.
- L3: row `9 + 9 =` with the result slot empty. Numbers: 9, 9.
- L4: "18" lands in the slot (success green), D chip gets ✓, chime at end of line. Numbers: 18.

### sol2 (chapter "Solution 2: the middle corner"), 7 lines
Big grid again (unit 120, origin (300, 800)). Use one start-right path, e.g. (0,0)→(2,0)→(2,1)→(4,1)→(4,4) (a=2, b=1).
- L1: its three corners get badges 1, 2, 3; badge 2 pulses ("middle turn"). Numbers: 2, 3 (badge numbers only).
- L2: zoom ring on corner 2 at (2,1): an ↑ arrow flowing in, a → arrow flowing out.
- L3: the 9 inside dots (x 1–3, y 1–3) light up as a 3×3 block; edge dots dim. Numbers: 9.
- L4: a ghost path trying to put the middle corner on the edge (e.g. at (0,2)) shows a red "first run = 0 steps" flash,
  then fades. No new number besides none.
- L5: step a marker across the inside dots one at a time (dot to dot, not a smooth tween); at each dot the start-right
  path draws itself in green/violet (right to the dot's column, up to the dot, right to x = 4, up to y = 4), leaving a faint
  ghost. Counter "×1 … ×9" as it goes (fast; the voice doesn't count). Keep the counter label "start right".
- L6: same sweep for the start-up path (up b, right a, up to 4, right to 4) in a second colour treatment (dashed), so each
  dot shows two ghosts. Rows `2 per dot`, `2 × 9 = 18`. Numbers: 2, 9, 18.
- L7: small card "Pick this when counting dots is easier than splitting steps".

### payoff (chapter "Gemma's question: four turns"), 3 lines
Return to the step strip look (visually tie to sol1-cuts).
- L1: arrow-chip row `→ ↑ → ↑ →` (5 runs). Label "4 turns → 5 runs: 3 right, 2 up". Numbers: 4, 5, 3, 2.
- L2: green strip with 2 cuts in its 3 gaps: three rows `→ | → | → →`, `→ | → → | →`, `→ → | → | →`; violet strip
  splits in 3 ways (as before). Rows `3 × 3 = 9`. Numbers: 2, 3, 3, 9 (also show the "3 ways" labels).
- L3: `9 + 9 = 18` (two rows: "start up: 9 more", then `9 + 9 = 18`), then a big "3 turns: 18 · 4 turns: 18 → TIE!" card. Numbers: 9, 18.

### traps (chapter "Common traps"), 5 lines
Red trap cards, one per line, the choice chip highlighted red:
- L1 (B 9): the start-right gallery alone with the start-up gallery greyed and crossed out. Numbers: 9.
- L2 (A 6): arrow row `→ ↑ →` (3 runs) with "2 turns"; small working: start right `3 × 1 = 3`, start up `3`, `3 + 3 = 6`.
  Numbers: 6, 3, 2 (keep the 3 × 1 working small; it's the "only two turns" count, verified in verify.py).
- L3 (C 12): rows `3 + 3 = 6` (crossed: should be ×), then `6 × 2 = 12`. Numbers: 12, 3, 3.
- L4 (E 36): rows `9 × 2 × 2 = 36` with labels "first step" / "last step" under the two ×2. Numbers: 36.
- L5: strike the second ×2; show `→ ↑ → ↑`: the last arrow is always ↑ when the first is →. No new numbers.

### variant (chapter "Your turn: a six by three grid"), 1 line
Card: "A path goes from (0,0) to (6,3), one unit right or up at a time. How many paths change direction exactly 3 times?"
and an empty 6×3 grid (unit 100). No choices. Numbers: 6, 3, 3 (and 0,0 on the card).

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "Six by three: the answer"), 4 lines
- L1: green strip of 6 → with 5 gaps ("5 ways"); violet strip of 3 ↑ with 2 gaps ("2 ways"). Numbers: 6, 5, 3, 2.
- L2: rows `5 × 2 = 10`, then "start up: 10 more". Numbers: 5, 2, 10.
- L3: row `10 + 10 =` with the slot empty.
- L4: "20" lands (success green), chime at end of line; optionally one example path on the 6×3 grid. Numbers: 20.

### recap (chapter "Recap"), 3 lines
- L1: card "Turns cut a path into runs. Cut each direction's steps in the gaps." with a mini step strip.
- L2: "Multiply, then count both starting directions (→ first, ↑ first)."
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Sketch a path with five turns tonight, then count its runs. Until next time!" />`

## Thumb (SKILL §7, `lib/Thumb.tsx` ThumbFrame)
Hook text: **"Guess First!"** (not in the title). Figure: the 4×4 grid with Gemma's path (green/violet) and its three
corners badged 1, 2, 3; a faint dashed second path with four corners badged 1–4 beside/over it; chip "AMC 8 Practice".
No 18, no 9, no "tie".

## Title options (title + thumb hook)
1. "3 Turns or 4: Which Gives More Paths? | AMC 8 Grid Paths" + "Guess First!"  ← picked
2. "Gemma's Path Turns 3 Times: How Many? | AMC 8 Grid Paths" + "Right, Up, Right, Up"
3. "Exactly 3 Turns From (0,0) to (4,4) | AMC 8 Counting" + "3 Turns Only!"
4. "Right, Up, Right, Up: Count the Paths | AMC 8 Counting" + "Exactly 3 Turns?"
5. "A 4×4 Grid Path With Exactly 3 Turns | AMC 8 Counting" + "How Many Paths?"
Picked 1 over 2: it carries the which-is-bigger hook the video pays off, and "Grid Paths" + "Turns" match what a parent
types; 2 leans on a name nobody searches. Queries: "AMC 8 grid paths change direction", "lattice paths exactly 3 turns",
"count paths with turns": "grid paths", "turns", "change direction" appear in the title or description lines 1–3.
