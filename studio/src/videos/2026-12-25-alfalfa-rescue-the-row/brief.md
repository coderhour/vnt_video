# Builder brief: 2026-12-25-alfalfa-rescue-the-row

Question `amc_practice_amc10_counting_template:c1-186` (AMC 10, level 4). Answer **48, choice C** (index 2).
Prompt: How many distinct arrangements of the letters in the word ALFALFA have no two A's next to each other and no two L's next to each other?
Choices: A 30, B 36, C 48, D 60, E 72.
Core trick: line up L L F F first, drop the A tiles into gaps; if the two L tiles touch, one A is forced between them.
Variant: FREEZER (no two E's touch, no two R's touch) → **96**.
`verify.py` brute-forces every count and checks every word drawn below. 54 narration lines. Line numbers start at 0 within each scene.
Hook pattern: **surprise** (a rule-breaking row that you must keep). Sign-off: `<SignOff text="See you at the next one!" />`.

Near relatives, not duplicates: `2026-11-17-letters-no-repeat` (AMC 8, AAABBBC: put the single C back last), `2026-11-18-address-letters` (inclusion-exclusion
on two pairs), `2026-12-14-notebook-os-apart` (gaps, but only one letter to keep apart). Here gaps + a forced split is new.

Voice: ALFALFA and FREEZER are spoken as words; "L F L F", "L L F F" and "R, R, F and Z" letter by letter. "A tiles" is the letter A.

## Packaging
1. **"Arrange ALFALFA: No A's or L's Touching" + "Toss This Row?"** (chosen)
2. "ALFALFA Shuffled: It's Not 60!" + "Watch the L's"
3. "Shuffle ALFALFA, Keep Matching Letters Apart" + "One A Saves It"
4. "3 A's, 2 L's, 2 F's: How Many Orders?" + "Who Can Touch?"
5. "The ALFALFA Letter Puzzle" + "Think It's 30?"

Pair 1 beats pair 2: it carries the search words (arrange, letters, touching), and the thumb asks something the picture lets you argue about.
Full title: "Arrange ALFALFA: No A's or L's Touching | AMC 10 Counting" (57 chars).

**Thumb** (`ThumbFrame`): chip "AMC 10 Practice", red hook "Toss This Row?" at 96 px. Figure: four big tiles L L F F (about 170 px), red bracket under the two L tiles, one green
A tile hovering above and to the side of the row, NOT over the L-L gap (that is the trick). No numbers, no 48.

## Shared visuals
- **Tiles:** rounded, 120 px, letter ≥ 80 px. A = green `#0cc281`, L = violet `#7b61ff`, F = amber with a dark letter. Same letter = identical tile (no subscripts).
- **Open row** (4 letters, 5 gaps), slot centres 140 px apart: gaps 1–5 at x = 400, 680, 960, 1240, 1520; letters 1–4 at x = 540, 820, 1100, 1380. y ≈ 430.
  An A dropped in a gap fits exactly between its neighbours. An empty gap is a dashed 120 px slot; a chosen-empty gap is a grey slot with a small ✗.
  Two letters with only an empty gap between them DO touch: when a finished word is shown, close the empty gaps so the 7 tiles stand side by side
  (centres 960 + 140·(i − 4), i = 1…7).
- **Glued row** (LL block, F, F): block 260 px wide, centre 680, with one shared outline; F at 1030 and 1310; gaps 1–4 at 470, 890, 1170, 1450.
- **Six-row board:** two columns with headings. Left "L tiles apart": LFLF, LFFL, FLFL. Right "L tiles touch": LLFF, FLLF, FFLL (red bracket under each LL).
  Keep it as a small side panel in sol1-gaps, sol1-rescue and sol1-total, with "× 10" / "× 6" added when earned.
- "Pick the empty gaps" list: 10 mini rows of five slots with two ✗ (all pairs of gaps 1–5); in the rescue, 6 mini rows with gap 2 locked green.

## Global rules
- 48 only as an unmarked choice before sol1-total line 2; there C turns green, chime at the END of the line.
- Never show an A between the two L tiles before sol1-rescue line 1. In the intro the A tiles stay to the side.
- No "5 gaps" before sol1-gaps line 1; no "6 rows" before sol1-rows line 2; no "4 rest gaps" before sol1-rescue line 2.
- 96 only at variant-answer line 5. Nothing in variant or try2 hints at 12 rows or 10 ways.
- Every resting arrangement uses exactly A×3, L×2, F×2 (variant: E×3, R×2, F, Z).
- Maths ≥ 48 px, stage above y ≈ 860. Every spoken number is on screen at that moment.

