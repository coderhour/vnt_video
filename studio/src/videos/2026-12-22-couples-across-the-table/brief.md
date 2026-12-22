# Builder brief: 2026-12-22-couples-across-the-table

Question `amc_practice_amc10_mock_test_template:c2-111` (AMC 10, level 5): five married couples sit at a round table with 10
equally spaced chairs. Men and women alternate, and everyone sits next to their partner or directly across from them.
Rotations count as the same seating. How many seatings? Choices A 156, B 192, C 288, D 312, E 4992. Answer **312 (D)**.
`verify.py` brute-forces all 28 800 alternating seatings (3120 good, 312 up to rotation) and asserts every number below
(splits by across pairs 2/5/0/5/0/1 = 13; Mrs. Adams at chair 2 / 10 / 6 → 4 / 4 / 5; traps; variant 12).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: which is bigger / guess first ("Two couples across the table, or three: which gives more seatings?";
answer: three, because exactly two across is impossible; revealed at `sol1-parity` line 6).
Sign-off: "Now go try the variant again without me!" (`<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`).
Title: "5 Couples, 10 Chairs: Next to or Across? | AMC 10 Counting" (58 chars). Thumb hook: **"Think It's 288?"** (288 in red).
Pairs considered: "5 Couples, 10 Chairs: Next to or Across?" / "Think It's 288?" (chosen); "Next to or Across Your Partner?" /
"How Many Seatings?"; "Partner Next to You or Across?" / "Count the Couples"; "Round Table, 5 Couples, One Rule" / "Next or Across?";
"5 Couples at a Round Table: Count the Seats" (61, too long) / "Think It's 288?". Chosen beats "Next to or Across Your Partner?" because
the numbers 5 and 10 sell the puzzle and carry the search words (couples, chairs), while the thumb holds the trap without repeating a title word.
60 narration lines; `caption_digits: true` + a `captions` map for the math lines are already in narration.json.
Duplicate check: other couples videos (`2026-12-01-couples-ten-chairs` = nobody next to partner, numbered chairs;
`2026-11-18-couples-alternate-row`; `2026-11-30-five-couples-split`) are different problems; none uses next-to-or-across pair splits.

## Figure conventions (use everywhere)
- **Table**: round table, centre (560, 450), table disc radius 200 (light wood `#f3e9d8`, 4 px `#333` rim).
  **10 chairs** on a circle of radius 300 around the same centre: chair k (1..10) at angle −90° + 36°·(k−1), CLOCKWISE on screen
  (chair 1 at top (560, 150), chair 6 at bottom (560, 750) exactly opposite). Chair = circle r 46 with its number (48 px) inside.
  Chair k opposite chair k+5 (always odd vs even). Keep the whole figure above y ≈ 860 (chair 6 bottom edge = 796).
- **Neighbour pair**: a thick rounded band (capsule, 14 px stroke) hugging the two adjacent chairs, outside the table.
  **Across pair**: a straight 8 px line from chair to chair THROUGH the centre (all across lines meet at the centre: that is true, keep it).
  Colour pairs by kind: neighbour pairs green `#0cc281`, across pairs purple `#7b61ff`. Red `#ef4343` only for a stuck chair / traps.
- **People** (from `sol1-people` on): men on odd chairs as filled circles with "M", women on even chairs with "W"; each couple has
  its own tint (Adams = teal `#14b8a6`, the others amber `#f59e0b`, pink `#ec4899`, blue `#3b82f6`, brown `#a16207`); a couple's tint
  rings both of its chairs. "Mr. Adams" / "Mrs. Adams" labels (≥ 48 px) only in `sol2` and `variant-answer` line 4.
- **Right panel** x ≈ 1000–1860: the case tally table "across pairs: 0 | 1 | 2 | 3 | 4 | 5" with a "splits" row filling in as spoken.
  Mini-tables (radius ~110, chairs r 18, no numbers) for lists of splits (5 ladder splits, 4 neighbour splits).
- Equation rows (Tex, ≥ 48 px, `\dfrac` for fractions) under the tally; longest row must end before x ≈ 1880.

## Global rules
- Never show 312 before `sol1-people` line 5 (green badge, choice D highlights, chime at END of the line).
- Never show 13 (total splits) before `sol1-parity` line 8. Never show the 0 in the "2 across" column before `sol1-parity` line 4.
- The hook answer (three beats two) is not shown before `sol1-parity` line 6.
- Every drawn split must be a REAL split: all 10 chairs used exactly once, only neighbour or across pairs. Never animate a pair
  sliding through in-between invalid states; pairs pop/draw in place.
