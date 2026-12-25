# Builder brief: 2026-12-25-aabbbcc-stay-apart

Question: `amc_practice_amc10_counting_template:c5-001` (AMC 10, level 4, no figure in the bank). Answer **38, choice B** (index 1).
Prompt: In how many ways can the letters \(A, A, B, B, B, C, C\) be arranged in a row so that no two equal letters are next to each other?
Choices: A 30, B 38, C 42, D 60, E 210.
Core trick: line up A A C C first, then drop the three Bs into gaps; every touching pair forces one B. (2×10 + 2×6 + 2×3)
Second way: 60 − 12 − 12 + 2 (glue the touching pairs, add back the double-counted rows).
Variant: one more B (A A B B B B C C) → **24** (track the one empty gap: 2×5 + 2×4 + 2×3).
`verify.py` brute-forces every count and every finished row drawn below. 54 narration lines; L0 = first line of a scene, as in `at(scene, i)`.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. In meta.json replace the line `CHAPTERS` with the chapter lines from tts.py.
Hook pattern: **surprise** (as assigned): 172 of the 210 rows have a touching match. No number in the intro; 210 pays off in `traps` L1.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
`narration.json` has `caption_digits` and a `captions` map keyed by exact line text: if TTS forces a reword, change its key too.
Voice: "A C A C" is read letter by letter; "A tiles" is the letter A.

Nearest relatives, checked:
- `2026-12-25-alfalfa-rescue-the-row`: same gap method and the same 3-2-2 letter counts, but its two F tiles may touch (answer 48). Here all three letters
  are restricted, so there are three kinds of rows, a doubly forced row, and an add-back step in solution 2. Closest sibling: keep the pictures different (three-lane board below).
- `2026-11-17-letters-no-repeat` (AAABBBC, single C put back last), `2026-12-25-only-one-twin-pair` (AABBCC, exactly one touching pair).

## Packaging
1. **"AABBBCC, No Matches Touching: How Many? | AMC 10 Counting" + "Keep Them Apart"** (chosen)
2. "Can 7 Letters Avoid Every Match? | AMC 10 Counting" + "Shuffle or Sort?"
3. "2 A's, 3 B's, 2 C's: How Many Rows? | AMC 10 Counting" + "No Twins Touching"
4. "30, 38 or 42? The Seven-Letter Row | AMC 10 Counting" + "Keep Them Apart"
5. "The Touching Letters Trap | AMC 10 Arrangements" + "How Many Rows?"
Pair 1 beats pair 3: it states the rule as well as the letters, so the title alone is the whole puzzle.

**Thumb** (`ThumbFrame`): chip "AMC 10 Practice", hook lines "Keep", "Them", "Apart" (last word red) at 96 px. Figure: seven tiles in the jumbled order A A C B B C B, as two rows
(A A C B / B C B) of ~130 px tiles, slightly fanned, no brackets, ticks, gaps or numbers.

