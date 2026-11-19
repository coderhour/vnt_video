# Builder brief: 2026-11-18-hexagon-diagonal-regions

Question `amc_practice_amc8_counting_template:c1-569` (no bank figure). Answer **D = 25**. Variant answer **50**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 51 lines.

Choices (letters fixed): A 16, B 21, C 24, D 25, E 31.

## Global rules for this video
- Never show 25 (or a running total reaching it) before `sol1-short` L5. Never show 50, 14, 35 (heptagon numbers) before
  `variant-answer`. No live region counter: show "+1 / +2 / +3" chips per diagonal and only the totals the voice says
  (7, 13, 25). A running counter would flash 21 (choice B) and 17 on the way, which the voice never says.
- Every number on a line is listed below. Show those, and nothing numeric beyond them.
- Hexagon = the main figure, left stage (x 240–880). Right panel (x ≈ 1000–1860) for equation rows / tally / cards.
  Stage above y ≈ 860. Corner labels A–F at ≥ 48 px, placed just outside each corner (radially out from (560, 450)).
- Colors: sides `#333333` 6 px. Long diagonals (AD, BE, CF) primary `#0cc281`; short diagonals purple `#7b61ff`;
  the diagonal being drawn right now thicker (8 px) with its crossing dots in dark `#333333` (r ≈ 9).
  New regions: flash a soft tint (primary at 25 %) for ~0.6 s, then fade to none, so the figure never becomes a tangle of tints.
  Traps use red `#ef4343` borders + ✗; correct = success `#21c45d`.
- Draw diagonals with a self-drawing stroke (grid.tsx polygons / a path dash-offset), one at a time, on the words.

## Figure coordinates (screen px, y down; checked in verify.py)
Regular hexagon (intro start only): A(560,120) B(846,285) C(846,615) D(560,780) E(274,615) F(274,285).
Its three long diagonals meet at the centre (560,450).

**Solution figure** (= regular with A nudged right/down; every in-between tween frame is a valid convex hexagon with 25
regions, so a straight tween is fine): **A(700,150)** B(846,285) C(846,615) D(560,780) E(274,615) F(274,285).
Middle triangle of AD, BE, CF: corners (644,401), (625,488), (560,450). Every crossing is ≥ 49 px from every other diagonal
and ≥ 52 px from every other crossing, so all 15 dots read separately.

Heptagon (variant): (560,130) (820,264) (875,507) (697,739) (418,737) (251,533) (313,247), corners unlabeled or 1–7 not
needed; no labels. All 14 diagonals, 35 crossing points (≥ 26 px apart), 50 regions. Same centre so it can replace the hexagon.

## intro — chapter "The question" (1 line, 15 words)
- Frame 0: regular hexagon with all 9 diagonals drawn, the 3 long ones meeting at the centre (small ring at (560,450)).
- L0 on "Nudge one corner": corner A slides from (560,120) to (700,150) (≈ 1 s, eased); the centre point opens up into the
  small middle triangle, which gets a primary tint + soft pulse on "one extra region". Chip near it: "+1 region".
  No totals.

## question (4 lines) — full question by ~8 s
- L0: question card (right panel) appears with the full prompt text: "A convex hexagon has all 9 of its diagonals drawn,
  and no three diagonals meet at one point. Into how many regions do the diagonals divide the inside of the hexagon?"
  Number on screen: 9. Figure stays (solution figure, all 9 diagonals).
- L1: Mark-sweep "no three diagonals meet at one point".
- L2: Mark-sweep "how many regions … inside".
- L3: Choices row A–E: 16, 21, 24, 25, 31. Poster/fallback frame: about 1 s into L3.

## asked (3 lines)
- L0 "Hi, I'm Vantee.": nothing new; keep the question card.
- L1: on the figure, highlight diagonal AC with a tag "diagonal: corners not next to each other"; flash side AB grey with
  "side, not a diagonal". Tag "convex: no corner dents in" (a tiny dented-hexagon icon struck out is nice but optional).