- Never seat two men side by side except in the trap illustration (`traps` line 4, in red).

## Scenes
**intro** (chapter "The question"): frame 0: the table with 10 empty chairs. Line 0: two side-by-side mini-tables: left one
with 2 purple across lines (chairs 1–6 and 3–8) labelled "2 across", right one with 3 purple across lines (1–6, 2–7, 3–8)
labelled "3 across", a big "vs" between; under each a "? seatings" tag. Line 1: a pulsing "Guess!" chip; no numbers.

**question**: by ~8 s the question card (top right / or overlay): full prompt text; the big table stays left. Line 2: illustrate
one neighbour band (chairs 4–5) and one across line (1–6) as "next to / across" examples, with M/W tokens on those chairs.
Line 3: a circular arrow around the table + "same seating" tag. Lines 4–5: choice row A 156, B 192, C 288, D 312, E 4992,
each fading in as read. Line 6 ("Hi, I'm Vantee."): no new visual.

**asked**: line 0: the two example pairs pulse; text chips "next to" (green band) and "across" (purple line). Line 1: the
table turns one step (36°) with all chairs and a ghost of the start; "10 turns → 1 seating".

**try1**: pause card `<Countdown seconds={5}>`, question card + choices still visible.

**sol1-split** (chapter "Solution 1: Split the Chairs First"): people disappear; empty numbered chairs.
- line 0: "Step 1: split the chairs" header. Line 1: one green band (1–2) and one purple line (1–6) as the two pair kinds.
- line 2: tally table appears with columns 0–5, splits row empty.
- line 3: split A: bands 1–2, 3–4, 5–6, 7–8, 9–10; then split B: 2–3, 4–5, 6–7, 8–9, 10–1 (both shown as mini-tables);
  tally "0 across: 2".
- line 4: purple line 1–6 on the big table; chairs 2–5 (right side) and 7–10 (left side) tinted as two rows; "row of 4" labels.
- line 5: bands 2–3, 4–5 and 7–8, 9–10 fill the rows; then the across line hops (step, no tween) 2–7, 3–8, 4–9, 5–10 with ghosts,
  counter "×5"; tally "1 across: 5".

**sol1-parity**:
- line 0: big table, purple lines 1–6 and 3–8. Line 1: the across lines cut the rim: arcs between their chairs highlighted
  (arc {2}, arc {4, 5}, arc {7}, arc {9, 10}); text "arc chairs pair with neighbours only".
- line 2: rule card "every arc: EVEN number of chairs" (EVEN bold).
- line 3: on the right half (chairs 2–5 between 1 and 6) label "3 free chairs: 2 | 4 5"; chair 2 alone between 1 and 3 turns red
  with a "?" (no partner possible).
- line 4: "3 = odd + even" ✗; tally "2 across: 0" (0 in red).
- line 5: lines 1–6, 2–7, 3–8 + bands 4–5 and 9–10 (facing each other); then the free neighbour pair hops around 5 spots
  (4–5/9–10, 5–6/10–1, … as five mini-tables); tally "3 across: 5".
- line 6: hook callback: the two intro mini-tables again: "3 across: 5 splits" ✓ beats "2 across: 0" (the one strong motion beat).
- line 7: lines 1–6, 2–7, 3–8, 4–9: the last two chairs 5 and 10 glow, then a dashed purple line 5–10 → "that's 5 across";
  tally "4 across: 0".
- line 8: all five purple lines (1–6 … 5–10); tally "5 across: 1"; row "2 + 5 + 5 + 1 = 13" (green 13; the zero columns stay visible in the tally but are not in the spoken row).

**sol1-people**:
- line 0: one split (e.g. 1–6, 2–7, 3–8, 4–5, 9–10): each pair gets "odd + even" chips (1 & 6, 4 & 5…).
- line 1: men tokens drop on all odd chairs, women on even; then a flip to men on even: "× 2"; the alternating M W M W ring glows.
- line 2: five couple tints dealt onto the five pairs; "5! = 120".
- line 3: row "13 × 2 × 120 = 3120".
- line 4: a seating turns through 10 positions (stepwise, 36° each) with a ×10 counter; row "3120 ÷ 10".
- line 5: "= 312" green badge, choice D highlights green, chime at END of line.

