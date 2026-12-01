# Build brief: 2026-11-30-four-couples-apart

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c1-183` (difficulty 5, counting/probability).
Answer **12/35** (choice B, index 1). Variant (3 couples, 6 chairs) answer **1/3**. App-first: `meta.json` has
`"mp4": "pending"` (no full render). `narration.json` (56 lines) and `verify.py` are the contract: don't change maths or
meaning (reword only for TTS, and list every reworded line). `caption_digits` is on and fraction lines have `captions`
overrides (show fractions as stacked KaTeX `\dfrac` on stage; captions use a/b). Line numbers below are 1-based within each
scene. Coordinates are px on the 1920x1080 frame (y down). Keep the stage above y ~ 860.

Bank prompt (verbatim on the question card): "Four couples sit in a row of 8 chairs in a random order. What is the
probability that no couple sits next to each other?" Choices in order: A 1/3, B 12/35, C 3/7, D 16/35, E 1/2.

Hook pattern: **surprise** (as assigned). "Each of four couples sits together one time in four. / Four quarters make one
whole. Yet often, NO couple sits together!" True: P(a given couple adjacent) = 7/28 = 1/4, and 12/35 > 1/3 (verify.py).
Do NOT show 12/35 or any choice value in the intro.

Title: "Keep 4 Couples Apart in 8 Chairs | AMC 10 Probability" (53 chars).
Thumb hook: **"Think It's 3/7?"** ("3/7" in red `#ef4343`, a stacked fraction is fine if it stays >= 96 px tall).
Title/thumb pairs considered:
1. "Keep 4 Couples Apart in 8 Chairs | AMC 10 Probability" / "Think It's 3/7?"  <- chosen
2. "Think It's 3/7? Seating 4 Couples | AMC 10 Probability" / "Nobody Together?"
3. "Four Quarters Make One, Yet No Couple Sits Together | AMC 10" / "1/4 x 4 = 1?"
4. "Glue Couples to Split Them | AMC 10 Inclusion-Exclusion" / "Split Every Couple?"
5. "4 Couples, 8 Chairs, No Partners Side by Side | AMC 10 Probability" (69, too long) / "Who Sits Where?"
Why #1: numbers from the problem lead, "couples / chairs / probability" match the searches ("probability no couple sits
together", "AMC 10 probability couples in a row", "inclusion exclusion seating problem": the last is on description line 3),
and the trap thumb (3/7 = stopping after the pairs step) adds a second promise with no shared word. #2 spent the trap in the
title and left the thumb weak; #3 has no search words.
Sibling note: `2026-11-30-five-couples-split` is also couples + inclusion-exclusion (pairings, not a row). Keep this one
visually distinct: a ROW OF CHAIRS with seated people, and blocks that are physical "glued" capsules.

## Global rules
- Full question card AND choice row on screen by ~8 s: bring both in on question L1 ("Hi, I'm Vantee."). Question L4 only
  pulses each chip as it is read.
- Never show 12/35, 13,824, 864, a check on chip B, or 1/3 as a result before sol1-end L2 (13,824) / L4 (12/35).
  The trap running total (1, 0, 3/7, 1/3, 12/35) appears only in the traps scene, each value on the line that says it.
- The variant/try2 cards show only the variant question (no choices, no 1/3). 1/3 first appears on variant-answer L4.
- Shown == said: the numbers listed per line are the only NEW numbers on that line.
- Answer reveals (sol1-end L4, sol2-glue L5, variant-answer L4): chime at the END of the line.
- Colors: green `#21c45d` = good seating / correct; red `#ef4343` = a couple side by side / traps. Couple colors (never red/
  green): couple A teal `#0cc281`, B purple `#7b61ff`, C amber `#f59e0b`, D blue `#3b82f6`. Each person = a circle r = 42 in
  the couple color with a white letter (A, A, B, B, ... the two partners are distinguished only by a small "1"/"2" subscript,
  e.g. A1/A2, 28 px). Inclusion-exclusion signs: subtract terms in red-tinted rows with a big "−", add terms in green-tinted
  rows with "+".

## Shared visual: the row of chairs
8 chairs = rounded squares 120x110, light grey `#e5e7eb`, centers x = 330, 510, 690, 870, 1050, 1230, 1410, 1590
(full-stage) at y = 520; people sit as circles at the chair center, y = 470. Neighbor links: when two partners are adjacent,
draw a red bracket under the two chairs. A "glued block" = a rounded capsule in the couple color (25% fill, 6 px stroke)
wrapping two adjacent people; a small circular "flip" arrow above the capsule shows its 2 inner orders.
Left-panel version for solutions (scale 0.55): chair centers x = 120 + 95*i (i = 0..7), y = 330; right panel x 920–1880.

## Scenes

