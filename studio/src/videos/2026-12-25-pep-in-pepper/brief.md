# Builder brief: 2026-12-25-pep-in-pepper

Question `amc_practice_amc10_mock_test_template:c1-359` (AMC 10, level 4). Answer **2/5, choice C** (index 2).
Variant: ANA in BANANAS → **2/7**. `verify.py` asserts every number and word list below by brute force. 56 narration lines.
Hook pattern: **trap-first** (choice B, 3/10). Sign-off: `<SignOff text="Go bananas!" />`.
Line numbers start at 0 within each scene (as in `at(scene, i)`).

Bank prompt (question card): "The letters of PEPPER are arranged in a random order, with each different arrangement equally likely. What is the
expected number of times PEP appears as three letters in a row? (For example, PEPEPR counts \(2\).)" Choices A–E: 1/5, 3/10, 2/5, 1/2, 4/5.

Core trick: average count = add up the chance at each of the 4 starting spots.
Near relatives, not duplicates: `2026-11-19-pepper-word-40` (alphabetical list of the same word), `2026-12-24-four-dice-tickets` and
`2026-12-22-colors-in-four-marbles` (averages by adding, but no sliding window or overlaps).

Voice: PEP and PEPPER are spoken as words ("pep", "pepper"). "P E", "P E P E P R" and "A N A" are spoken letter by letter; on screen
write PE, PEPEPR, ANA. If `--check` flags PEP as stressed or spelled out, write "Pep" in the line and keep PEP in `captions`.

## Packaging
Title + thumb-hook pairs considered:
1. **"Shuffle PEPPER, Count Every PEP" + "Think It's 3/10?"** (chosen)
2. "PEP in a Shuffled PEPPER: How Often?" + "One Spot Missing"
3. "PEPEPR Counts Twice!" + "Overlaps Allowed?"
4. "60 Scrambled PEPPERs, One Average" + "Where's PEP?"
5. "Can You Find PEP in Every PEPPER?" + "Think It's 1/2?"

Pair 1 beats pair 2 because it says what to do in four words, and the thumb names a real wrong choice.
Full title: "Shuffle PEPPER, Count Every PEP | AMC 10 Expected Value" (55 chars).

**Thumb** (`ThumbFrame`): chip "AMC 10 Practice", red hook "Think It's 3/10?" (lines "Think It's" / "3/10?"). Figure: the tiles `P E P E P R` in two rows
of three (PEP over EPR), each about 170 px, first row outlined in green, a "?" badge. No 2/5, no 24, no 1/10.

## Shared visuals
- **Tiles:** rounded, 130 px, 16 px gap, letters ≥ 80 px. P = green `#0cc281`, E = violet `#7b61ff`, R = amber with a dark letter.
  Six-letter row: tile i centre x = 960 + 146·(i − 3.5) → 595, 741, 887, 1033, 1179, 1325. Seven-letter row: 960 + 146·(i − 4) → 522 … 1398.
- **Window:** rounded outline around tiles s, s+1, s+2; centre x = the middle tile. Spots 1–4 centre at 741, 887, 1033, 1179.
  Spot 5 would cover tiles 5, 6 and an empty 7th place at x = 1471: dashed red, never green.
- Overlapping windows (PEPEPR): spot 1 bracket ABOVE the tiles, spot 3 bracket BELOW, so the shared middle P (tile 3) sits in both.
- **Mini card:** one word on a white card, letters about 40 px (a texture; anything the voice names is redrawn ≥ 48 px).
- **Sighting grid** (sol1-fill on): 4 rows = starting spots 1–4, 6 mini cards per row, PEP highlighted in every card, row label "spot 1"… ≥ 48 px:
  - spot 1: PEPPER PEPPRE PEPEPR PEPERP PEPRPE PEPREP
  - spot 2: PPEPER PPEPRE EPEPPR EPEPRP RPEPPE RPEPEP
  - spot 3: PEPEPR PRPEPE EPPEPR ERPEPP RPPEPE REPEPP
  - spot 4: PERPEP PREPEP EPRPEP ERPPEP RPEPEP REPPEP
  In each row highlight only that row's PEP. The grid holds 24 sightings on 22 different cards (PEPEPR and RPEPEP are there twice): label it
  "24 sightings", never "24 cards".

## Global rules
- 2/5 as a result only at sol1-answer line 1 (badge + chime at the END of that line). Before that it is only an unmarked choice.
- Nothing about "four spots", windows on blank tiles or 1/10 before sol1-spots (1/10 not before sol2-one line 5).
- 60 not before sol1-cards line 4; 24 not before sol1-fill line 4; 22 only in traps line 5.
- 2/7 only on variant-answer line 4; the variant's "5 spots" only from variant-answer line 0. Nothing on try2 hints at 5.
- Use `\dfrac`, digits ≥ 48 px. Every spoken number is on screen at that moment.
- Shuffles hop tile by tile to a real arrangement; every resting row must have three P, two E and one R.

## Scenes
1. **intro** (2 lines, ≤ 8 s). Frame 0: tiles P E P P E R. Line 0: they shuffle to R P E P P E, and a green outline lands on tiles 2–4 (PEP) on
   "see PEP". Line 1: big "3/10" with a red cross at "wrong".
2. **question** (4 lines). Full question card with choices from line 0. Line 0: highlight "random order" and "equally likely". Line 1: highlight
   "expected number" and "PEP". Line 2: row PEPEPR, counter "2". Line 3: choices A–E pulse in order.
