# Builder brief: 2026-11-19-rounding-twice

Question `amc_practice_amc8_arithmetic_template:c1-151` (no bank figure). Answer **50, choice D** (index 3).
`python3 verify.py` brute-forces all 1000 numbers (integers in hundredths, half-up) and checks every number below, every
trap story as spoken, and the variant (275). Do not change any maths or line meaning. 48 lines.
Hook pattern: **surprise** ("rounding twice can land on a different whole number than rounding once": true, see 2.46;
it names no method, no band, no count, and narrows none of 5 / 10 / 45 / 50 / 55).

## Visual language (all scenes)
- Two people, two colors, same in every scene: **Jan = secondary purple `#7b61ff`**, **Tim = primary green `#0cc281`**.
  Name chips "Jan" / "Tim" (≥ 48 px). Jan's path always has TWO arrows (→ tenth → whole), Tim's ONE arrow (→ whole).
- **Rounding path** = a number box, an arrow, a result box (e.g. `2.37 → 2.4 → 2` for Jan, `2.37 → 2` for Tim). Results that
  match get a small success-green ✓ "same"; results that differ get red `#ef4343` ✗ "different".
- Numbers on screen as digits with decimals (`2.45`), ≥ 56 px in rows, ≥ 48 px in table cells. Stage above y ≈ 860.
- Choices row: `(A) 5  (B) 10  (C) 45  (D) 50  (E) 55`.
- Off-scale: N/A (no measured figure). **Never-before list:** no 2.45–2.49 band, no red cell, no "5 per block" before
  sol1-table L7 (line 17 overall); no 50 and no "= 50" before sol1-count L3 (chime at END of that line); no 55, 275,
  2.445 or "55 × 5" before variant-answer (and 275 only on its last line). No running counter that passes a choice value.

## Captions and TTS (important)
- `caption_digits` is on, and `narration.json` has a `captions` map (keyed by the EXACT line text) that shows spoken decimals
  as digits ("two point four five" → "2.45"). Without an entry, `digits()` would caption "2 point 4 5".
  **If you reword any line for TTS, add/replace its `captions` entry** (decimal as digits, other numbers as digits; lone
  "zero"/"one" that are numbers as 0/1). Edit the JSON by hand.
- Spoken decimals are always "point" + digit by digit ("two point four five"); that is what `--check` normalizes to. If a
  decimal line is flagged, give the number a noun ("the number two point four five") or split the line; never change the
  digit form, never say "forty-five hundredths".
- Likely flags: "three point zero" (sol1-table L8) heard as "three" → fallback "goes to three point zero first, then three";
  "zero point zero zero, zero point zero one" (question L1) → fallback "every number from zero point zero zero up to nine
  point nine nine, one hundredth apart"; "troublemakers" → "trouble numbers". Report every reworded line.

## Scenes (L = line within the scene; "Shown" = every number on screen during that line)

**intro** (chapter "The question"; ONE line, 14 words)
- Frame 0: a masked number box `?.??` center stage with two paths: Jan (purple) `?.?? → ?.? → ?` and Tim (green)
  `?.?? → ?`, ending in two result boxes with a big "≠ ?" between them. No real numbers, no 2.45. Shown: none.

**question** (no hook repeat)
- L1 full question card appears (dimmed, each sentence brightens as read). List chip: `0.00, 0.01, …, 9.99`.
  Shown: 0.00, 0.01, 9.99.
- L2 "Jan: nearest tenth, then nearest whole number" brightens; Jan's two-arrow path icon. Shown: none.
- L3 "Tim: straight to the nearest whole number" + "an exact 5 always rounds up" brightens; Tim's one-arrow path. Shown: 5.
- L4 "For how many of the numbers do they get different answers?" + choices row. Shown: the 5 choices.
- L5 "Hi, I'm Vantee." Nothing new.

**asked**
- L1 Jan's path: `2.37 → 2.4 → 2` (purple). Shown: 2.37, 2.4, 2.
- L2 Tim's path below it: `2.37 → 2` (green); green ✓ "same: doesn't count". Shown: 2.37, 2.
- L3 goal card: "Count the numbers where Jan ≠ Tim". Shown: none.

