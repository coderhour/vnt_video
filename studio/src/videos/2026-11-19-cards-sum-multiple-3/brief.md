# Builder brief: 2026-11-19-cards-sum-multiple-3

Question `amc_practice_amc8_mixed_template:c1-539` (no bank figure). Answer **5/14, choice D** (index 3).
`python3 verify.py` brute-forces all 84 sets (and all 504 ordered draws) and checks every number below. Do not change any maths or line meaning.
49 lines. Hook pattern: **guess-first** ("Three of nine cards: how likely is their sum a multiple of three? Your guess?": 15 words,
names the event but no size, no trap, no method, so it narrows none of the five choices).

## Visual language (all scenes)
- **Card** = rounded white rectangle (≈ 110 × 150 px in the main row, ≈ 70 × 95 px when small), dark border, big number (≥ 64 px) in the
  middle. The 9 cards sit in a row 1…9 (or a box tray) and a drawn card lifts up/out of the row; the remaining cards stay.
- **Remainder groups** (from sol1-groups L2 on, NOT before): each card gets a colored fill/border by remainder after ÷ 3:
  remainder 0 (3, 6, 9) = primary green `#0cc281`; remainder 1 (1, 4, 7) = secondary purple `#7b61ff`; remainder 2 (2, 5, 8) = amber `#f5b301`.
  A small remainder tag ("r 0" / "r 1" / "r 2", ≥ 40 px) under each card. Keep red `#ef4343` for traps only, success `#21c45d` for ✓.
- KaTeX ≥ 56 px, `\dfrac` for fractions (digits ≥ 48 px), `\times`, one idea per row, ending before x ≈ 1880. Stage above y ≈ 860.
- Choices row: `(A) 1/28  (B) 9/28  (C) 1/3  (D) 5/14  (E) 3/7` with `\dfrac`.
- `caption_digits` is on, and `captions` overrides in narration.json show fractions as 1/28 etc. Keep each caption ≤ 2 lines.
- Off-scale: N/A (no measurable figure). Spoilers: never show 30 (good sets), 30/84 or 5/14 before sol1-count L3/L4; 5/14 itself only at
  sol1-count L4 (on the word after the pause). Never show 42, 42/120 or 7/20 before variant-answer L5/L6 (7/20 only on L6). No running
  probability readout anywhere. Group colors appear only from sol1-groups L2 (they are the method).
- SFX: chime at the END of sol1-count L4 and variant-answer L6; tick per countdown second on the two pause cards.

## Scenes (L = line within the scene; "Shown" = every number on screen during that line)

**intro** (chapter "The question"; ONE line, 15 words)
- Frame 0: the 9 cards 1–9 in a row (neutral, no group colors), three of them lifted face-down (backs with "?") above the row, a
  "sum = ?" tag and a "÷ 3 ?" chip next to them; a "your guess: ___" note card. Shown: 1–9 on the cards, 3.

**question** (no hook repeat)
- L1 full question card appears dimmed at once (right side), each sentence brightens as it is read: "Nine cards numbered 1 to 9 are in a box."
  Cards row shrinks to the left. Shown: 9, 1, 9.
- L2 "Three cards are drawn without replacement." Three cards lift out one after another (show 2, 4, 9 lifting: reused in asked). Shown: 3.
- L3 "What is the probability that the sum of the three numbers is a multiple of 3?" + the choices row. Shown: 3 and the 5 choices.
- L4 "Hi, I'm Vantee." Nothing new.

**asked**
- L1 drawn cards 2, 4, 9 → row "2 + 4 + 9 = 15" with green ✓ "multiple of 3"; then 1, 2, 4 → "1 + 2 + 4 = 7" with red ✗ "no good".
  Shown: 2, 4, 9, 15, 3, 1, 2, 4, 7.
- L2 goal card: "good draws ÷ all three-card draws". Shown: 3.

**try1** pause card, `<Countdown seconds={5}>`, question card + choices visible. No working.

**sol1-total** (chapter "Solution 1: sort by remainder")
- L1 heading "How many sets of 3 cards?". Shown: 3.
- L2 three slots filling: "9 choices", "8", "7"; row `9 \times 8 \times 7 = 504` "(in order)". Shown: 9, 8, 7, 504.
- L3 one set {2, 4, 9} shown in its 6 orders (249, 294, 429, 492, 924, 942) as small chips, tag `3 \times 2 \times 1 = 6`; then row
  `\dfrac{504}{6} = 84` sets. Shown: 6, 3, 2, 1, 504, 84. Keep "84 sets" pinned in a corner for the rest of solution 1.

