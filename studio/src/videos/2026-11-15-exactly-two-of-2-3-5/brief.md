# Build brief: 2026-11-15-exactly-two-of-2-3-5

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-442` (difficulty 5). Answer **233, choice B**.
Variant answer **90**. `narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning
(reword only for TTS, and list every reworded line). `caption_digits` is on, and `captions` in `narration.json`
overrides some captions ("1 to 1000", "exactly two" kept as a word). Keep them, and if you reword a line, move its override key too.
Line numbers are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.
No figure in the bank: the key visuals are the **Venn diagram**, the **pair rows**, the **block of 30** and the **trap ladder**.

Choices (letters fixed): A 200, B 233, C 266, D 299, E 332.

## Global rules
- Never show 233 (or a sum/readout reaching it) before `sol1-rest` L7. Never show 90 before `variant-answer` L4.
- No live counter that sweeps through 200…332 (they are all choices).
- Numbers/maths ≥ 48 px, KaTeX rows ≥ 56 px; longest row ends before x ≈ 1880.
- Hook payoff: the 166 (multiples of 6) and the final 233 are compared in `sol1-rest` L8, so keep the hook's two lists visible
  in the intro and bring back the same two chips there.

## Colours (one meaning each, whole video)
- circle **2** = blue `C.blue` #3c83f6, circle **3** = violet #7b61ff, circle **5** = amber `C.amber` #f59f0a (outline 6 px, fill 10%).
- **counted regions** (exactly two: the three lenses 6, 10, 15 without the centre) = primary green #0cc281 fill 35%.
- **all three / multiples of 30** (centre) = grey hatch + red ✗ when it is "taken out". Traps red #ef4343, the answer success green #21c45d.
- Variant: circles 3 / 4 / 5 (violet / teal-ish or blue / amber), same layout.

## Figure A: Venn diagram (intro, asked, sol1-six, sol1-rest, traps, Thumb)
Three circles r = 200: **2** at (420, 380), **3** at (660, 380), **5** at (540, 590). Labels 64 px bold in each circle's
outer part: "2" at (300, 300), "3" at (780, 300), "5" at (540, 720). Region labels (52 px, appear when named):
lens 2∩3 → "6" at (540, 300); lens 2∩5 → "10" at (420, 540); lens 3∩5 → "15" at (660, 540); centre → "30" at (540, 455).
Bounds: x 220–860, y 180–790. (Checked: each region label sits inside exactly its own circles.)
Right panel x ≈ 960–1860 for chips and KaTeX rows.
Region semantics: the lens labelled "6" means "multiple of 2 and 3, NOT 5" in the shading; the label "6" names the pair.
When a pair is counted, the WHOLE pair (lens + centre) is outlined first (that is "multiples of 6"), then the centre gets the ✗.

## Figure B: block of 30 (sol2)
Tiles 1–30 in 5 rows × 6 columns, tile 110×80, number 52 px bold, gap 12. Left edge x = 120, top y = 170 (rows at y 170, 262,
354, 446, 538). Counted tiles: green fill, and the border coloured by pair (6-group blue/violet split, 10-group blue/amber, 15-group violet/amber), with a legend on the right ≥ 48 px.
30 itself is grey with a red ✗ (all three). Right panel x ≥ 900 for the tallies and rows.

## Figure C: trap ladder (traps)
A vertical ladder of 5 rungs on the right half (x 1000–1800, rungs y 160, 280, 400, 520, 640), top to bottom:
`332 − 0·33 = 332  (E)`, `−1·33 = 299 (D)`, `−2·33 = 266 (C)`, `−3·33 = 233 (B)`, `−4·33 = 200 (A)`.
Each rung reveals on its line; wrong rungs red border + ✗, the B rung green + ✓ (only revealed at traps L8).
Left half: a single tile "30" with a "times counted" badge (3 → 2 → 1 → 0 → −1), see the scene notes. The −1 is shown as
"counted −1 times?!" in red on the A line.

## Scenes

**intro** (chapter "The question", ≤ 8 s). Frame 0: the full question card is ALREADY on screen across the top
(prompt ≥ 48 px: "How many whole numbers from 1 to 1000 are multiples of exactly two of the numbers 2, 3 and 5?" and the
choice chips A–E under it), Venn (Figure A) small on the left (scale 0.7). Hook chips on the right:
- L1 a big "Which list is longer?" title (amber) with two chips below it side by side: `multiples of 6` and `exactly two of 2, 3, 5`, a "?" between them.
- L2 each chip pulses as it is said. No numbers on the chips yet.

**question** (question card stays)
- L1 "Hi, I'm Vantee." nothing new.
- L2 Mark-sweep "from 1 to 1000"; L3 Mark-sweep "exactly two"; L4–L5 choice chips pulse as read (A B C on L4, D E on L5).

**asked** (Venn full size on the left, number chips on the right, each one also drops into its Venn region)
- L1 chip `6` → lands in the 2∩3 lens: tags `÷2 ✓  ÷3 ✓  ÷5 ✗` and a green "counts" badge.
- L2 chip `30` → lands in the centre: `÷2 ✓ ÷3 ✓ ÷5 ✓`, red "3, not 2: no" badge.
- L3 chip `8` → lands in the 2-only part of circle 2 (around (300, 400)): `÷2 ✓ ÷3 ✗ ÷5 ✗`, red "only 1: no" badge.
  End state: the three lenses (minus centre) shaded green = "what we count".

**try1** (pause, hold 5): PauseCard, question + choices visible, `<Countdown seconds={5}>`.