**try1** pause card, `<Countdown seconds={5}>`, question card + choices visible. No working.

**sol1-table** (chapter "Solution 1: make a table")
Build ONE table for the block `2.00 … 2.99`. Rows = Jan's tenths, top to bottom `2.0, 2.1, …, 2.9, 3.0`, each row with its
range of numbers: 2.0 ← 2.00–2.04, 2.1 ← 2.05–2.14, …, 2.4 ← 2.35–2.44, 2.5 ← 2.45–2.54, …, 2.9 ← 2.85–2.94, 3.0 ← 2.95–2.99.
Columns: "numbers" | "Jan's tenth" | "Jan's whole" | "Tim's whole". Fill only what the line says; leave others faint/empty.
- L1 block header `2.00 … 2.99`, empty table frame. Shown: 2.00, 2.99.
- L2 a hundredths number line 2.00–2.99 above the table with Tim's cut-off flag at 2.50 (green): left part "Tim: 2", right part
  "Tim: 3". Shown: 2.5, 2, 3. (Flag text "2.5", not "2.50".)
- L3 the 2.4 row lights: "2.35 – 2.44 → 2.4". Shown: 2.35, 2.44, 2.4.
- L4 that row fills "Jan: 2", "Tim: 2", ✓. Shown: 2.4, 2.
- L5 the 2.5 row lights: "2.45 – 2.54 → 2.5", with a "10 numbers" tag (ten small cells 2.45, 2.46, …, 2.54 in a strip).
  Shown: 2.45, 2.54, 10, 2.5 (the ten cell labels are fine).
- L6 the row's "Jan's whole" fills 3, all ten cells tinted purple "Jan: 3". Shown: 2.5, 3.
- L7 Tim's flag at 2.50 cuts the strip: cells 2.50–2.54 get "Tim: 3" ✓; cells **2.45, 2.46, 2.47, 2.48, 2.49 turn red** with
  "Tim: 2" ✗. Shown: 3, 2.5, 2.45, 2.49, 2.