3. **asked** (4 lines). Line 0: name line. Line 1: chip "expected number = average", then a loose fan of about 8 mini cards. Line 2: cards show tallies,
   e.g. EEPPPR 0, PEPPER 1, PRPEPE 1, PEPEPR 2; formula in words "total PEPs ÷ number of cards". Line 3: PEPEPR large, bracket above tiles 1–3 on
   "here", bracket below tiles 3–5 on "again here", tile 3 glows on "middle P".
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-cards** (5 lines). Line 0: "How many cards?". Line 1: tiles tagged P₁ E₁ P₂ P₃ E₂ R, `6·5·4·3·2·1 = 720`. Line 2: the three P tiles trade
   places, tags moving and the word not changing; `3·2·1 = 6`. Line 3: the two E tiles trade; `2·1 = 2`. Line 4: `6 × 2 = 12`, then
   `720 ÷ 12 = 60 cards`; a wall of 60 blank mini cards (10 × 6).
6. **sol1-spots** (2 lines). Six blank tiles numbered 1–6. Line 0: ONE window steps to spots 1, 2, 3, 4 on the words, faint ghost ticks stay under
   the start letters. Line 1: window tries spot 5, hangs off the end, turns red, leaves; counter "4 spots" (`6 − 3 + 1 = 4` as a small side note).
7. **sol1-fill** (5 lines). Line 0: P E P drops into places 1–3; supply row shows P P P E E R with two P and one E used up. Line 1: the leftovers
   P, E, R light up. Line 2: places 4, 5, 6 show 3, 2, 1; `3·2·1 = 6`; grid row 1 appears. Line 3: PEP slides to places 2–4, empties are now 1, 5, 6; row 2.
   Line 4: rows 3 and 4; `4 × 6 = 24 sightings`.
8. **sol1-double** (2 lines). Line 0: in the grid, PEPEPR in row 1 (3rd card) and row 3 (1st card) glow and join by a line. Line 1: large PEPEPR with
   both brackets, "scores 2 = counted 2 times" with a green check.
9. **sol1-answer** (2 lines, hold 1.5). Line 0: "24 sightings" over "60 cards". Line 1: `\dfrac{24}{60} = \dfrac{2}{5}`, side note "÷ 12 top and bottom",
   badge "C  2/5", chime.
10. **sol2-one** (6 lines). Six blank places, window on 1–3. Line 1: a bag with P P P E E R beside it, chip "1 card = 12 tile orders". Line 2: P leaves the bag
    into place 1, `\dfrac{3}{6}` beneath. Line 3: bag now P P E E R; E goes to place 2, `\dfrac{2}{5}`. Line 4: bag P P E R; P to place 3, `\dfrac{2}{4}`.
    Line 5: `\dfrac{3}{6}·\dfrac{2}{5}·\dfrac{2}{4} = \dfrac{12}{120} = \dfrac{1}{10}`.
11. **sol2-add** (5 lines). Line 0: window steps through spots 1–4, tag `\dfrac{1}{10}` left under each. Line 1: `\dfrac{6}{60} = \dfrac{1}{10}` (matches "six cards per spot").
    Line 2: PEPEPR with both brackets, each dropping one token "+1" into a box "total". Line 3: `4 × \dfrac{1}{10} = \dfrac{4}{10} = \dfrac{2}{5}`, green check, soft chime.
    Line 4: tip card "Too many arrangements to count? Go spot by spot."
12. **traps** (6 lines). One red card at a time. Line 0: B, windows at spots 2, 3, 4 with spot 1 missing, `3 × 1/10 = 3/10`, then `6 − 3 + 1 = 4`.
    Line 1: D, `5 × 1/10 = 1/2`, spot-5 window hanging off. Line 2: A, `3/6 × 2/5 = 1/5`, tiles P E and a "?" third place.
    Line 3: E, `4 × 1/5 = 4/5`, chip "counts PE, not PEP". Line 4: chips "how many times (average) ✓" and "at least once ✗".
    Line 5: `20 × 1 + 2 × 2 = 24`; the two cards that score 2 are PEPEPR and RPEPEP; label "20 + 2 = 22 cards show PEP".
13. **variant** (3 lines). Line 0: tiles B A N A N A S (A = yellow, N = violet, B and S = grey). Lines 1–2: full variant card in text.
    Do not outline ANA in the starting word.
14. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant card visible.
15. **variant-answer** (5 lines, hold 1.5). Seven blank tiles. Line 0: window steps through spots 1–5, `7 − 3 + 1 = 5`. Line 1: bag A A A N N B S, `\dfrac{3}{7}`. Line 2: bag
    A A N N B S, `\dfrac{2}{6}`, then bag A A N B S, `\dfrac{2}{5}`. Line 3: `= \dfrac{12}{210} = \dfrac{2}{35}`. Line 4: `5 × \dfrac{2}{35} = \dfrac{10}{35} = \dfrac{2}{7}`, badge, chime.
    (Check with solution 1, optional small note at the end: 5 × 24 = 120 sightings on 420 cards.)
16. **recap** (3 lines). Line 0: window over PEPPER tiles, four `\dfrac{1}{10}` tags joined by "+". Line 1: spot counter 1, 2, 3, 4. Line 2: SignOff
    `start={at(scene, 2, 0.1)}`.