## Shared visuals
- **Tiles**: rounded, 120 px, letter ≥ 80 px. A = green `#0cc281`, B = violet `#7b61ff`, C = amber with a dark letter. Equal letters are identical tiles (no subscripts).
- **Open row** (4 letters, 5 gaps), centres 140 px apart, y ≈ 400: gaps 1–5 at x = 400, 680, 960, 1240, 1520; letters 1–4 at x = 540, 820, 1100, 1380.
  Open gap = dashed slot; gap left empty = grey slot with a small ✗; forced gap = a lock.
  Two letters with only an empty gap between them DO touch: when a finished row is shown, close the empty gaps so its 7 tiles stand side by side
  (centres 960 + 140·(i − 4), i = 1…7; for the variant's 8 tiles, 960 + 140·(i − 4.5)).
- **Three-lane board** (the video's spine): lane "0 touching": ACAC, CACA. Lane "1 touching": ACCA, CAAC. Lane "2 touching": AACC, CCAA. Red bracket under each touching pair.
  Full size in sol1-rows L3; afterwards a compact strip at the bottom (y 620–840), earning "10 each", "6 each", "3 each" when spoken.
- Forced gaps: ACCA and CAAC gap 3; AACC and CCAA gaps 2 and 4.
- Glued block: 260 px wide with one shared outline. Three pieces (block, C, C): block centre 680, letters 1030 and 1310, gaps 1–4 at 470, 890, 1170, 1450.
  Two blocks: centres 710 and 1210, gaps 1–3 at 500, 960, 1420.

## Global rules
- 38 is only an unmarked choice before `sol1-total` L2; there B turns green, chime at the END of the line.
- Never show a B between two matching letters before `sol1-one` L0. In the intro and `sol1-rows` the B tiles stay to the side of the other letters.
- No "6 rows" before `sol1-rows` L2, no "5 gaps" before `sol1-none` L1, no "10 each" / "6 each" / "3 each" before its own line.
- Never show 24 before `variant-answer` L5, and no 5, 4, 3 per lane in `variant` or `try2`.
- "Pair" means two matching letters from A A C C that touch. Bs never touch, because each has its own gap.
- Every resting full row uses exactly A×2, B×3, C×2 (variant B×4).
- Maths ≥ 48 px, stage above y ≈ 860. Every spoken number is on screen at that moment.

## Scenes
1. **intro** (≤ 8 s). Frame 0: seven tiles in the row A A C B B C B, large. L0: the tiles lift and settle back in the same order, then red brackets under A A and B B. L1: brackets fade, tiles spread a little,
   chip "How many rows?".
2. **question**. Full question card (bank wording) + tiles + choices from L0. L0: piles A×2, B×3, C×2 pulse in turn. L1: sweep "no two equal letters are next to each other". L2: choices A–E pulse in order.
3. **asked**. L0 name line, nothing new. L1: two A tiles swap places, chip "same row". L2: B A B C B A C with a green tick between each pair of neighbors (6 ticks).
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-rows**. L0: the B tiles slide to a tray at the side; A A C C stay. L1: four blank spots, A goes to one, then another; `4 × 3 = 12`. L2: the two A tiles trade places, same row;
   `12 ÷ 2 = 6`; C tiles fill the blanks. L3: the six rows fly into the three-lane board, lane by lane.
6. **sol1-none**. Open row A C A C. L0: letters spread, no slots yet. L1: the 3 inside gaps light, then the 2 ends: `3 + 2 = 5`. L2: B tiles drop into gaps 1, 2, 3 (closes to BABCBAC); gaps 4, 5 get ✗;
   "3 full, 2 empty". L3: `5 × 4 = 20`, swap the two ✗ marks, `20 ÷ 2 = 10`, ten mini rows of five slots (all pairs of ✗). Lane 0 earns "10 each".
7. **sol1-one**. Open row A C C A. L0: red bracket under C C, then one B slides into gap 3 (x = 960) and the bracket turns green: **the strong motion beat**. L1: gap 3 locks; gaps 1, 2, 4, 5 light, "4 left".
   L2: `4 × 3 = 12`, `12 ÷ 2 = 6`, six mini rows with gap 3 locked; example Bs in gaps 1, 3, 4 = BACBCBA. Lane 1 earns "6 each".
8. **sol1-two**. Open row A A C C. L0: two red brackets, a B drops into gap 2, then one into gap 4, both lock. L1: gaps 1, 3, 5 light; the free B steps through them, one at a time, "3 ways" (gap 1 gives BABACBC).
   Lane 2 earns "3 each".
9. **sol1-total** (hold 1.5). L0: on the board `2 × 10 = 20`, `2 × 6 = 12`, `2 × 3 = 6`, each on its words. L1: BACBCBA; its B tiles lift out, leaving A C C A; chip "counted once". L2: `20 + 12 + 6 = 38`, B green, chime.
10. **sol2-loose**. L0: rule cards "BB ✗" lit, "AA" and "CC" greyed with "later". L1: the six rows without lanes, `6 × 10 = 60`. L2: BAACBCB (Bs in gaps 1, 4, 5 of A A C C) with a red bracket on A A;
    then BABCCAB (gaps 1, 2, 5 of A C C A) with a red bracket on C C.
11. **sol2-glue**. L0: the two A tiles snap into one block; pieces [AA], C, C. L1: the block hops 1st, 2nd, 3rd, three rows stay listed, "3 rows"; then four gaps light, "4 gaps".
    L2: three Bs in, the single ✗ steps through gaps 1–4, "4 ways"; `3 × 4 = 12`. L3: same picture recoloured with [CC], A, A; `3 × 4 = 12`.
12. **sol2-both**. Two overlapping circles "A tiles touch 12" and "C tiles touch 12", no number in the overlap yet. L0: the overlap flashes twice, "taken away twice". L1: [AA][CC] and [CC][AA], "2 ways", three gaps light, "3 gaps".
    L2: Bs fill all three: BAABCCB, then BCCBAAB; `2 × 1 = 2`; the overlap shows 2.
13. **sol2-total**. L0: `60 − 12 − 12 + 2 = 38`, term by term, the 38 only after the pause; soft chime. L1: tip card "Few pieces after gluing? Count the bad rows."
14. **traps**, one red card at a time, working shown:
    L0 D 60: `6 × 10 = 60`, BAACBCB with A A bracketed. L1 E 210: "all rows, no rule", AACBBCB with A A and B B bracketed (caption chip "210 = every row").
    L2 A 30: ACAC, CACA, ACCA with "× 10" each, `3 × 10 = 30`. L3: CAAC, AACC, CCAA lie in a bin; then on ACCA a B locks into the C C gap.
    L4 C 42: open row A A C C, gaps 2 and 4 already hold Bs, a free B bounces off both; `2 × 10 + 2 × 6 + 2 × 5 = 42`, the 5 struck and marked "3".
15. **variant**. L0: the seven tiles, a fourth B drops in; piles A×2, B×4, C×2. L1: question as full text.
16. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant question visible.
17. **variant-answer** (hold 1.5). L0: three-lane board, open row with five gaps. L1: four Bs fill four gaps, one ✗ left, "4 full, 1 empty". L2: open row A C A C, the ✗ steps through all five gaps (✗ on gap 4 = BABCBACB); `2 × 5 = 10`.
    L3: A C C A, gap 3 locked, ✗ steps through 1, 2, 4, 5 (✗ on 4 = BABCBCAB); `2 × 4 = 8`. L4: A A C C, gaps 2 and 4 locked, ✗ steps through 1, 3, 5 (✗ on 5 = BABABCBC); `2 × 3 = 6`. L5: `10 + 8 + 6 = 24`, badge, chime.
18. **recap**. L0: A C A C, B tiles drop one per gap. L1: A A C C, brackets under both pairs, a B locks into each. L2: SignOff.