- L2: one crossing dot (AD ∩ BE at ≈ (644,401)) pulses with "2 diagonals"; goal tag "Count the regions inside: ?".

## try1 (pause, hold 5): PauseCard, countdown 5, question card + choices visible.

## sol1-long — chapter "Solution 1: one diagonal at a time" (10 lines)
Start with the solution hexagon, NO diagonals. Right panel: a tally column, one row per diagonal: name, crossings, "+n".
- L0: all diagonals fade out; empty hexagon.
- L1: the inside tints once: chip "1 region". Tally row 0: "start: 1".
- L2: draw AD (primary). The two halves flash. Tally row "AD · 0 crossings · +1". Numbers: 1.
- L3: draw BE; its crossing with AD (≈ (644,401)) dots in. Show BE as **2 pieces** (the two halves of BE briefly in two shades).
  Tally "BE · 1 crossing". Numbers: 1 (crossing), 2 (pieces).
- L4: the two new regions flash. Tally "+2". Numbers: 2.
- L5: rule card (top of right panel, stays through sol1-short): "new diagonal adds **1 + (its crossings)**".
- L6: draw CF; two crossing dots (with AD at (625,488), with BE at (560,450)); 3 pieces; 3 regions flash.
  Tally "CF · 2 crossings · +3". Numbers: 2, 3.
- L7: zoom-pulse / ring on the middle triangle (644,401)-(625,488)-(560,450).
- L8: inset (small, right panel or corner): the regular hexagon's three long diagonals meeting in one point, triangle gone,
  label "regular: 1 region fewer". No totals.
- L9: tally sum row: `1 + 1 + 2 + 3 = 7`. Numbers: 1, 1, 2, 3, 7.

## sol1-short (6 lines)
Keep the tally style (new rows below, or compact the first block into "7 so far").
- L0: draw AC, CE, EA in purple (one after another), they form a triangle. Tag "skip one corner".
- L1: highlight AC's crossing with BE (and briefly CE ∩ AD, EA ∩ CF). Tally rows "AC · 1 · +2", "CE · 1 · +2", "EA · 1 · +2".
  Numbers: 1 (one diagonal / one crossing), 2.
- L2: `7 + 2 + 2 + 2 = 13`.
- L3: draw BD, DF, FB (purple). Each one's 3 crossing dots pop as it's drawn (BD crosses AC, CE, CF; DF crosses EA, EB, EC;
  FB crosses AC, AD, AE). Numbers: 3.
- L4: tally rows "BD · 3 · +4", "DF · 3 · +4", "FB · 3 · +4" and `4 + 4 + 4 = 12`. Numbers: 3, 4, 12.
- L5: `13 + 12 = 25`; answer badge **D · 25** + chime at the END of the line. Strong motion beat. Full figure, all 15 dots.

## sol2 — chapter "Solution 2: the counting shortcut" (10 lines)
Figure: the full drawing, faded slightly. Right panel: equation rows.
- L0: from the tally, the "+1" parts glow (one per diagonal) and the crossing parts glow (one per crossing).
- L1: big row: `\text{regions} = 1 + \text{diagonals} + \text{crossings}`.
- L2: at corner A, its 3 diagonals (AC, AD, AE) light up; row `6 \times 3 = 18`. Numbers: 3, 6, 18.
- L3: AD lit from both ends (A and D both "claim" it); row `18 \div 2 = 9` (or `\dfrac{18}{2} = 9`). Numbers: 18, 2, 9.
- L4: two diagonals sharing corner A (AC, AD) meet only at A; then a crossing (e.g. BD ∩ AC) with its 4 corners A, B, C, D ringed.
  Number: 4.
- L5: those 4 corners' quadrilateral ABCD drawn (light fill) with its two diagonals AC, BD and their one crossing dot.
  Text "4 corners → exactly 1 crossing". Numbers: 4, 1.
- L6: the 6 corners as 6 chips; choose 2 to grey out (E, F) → the other 4 (A, B, C, D) light. "group of 4 = leave 2 out".
  Numbers: 4, 2.
