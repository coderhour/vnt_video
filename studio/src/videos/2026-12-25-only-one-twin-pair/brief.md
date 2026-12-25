# Builder brief: 2026-12-25-only-one-twin-pair

Question `amc_practice_amc10_counting_template:c1-188` (AMC 10, level 4, no figure in the bank). Answer **36, choice C** (index 2).
Prompt: How many distinct arrangements of the letters A, A, B, B, C, C have exactly one pair of identical letters next to each other?
Choices: A 18, B 30, C 36, D 48, E 54.
Core trick: glue the one touching pair into a block, line up the other four letters, and use the block to split any other touching pair (12 per letter, times 3).
Variant: TOMATO, exactly one touching pair → **72**.
`verify.py` brute-forces every count and checks every row drawn below. 56 narration lines (limit 60). Line numbers (L0…) start at 0 within each scene, as in `at(scene, i)`.
Hook pattern: **trap-first** (assigned): 30 = all rows with the A tiles glued, choice B. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. In meta.json replace the line `CHAPTERS` with the chapter lines from tts.py.

Near relatives, not duplicates: `2026-12-25-alfalfa-rescue-the-row` (no touching pair at all; single A tiles in gaps), `2026-11-18-address-letters` (both pairs apart),
`2026-11-30-four-couples-apart` (probability, no pair), `2026-12-25-just-one-touching-pair` (consecutive numbers in a subset). Here exactly one pair must touch, and the glued block does the splitting.

Voice: "A tiles" is the letter A. "B C C B", "O, O, M and A" are read letter by letter; TOMATO is a word. `caption_digits` + `captions` map set the caption text.

## Packaging
1. **"Arrange AABBCC With Just One Pair Touching" + "Which Twins Stick?"** (chosen)
2. "Shuffle AABBCC: Exactly One Pair Touches" + "Glue or Split?"
3. "3 Pairs of Letters, 1 Pair Touching" + "Find the Loner"
4. "AABBCC: 18, 30 or 36 Orders?" + "Count Them All"
5. "The Six-Letter Shuffle Puzzle" + "Only One Pair?"

Pair 1 beats pair 2: the title states the whole puzzle in search words (arrange, pair), and the thumb asks something the picture lets you check, while "Glue or Split?" hints at the method.
Full title: "Arrange AABBCC With Just One Pair Touching | AMC 10 Counting" (60 chars).

**Thumb** (`ThumbFrame`): chip "AMC 10 Practice", hook "Which Twins **Stick?**" (last word red) at 96 px. Figure: six big tiles (about 170 px) in the order A B B C A C, evenly spaced, no brackets,
no glue bar, no gaps marked, no numbers, no choices.

## Shared visuals
- **Tiles:** rounded, 110 px, letter ≥ 72 px. A = green `#0cc281`, B = violet `#7b61ff`, C = amber with a dark letter. Same letter = identical tile (no subscripts).
- **Finished row** (six tiles side by side): centres x = 660, 780, 900, 1020, 1140, 1260 (120 px apart), y ≈ 400. All neighbours equally spaced. A touching pair gets an arc + label above it.
- **Glued block:** two tiles joined with no space and one thick shared outline, 220 px wide. It never bends, opens or lets a tile in.
- **Open row** (four tiles, five gaps for the block): tile centres x = 450, 790, 1130, 1470; gap centres x = 280, 620, 960, 1300, 1640; y ≈ 400. A gap is a dashed 220 px slot.
  Gaps here are only room for the block: two tiles with an empty gap between them DO touch. So before the slots open, and whenever a row is finished, close the empty gaps and stand the tiles side by side.
- **Six-row board** (B/C rows), three columns: "no pair touches" BCBC, CBCB; "one pair touches" BCCB, CBBC; "two pairs touch" BBCC, CCBB. Small side panel in sol1-split, sol1-stuck and sol1-total;
  a column total (10, 2, 0) is added only when it is earned.

## Global rules
- 36 appears only as an unmarked choice before sol1-total L3, where C turns green (chime at the END of the line). The other 36s (pairs glued two at a time, in traps; 36 for T, in variant-answer) are labelled with what they count.
- Never show the block between two matching tiles before sol1-split L1. In the intro the glued A tiles sit at the left end only.
- No "5 gaps" before sol1-apart L1; no board column headings before sol1-apart L0; no "12" for one letter before sol1-total L0 (the 12 in sol1-rows L2 is `4 × 3`, before halving).
- 72 only at variant-answer L5. Nothing in variant or try2 hints at blocks per row.
- Every resting main row has A×2, B×2, C×2 (variant: T×2, O×2, M, A). In the variant recolour: T = green, O = violet, M and A = grey, so its single A isn't read as the old A pair.
- Maths ≥ 48 px, stage above y ≈ 860. Every spoken number is on screen at that moment.

