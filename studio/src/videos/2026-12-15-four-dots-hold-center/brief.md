# Build brief: 2026-12-15-four-dots-hold-center

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c2-047` (difficulty 5). Answer **93** (third
choice, C, index 2). Variant (same 12 points, choose 3, no neighbors, center strictly inside the triangle) answer **40**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twins (keep visuals different, space them when publishing): `2026-12-01-round-table-committee` (no-two-adjacent seats
on a circle, AMC 8; used "break the circle open" + "pick a leader", seat diagram) and `2026-10-30-polygon-center`
(13-gon, center inside, complement "all in a half"). This video's routes are gap lists and "allow gap 6, take away the
diameter cases". Don't reuse a round table / chairs look: this one is plain dots on a circle with chord quadrilaterals.

Bank prompt (verbatim on the question card): "Twelve points are equally spaced on a circle. Four of them are chosen so that
no two chosen points are next to each other. For how many such choices is the center of the circle strictly inside the
quadrilateral with these four corners?"
Choices (in this order, lettered A–E): 31, 81, 93, 99, 105.

Hook pattern: **number prompt** (invites a number without the word "guess"): "Dagny's four dots skip neighbors and surround
the center. Shout your count now!" Dagny is only the intro's framing (the bank prompt names nobody). No size claim, no
method named, no choice ruled out.

## Global rules
- Full question card AND the choice row on screen by ~8 s (question L2–L5; the card can appear whole on question L1).
- Never show 93, a ✓ on C, "372", "÷ 4", "31 lists" or "105" as a count before their lines: 31 first appears in sol1-orders
  L3 (it is also a choice chip, that's fine), 372 in sol1-start L1, 93 in sol1-start L4 (its own line). 35 and 105-as-count
  only in sol2. Pre-pause scenes show no gap numbers, no "6 steps", no "diameter".
- Never show the variant's answer 40, its lists (5,5,2 / 5,4,3 / 4,4,4) or "10 lists" before variant-answer.
- Shown == said: numbers listed per line are the new numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. Use `\dfrac` for fractions (never `\tfrac`). No chained equations: write
  `12 × 31 = 372` and `372 ÷ 4 = 93` as two rows.
- Answer reveals (sol1-start L4 "Ninety-three!", variant-answer L4 "Forty!"): the strong motion beat + chime at line end.
- Traps in error red `#ef4343`, correct in success `#21c45d`; gaps/arcs in primary `#0cc281`, the center dot violet `#7b61ff`.
- Never animate through invalid states: when points move, step dot to dot (no smooth tween along the circle).

## Shared figure: the 12-dot circle
Circle center (620, 470), radius 300, thin grey outline. Point k (k = 1..12) at angle θ = 30°·(k−1) clockwise from the
top: x = 620 + 300·sin θ, y = 470 − 300·cos θ. Dots r = 14, grey `#9aa3ad`; chosen dots r = 20, primary green, white
ring. Center dot r = 10, violet. No point numbers except where a line needs them (asked L1: label 1 and 12 only).
All twelve points are equally spaced, so there is no scale/ruler issue (no lengths are labelled anywhere). The
quadrilateral = chords between consecutive chosen points, filled pale green 20%.
- Example A (center inside, gaps 3,2,4,3): points 1, 4, 6, 10.
- Example B (center ON a side, gaps 2,2,2,6): points 1, 3, 5, 7 (side 7→1 is a diameter).
Right half (x ≥ 1000) is for rows/lists.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 12-dot circle big (scale 1), Example A chosen, quadrilateral filled, center dot pulsing. On "skip
neighbors" small grey ✕ marks briefly on the dots next to each chosen dot; on "surround the center" the center dot
glows. A pill "Your count?" fades in at the end. Numbers on screen: none.

### question, 5 lines
Figure shrinks to the left (scale 0.8); the prompt card on the right appears on L1 so the full question is on screen by ~5–8 s.
- L2: highlight "Twelve points are equally spaced". L3: highlight "no two chosen points are next to each other".
- L4: highlight "strictly inside". L5: choice row A–E slides in, one chip per value as spoken: 31, 81, 93, 99, 105.
  Numbers: 12, 4, and the five choices.

