# Build brief: 2026-11-18-triple-product-fractions

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-056` (difficulty 5). Answer **11/45, choice C**.
Variant (1/(1·3·5) + 1/(3·5·7) + 1/(5·7·9) + 1/(7·9·11), open answer, no choices): **8/99**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860. No figure in the bank: this is an arithmetic / series
video, so the visuals are fraction rows, a "bottoms" table and a cancel ladder (defined below). Nothing here can be measured,
so no off-scale rule applies.

Bank prompt (show on the question card, KaTeX):
`\dfrac{1}{1\times2\times3}+\dfrac{1}{2\times3\times4}+\cdots+\dfrac{1}{8\times9\times10}` with "What is" before it and "?" after.
Choices (letters fixed): A `11/90`, B `2/9`, C `11/45`, D `1/4`, E `22/45` (all `\dfrac`, ≥ 56 px).

Hook pattern: **surprise** ("Split them right, and all but two pieces cancel": after the split there are 16 pieces and 14 cancel;
verify.py checks it). It names the method's effect, not the answer.

## Global rules
- Never show 11/45, 1232/5040 or the C badge before `sol1` L8 (1232/5040 appears there), and never 11/45 / ✓ C before `sol1` L10.
- Never show 8/99, 32/99 or "1/4 in front" for the variant before `variant-answer`. The variant card shows only the sum.
- Fractions on screen: always `\dfrac`, digits ≥ 48 px. Products written `1\times2\times3`, never with dots or "!".
- No Σ, no "k", no "n" on screen. The general rule is shown with examples and words ("first two numbers", "last two numbers",
  "outer numbers"). The word "telescoping" appears only from sol2 L13 on.
- Shown == said: each line's "Numbers" list is the full set of NEW numbers/fractions that must be on screen as it is said.
- Every equation stays true: when a piece is struck out, strike its partner too (both copies of a cancelling pair).
- Captions: `caption_digits` turns "one over ninety" into "1 over 90". For long fraction lines add `captions` overrides with
  slash fractions so no caption wraps to 3 lines, e.g. "Left over: 1/(1×3) = 1/3, minus 1/(9×11) = 1/99." (sol2 L11, traps L7,
  variant-answer L2, sol1 L7, L9 are the long ones.)
- Answer reveals (sol1 L10, sol2 L12, variant-answer L4): chime at the END of the line; sol1 L10 is the one strong motion beat.

## TTS notes
"over" fractions can blur ("one over four" → "one four"). If `--check` flags one, keep "over" and add the noun or reword
("one fourth" is fine where the meaning is the same: list the change). "ninetieths" may be heard as "ninety-ish": if so, use
"forty-four over ninety" style and list it.

## Colors (one meaning each, whole video)
- Primary green `#0cc281`: correct / ✓ / surviving end pieces.
- Violet `#7b61ff`: the "number in front" (the 1/2, and 1/4 in the variant) and the gap of 2 (or 4).
- Blue `#3b82f6` for plus pieces, amber `#f59e0b` for minus pieces in the cancel ladder (so a cancelling pair = one blue + one amber of the same value).
- Red `#ef4343`: traps, ✗, strikes.

## Figure L (cancel ladder, sol2 / traps / variant-answer)
Eight rows stacked (y ≈ 160 … 800, row height ≈ 80), one per fraction. Each row: `\tfrac12\Big(` blue `\dfrac{1}{1\times2}` − amber
`\dfrac{1}{2\times3}` `\Big)`, next row blue `\dfrac{1}{2\times3}` − amber `\dfrac{1}{3\times4}` … last row blue `\dfrac{1}{8\times9}` −
amber `\dfrac{1}{9\times10}`. If 8 rows at ≥ 48 px don't fit, show rows 1–3, a "⋮" row, and row 8 (the voice never reads rows 4–7).
Cancels: a red strike through the amber piece of row r AND the blue piece of row r+1, with a short curved link between them.

## Scenes