**sol1-groups**
- L1 the 9 cards back in a row; tag "only the remainder after ÷ 3 matters". Shown: 1–9, 3.
- L2 cards slide into three colored columns, as each is said: green {3, 6, 9} "remainder 0", purple {1, 4, 7} "remainder 1",
  amber {2, 5, 8} "remainder 2". Shown: 3, 6, 9, 1, 4, 7, 2, 5, 8, 0, 1, 2.
- L3 example with the asked draw: 2 + 4 + 9 = 15 under remainders 2 + 1 + 0 = 3, both tagged "multiple of 3". Tag "cards ✓ exactly when
  remainders ✓". Shown: 2, 4, 9, 15, 2, 1, 0, 3.
- L4 chips "each remainder: 0, 1 or 2", then number line 0 1 2 3 4 5 6 ("remainder total"), with 0, 3 and 6 circled green. Shown: 0, 1, 2, 3 (three of them), 0–6, 0, 3, 6.
- L5 three rows of colored chips, built as said: total 0 = (0, 0, 0) all green; total 6 = (2, 2, 2) all amber; total 3 = (1, 1, 1) all
  purple, OR (0, 1, 2) one of each color. Shown: 0, 6, 2, 3, 1, 0, 1, 2.
- L6 the four patterns collapse into two boxes: "all from one group" (the three single-color rows) and "one from each group" (the mixed row).
  Shown: 3 (in "three cards" if written; else nothing).

**sol1-count**
- L1 box "all from one group": each column {3,6,9}, {1,4,7}, {2,5,8} gets one bracket "1 set"; counter "3 sets". Shown: 3, 1, 3.
- L2 box "one from each group": pick one green, one purple, one amber (step the highlight card to card, a few examples), row
  `3 \times 3 \times 3 = 27` sets. Shown: 3, 27.
- L3 row `27 + 3 = 30` good sets; then `\dfrac{30}{84}` with "÷ 6" arrows on top and bottom (NO result yet). Shown: 27, 3, 30, 84, 6.
- L4 `= \dfrac{5}{14}` appears on "five over fourteen", choice D glows green + `Answer` badge + chime at line end. Shown: 5/14, D.

**sol2** (chapter "Solution 2: one card at a time"; a probability tree, built left to right)
- L1 first card 4 (purple, remainder 1) lifts out; tree root "1st: any card, e.g. 4". Shown: 4.
- L2 remaining 8 cards; the two purple ones (1, 7) ringed, the six others dimmed-ringed. Labels "2 share its group", "6 don't".
  Shown: 8, 2, 1, 7, 6.
- L3 upper branch "2nd matches (e.g. 7)": 7 lifts out; of the 7 cards left only card 1 is highlighted ("3rd must be 1"). Branch labels
  `\dfrac{2}{8}` then `\dfrac{1}{7}`. Shown: 7, 1, 7, 2/8, 1/7.
- L4 row on the upper branch end: `\dfrac{2}{8} \times \dfrac{1}{7} = \dfrac{2}{56}`. Shown: 2/8, 1/7, 2/56.
- L5 lower branch "2nd new group (e.g. 5)": 5 (amber) lifts; the green 3, 6, 9 light up ("3rd from the missing group"). Shown: 5, 3, 6, 9.
- L6 branch labels `\dfrac{6}{8}` then `\dfrac{3}{7}`; row `\dfrac{6}{8} \times \dfrac{3}{7} = \dfrac{18}{56}`. Shown: 3, 7, 6/8, 3/7, 18/56.
- L7 `\dfrac{2}{56} + \dfrac{18}{56} = \dfrac{20}{56} = \dfrac{5}{14}` with ✓ "again!". Shown: 2, 18, 20, 56, 5/14.
- L8 tag "pick this when step-by-step chances feel easier than counting sets". Shown: none.
- Note: the tree is for first card 4, but every first card behaves the same (each group has 3 cards). Fine as spoken ("can be anything").

