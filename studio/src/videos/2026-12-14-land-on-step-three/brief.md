# Build brief: 2026-12-14-land-on-step-three

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-809` (difficulty 5, concept probability).
Answer **9/13** (choice D, index 3). Variant (7 steps, stand on step 4) answer **5/7** (= 15/21).
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with caption overrides for fractions. Line numbers below are 1-based within
each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-11-16-staircase-same-moves` (same 6-step, 1-or-2 staircase, 13 ways, but it
asks "same number of moves" and lists ways by number of doubles + a 13×13 grid) and `2026-10-31-coin-staircase` (coin flip
at each move, "land on step 5"), and the formula video `2026-11-12-recursion` (frog, 1 or 3 steps, add the counts below). Here: NO list-by-doubles, NO 13×13 grid, NO coin. Our visuals are a ways-count under each
step ("the ladder") and a climb cut in two at step 3.

Bank prompt (verbatim on the question card): "Lily picks at random one of all the ways to climb \(6\) steps, going up
\(1\) or \(2\) steps each move. Every way is equally likely. What is the probability that she stands on step \(3\)?"
Choices (in this order, lettered A–E): 3/13, 1/2, 8/13, 9/13, 10/13 (render with `\dfrac`, ≥ 48 px).

Hook pattern: **real-world setup** (one story line, then the question): "Lily picks a random way up six porch steps. Does she
touch step three?" (14 words; worded unlike coin-staircase's "Will she land on step five?"). No size claim, no choice ruled out, no method named.

## Global rules
- The full question card AND the choice row (all five `\dfrac` chips, lettered A–E) are on screen by ~8 s: card + chips
  come in together at question L1 ("Hi, I'm Vantee."); L2–L5 only highlight parts of the card / the chip row.
- Never show 9/13, a ✓ on chip D, "9 climbs", "3 × 3" or "13 − 4" before sol1-split. 13 (total ways) first appears in
  sol1-ladder L6; "3 × 3 = 9" first in sol1-split L4; the D ✓ only at sol1-split L7.
- Pre-pause scenes (intro, question, asked, try1) show no ways counts at all (no 13, no 3, no ladder numbers).
- Never show 5/7, 15, 21 or "15/21" before variant-answer. The variant and try2 cards show only the variant question (no choices).
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Never write chained false equations. Write `8 + 5 = 13`, never `8 + 5 = 13 ways = …`. `2 × 2 = 4` and `13 − 4 = 9` are
  separate rows. Fractions with `\dfrac`, never `\tfrac`.
- Answer reveals (sol1-split L7, variant-answer L5): one strong motion beat + chime at the END of the line.
- Traps: error red `#ef4343`; correct: success `#21c45d`. Step 3 is always highlighted in primary `#0cc281`; the
  "jump over" arc (2 → 4) is secondary `#7b61ff`.

## Shared visual: the staircase
A side-view staircase of 6 equal steps rising left → right, floor at left. Suggested geometry (full scale): floor line
y = 760 from x = 160; each step tread 150 px wide, riser 85 px tall; step k's tread spans x = 160 + 150k … 310 + 150k at
y = 760 − 85k (k = 1…6; step 6 at x 1060–1210, y 250). Labels "1"…"6" (52 px) sit ON each tread; the floor is labelled
"floor" (or "0"). Equal steps are fine: the figure has no lengths, so nothing can serve as a ruler for the answer.
A small round token (Lily, a dot with a face or a simple person icon; not a coin) hops tread to tread with arcs.
Moves are arcs from tread to tread, 1-step arcs short, 2-step arcs tall; never tween the token through a riser.
Count badges ("the ladder"): a small pill under/above each tread showing the number of ways to reach it, added one at a
time as spoken.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the staircase big (scale 1) at center-left, the token on the floor; step 3's tread glows green with a "?" above
it. During the line the token makes ONE demo climb 1, 2, 2, 1 (lands on 1, 3, 5, 6) quickly, and then a second ghost
climb 2, 2, 1, 1 (lands on 2, 4, 5, 6: purple arc over step 3). Numbers on screen: 6 (step labels), 3. No choices yet.

### question, 5 lines
Staircase shrinks to the left (scale 0.6, x 60–760); the full prompt card on the right (x 820–1860) and the five choice
chips (A–E) in a row under it, all appearing on L1 ("Hi, I'm Vantee.").
- L2: highlight "climb 6 steps" and "1 or 2 steps each move". L3: highlight "at random… Every way is equally likely".
- L4: highlight "stands on step 3". L5: each chip pulses as it's read: 3/13, 1/2, 8/13, 9/13, 10/13.