**sol2** (chapter "Solution 2: Pin One Person"):
- line 0: Mr. Adams (teal M) placed in chair 1 with a pin icon. Line 1: all odd chairs get grey "M" outlines; "no turning" lock icon.
- line 2: three arrows from chair 1 to chairs 2, 10 and 6; Mrs. Adams ghost on each.
- line 3: Mrs. Adams in chair 6 (purple line 1–6); chairs 2–5 and 7–10 slide out (or are redrawn) as a 2 × 4 ladder:
  top row 2 3 4 5, bottom row 7 8 9 10, rungs 2–7, 3–8, 4–9, 5–10 (chair 7 sits under 2, i.e. across partners line up).
- line 4: the five ladder splits as five small ladders: (rungs 2–7, 3–8, 4–9, 5–10); (2–3, 7–8, 4–9, 5–10); (2–7, 3–4, 8–9, 5–10);
  (2–7, 3–8, 4–5, 9–10); (2–3, 7–8, 4–5, 9–10) → "5".
- line 5: Mrs. Adams in chair 2 (green band 1–2); four mini-tables: [3–4, 5–6, 7–8, 9–10]; [3–4, 5–10, 6–7, 8–9];
  [3–8, 4–5, 6–7, 9–10]; [3–8, 4–9, 5–10, 6–7] → "4".
- line 6: mirror flip for chair 10 → "4"; row "5 + 4 + 4 = 13".
- line 7: the other four couple tints dealt; "4! = 24". Line 8: "13 × 24 = 312" green badge (chime at END).
- line 9: "pin one person" tip card.

**traps** (chapter "Common traps"): trap cards in red, one per line:
- line 0: A 156: "13 × 120 ÷ 10 = 156" (missing × 2), men-on-even ring crossed out.
- line 1: B 192: tally with the "3 across: 5" cell crossed → "2 + 5 + 1 = 8", "8 × 2 × 120 ÷ 10 = 192".
- line 2: C 288: "5 across: 1" cell crossed → "2 + 5 + 5 = 12", "12 × 2 × 120 ÷ 10 = 288".
- line 3: E 4992: "13 × 2⁵ × 120 ÷ 10 = 4992".
- line 4: on the table (split 1–6, 2–7, 3–8, 4–5, 9–10, men on odd chairs) only the 4–5 couple swaps: its man moves from
  chair 5 to chair 4, next to the man on chair 3 → red "M M" flag on chairs 3–4. Then ALL couples swap = men on even chairs
  = the × 2 already counted (green check).
- line 5: "3120" with a red "÷ 10 missing" tag; "not a choice".

**variant** (chapter "Your turn: a variant"): 6 chairs on the same table (radius 300, chair k at −90° + 60°·(k−1), clockwise),
chair k opposite k+3. Line 0: text "3 couples, 6 chairs, alternate, next to or across". Line 1: "rotations count once · how many?".
**try2**: pause card `<Countdown seconds={5}>`.
**variant-answer**:
- line 0: tally "0 across: 2 | 1 across: 3 | 3 across: 1" with mini-tables (bands 1–2, 3–4, 5–6 / 2–3, 4–5, 6–1;
  1–4 + 2–3 + 5–6, then the same with 2–5 and with 3–6; 1–4, 2–5, 3–6).
- line 1: lines 1–4 and 2–5: chair 3 alone (red) and chair 6 alone; "2 across: 0".
- line 2: "6 × 2 × 3! = 72". Line 3: "72 ÷ 6 = 12" green badge (chime at END).
- line 4: Mr. Adams pinned on chair 1, Mrs. Adams on 2, 6 or 4: "2 + 2 + 2 = 6", "6 × 2! = 12".

**recap** (chapter "Recap"): line 0: two step cards "1 · split the chairs" → "2 · seat the people". Line 1: the table with one
across line and its arcs, "even arcs" tag. Line 2: SignOff.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice"; hook "Think It's **288**?" at 96 px (288 red). Figure big on the right: the round table with 10 chairs
showing a real split (purple across lines 1–6, 2–7, 3–8; green bands 4–5 and 9–10) and M/W tokens alternating (men on odd chairs)
in five couple tints. No answer, no choice row, no captions.