**traps** (chapter "Common traps"; one red trap card per choice, the choice chip on the left)
- L1 choice A chip `\dfrac{1}{28}`; the "all from one group" box (3 sets) highlighted alone. Shown: A, 1/28, 3.
- L2 row `\dfrac{3}{84} = \dfrac{1}{28}`, then the "one from each group" box (27) flashes in with "forgot these!". Shown: 3/84, 1/28.
- L3 choice B chip `\dfrac{9}{28}`; "one from each group" box (27 sets) alone. Shown: B, 9/28, 27.
- L4 row `\dfrac{27}{84} = \dfrac{9}{28}`, then the "all from one group" box (3) flashes in "forgot these!". Shown: 27/84, 9/28, 3.
- L5 choice C chip `\dfrac{1}{3}`; one card drawn from the 9, with 3, 6, 9 highlighted: `\dfrac{3}{9} = \dfrac{1}{3}` "(one card)". Shown: C, 1/3, 3, 9.
- L6 row `\dfrac{1}{3} \times 84 = 28` next to "we found 30", with "28 ≠ 30" in red. Shown: 1/3, 84, 28, 30.
- L7 choice E chip `\dfrac{3}{7}`; the sol2 tree reappears small, the lower branch's last label `\dfrac{3}{7}` ringed red. Shown: E, 3/7, 3, 7.
- L8 the `\dfrac{6}{8}` label before it glows: "only when the first 2 differ: 6 times in 8"; the upper branch (2/8) flashes. Shown: 6/8 (6, 8).

**variant** (chapter "Your turn: ten cards")
- L1 new row of 10 cards 1–10 (neutral, no colors). Shown: 10, 1, 10.
- L2 card "3 cards drawn. P(sum is a multiple of 3) = ?" Shown: 3.

**try2** pause card, `<Countdown seconds={5}>`, the variant card visible. No working.

**variant-answer** (chapter "Ten cards: the answer")
- L1 row `\dfrac{10 \times 9 \times 8}{6} = 120` sets ("6 orders"). Shown: 10, 9, 8, 6, 120.
- L2 cards slide into the colored columns: green {3, 6, 9}, purple {1, 4, 7, 10} (10 slides in last, ringed: "10 leaves remainder 1"),
  amber {2, 5, 8}; column counts 3 / 4 / 3. Shown: 10, 1, 4, 7, 3, 3.
- L3 row `3 \times 4 \times 3 = 36` "one from each". Shown: 3, 4, 36.
- L4 "all from one group": green column "1", amber column "1", purple column shows 4 small sets, each with one card greyed out
  ({4,7,10}, {1,7,10}, {1,4,10}, {1,4,7}) → "4". Shown: 1, 1, 4.
- L5 row `36 + 1 + 1 + 4 = 42`, then `\dfrac{42}{120}` with "÷ 6" arrows (NO result yet). Shown: 36, 1, 4, 42, 120, 6.
- L6 `= \dfrac{7}{20}` on "seven over twenty" + chime at line end. Shown: 7/20.

**recap** (chapter "Recap")
- L1 the three colored columns 1–9 with the rule card: "Sort by remainder → count sets whose remainders add to a multiple of 3". Shown: 3.
- L2 two boxes "all from one group" / "one from each group", tagged "3 cards, ÷ 3". Shown: 3.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Sum a Multiple of 3?"**
- Figure: the 9 cards 1–9 big in a fan/row, three of them lifted with "?" backs and a "+ + = ?" between them. NEUTRAL card colors
  (no remainder colors: that's the method). No fractions, no answer, no choice row, no captions.

## meta.json (builder writes it; created "2026-11-19", question_id `amc_practice_amc8_mixed_template:c1-539`, posts [])
- **title**: `Three Cards, One Sum: What Are the Odds? | AMC 8 Probability` (61 chars)
- **description**:
  ```
  Draw 3 of 9 cards numbered 1 to 9. What's the chance their sum is a multiple of 3?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on probability and remainders, solved by counting sets of cards and by drawing one card at a time. (Level 5 of 5)
  First count every possible set of three cards, then find the ones that work.
  We solve it two ways, check every wrong answer choice, and finish with a ten-card challenge for you.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `Nine cards numbered 1 to 9 are in a box, and three are drawn without replacement. What is the probability that the sum of the three numbers is a multiple of 3? Comment your answer before you watch the solution!`