### asked, 3 lines
Staircase center-left, a "What we know" panel right.
- L1: a move list `1, 2, 2, 1` as four chips; the token hops it on the staircase (lands 1, 3, 5, 6). Row "one list = one way".
  Numbers: 1, 2, 2, 1.
- L2: step 3 tread green with "stands here ✓" when a move ENDS on it; then a purple 2 → 4 arc over step 3 with tag
  "jumps over ✗". Numbers: 3, 2, 4.
- L3: panel row "every WAY equally likely" (WAY in bold) and a small crossed-out coin icon with "no coin flips". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible, calm.

### sol1-ladder (chapter "Solution 1: count, then split"), 6 lines
Staircase full width (scale 0.9). Count badges appear above each tread as spoken (green pills "1 way", "2", …).
- L1: title row "ways to reach each step". No numbers.
- L2: badge 1 on step 1. Step 2: two mini move-lists beside it `1 + 1`, `2`, then badge 2. Numbers: 1, 2, 1, 1, 2.
- L3: step 3: three mini lists `1 + 1 + 1`, `1 + 2`, `2 + 1` (token-hop not needed, just the lists), badge 3. Numbers: 1, 2, 3.
- L4: on step 4, two incoming arrows: a short arrow from step 3 ("last move 1") and a tall arrow from step 2 ("last move 2").
  Row "ways to a step = ways to the step below + ways to two below". No new numbers.