**intro** (chapter "The question", 1 line, hold 0.3): on screen from frame 0
- L1 the full sum (the question's KaTeX row, large, centered y ≈ 380). As "split them right" is said, a thin violet split mark
  appears inside each visible fraction; on "all but two pieces cancel", grey cross-strikes sweep across the middle of the row,
  leaving the first and last ends glowing green (no values, no 1/2, no 1/90 digits shown). Numbers: none new (the sum itself).
  The voice says "eight" and "two": show a small tag "8 fractions" by the row; the two green ends carry the "two". No choices, no result.

**question** (same chapter): full question card + choice chips up at scene start (≈ 5 s).
- L1 "Hi, I'm Vantee." nothing new.
- L2 Mark-sweep the first two terms `\dfrac{1}{1\times2\times3}`, `\dfrac{1}{2\times3\times4}`. Numbers: 1, 2, 3, 4.
- L3 Mark-sweep the last term `\dfrac{1}{8\times9\times10}` and "What is …?". Numbers: 8, 9, 10.
- L4 chips A `11/90`, B `2/9`, C `11/45` pulse as read. L5 chips D `1/4`, E `22/45`.

**asked** (question card shrinks to a top strip with the choices)
- L1 under each of the first two terms and the last term, bracket the three bottom numbers "3 in a row"; the first numbers
  1, 2, …, 8 light up in violet with "+1" hops between them. Numbers: 3, 1.
- L2 a row of eight small fraction tiles labelled by their first number 1 … 8, chip "8 fractions", goal chip "exact sum". Numbers: 1, 8.

**try1** (pause, hold 5): PauseCard, question + choices visible, `<Countdown seconds={5}>`.

**sol1** (chapter "Solution 1: one shared bottom"): a two-column table, left = the fraction with its product, right = its bottom.
Later a third column "top over 5040" fills in. Keep the question strip at the top.
- L1 table header "bottom" appears; nothing else. Numbers: none.
- L2 rows 1–4: `1×2×3 = 6`, `2×3×4 = 24`, then "the next two" `3×4×5 = 60`, `4×5×6 = 120` (those two products in grey).
  Numbers: 6, 24, 60, 120 (+ 1, 2, 3, 4).
- L3 rows 5–8: 210, 336, 504, 720 (products `5×6×7`, `6×7×8`, `7×8×9`, `8×9×10` in grey). Numbers: 210, 336, 504, 720.
- L4 the 720 row gets a "biggest" tag; side note `210 = 7 \times 30` (7 green). Numbers: 720, 210, 7, 30.
- L5 `720 \div 7` with a red ✗ "not even", then big chip `7 \times 720 = 5040` (shared bottom, violet outline). Numbers: 7, 720, 5040.
- L6 row 1's third column: `5040 \div 6 = 840` → `\dfrac{1}{6} = \dfrac{840}{5040}`. Numbers: 6, 840, 5040.
- L7 third column fills down as read: 840, 210, 84, 42, 24, 15, 10, 7 (show as `\dfrac{840}{5040}` … or just the tops under a
  "÷ 5040" header). Numbers: 840, 210, 84, 42, 24, 15, 10, 7.
- L8 a green ✓ "divides evenly" on the column, then the tops sum: `840+210+84+42+24+15+10+7 = 1232` and
  `\dfrac{1232}{5040}`. Numbers: 1232, 5040.
- L9 simplification rows: `\dfrac{1232}{5040} = \dfrac{154}{630}` with "÷ 8" on both, then `= \dfrac{77}{315}` with "÷ 2". Numbers: 8, 154, 630, 77, 315, 2.
- L10 `= \dfrac{11}{45}` with "÷ 7"; strong beat: Answer badge "C: 11/45" (shotcraft reveal card), chip C on the strip turns green; chime at END. Numbers: 7, 11, 45.

**sol2** (chapter "Solution 2: split and cancel")
- L1 title chip "split each fraction into 2 pieces"; one fraction tile visibly cracks in two. Numbers: 2.
- L2 row `\dfrac{1}{2\times3} - \dfrac{1}{3\times4} = \dfrac16 - \dfrac1{12}` (voice: "one over six, minus one over twelve"). Numbers: 2, 3, 4, 1/6, 1/12.
- L3 continue the row: `= \dfrac{2}{12} - \dfrac{1}{12} = \dfrac{1}{12} = \dfrac{2}{24}`. Numbers: 2/12, 1/12, 2/24.
- L4 chip: `\dfrac{2}{24} = 2 \times \dfrac{1}{2\times3\times4}` (the "2 ×" in violet, "twice"). Numbers: 2, 3, 4 (in the product).
- L5 new rows: `\dfrac{1}{2\times3} = \dfrac{1\times4}{2\times3\times4}` ("× 4" on top and bottom), `\dfrac{1}{3\times4} = \dfrac{1\times2}{2\times3\times4}`
  ("× 2" on top and bottom). Numbers: 4, 2, 3 (in the product).
- L6 the tops `4` and `2` highlight, `4 - 2 = 2`; in `2\times3\times4` the outer 2 and 4 get violet rings with a bracket "gap 2". Then the first and last
  fraction of the list flash with their outer numbers ringed: 1 & 3, 8 & 10, both "gap 2". Numbers: 4, 2.
- L7 rule card (stays top-left through L13; voice "one over two, times a difference"): `\dfrac{1}{1\times2\times3} = \tfrac12\Big(\dfrac{1}{1\times2} - \dfrac{1}{2\times3}\Big)`
  with labels "first two numbers" under the blue piece and "last two" under the amber piece. Numbers: 1/2 (violet).
- L8 Figure L row 1 draws: `\tfrac12(\dfrac{1}{1\times2} - \dfrac{1}{2\times3})`. Numbers: 1, 2, 3 (in the row).
- L9 row 2 draws `\tfrac12(\dfrac{1}{2\times3} - \dfrac{1}{3\times4})`; the amber `1/(2×3)` of row 1 and the blue `1/(2×3)` of row 2 are struck together with a link. Numbers: 2, 3.
- L10 rows 3 … 8 draw (or 3, ⋮, 8) and each pair strikes in turn, top to bottom (step from pair to pair, no smooth sweep
  through half-strikes). The first blue and the last amber stay unstruck and turn green. Numbers: none new (the row-8 values 8, 9, 10 appear on the row).
- L11 the two survivors move out into a row: `\tfrac12\Big(\dfrac{1}{1\times2} - \dfrac{1}{9\times10}\Big)`, under them `\dfrac12` and `\dfrac{1}{90}`. Numbers: 1/2, 9, 10, 1/90.
- L12 rows: `\dfrac12 = \dfrac{45}{90}`, `\dfrac{45}{90} - \dfrac{1}{90} = \dfrac{44}{90}`, `\tfrac12 \times \dfrac{44}{90} = \dfrac{22}{90} = \dfrac{11}{45}` ✓ (chime at END).
  Numbers: 45/90, 44/90, 22/90, 11/45.
- L13 word "telescoping" with a small telescope-closing icon (the ladder folding shut); chip "long list or huge bottoms". Numbers: none.

**traps** (chapter "Common traps"; one red card per choice, choice chip on the left)
- L1 card D `1/4`: the survivor row from sol2 L11 with the `\dfrac{1}{90}` piece greyed and crossed "dropped", row
  `\tfrac12 \times \tfrac12 = \tfrac14` ✗. Numbers: 1/4, 1/90, 1/2.
- L2 no running totals (they'd be unsaid numbers): a bar that grows in steps toward a dashed line labelled `1/4` but never
  touches it, tag "never reaches"; the 1/90 piece glows green "never cancels". Numbers: 1/4.
- L3 card E `22/45`: `\dfrac12 - \dfrac1{90} = \dfrac{44}{90} = \dfrac{22}{45}` with the violet `\tfrac12` in front shown missing (dashed empty slot) ✗. Numbers: 22/45, 44/90, 1/2.
- L4 card A `11/90`: `\tfrac12 \times \dfrac{44}{90} = \dfrac{22}{90}`, then `\dfrac{22}{90} \to \dfrac{11}{90}` with "÷ 2" on the top only (red) and a ghost "÷ 2" missing on the bottom ✗. Numbers: 11/90, 44/90, 22/90.
- L5 compare `\dfrac{11}{90} < \dfrac{15}{90} = \dfrac16`, tag "smaller than the first fraction alone" ✗. Numbers: 1/6, 15/90.
- L6 card B `2/9`: `\dfrac16 = \dfrac{20}{120}`, `\dfrac1{24} = \dfrac{5}{120}`, `\dfrac1{60} = \dfrac{2}{120}` (tops 20, 5, 2 highlighted). Numbers: 2/9, 120, 20, 5, 2.
- L7 `\dfrac{20+5+2}{120} = \dfrac{27}{120} = \dfrac{9}{40} = \dfrac{81}{360}` vs `\dfrac29 = \dfrac{80}{360}`, `81 > 80` ✗ "already too small". Numbers: 27, 9/40, 81/360, 80/360.
- L8 habit card: "Which pieces DON'T cancel? What's the number in front?" with a green end-piece icon and a violet ½ icon. Numbers: none.

**variant** (chapter "Your turn: odd numbers")
- L1 card: `\dfrac{1}{1\times3\times5} + \dfrac{1}{3\times5\times7}` appears as read. Numbers: 1, 3, 5, 7.
- L2 `+ \dfrac{1}{5\times7\times9} + \dfrac{1}{7\times9\times11} = \,?` Numbers: 9, 11.

**try2** (pause, hold 5): PauseCard with the variant card visible, `<Countdown seconds={5}>`.

**variant-answer** (chapter "Odd numbers: the answer")
- L1 in `1×3×5` ring 1 and 5 violet, bracket "gap 4"; rule card `\dfrac{1}{1\times3\times5} = \tfrac14\Big(\dfrac{1}{1\times3} - \dfrac{1}{3\times5}\Big)`. Numbers: 1, 5, 4, 1/4.
- L2 a 4-row cancel ladder (same colors), pairs strike in turn, survivors: `\tfrac14\Big(\dfrac{1}{1\times3} - \dfrac{1}{9\times11}\Big)` with `\dfrac13`, `\dfrac1{99}` under them. Numbers: 1/3, 9, 11, 1/99.
- L3 `\dfrac13 = \dfrac{33}{99}`, `\dfrac{33}{99} - \dfrac1{99} = \dfrac{32}{99}`. Numbers: 33/99, 32/99.
- L4 `\tfrac14 \times \dfrac{32}{99} = \dfrac{8}{99}` reveal, chime at END. Numbers: 1/4, 8/99.

**recap** (chapter "Recap")
- L1 the rule card from sol2 L7 (example row) with the middle pieces struck. Numbers: none new.
- L2 two green end pieces + violet chip "front = 1 ÷ gap of outer numbers" (examples: gap 2 → ½, gap 4 → ¼). Numbers: 1, 2, 4, 1/2, 1/4.
  (The voice says only "one over the gap", so keep the examples small and grey if you prefer: they were said earlier.)
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy splitting!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Only 2 Survive?"**
- Figure: the question's sum row big (`\dfrac{1}{1\times2\times3}+\dfrac{1}{2\times3\times4}+\cdots+\dfrac{1}{8\times9\times10}`), with
  red strike marks across the middle and the two ends glowing green (no values). Never 11/45, 1/90, the C badge or a choice row.

## meta.json (videos/2026-11-18-triple-product-fractions/meta.json)
- title (58 chars): `8 Fractions, Only 2 Pieces Survive | AMC 8 Telescoping Sum`
- description:
  ```
  Add 1/(1×2×3) + 1/(2×3×4) + … + 1/(8×9×10). Can you get the exact total without adding all eight the long way?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on adding a series of fractions, solved with a common denominator and with a telescoping sum. (Level 5 of 5)
  Vantee adds the fractions the direct way first, then splits each one into a difference so the middle pieces cancel, and explains every wrong choice.
  Then try the variant: the same idea with odd numbers, 1/(1×3×5) + … + 1/(7×9×11).

  <chapter lines from tts.py>
  ```
- pinned_comment: `What is 1/(1×2×3) + 1/(2×3×4) + … + 1/(8×9×10): 11/90, 2/9, 11/45, 1/4 or 22/45? Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_arithmetic_template:c1-056`, posts `[]`, no status.
