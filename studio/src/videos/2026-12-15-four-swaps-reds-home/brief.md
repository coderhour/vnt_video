# Build brief: 2026-12-15-four-swaps-reds-home

AMC 10-style explainer (app-first, mp4 pending), question `amc_practice_amc10_mixed_template:c3-004` (difficulty 5,
concept counting_probability). Answer **41/729** (fourth choice, index 3). Variant (2 red / 2 blue, 4 swaps) answer **3/16**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with explicit `captions` for every fraction line. Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin check: nearest by wording `2026-11-30-roots-in-two-windows` is unrelated (polynomial roots). No existing video
(incl. the 2026-12-15 batch) has this box-swap problem; closest in spirit `2026-12-15-two-swaps-back-home` (random card
swaps, expected fixed points): different problem, but keep visuals different (no card rows; balls in boxes here).

Bank prompt (verbatim on the question card): "Box A initially holds \(3\) red balls and Box B initially holds \(3\) blue
balls. In each step, one ball is chosen uniformly at random from Box A and one ball is chosen uniformly at random from
Box B, and the two chosen balls are swapped simultaneously. What is the probability that after \(4\) steps, Box A again
holds all \(3\) red balls?"
Choices (in this order): 25/729, 29/729, 32/729, 41/729, 50/729 (render with `\dfrac`).

Hook pattern: **direct challenge** (plain question to the viewer, assigned): "Cosima's four random swaps: could you find
the chance her three reds all return?" Names no method, makes no size claim, rules out no choice. Cosima is the person
doing the swaps (a small name tag "Cosima" over the boxes in intro only; the prompt card itself is verbatim, no name).

## LETTER COLLISION (most important rule)
The boxes are called A and B, so the choice chips show **values only, no A–E letters** anywhere. Narration never says
"choice A…"; traps name the value. Reveals highlight the chip by value.

## TTS notes
- "Box A" must be read "box ay", not "box uh". If `--check` hears "a box"/"box uh", reword minimally (e.g. "Box A," with
  a comma, or "the first box, Box A") and list it. No line starts with a bare letter.
- "six thousand five hundred sixty one" is written without a hyphen on purpose; keep every number word.
- Sign-off has no hyphen (tts --check).

## Global rules
- Before sol1-routes L7 never show 41/729, a ✓ on that chip, "41", "9 + 16 + 16", or the three-route layout totals.
  The lead-in line sol1-routes L6 shows only "× 1/9" (no result).
- Pre-pause scenes (intro, question, asked, try1) show no fractions other than the five choices, no "4/9", "1/9", no state
  chain 3 → 2, no "red count" diagram.
- Never show 3/16 (or "3/4", "1/4" routes of the variant) before variant-answer; variant and try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the new numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Never write chained equations: `1 − 4/9 − 1/9 = 4/9` is fine (one `=`); `9 + 16 + 16 = 41` and then a separate row
  `41/81 × 1/9 = 41/729`. Fractions with `\dfrac`, never `\tfrac`; math ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880.
- Answer reveals (sol1-routes L7, sol2 L7 echo, variant-answer L5): chime at the END of the reveal line (main + variant only).
- Traps in error red `#ef4343`, correct in success `#21c45d`. Balls: red `#ef4343`-ish fill is reserved for errors, so draw
  red balls in a deeper crimson `#d64545` with a white highlight, blue balls `#3b82f6`; keep "trap red" for cards/strikes.
- Full question card AND the 5-chip choice row on screen by ~8 s (both appear on question L1 "Hi, I'm Vantee.").

## Shared visual: the two boxes
Two open-top boxes (rounded rect, light grey fill, 6 px dark outline), Box A left, Box B right, labels "Box A"/"Box B"
above. Each holds 3 balls (r ≈ 44) in a row. Big version: boxes 420×170 at x 300–720 and 1200–1620, y 360–530. A swap
animates as two balls arcing past each other (one up, one down) and landing in the other box. Never animate a ball
"through" the box walls or show 4 balls in one box. Small version (scale 0.5) top-left for solution scenes.