### asked, 2 lines
- L1: label points 1 and 12, a red arc/✕ between them with the tag "neighbors too". Numbers: 12, 1.
- L2: switch to Example B for a moment: the side 7→1 drawn red, the center dot sitting on it, tag "on a side: doesn't
  count". Then back to Example A with a green "inside ✓" tag. Don't say or show "diameter" or "6".

### try1 (pause, hold 5)
PauseCard + `<Countdown seconds={5}>`, the prompt card + choice row still visible.

### sol1-gaps (chapter "Solution 1: count the gaps"), 3 lines
- L1: Example A. A small walker (green arrowhead) steps dot to dot clockwise from point 1, a tick per step.
- L2: the four arcs between chosen points light up one by one with labels 3, 2, 4, 3 on the outside of the arc (step
  counts, NOT lengths). Row on the right: `3 + 2 + 4 + 3`. Numbers: 3, 2, 4, 3.
- L3: row completes `= 12` (full lap); then rule pill "each gap ≥ 2". Numbers: 12, 2.

### sol1-center, 5 lines
- L1: highlight one side (point 4→6) and its arc together (same color) — "one side ↔ one gap".
- L2: draw a dashed diameter; label the half "6 steps". Show the side 1→4 (gap 3): the center is on the inner side
  (green tick). Numbers: 6.