**sol1-six** (chapter "Solution 1: one pair at a time"; Venn left, rows right)
- L1 the three lenses glow one after another.
- L2 three pair chips in the right panel: `2 & 3`, `2 & 5`, `3 & 5`.
- L3 `2 & 3` chip → `= multiples of 6`; outline the whole 2∩3 lens INCLUDING the centre.
- L4 a small strip of even numbers 2 4 **6** 8 10 **12** 14 16 **18** … with every third one highlighted violet.
- L5 row: `6 \times 166 = 996` then `\lfloor 1000/6 \rfloor = 166` (say "166 multiples of 6"); chip `166` sits on the 2∩3 pair.
- L6 the centre region flashes amber/red: label "30" appears, caption chip "multiples of 30 fit all three".
- L7 row: `30 \times 33 = 990` → `33`; a red ✗ over the centre, "−33" flies out of the lens.
- L8 row: `166 - 33 = 133`; label "133" in the 2∩3 lens (green). Keep it.

**sol1-rest**
- L1 2∩5 lens outlined (with centre): row `\lfloor 1000/10 \rfloor = 100`.
- L2 centre ✗ again, row `100 - 33 = 67`; label "67" in the 2∩5 lens.
- L3 3∩5 lens: row `15 \times 66 = 990` → `66`.
- L4 row `66 - 33 = 33`; label "33" in the 3∩5 lens. Centre now shows "30: 0, not counted".
- L5 the three green lens regions pull apart slightly (or get bold separate outlines) with "no overlap": a little arrow from
  2∩3 to 2∩5 crossing only the centre (✗) shows any shared number would be in the centre.
- L6 sum row: `133 + 67 + 33` (no total yet).
- L7 `= 233` reveal (the one strong beat), Answer badge "B", chime at the END of the line.
- L8 the hook chips return: `multiples of 6: 166` vs `exactly two: 233`, the 233 chip grows / gets a ✓ "longer".

**sol2** (chapter "Solution 2: blocks of thirty"; Figure B; 12 lines)
- L1 row `30 = 2 \times 3 \times 5`.
- L2 a small "+30" arrow from tile 6 to a ghost "36" with the same pair tags: "same pattern".
- L3 tile grid 1–30 appears (nothing highlighted yet).
- L4 highlights 6, 12, 18, 24 (count chip `4`).
- L5 highlights 10, 20 (`2`).
- L6 highlights 15 (`1`); 30 grey with red ✗.
- L7 tally `4 + 2 + 1 = 7` per block.
- L8 rows `33 \times 30 = 990`, `33 \times 7 = 231`. (Optionally a stack of 33 faint block outlines with ×33; don't draw 33 grids.)
- L9 a short row of tiles 991…1000 lined up spot by spot under tiles 1…10.
- L10 996 and 1000 turn green (matching 6 and 10): `+2`.
- L11 `231 + 2 = 233` ✓ "matches".
- L12 small "when?" card: "short block to list · double check".

**traps** (chapter "Common traps"; Figure C)
- L1 title "How many times do you take out 33?"; tile "30" left with a counter badge.
- L2 rung 1: `166 + 100 + 66 = 332` (E), red ✗.
- L3 tile 30 drops into three list boxes "6", "10", "15" → badge "counted 3 times".
- L4 rung `332 - 33 = 299` (D) ✗; badge "2 times".
- L5 rung `332 - 2 \cdot 33 = 266` (C) ✗; badge "1 time".
- L6 tag on C: "= AT LEAST two"; badge must be 0 for exactly two.
- L7 rung `332 - 4 \cdot 33 = 200` (A) ✗; badge "−1 times?!".
- L8 rung `332 - 3 \cdot 33 = 332 - 99 = 233` (B) green ✓; badge "0 times ✓".
- L9 habit card: "Test one number (like 30): how many times did you count it?".

**variant** (chapter "Your turn: a variant"): question card "Whole numbers from 1 to 600: how many are multiples of exactly two of
3, 4 and 5?" + Venn with circles 3, 4, 5 (no numbers in regions). No choices.

**try2** (pause, hold 5): PauseCard with the variant card visible.

**variant-answer**
- L1 lens labels 12, 15, 20 appear (Venn 3/4/5).  L2 centre "60".
- L3 rows `600 ÷ 12 = 50`, `600 ÷ 15 = 40`, `600 ÷ 20 = 30`, `600 ÷ 60 = 10`.
- L4 `40 + 30 + 20 = 90` reveal (chime at end of line).

**recap** (chapter "Recap")
- L1 summary card: Venn with green lenses, centre ✗, formula row `(\text{pair} - \text{all three})` for each pair, then add.
- L2 "no overlap → just add".
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />` (`at()` is 0-indexed: 2 = the third line).

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Exactly TWO of 2, 3, 5?"** ("TWO" in red). Figure: the Venn diagram big on the right,
circles labelled 2 / 3 / 5, the three lenses green, the centre hatched with a red ✗. No counts, no 233, no choices.

## meta.json text
- title: `AMC 8 Practice: Multiples of Exactly Two of 2, 3, 5 — Guess First` (65 chars)
- description line 1: `AMC 8 practice problem on counting multiples of exactly two of 2, 3 and 5 from 1 to 1000, solved with inclusion-exclusion and blocks of 30. (Level 5 of 5)`
- description lines 2–4:
  `Which is longer: the multiples of 6, or the numbers that are multiples of exactly two of 2, 3 and 5? Guess first!`
  `Vantee counts one pair at a time, then checks with a repeating block of 30, and shows why each wrong choice takes out the multiples of 30 the wrong number of times.`
  `Then try the variant: exactly two of 3, 4 and 5 from 1 to 600.`
  (then a blank line and the chapter lines from tts.py)
- pinned_comment: `How many whole numbers from 1 to 1000 are multiples of exactly two of 2, 3 and 5? 200, 233, 266, 299 or 332? Comment your answer before you watch the solution!`