### intro (chapter "The question" at 0:00), 2 lines
Frame 0: the row of 8 chairs with a seeded random seating that has NO couple adjacent, e.g. A1 B1 C1 A2 D1 B2 D2 C2.
L1: highlight couple A only (both A circles pulse); show a small tag "1 in 4" (stacked "1/4" in a pill) above them. Then the
same tag appears over B, C, D (one pill per couple, color-matched), so four "1/4" pills sit in a row at y = 260.
L2 ("Four quarters make one whole"): the four pills slide together into "1/4 + 1/4 + 1/4 + 1/4 = 1" (KaTeX, 64 px, y = 200).
On "Yet often, NO couple sits together!": all 4 couples get a green check (no red brackets anywhere), "= 1" gets a grey
question mark next to it. Do not show any probability for "no couple".

### question, 4 lines
L1: question card top (y 110–300, prompt verbatim, 44 px) + choice chips row (y = 760, five `\dfrac` chips, >= 48 px).
The row of chairs (scale 0.8) stays between them at y ~ 520, empty chairs.
L2: people drop into the chairs one by one in a shuffled order (seeded), ending e.g. B1 A1 C2 D1 A2 C1 B2 D2 (no couple
adjacent is fine but don't make a point of it). L3: highlight "no couple sits next to each other" in the prompt (`Mark`).
L4: pulse each chip as it is read.

### asked, 2 lines
Two key-fact pills under the card: "8 different people, every order equally likely" (L1) and the goal pill
"P = good orders ÷ all orders" (L2, KaTeX `P=\dfrac{\text{good}}{\text{all}}`). On L2 the seating gets "all 4 couples
split" with 4 small green checks.

### try1 (pause), hold 5
PauseCard + `<Countdown seconds={5}>`, the question card and chips still visible, calm.

### sol1-total (chapter "Solution 1: Glue the couples"), 2 lines
L1: 8 empty chairs; numbers 8, 7, 6, 5, 4, 3, 2, 1 appear under the chairs left to right (the first 2 on "eight ... seven",
the rest on "and so on"), with "×" between. L2: `8! = 40{,}320` (right side, 64 px), stays as the top row of a ledger panel
on the right (x 1000–1880) for the rest of solution 1.

### sol1-plan, 2 lines
L1: ledger gets "good = all − bad" (KaTeX). L2: a sample bad seating on the left: A1 A2 adjacent, red bracket under them,
label "bad: at least one couple together".

### sol1-one, 4 lines (hold 0.8)
L1: the two A people slide next to each other and a teal capsule wraps them ("glue"). L2: the row now shows 7 items
(capsule + 6 people) with 7 slots; write `7! = 5040`. L3: flip arrow animates A1A2 ↔ A2A1; row "× 2 = 10,080"; then
"same for B, C, D": tiny capsules B, C, D appear in a column. L4: ledger row `4 × 10{,}080 = 40{,}320` in red; draw a
"=" link to the `8! = 40,320` row (same number highlighted with `Mark` on both rows) and a red "?!" badge.
Subtract would give 0: do not write "0" yet (that is the traps scene).

### sol1-overlap, 2 lines
L1: a seating with A and B both glued (two capsules), e.g. [A1A2] C1 [B2B1] D1 C2 D2. Above it two red "−" tallies appear
one by one: "counted in A" (teal), "counted in B" (purple). L2: a green "+1" tally ("add back once"); then the title chip
"Inclusion–Exclusion" (secondary `#7b61ff` pill) appears at the top right.

### sol1-two, 2 lines
L1: row of 6 items (two capsules + 4 people); write `6! = 720`, then `× 2 × 2` with the two flip arrows animating in turn
→ `= 2880`. L2: the 6 couple pairs AB, AC, AD, BC, BD, CD as small chips (two colored dots each) → `6 × 2880 = 17{,}280`;
ledger row "+ 17,280" (green).

### sol1-three, 3 lines
L1: a tally box for a seating with three couples glued (A, B, C capsules): three red "−" (from the singles step) then three
green "+" (from the pairs step) → net "0" (grey). L2: one more red "−" → net "−1"; then row `5! × 8 × 4` (5 items: three
capsules + D1 + D2; "8" = 2×2×2 flips; 4 = ways to choose the 3 couples: ABC, ABD, ACD, BCD). L3: `= 3840`; ledger row
"− 3,840" (red).

### sol1-four, 1 line (hold 0.5)
All four capsules in a row of 4 items; `4! × 16 = 384` (16 = 2×2×2×2); ledger row "+ 384" (green).

### sol1-end, 4 lines (hold 1.2)
L1: the full ledger, one row per step, signs colored:
`40,320 − 40,320 + 17,280 − 3,840 + 384` (if it doesn't fit one row before x 1880, stack as five right-aligned rows
with signs). L2: `= 13{,}824` good orders. L3: `\dfrac{13{,}824}{40{,}320} = \dfrac{24}{70}` with "÷ 576" written beside
both numbers. L4: `= \dfrac{12}{35}` → Answer badge, chip B (12/35) gets the check; chime at end of line.

### sol2-letters (chapter "Solution 2: Just letters"), 5 lines
L1: the people circles lose their 1/2 subscripts, becoming plain letters A, A, B, B, C, C, D, D in their colors.
L2: a sample seating turns into a word in letter tiles, e.g. "B A C D A C B D". L3: `\dfrac{8!}{2\cdot2\cdot2\cdot2}
= 2520` words. L4: one word fans out into 16 seatings (show a 4x4 mini-grid of tiny rows with the A1/A2, B1/B2 ... swaps;
reuse one row and flip, no more than 16 tiny rows). L5: a pill "every word equally likely".

### sol2-glue, 6 lines (hold 1.2)
Right panel table "glued | one choice | how many choices | total":
L1: glue the two A tiles into one double tile: `\dfrac{7!}{2\cdot2\cdot2} = 630`.
L2: rows for 2, 3, 4 glued: 180 (`6!/(2·2)`), 60 (`5!/2`), 24 (`4!`).
L3: `2520 − 4 × 630 + 6 × 180` ; L4: `− 4 × 60 + 24` and `= 864`.
Point out (small note, no narration needed) that 4 × 630 = 2520 again, the same "every word" pattern.
L5: `\dfrac{864}{2520} = \dfrac{12}{35}` with a check; chime at end of line. L6: a pill "only groups matter → letters:
no flips, smaller numbers".

### traps (chapter "Common traps"), 6 lines (hold 0.5)
A horizontal "running total" track (like a number line 0..1 at y = 600, x 300–1700) plus a row of the step values on top.
L1: show the five step values `1, 1, \dfrac37, \dfrac{2}{21}, \dfrac{1}{105}` with signs + − + − + in color.
L2: a marker starts at 1 then jumps to 0; red trap card "Stop after singles: 0 — impossible, good seatings exist"
(show one good seating mini-row as proof).
L3: marker jumps up to 3/7 (≈ 0.43); red trap card "Stop after pairs → 3/7 (choice C)"; under it a mini seating with three
couples glued and a green check that is WRONG (red strike) = "still counted as good".
L4: marker down to 1/3; trap card "Skip the last step → 1/3 (choice A)"; tally for an all-four seating: −4 +6 −4 = −1
("knocked out once too often").
Then (no line of its own) the marker settles on 12/35 between 1/3 and 3/7 — only show 12/35 here, it was already revealed.
L5: shade the region above 3/7 on the track in red: "too big".
L6: chips 16/35 (≈ 0.46) and 1/2 drop onto the red region and get red crosses; "1/2" gets a small coin icon ("coin-flip
guess"). Trap-card values must match: 1 − 1 = 0; 1 − 1 + 3/7 = 3/7; 3/7 − 2/21 = 9/21 − 2/21 = 7/21 = 1/3;
1/3 + 1/105 = 35/105 + 1/105 = 36/105 = 12/35.

### variant (chapter "Your turn"), 2 lines
Card: "Three couples (A, B, C) sit in a row of 6 chairs in random order. P(no couple side by side)?" with 6 chairs (centers
x = 510 + 180*i, i = 0..5, y = 520). No choices, no answer.

### try2 (pause), hold 5
PauseCard + `<Countdown seconds={5}>`, the variant card visible.

### variant-answer, 4 lines (hold 1.2)
L1: tiles A A B B C C, `\dfrac{6!}{8} = 90` words. L2: glue one couple: `\dfrac{5!}{4} = 30`, `× 3 = 90` — highlight that it
equals the 90 total ("the whole set again", same pattern as the 40,320). L3: two glued `\dfrac{4!}{2} = 12`, `× 3 = 36`;
all three glued `3! = 6`. L4: `90 − 90 + 36 − 6 = 30`, `\dfrac{30}{90} = \dfrac13`; chime at end of line.

### recap (chapter "Recap"), 3 lines (hold 2)
L1: key-idea card: a glued capsule icon + "Keep them apart? Glue them together, count the bad seatings." L2: the sign
pattern row "− singles  + pairs  − triples  + …  to the end" in red/green. L3: `<SignOff start={at(scene, 2, 0.1)}
text="Keep that pencil moving!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 10 Practice". Hook at 96 px: "Think It's **3/7**?" with 3/7 in red `#ef4343`. Figure: the row of 8 chairs,
big (people r = 60), seated in couple colors with a seating that has NO couple adjacent (A B C A D B D C), and a thin
couple-colored arc above each couple's two seats so "couples" reads at a glance. Never 12/35, no choice row, no captions.