## Scenes
1. **intro** (≤ 8 s). Frame 0: tiles L L F F large, three A tiles parked in a corner, small label "from ALFALFA". L0: red bracket under LL, chip "touching ✗". L1: the row slides
   toward a bin, stops, slides back; chip "Wait!".
2. **question**. Full question card (original prompt wording) + ALFALFA tiles + choices from L0. L0: highlight "distinct arrangements" and ALFALFA. L1: highlight the two "no two …" phrases,
   A then L. L2: choices A–E pulse in order.
3. **asked**. L0 name line. L1: tiles sort into piles A×3, L×2, F×2; the two F tiles swap, the word doesn't change. L2: "AA ✗", "LL ✗", "FF ✓" in turn. L3: ALFALFA with green ticks
   between neighbours, then "How many good arrangements?".
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-rows**. L0: ALFALFA; the A tiles lift off to the side, L F L F stays. L1: four blank spots, L goes to one, then another; `4 × 3 = 12`. L2: the two L tiles trade places, same row;
   `12 ÷ 2 = 6`; F tiles fill the blanks. L3: six-row board, left column on "apart", right column on "touch".
6. **sol1-gaps**. Open row L F L F. L0: letters spread, no slots yet. L1: gaps between light (3), then the two ends (+2): `3 + 2 = 5`. L2: A tiles drop into gaps 1, 3, 5 (reads ALFALFA).
   L3: A tiles stay, gaps 2 and 4 get the ✗, "3 full, 2 empty". L4: `5 × 4 = 20`, swap the two ✗ marks, `20 ÷ 2 = 10`, with the 10 mini rows. L5: board left column, `3 × 10 = 30`.
7. **sol1-rescue**. L0: open row L L F F, red bracket under LL. L1: an A slides into gap 2 (x = 680), bracket turns green: **the one strong motion beat**. L2: gap 2 gets a lock; gaps
   1, 3, 4, 5 light up, counter "4 left". L3: `4 × 3 = 12`, `12 ÷ 2 = 6`, 6 mini rows; example with A in gaps 1 and 4 reads ALALFAF. L4: board right column, `3 × 6 = 18`.
8. **sol1-total** (hold 1.5). L0: word AFLALFA; its A tiles lift out. L1: left with F L L F and gaps 1, 3, 5 marked; chip "one row + one set of gaps = counted once". L2: `30 + 18 = 48`, C green, chime.
9. **sol2-loose**. L0: rule cards: "AA ✗" stays, "LL ✗" is greyed out with "later". L1: six-row board, all six `× 10`, `6 × 10 = 60`. L2: ALLFAFA from L L F F (A in gaps 1, 4, 5) with a red
   bracket on LL; "60 = good + bad".
10. **sol2-glue**. L0: the two L tiles snap into one block, F, F. L1: block hops to 1st, 2nd, 3rd place, three rows stay listed: `3 rows`. L2: glued row with four gaps lit; an A bounces off the
    middle of the block. L3: the single ✗ steps through gaps 1, 2, 3, 4 (✗ on gap 1 reads LLAFAFA), "4 ways". L4: `3 × 4 = 12 bad`.
11. **sol2-total**. L0: `60 − 12 = 48`, green check, soft chime. L1: tip card "Few bad ones? Take them away."
12. **traps**, one red card at a time, working shown:
    L0 A 30: `3 × 10 = 30`, right column of the board in the bin, then an A splits LL. L1 D 60: `6 × 10 = 60`, ALLFAFA with red LL. L2 B 36: `6 × 6 = 36`, left column corrected from "× 6" to "× 10".
    L3 E 72: `60 + 12 = 72`, then + turns into −, "take them away". Don't show a new total.
13. **variant**. L0: FREEZER in tiles, then piles E×3, R×2, F×1, Z×1 (E = green, R = violet, F = amber, Z = grey). L1: the question as full text.
14. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant question visible.
15. **variant-answer** (hold 1.5). L0: E tiles set aside, R R F Z in a row. L1: `4 × 3 × 2 × 1 = 24`, `24 ÷ 2 = 12`. L2: RR block, F, Z: `3 × 2 × 1 = 6 touch`, `12 − 6 = 6 apart`.
    L3: open row R F R Z with E in gaps 1, 3, 5 (ERFERZE), `6 × 10 = 60`. L4: open row R R F Z, E locked in gap 2, others in gaps 1 and 4 (ERERFEZ), "6 ways".
    L5: `6 × 6 = 36`, `60 + 36 = 96`, badge, chime. Small optional check: `120 − 24 = 96`.
16. **recap**. L0: L F L F, A tiles drop one per gap. L1: L L F F, an A drops in to split the pair. L2: SignOff `start={at(scene, 2, 0.1)}`.