- L7: row `6 \times 5 = 30`, then `30 \div 2 = 15` "crossings". Numbers: 6, 5, 30, 15. (Optional: all 15 dots pulse once.)
- L8: row `1 + 9 + 15 = 25` (✓ green). Numbers: 1, 9, 15, 25.
- L9: tag "too many diagonals to draw? use the shortcut".

## traps — chapter "Common traps" (5 lines). One red-bordered card per wrong choice, with its sum:
- L0: A 16: `1 + 15 = 16`, note "no +1 per diagonal". Numbers: 16, 1, 15.
- L1: B 21: `6 + 15 = 21`, small hexagon icon with its 6 corners + 15 dots highlighted, "points ≠ regions". Numbers: 21, 6, 15.
- L2: C 24: `9 + 15 = 24`, note "forgot the starting 1". Numbers: 24, 9, 15.
- L3: same C card adds a small regular-hexagon icon (three long diagonals through one centre point, no middle triangle)
  with "regular hexagon → 24" and "but: no three at one point" (the rule from the question). Number: 24.
- L4: E 31: `25 + 6 = 31`, the 6 sides glow red, "sides don't cut the inside". Numbers: 31, 6 (25 is fine here: after the reveal).

## variant — chapter "Your turn: seven corners" (2 lines)
- L0: heptagon (coords above) with its 14 diagonals drawn (thin, one color; do NOT show the number 14 or count dots).
  Prompt card: "A convex heptagon (7 corners) has all its diagonals drawn." Number: 7.
- L1: card adds "No three diagonals meet at one point. How many regions inside?". No choices, no other numbers.

## try2 (pause, hold 5): PauseCard, countdown 5, variant card + heptagon visible.

## variant-answer (5 lines)
- L0: one corner's 4 diagonals light; row `7 \times 4 = 28`, `28 \div 2 = 14` "diagonals". Numbers: 4, 7, 28, 2, 14.
- L1: 7 corner chips, 3 greyed out ("leave out"); row `7 \times 6 \times 5 = 210`. Numbers: 3, 7, 6, 5, 210.
- L2: the same 3 greyed chips shown in a few orders (e.g. 3 small rows of them), row `3 \times 2 \times 1 = 6` "orders".
  Numbers: 3, 6, 3, 2, 1.
- L3: row `210 \div 6 = 35` "crossings". Numbers: 210, 6, 35.
- L4: row `1 + 14 + 35 = 50`; answer badge **50** + chime at the END of the line.

## recap — chapter "Recap" (3 lines)
- L0: rule card: "new diagonal adds 1 + its crossings" with small "(no three at one point)". Number: 1.
- L1: row `\text{regions} = 1 + \text{diagonals} + \text{crossings}` with the hexagon `1 + 9 + 15` under it as a reminder
  (25 is fine to show here). Number: 1.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Try a pentagon next!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
Chip "AMC 8 Practice". Hook at 96 px: **"How many regions?"** (or two lines "9 diagonals. / How many regions?").
Figure: the solution hexagon big (right ~55 % of the frame), all 9 diagonals bold (long = primary, short = purple), corner labels
optional, the middle triangle lightly tinted. No numbers other than 9, no answer, no choices, no counter.

## meta.json text
- title (69 chars): `AMC 8 Practice: Regions Made by Hexagon Diagonals — Count Every Piece`
- description line 1 + body (then the chapter lines from tts.py):
  ```
  AMC 8 practice problem on counting the regions formed by all the diagonals of a convex hexagon, solved two ways: drawing one diagonal at a time, and a shortcut that counts diagonals and crossings. (Level 5 of 5)
  Nine diagonals criss-cross a hexagon, and no three meet at one point. How many pieces is the inside cut into?
  Counting the pieces one by one is easy to get wrong, so we build a rule instead, and see why a regular hexagon gives a different count.
  Then try the variant with a seven-cornered shape!
  ```
- pinned_comment:
  `A convex hexagon has all 9 of its diagonals drawn, and no three diagonals meet at one point. Into how many regions do the diagonals divide the inside of the hexagon? Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_counting_template:c1-569`, posts `[]`.