- L8 every other row fills its Jan/Tim columns with ✓ (all match); the 3.0 row highlights: "2.95 – 2.99 → 3.0 → 3", Tim 3 ✓.
  Shown: 2.95, 3.0, 3 (other rows' 2 / 3 entries appear dim, as table cells).

**sol1-count**
- L1 the 5 red cells collapse into a chip "5 per block"; tag "whole part just rides along". Shown: 5.
- L2 ten block chips `0.__  1.__  …  9.__`, each with a small "5" badge; row `5 × 10`. Shown: 10, 0, 9, 5. No "= 50".
- L3 row becomes `5 × 10 = 50`; answer chip 50, choice D turns success green. Chime at the END of the line. Shown: 50, D.

**sol2** (chapter "Solution 2: find the cut-offs")
A zoomed hundredths number line 2.40 … 2.55 (ticks every 0.01, labels at least at 2.40, 2.45, 2.50, 2.55).
- L1 the line appears with a question flag "where do they switch to rounding up?". Shown: none new (axis labels are fine).
- L2 Tim's green flag at 2.50 labelled "Tim's cut-off 2.5". Shown: 2.5.
- L3 Jan's path icon `tenth ≥ 2.5 → rounds up` (purple). Shown: 2.5.
- L4 an arrow walks back from 2.5 to the smallest number that rounds to it: purple flag at 2.45 "Jan's cut-off". Shown: 2.5, 2.45.
- L5 left of 2.45 shaded grey "both round down"; right of 2.50 shaded grey "both round up". Shown: none new.
- L6 the gap 2.45–2.49 shaded red with 5 ticks; row `5 × 10 = 50` with "again!". Shown: 2.45, 2.49, 5, 10, 50.
- L7 compare chips: "Table: see every row" vs "Cut-offs: fast when there are more rounding steps". Shown: none.

**traps** (chapter "Common traps"; one red trap card per wrong choice; strike WHOLE rows including the result)
- L1 card **A 5**: one block chip `2.__` with "5"; then struck. Shown: 5.
- L2 card **B 10**: the 2.45 cell alone highlighted as "the tie number". Shown: 10, 2.45.
- L3 row `1 per block × 10 = 10`; then cell 2.46: Jan `2.46 → 2.5 → 3`, Tim `2.46 → 2`, red ✗ "different too"; strike the whole
  `1 × 10 = 10` row. Shown: 1, 10, 2.46, 2.5, 3, 2. (2.5 is Jan's tenth step: on the path, not said; keep it small.)
- L4 card **C 45**: block chips 1–9 only; row `5 × 9 = 45`. Shown: 45, 1, 9, 5.
- L5 block 0 chip pops in green: Jan `0.45 → 0.5 → 1`, Tim `0.45 → 0`, ✗ "different!"; strike the `5 × 9 = 45` row. Shown: 0.45, 0.5, 1, 0.
- L6 card **E 55**: block chips 0–10; row `5 × 11 = 55`. Shown: 55, 0, 10, 11.
- L7 list end marker "… 9.99 ⟂ stop"; the 10 chip greys out, strike the `5 × 11 = 55` row. Shown: 9.99, 10.
- L8 habit card: "Check the blocks at BOTH ends of the list." Shown: none.

**variant** (chapter "Your turn: round three times")
- L1 card: list chip `0.000, 0.001, …, 4.999` ("one thousandth apart"). Shown: 0.000, 4.999.
- L2 Jan's path with THREE arrows: `→ hundredth → tenth → whole`; "an exact 5 always rounds up". Shown: 5.
- L3 Tim's one-arrow path; question "How many give different answers?". Shown: none. Never 55, 275, 2.445.

**try2** pause card, `<Countdown seconds={5}>`, variant card visible. No working, no answer.

**variant-answer** (chapter "Three times: the answer")
Three stacked mini number lines (tenths, hundredths, thousandths), chained by "comes from" arrows pointing back.
- L1 tenths line: flag at 2.5 "rounds up"; hundredths line: flag at 2.45 "→ 2.5". Shown: 2.5, 2.45.
- L2 thousandths line: flag at 2.445 "→ 2.45"; purple "Jan's cut-off 2.445". Shown: 2.45, 2.445.
- L3 Tim's green flag at 2.500 on the thousandths line (label "2.5"); gap 2.445 – 2.499 shaded red. Shown: 2.5, 2.445, 2.499.
- L4 highlight the thousandths digits "445" and "499" in the two end labels; row `499 - 445 + 1 = 55` "per block".
  Shown: 499, 445, 1, 55.
- L5 five block chips `0.___ … 4.___` each with a "55" badge; row `55 × 5`. Shown: 0, 4, 5, 55. No "= 275".
- L6 row becomes `55 × 5 = 275`; success green, chime at the END of the line. Shown: 275.

**recap** (chapter "Recap")
- L1 card: "Find each rule's cut-off → count between them in one block → multiply by the blocks", with the sol2 number
  line WITHOUT number labels (two flags "Jan" / "Tim", gap shaded). Shown: none.
- L2 `<SignOff start={at(scene, 1, 0.1)} text="Round carefully!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Round Twice: Same Answer?"**
- Figure big: the intro's two paths from a masked `?.??` (Jan purple: two arrows through `?.?`; Tim green: one arrow), ending in
  two result boxes with "≠ ?". No real numbers, never 2.45 / 50, no choice row, no captions.

## meta.json (step 7)
- **title**: `Round Once or Round Twice: Same Answer? | AMC 8 Arithmetic` (59 chars)
- **description**:
  ```
  Jan rounds a number to the nearest tenth and then to the nearest whole number; Tim rounds it once. For how many of 0.00, 0.01, …, 9.99 do they disagree?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on rounding to the nearest tenth and whole number, solved with a table of tenths and then by finding each rule's cut-off point. (Level 5 of 5)
  Vantee solves it two ways, explains every wrong choice, and gives you a three-step rounding twist to try yourself.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `Jan and Tim start with the same number, one of 0.00, 0.01, 0.02, …, 9.99. Jan rounds it to the nearest tenth, then rounds that to the nearest whole number. Tim rounds it straight to the nearest whole number. A number ending in exactly 5 always rounds up. For how many of the numbers do they get different answers? Comment your answer before you watch the solution!`
- `created`: 2026-11-19, `question_id`: `amc_practice_amc8_arithmetic_template:c1-151`, `posts`: [].