- L3: Example B: side 7→1 red, the center on it, tag "gap 6 = diameter". Numbers: 6.
- L4: row `other three gaps ≥ 2 + 2 + 2 = 6` (write it as two rows: `2 + 2 + 2 = 6` and `12 − 6 = 6`, label "largest
  possible gap"). Numbers: 6 (and the 2s, 12).
- L5: rule card "every gap: 2, 3, 4 or 5 · the four gaps add to 12". Keep it on screen in the corner through sol1.
  Numbers: 2, 3, 4, 5, 12.

### sol1-list, 3 lines
Right-side list of gap patterns (sorted big to small), one row per pattern as spoken.
- L1: red row `5 + 5 + 2 + 2 = 14` with tag "14 > 12, too many" (no strike: the sum is true). Numbers: 5, 2, 14.
- L2: `5 + 3 + 2 + 2 = 12` → pattern chip **5, 3, 2, 2**. Numbers: 5, 7, 3, 2.
- L3: chips **4, 4, 2, 2**, **4, 3, 3, 2**, **3, 3, 3, 3** (one per spoken pattern). Optionally, beside each chip a tiny
  12-dot circle showing one quadrilateral with those gaps (3333 = a square). Numbers: 4, 2, 3.

### sol1-orders, 3 lines
- L1: for 5,3,2,2: the 12 orders step in one at a time as small chips in a 3×4 grid, then the label "12 orders"
  (no `4 × 3` row: it isn't spoken). Numbers: 5, 3, 2, 12.
- L2: counts beside the other patterns: "6", "12", "1" as spoken (for 4,4,2,2 a 2×3 mini grid of the 6 orders is nice).
  Numbers: 4, 2, 6, 3, 12, 1.
- L3: row `12 + 6 + 12 + 1 = 31 gap lists`. Numbers: 31.

### sol1-start, 4 lines
- L1: a list (3, 2, 4, 3) + a start point = a drawing: show start at point 1, walk the gaps → Example A. Then row
  `12 × 31 = 372`. Numbers: 12, 31, 372.
- L2: Example A with each of its 4 chosen points flashing as "start" in turn; under it the 4 lists it produces:
  (3,2,4,3) from 1, (2,4,3,3) from 4, (4,3,3,2) from 6, (3,3,2,4) from 10. Tag "×4". Numbers: 4.
- L3: row `372 ÷ 4 =` (blank). Numbers: 372, 4.
- L4: `= 93` fills in big; chip C (93) turns green ✓. Strong beat + chime. Numbers: 93.

### sol2 (chapter "Solution 2: take away the bad ones"), 7 lines
- L1: rule card changes "2, 3, 4, 5" → "2, 3, 4, 5, 6" (the 6 in amber). Numbers: 6.
- L2: new pattern chip **6, 2, 2, 2** + "4 orders" (the 6 in each of the 4 slots). Numbers: 6, 2, 4.
- L3: row `35 lists` (31 + 4 is not spoken, so don't show it), then `\dfrac{35 × 12}{4} = 105` with the label
  "no neighbors". Numbers: 35, 12, 4, 105.
- L4: Example B: the diameter side red, points 3 and 5 squeezed on its right. Numbers: none.
- L5: slide ONE bad shape through its 12 positions: the diameter steps through the 6 diameters, and for each the two extra
  points sit on one side, then the other; ghosts stay faint; counter "×12". Then row `6 × 2 = 12`. Numbers: 6, 2, 12.
- L6: row `105 − 12 = 93` with a green ✓ "same answer". Numbers: 105, 12, 93.
- L7: "When to use it" pill: "the bad cases are rare and easy to spot".

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice (header = choice letter + value), voiced card full opacity, others dimmed.
- L1 (A, 31): `31 gap lists` with crossed-out reminders "no × 12 start, no ÷ 4". Numbers: 31, 4.
- L2 (E, 105): `105` + mini Example B with tag "keeps the 12 on-a-side choices". Numbers: 105, 12.
- L3 (D, 99): `105 − 6 = 99` struck (a trap row) with tags "1 per diameter?" and green "each diameter has 2".
  Numbers: 99, 2 (105 and 6 are the trap's arithmetic; 105 was just said on L2).
- L4 (B, 81): `105 − 24 = 81` struck + small `12 + 12 = 24` "taken away twice". Numbers: 81, 12, 105, 24.

### variant (chapter "Your turn: three points"), 2 lines
The 12-dot circle with a sample triangle on points 1, 4, 8 (gaps 3, 4, 5 — do NOT label the gaps), center dot violet.
L1: "choose 3, no neighbors". L2: "center strictly inside the triangle? How many?" Numbers: 12, 3. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Three points: the answer"), 4 lines
- L1: rule card "3 gaps: each 2 to 5, add to 12". Numbers: 3, 2, 5, 12.
- L2: chips **5, 5, 2** "3 orders", **5, 4, 3** "6 orders", **4, 4, 4** "1". Numbers: 5, 2, 3, 4, 6, 1.
- L3: `10 lists`, then `\dfrac{10 × 12}{3} =` (blank). Numbers: 10, 12, 3.
- L4: `= 40` big, green. Chime. Numbers: 40.

### recap (chapter "Recap"), 3 lines
- L1: the 12-dot circle with Example A and its gap labels. L2: rule card "center strictly inside ⇔ every gap < half
  the circle". L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy circling!" />`.
Sign-off line (exact): "Mark twelve dots around a paper plate tonight and try a few gap lists. Happy circling!"

## Thumb (SKILL §7)
`ThumbFrame`, chip "AMC 10 Practice", hook **"Hold the Middle?"** (96 px), the 12-dot circle big with Example A's
quadrilateral filled and the violet center dot glowing; no numbers, no answer, no choice row.

## Title + thumb pairs
1. **4 of 12 Dots, No Neighbors, Center Inside | AMC 10 Counting** + "Hold the Middle?" ← picked: numbers from the problem
   and the two conditions are exactly what a parent searches; thumb asks the same thing in other words.
2. No Neighbors, Center Inside: How Many? | AMC 10 Counting + "Twelve Dots"
3. 12 Dots on a Circle: Does the Center Fit? | AMC 10 Counting + "Skip a Dot?"
4. Skip the Neighbors, Trap the Center | AMC 10 Counting + "4 of 12?"
5. Four Corners Around the Center? | AMC 10 Counting + "No Neighbors!"
Runner-up 3 lost: it drops the no-neighbor condition, the part that makes this problem.