- L5: rows `3 + 2 = 5` (badge 5 on step 4), `5 + 3 = 8` (badge 8 on step 5). Numbers: 3, 2, 5, 3, 8.
- L6: row `8 + 5 = 13`, badge 13 on step 6, a highlighted "13 ways up". Numbers: 8, 5, 13.
(The badges read 1, 2, 3, 5, 8, 13 left to right. Don't name Fibonacci.)

### sol1-split, 7 lines
Same staircase with badges. The aha: the climb is cut at step 3.
- L1: a vertical dashed "cut" line rises at step 3; the staircase splits into a lower part (floor → 3) and upper part
  (3 → 6), slightly separated. Numbers: 3.
- L2: lower part lit, badge 3 pulses, its three lists `1+1+1`, `1+2`, `2+1` in a left column. Numbers: 3.
- L3: the upper part slides so step 3 acts as its "floor": its treads relabel "1, 2, 3" lightly under the real "4, 5, 6",
  and three lists appear in a right column `1+1+1`, `1+2`, `2+1`. Numbers: 3, 6, 3.
- L4: lines from each left list to each right list (3 × 3 web, drawn one left list at a time), row `3 × 3 = 9`.
  Numbers: 3, 3, 9.
- L5: one full climb, e.g. `1, 2, 1, 2` (token hops it), splits at the cut into `1 + 2` and `1 + 2`, one green check. Row
  "each climb cuts one way". Numbers: 1, 2, 1, 2 (digits of the example only).
- L6: fraction frame `\dfrac{\text{good ways}}{\text{all ways}}` (words only, no numbers yet).
- L7: the frame fills `\dfrac{9}{13}`, chip D turns green with ✓ (strong beat, chime at line end). Numbers: 9, 13.

### sol2 (chapter "Solution 2: count the jumps"), 6 lines
Staircase again. Badges: only step 2's badge (2) shows, dimmed; no other badges (steps 4–6 get the lists in L3, not badges).
- L1: header "count the MISSES". No numbers.
- L2: token sits on step 2, then a tall purple arc 2 → 4 over step 3 (step 3 crossed with a red ✗ ring). Numbers: 3, 2, 4.
- L3: left: lists to step 2 `1 + 1`, `2` (badge 2). Right: lists from step 4 to step 6 `1 + 1`, `2`. Numbers: 2, 2, 4, 1, 1, 2.
- L4: row `2 × 2 = 4` + "jumps over step 3". Numbers: 2, 2, 4, 3.
- L5: row `13 − 4 = 9`, then a tiny bar of 13 squares: 9 green, 4 purple (quick, no new numbers beyond 13, 4, 9).
- L6: "When to use it" pill: "the misses are fewer and easier to list". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice (value as card heading); the voiced card full opacity, others dimmed.
- L1–L2 (3/13): row `\dfrac{3}{13}` "ways UP to step 3 only"; L2 adds the "× 3 ways on" arrow and row `3 × 3 = 9` (green).
  Numbers L1: 3, 13 (and 3). L2: 3, 3.
- L3–L4 (1/2): two boxes "lands" / "jumps" with `\dfrac{1}{2}` between; L4 the boxes resize to 9 vs 4 (bar of 13 squares).
  Numbers L3: 1, 2, 3. L4: 9, 4.
- L5–L6 (10/13): staircase with "floor" relabelled "1" in red (so every label shifts up by one); the tread that now reads "3" is
  really step 2. L6: rows `2 × 5 = 10` with tags "2 ways up", "5 ways from 2 to 6", and `\dfrac{10}{13}` red tag "step 2's
  chance". Numbers L5: 10, 13, 1, 2. L6: 2, 5, 6, 10.
- L7 (8/13): step 5 highlighted red: row `8 × 1 = 8`, `\dfrac{8}{13}` tag "step 5's chance". Numbers: 8, 13, 5, 1.
(All these numbers are asserted in verify.py; standing chances for steps 1–5 are 8, 10, 9, 10, 8 over 13.)

### variant (chapter "Your turn: seven steps"), 2 lines
A 7-step staircase (same tread/riser style, scaled to fit, step 7 top right), step 4 glowing green "?". Variant card:
"Lily climbs 7 steps, 1 or 2 steps each move, every way equally likely. Probability she stands on step 4?"
Numbers: 7, 1, 2, 4. No choices, no hints, no badges.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Seven steps: the answer"), 5 lines
- L1: badges 1, 2, 3, 5, 8, 13 pop onto steps 1–6 quickly (they were derived before), then row `8 + 13 = 21`, badge 21 on
  step 7. Numbers: 8, 13, 21 (badges are a recap of shown numbers).
- L2: cut at step 4: lower badge 5; upper part 4 → 7 relabelled lightly "1, 2, 3", 3 ways; row `5 × 3 = 15`.
  Numbers: 4, 5, 7, 3, 15.
- L3: purple arc 3 → 5 over step 4: rows `3 × 2 = 6` and `21 − 6 = 15`. Numbers: 3, 2, 5, 7, 6, 21, 15.
- L4: `\dfrac{15}{21}`, then `÷ 3` arrows on top and bottom (don't show the result yet). Numbers: 15, 21, 3.
- L5: `= \dfrac{5}{7}` in green + badge (strong beat, chime at line end). Numbers: 5, 7.

### recap (chapter "Recap"), 3 lines
- L1: card: "Pass through a step: (ways up to it) × (ways on from it)". No numbers.
- L2: card: "÷ all the ways = probability". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you on the next climb!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Touch It or Jump?"** (no word shared with the title). Figure: the 6-step staircase
big, step 3 glowing green with a "?", the token on step 2 and a tall dashed purple arc from step 2 over step 3 to step 4.
Never 9/13, no 13, no choice row, no ladder badges.

## Title options (title ≤ 60 · thumb hook)
1. `Random Climb, 6 Steps: Land on Step 3? | AMC 8 Probability` (58) · "Skip It or Not?" (dropped: echoes coin-staircase's "Land on Step 5?")
2. `Ones and Twos Up 6 Stairs: Hit Step 3? | AMC 8 Probability` (59) · "Random Way Up"
3. `Lily's Random Climb: Step 3 or Skip? | AMC 8 Probability` (56) · "Touch It or Jump?" ← picked
4. `6 Stairs, Any Way Up: Does She Stop on 3? | AMC 8 Probability` (61, too long) · "Jump or Land?"
5. `Climb 6 Steps at Random: Chance of Step 3? | AMC 8 Probability` (62, too long) · "Middle Step?"
Why 3: it carries the whole puzzle (random climb, step 3, skip) plus "AMC 8 Probability" in 56 chars, and unlike 1 it
doesn't echo coin-staircase's "Land on Step 5?". The thumb asks the same land-or-jump question in other words (no shared word).
Query test: "AMC 8 probability staircase", "climb stairs 1 or 2 steps probability", "stair climbing probability AMC" — "staircase",
"1 or 2 steps", "probability", "AMC 8" are in the title or description lines 1–3.

## meta.json
Written to `videos/2026-12-14-land-on-step-three/meta.json` (the builder adds the chapter lines + "Sound effects: Freesound (CC0).").