## State strip (solution scenes)
Four circles in a row labelled 3, 2, 1, 0 ("reds in Box A"), each with its mini box picture under it (3: RRR | BBB,
2: RRB | RBB, 1: RBB | RRB, 0: BBB | RRR). Arrows between neighbours carry the probabilities only when they are spoken.
State 0 is drawn greyed (never reached in this problem; don't comment on it).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the two boxes, big: Box A three red balls, Box B three blue. Tag "Cosima" small above. On "four random swaps" a
counter pill "swap 1 · 2 · 3 · 4" appears and ONE sample swap animates (a red and a blue trade places) and swaps back.
No fractions. Numbers: 4, 3.

### question, 5 lines
Boxes shrink to the top-left (scale 0.5). On L1 the full prompt card (verbatim) + the choice chip row (values only) appear.
- L2: highlight "3 red balls" / "3 blue balls". Numbers: 10 (in "AMC 10-style"), 3.
- L3: highlight "chosen uniformly at random" and "swapped simultaneously"; mini boxes do one swap. Numbers: 2 (caption
  "the 2 balls"; no extra figure).
- L4: highlight "after 4 steps" and "again holds all 3 red balls". Numbers: 4, 3.
- L5: pulse the chips one by one as read: 25, 29, 32, 41, 50, then the shared "/729". Numbers: those.

### asked, 2 lines
Right panel "What we know":
- L1: row "1 ball out, 1 ball in → each box always holds 3". Show a quick swap with "3" counters under each box staying 3.
  Numbers: 1, 3.
- L2: goal row "After exactly 4 swaps: Box A = 3 reds" with a tiny RRR box. Numbers: 3, 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + chips visible, calm.

### sol1-state (chapter "Solution 1: follow the red count"), 5 lines
- L1: the state strip appears; the "3" circle lights up (start). Label "reds in Box A". Numbers: 3.
- L2: the "2" circle lights; its mini boxes RRB | RBB enlarge to center. Numbers: 2, 1, 1, 2.
- L3: arrow 2 → 1 (down, left-to-right since the strip runs 3,2,1,0): in Box A the two red balls glow, in Box B the two blue
  glow; rows `2/3` (Box A gives red) and `2/3` (Box B gives blue), then `2/3 × 2/3 = 4/9` on the arrow. Numbers: 1, 2, 3, 4/9.
- L4: arrow 2 → 3: Box A's blue glows, Box B's red glows; `1/3 × 1/3 = 1/9` on the arrow. Numbers: 3, 1/3, 1/9.
- L5: a loop arrow on "2": two mini examples "red for red", "blue for blue" (ball pairs that keep the count), then
  `1 − 4/9 − 1/9 = 4/9` on the loop. Numbers: 2, 1, 4/9, 1/9.

### sol1-ends, 2 lines
A 5-slot timeline under the strip: "start · after 1 · after 2 · after 3 · after 4", filled with states.
- L1: slot "start" = 3, slot "after 1" = 2 with a "for sure" tag (all reds out of A, all blues out of B: mini swap).
  Numbers: 1 (step 1), 2.
- L2: slot "after 4" = 3 and the arrow "after 3 → after 4" = `1/9`; slot "after 3" = 2; the two middle steps get a
  bracket "2 → ? → 2" with "?" in slot "after 2". Numbers: 4, 2, 3, 1/9.

### sol1-routes, 7 lines
Three route rows, each a mini path 2 → x → 2 with the probability product:
- L1: row 1 `2 → 3 → 2`: `1/9 × 1 = 9/81` (the 3 → 2 arrow tagged "for sure"). Numbers: 1, 3, 1/9, 1, 9/81.
- L2: row 2 `2 → 2 → 2`: `4/9 × 4/9 = 16/81`. Numbers: 2, 4/9, 16/81.
- L3: row 3 `2 → 1 → 2` drawn; mini boxes for 1 red (RBB | RRB): Box A's two blues glow, Box B's two reds glow, labels
  `2/3`, `2/3`. Numbers: 3, 1, 2/3.
- L4: `2/3 × 2/3 = 4/9` on the 1 → 2 arrow, then row product `4/9 × 4/9 = 16/81`. Numbers: 4/9, 16/81.
- L5: brace over the three rows: `9 + 16 + 16 = 41`, then `41/81` (separate row). Numbers: 9, 16, 41, 81.
- L6: `41/81 × 1/9` appears (no result yet). Numbers: 1/9.
- L7: `= 41/729` completes the row in green; the 41/729 chip turns green with ✓ (strong motion beat, chime at line end).
  Numbers: 41/729.

### sol2 (chapter "Solution 2: count the swap pairs"), 8 lines
Swap grid: a 3×3 grid of cells (rows = ball in Box A, columns = ball in Box B), each cell = one swap, colored by result
(up / stay / down) using the current state's balls on the row/column headers.
- L1: grid for the start state (all cells "down"); `3 × 3 = 9`. Numbers: 3, 9.
- L2: four grids in a row (steps 1–4), `9⁴ = 6561`. Numbers: 4, 9, 6561.
- L3: step 1 grid: all 9 cells green "work"; step 4 grid (state 2): only the 1 cell (A's blue × B's red) green; steps 2 and
  3 bracketed "81 pairs". Numbers: 1, 9, 4, 1, 2, 3, 81.
- L4: "up, then down": state-2 grid with 1 up-cell, then state-3 grid with all 9 down-cells; `1 × 9 = 9`. Numbers: 1, 9.
- L5: state-2 grid with 4 stay-cells highlighted twice: `4 × 4 = 16`; then 4 down-cells, and the state-1 grid with
  4 up-cells: `4 × 4 = 16`. Numbers: 4, 16, 4, 4, 16.
- L6: `9 × 41 × 1 = 369` (9 from step 1, 41 = 9 + 16 + 16 middle, 1 step 4); then the fraction `369/6561`. Numbers: 9, 41,
  1, 369, 6561.
- L7: `369/6561` → divide top and bottom by 9 → `41/729` (green, chip pulses again). Numbers: 9, 41/729.
- L8: summary pill "equally likely swaps → count whole numbers". No numbers.

### traps (chapter "Common traps"), 6 lines
One trap card per wrong chip, chip turns red with ✗ (by value, never by letter):
- L1: 25/729: the three route rows with one 16 row faded/struck; `9 + 16 = 25`. Numbers: 25/729, 16, 9, 25.
- L2: 29/729: the stay loop with only "red for red" kept: `2/9`, then `(2/9)² = 4/81`. Numbers: 29, 2/9, 4/81.
- L3: `9 + 4 + 16 = 29` red; then the "blue for blue" mini example glows back in green. Numbers: 9, 4, 16, 29, 2.
- L4: 32/729: route row 1 (2 → 3 → 2) faded; `16 + 16 = 32`; then the RRR mini box after step 2 pops in green. Numbers: 32,
  3, 16, 2.
- L5: 50/729: "stay = 1 − 4/9 = 5/9" in red (arrow 2 → 3 greyed out). Numbers: 50, 1, 4/9, 5/9, 3.
- L6: `(5/9)² = 25/81` and `9 + 25 + 16 = 50` in red. Numbers: 5/9, 25/81, 9, 25, 16, 50.
(The 50 story is ours, not the bank's: it's worded "what you'd get if…".)

### variant (chapter "Your turn: two reds, two blues"), 2 lines
Two smaller boxes with 2 red / 2 blue. L1 numbers: 2, 2. L2: card "4 swaps · chance Box A is all red?" Numbers: 4.

### try2 (pause, hold 5)
Countdown 5, variant card visible, no choices.

### variant-answer (chapter "Two reds, two blues: the answer"), 5 lines
State strip 2, 1, 0 (balls per box = 2).
- L1: 2 → 1 "for sure"; arrow 1 → 2: `1/2 × 1/2 = 1/4`. Numbers: 1, 2, 1/2, 1/4.
- L2: arrow 1 → 0 `1/4`; loop on 1: `1 − 1/4 − 1/4 = 1/2`. Numbers: 1, 0, 1/4, 1/2.
- L3: three route rows: `1 → 2 → 1: 1/4`, `1 → 1 → 1: 1/2 × 1/2 = 1/4`, `1 → 0 → 1: 1/4`. Numbers: 1/4, 1/2.
- L4: `1/4 + 1/4 + 1/4 = 3/4`, then `3/4 × 1/4` (no result). Numbers: 3/4, 1/4.
- L5: `= 3/16` in green (chime at line end). Numbers: 3/16.

### recap (chapter "Recap"), 3 lines
- L1: the state strip 3–2–1–0 with "track one number" title. 
- L2: the 5-slot timeline: first and last steps locked (padlock icons), the middle "add every route".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Try it tonight with two cups and six coins. Until next time, keep tracking!" />`
  (spoken numbers 2, 6 go on the card text as written; the card is the full-screen Vantee.ai card).

## Thumb (SKILL §7)
`ThumbFrame`, chip "AMC 10 Practice", hook **"Back to the Start?"** (96 px), figure: the two big boxes, Box A with 3 red
balls, Box B 3 blue, with two curved swap arrows between them and a small "×4". No fractions, no answer, no choices.

## Title + thumb-hook candidates
1. Swap Balls 4 Times: All Red Again? | AMC 10 Probability — "Back to the Start?"  ← picked
2. 4 Random Swaps: Do All 3 Reds Come Home? | AMC 10 Probability — "Undo the Mix?" (62 chars, too long)
3. 3 Red, 3 Blue, 4 Swaps: Reds Back? | AMC 10 Probability — "Lucky Swaps?"
4. Two Boxes, Four Random Swaps | AMC 10 Probability — "All Red Again?"
5. Can 4 Random Swaps Undo Themselves? | AMC 10 Probability — "Red Box Again?"
Pick 1 over 3: it says the action ("swap balls") and the goal in plain search words within 55 chars; 3 is a number pile.
Query test: "AMC 10 probability balls swap two boxes", "probability swap balls between boxes", "AMC 10 Markov chain
problem": swap / balls / probability in the title, boxes and Markov chain in description line 1/3.