## Scenes
1. **intro** (≤ 8 s). Frame 0: six tiles, the two A tiles glued at the left, B B C C loose. L0: chip "30?" next to the block, then a red "trap" stamp on the chip. L1: tiles stand as AABBCC, arcs over AA, BB and CC light up one by one.
2. **question**. Full question card (original prompt wording) + the six tiles from L0. L1: highlight "exactly one pair" and "next to each other". L2: choices A–E pulse in order.
3. **asked**. L0 name line. L1: the two A tiles swap places in A B B C A C, the row is unchanged. L2: ABBCAC, one arc over BB, "1 pair ✓". L3: AABCCB, arcs over AA and CC, "2 pairs ✗". Leave both rows up, one above the other.
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-rows**. L0: three case cards "only A touches", "only B touches", "only C touches"; the first lights up. L1: the A tiles snap into the block, which parks at top right; B B C C stay. L2: four blank spots, B goes to one, then another; `4 × 3 = 12`.
   L3: the two B tiles trade places, same row; `12 ÷ 2 = 6`; C tiles fill the blanks.
6. **sol1-apart**. L0: six-row board; BCBC and CBCB light up, the rest dim. L1: BCBC as the open row; three inside slots light, then the two ends: `3 + 2 = 5`; the block hops from slot to slot. L2: `2 × 5 = 10`. L3: BCBAAC as a finished row; the block lifts out, leaving BCBC and one marked gap.
7. **sol1-split**. L0: BCCB side by side, red arc over CC. L1: the row opens and the block slides into the middle gap (x = 960), arc turns off, the row closes to BCAACB: **the one strong motion beat**. L2: try another gap, BAACCB, red arc over CC, "✗"; then CBBC with the block in the middle, CBAABC ✓; `1 + 1 = 2`.
8. **sol1-stuck**. L0: BBCC and CCBB with red arcs over both pairs. L1: on BBCC, block between the B tiles: BAABCC, CC arc still red; then between the C tiles: BBCAAC, BB arc still red; `0`.
9. **sol1-total** (hold 1.5). L0: `10 + 2 + 0 = 12` under the board, label "only A touches". L1: the three case cards fill with 12, 12, 12. L2: the cards stay separate boxes; ABBCAC drops into "only B touches" and bounces off the other two. L3: `3 × 12 = 36`, C green, chime.
10. **sol2-glue**. L0: block AA + four loose tiles, chip "good or bad, count all". L1: `5 × 4 × 3 × 2 × 1 = 120`. L2: B tiles swap, `120 ÷ 2 = 60`; C tiles swap, `60 ÷ 2 = 30`, label "A tiles glued: 30". (The 60 is on screen, not spoken.)
11. **sol2-bad**. L0: CAABBC with a red arc over BB; the B tiles glue too. L1: pieces AA, BB, C, C; `4 × 3 × 2 × 1 = 24`, `24 ÷ 2 = 12`, label "A and B glued: 12". L2: colours swap, "A and C glued: 12".
12. **sol2-overlap**. Venn: a big box "A glued: 30" with two overlapping circles "B too: 12" and "C too: 12"; the overlap is unlabelled in L0. L0: subtract each circle; the overlap flashes twice, with AABBCC and BBAACC as example rows in it. L1: three blocks, `3 × 2 × 1 = 6`, 6 goes into the overlap.
    L2: `30 − 12 − 12 + 6 = 12`, green check. L3: `3 × 12 = 36`, soft chime. L4: tip card "Too many rows to list? Glue and take away."
13. **traps**, one red card at a time, working shown:
    L0 B 30: "A tiles glued: 30", example AABBCC with BB and CC arcs red. L1 A 18: `30 − 12 = 18`, "the C tiles were never checked", example BAACCB with a red arc over CC.
    L2: neutral card, not a choice: `30 + 30 + 30 = 90` under AA, BB, CC; then `12 + 12 + 12 = 36` under AA+BB, AA+CC, BB+CC. L3 E 54: `90 − 36 = 54`; CAABBC gets two tally marks, one for AA and one for BB. L4: one mark is crossed out, one is left: `2 − 1 = 1`, should be 0.
    L5 D 48: `54 − 6 = 48`; AABBCC with 3 marks and 3 crossed out: `3 − 3 = 0`, "already gone". Don't show a corrected total.
14. **variant**. L0: TOMATO in tiles, then piles T×2, O×2, M×1, A×1. L1: the question as full text.
15. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant question visible.
16. **variant-answer** (hold 1.5). L0: TT block parks, O O M A in a row. L1: `4 × 3 × 2 × 1 = 24`, `24 ÷ 2 = 12`. L2: OO block, M, A: `3 × 2 × 1 = 6 touch`, `12 − 6 = 6 apart`. L3: open row O M O A, five slots light, example OMTTOA, `6 × 5 = 30`.
    L4: O O M A, the TT block splits the O tiles: OTTOMA, `6 × 1 = 6`. L5: `30 + 6 = 36` for T, 36 for O, `36 + 36 = 72`, badge, chime.
17. **recap**. L0: AA block with BCBC, no other arcs. L1: BCCB, the block slides in to split the pair. L2: SignOff.
