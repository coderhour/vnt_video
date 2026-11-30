# Builder brief: 2026-11-19-digit-product-equals-sum

Question `amc_practice_amc8_number_theory_template:c1-691`. Answer **12, choice C** (index 2).
`python3 verify.py` brute-forces all 9000 four-digit numbers (and all five-digit ones for the variant) and checks every
number below, including each trap story as spoken. Do not change any maths or line meaning. 50 lines.
Hook pattern: **trap-first** with choice E, 24 (the bank's "forgot the repeated 1" trap). The bank's other trap, 6 (B), sits
next to the answer, so it is NOT the hook. The hook says nothing about why 24 fails or how far off it is; it only rules out E.

## Visual language (all scenes)
- **No bank figure.** The base visual is a row of **four digit tiles** (big rounded squares, Nunito ≥ 96 px digits) with two
  rows under it: `□ × □ × □ × □ = ?` (product, secondary `#7b61ff`) and `□ + □ + □ + □ = ?` (sum, primary `#0cc281`).
  A "=" / "≠" badge between the two results. Green check / red cross per test.
- **Never show 1, 1, 2, 4 as a set, 12, or 40 before their reveal lines** (no running counter in sol1-list until L5/L6;
  the 12 numbers may appear one by one, but no total). Intro, question, asked and Thumb use blank or example tiles only.
- Off-scale: N/A (no lengths or areas anywhere).
- KaTeX ≥ 56 px, `\times`, `\div`; one idea per row, rows end before x ≈ 1880. No "!", no "mod", no "choose".
- `caption_digits` is on. Add `captions` overrides for equation lines so the caption reads `2d = d + 4` style if the default
  digit conversion looks odd (e.g. "two d" → "2d" is handled; check "one, one, two" lists come out as "1, 1, 2").
- Trio/set chips: small rounded chips like `1 · 1 · 2` with a "d" tile after them.

## Scenes (L = line within the scene; "Shown" = every number on screen during that line)

**intro** (chapter "The question"; ONE line, 14 words)
- Four blank tiles `? ? ? ?` from frame 0, the × row and + row with "?" results, a big "=" between the two rows pulsing.
  On "Twenty-four numbers?" a red chip **24?** pops; on "Write them out first!" a pencil/list icon appears beside it with a
  red "?" (no strike, no hint of the real size). Shown: 24.

**question**
- L1 question card: "How many four-digit numbers have a digit product equal to their digit sum?" Tiles stay blank above it.
  Shown: none.
- L2 choice row `(A) 4 (B) 6 (C) 12 (D) 18 (E) 24`. Shown: 4, 6, 12, 18, 24.
- L3 "Hi, I'm Vantee." Nothing new.

**asked**
- L1 tiles fill 1 2 3 1; × row `1 × 2 × 3 × 1 = 6`, + row `1 + 2 + 3 + 1 = 7`, red "≠" badge, tag "so close!".
  Shown: 1, 2, 3, 1, 6, 7.
- L2 goal card: "Find every 4-digit number with product = sum. Count them." Tiles go back to `? ? ? ?`. Shown: 4 (in "4-digit").

**try1** pause card, `<Countdown seconds={5}>`, question card + choices visible. No working.

**sol1-bound** (chapter "Solution 1: the biggest digit")
- L1 a tile shows 0; × row collapses to `= 0`, + row shows "≥ 1" (first digit isn't 0) → red ≠; banner "No zeros". Shown: 0, 1.
- L2 four tiles sorted with labels underneath: `a ≤ b ≤ c ≤ d`, the d tile in a highlight color. Shown: none.
- L3 row `\text{sum} = a + b + c + d \le d + d + d + d = 4d`. Shown: 4 (the 4d).
- L4 row `\text{product} = (a \times b \times c) \times d`; then `(a \times b \times c) \times d \le 4d` → box
  `a \times b \times c \le 4`. Shown: 4.

**sol1-test** (a 5-row test table on the right; each row gets its verdict on its line)
- L1–L2 the five trio chips appear in order, one per spoken trio: `1·1·1`, `1·1·2`, `1·1·3` (L1), `1·1·4`, `1·2·2` (L2), each
  with a little "product = 1 / 2 / 3 / 4 / 4" tag. Shown: the trio digits, products 1, 2, 3, 4, 4.
- L3 row 1: `d` vs `d + 3` → red "never". Shown: 1, 1, 1, 3.
- L4 row 2: `2d = d + 4 \Rightarrow d = 4` → green ✓. Shown: 1, 1, 2, 2, 4, 4.
- L5 row 3: `3d = d + 5 \Rightarrow d = 2.5` → red ✗ "not a digit". Shown: 1, 1, 3, 3, 5, 2.5.
- L6 row 4: `4d = d + 6 \Rightarrow d = 2`, then a note `d \ge 4` (d is the biggest) → red ✗. Shown: 1, 1, 4, 4, 6, 2, 4.
- L7 row 5: `4d = d + 5 \Rightarrow d = \tfrac{5}{3}` (use `\dfrac`) → red ✗ "not whole". Shown: 1, 2, 2, 4, 5, 5/3.
- L8 the green row lifts out: tiles become **1 1 2 4**; × row `1 × 1 × 2 × 4 = 8`, + row `1 + 1 + 2 + 4 = 8`, green "=" badge.
  Shown: 1, 1, 2, 4, 8, 8. (This is the first time the set appears.)

**sol1-list** (three columns, filled one number at a time)
- L1 column heads "starts with 1 | starts with 2 | starts with 4". Shown: 1, 2, 4.
- L2 column 1 fills 1124, 1142, 1214, 1241, 1412, 1421; under it `3 × 2 × 1 = 6`. Shown: 1, 2, 4 (the "other three"), 3, 2, 1, 6.
- L3 column 2 fills 2114, 2141, 2411, the 4 sliding through the last three spots; count "3". Shown: 4, 3.
- L4 column 3 fills 4112, 4121, 4211, the 2 sliding the same way; count "3". Shown: 2, 3.
- L5 row `6 + 3 + 3 = ?`. Shown: 6, 3, 3. Never 12 yet.
- L6 `= 12`; choice C chip turns success green, `Answer` + chime at the END of the line. Shown: 12, C.

**sol2** (chapter "Solution 2: place the big digits")
- L1 four empty slots `_ _ _ _`; a "4" tile hovers and steps slot to slot (dot-to-dot, no tween between slots) with ghosts,
  counter "4 spots". Shown: 4, 4.
- L2 with the 4 parked, a "2" tile steps through the 3 free slots, counter "3 spots"; then two "1" tiles drop into the last
  two slots together, tag "1 way". Shown: 2, 3, 1.
- L3 row `4 × 3 = 12`, "Same answer!" check. Shown: 4, 3, 12.
- L4 compare chips: "list: see every number" vs "place: fast for big counts". No numbers.

**traps** (chapter "Common traps"; one red trap card per choice)
- L1 card **E 24**: row `4 × 3 × 2 × 1 = 24`; the two 1 tiles get different colors (1 and 1′) as "different". Shown: 24, 4, 3, 2, 1.
- L2 the two 1 tiles swap places in 1124 → still 1124 (show the pair "1 1′ 2 4" = "1′ 1 2 4" = 1124); row `24 ÷ 2 = 12`.
  Strike the whole `= 24` row (result included). Shown: 1124, 2, 24, 12.
- L3 card **B 6**: row `24 ÷ 2 ÷ 2 = 6`, struck in full; tag "only the 1 repeats". Shown: 6, 2, 24, 1.
- L4 card **A 4**: the 4 tile slides through the four spots while 1, 1, 2 stay in order: 4112, 1412, 1142, 1124; tag
  "forgot the 2 can move". Shown: 4, 1, 1, 2 and the four numbers.
- L5 card **D 18**: tiles 1 1 3 3 appear. Shown: 18, 1, 1, 3, 3.
- L6 × row `1 × 1 × 3 × 3 = 9`, + row `1 + 1 + 3 + 3 = 8`, red "≠"; then the six orders 1133, 1313, 1331, 3113, 3131, 3311
  appear one by one in a small grid with a count "6". Shown: 9, 8, 1, 1, 3, 3, the six orders, 6.
- L7 row `12 + 6 = 18`, then struck in full (result included). Shown: 12, 6, 18.

**variant** (chapter "Your turn: five digits")
- L1 five blank tiles `? ? ? ? ?`, × row and + row with "?"; card "How many 5-digit numbers have digit product = digit sum?".
  Shown: 5. Never 40, never any of the three sets.

**try2** pause card, `<Countdown seconds={5}>`, variant card visible. No working.

**variant-answer** (chapter "Five digits: the answer")
- L1 row `\text{sum} \le 5d`. Shown: 5.
- L2 box "other four multiply to ≤ 5"; a test table of the six quads `1·1·1·1`, `1·1·1·2`, `1·1·1·3`, `1·1·1·4`, `1·1·1·5`,
  `1·1·2·2` with ✓ on rows 2, 3 and 6, ✗ on the rest (d values not spoken, so show only ✓/✗). Shown: 5, the quad digits.
  (verify.py `quads` / `vfound`.)
- L3 set chips: `1,1,1,2,5`: `product 10 = sum 10`; `1,1,1,3,3`: `9 = 9`. Shown: those digits, 10, 10, 9, 9.
- L4 set chip `1,1,2,2,2`: `8 = 8`. Shown: 1, 1, 2, 2, 2, 8, 8.
- L5 under set 1: `5 × 4 = 20` (5 spots for the 5, 4 for the 2). Shown: 5, 4, 20.
- L6 under set 2: `5 × 4 ÷ 2 = 10` (tag "swap the 3s: same number"). Shown: 5, 4, 20, 2, 10.
- L7 under set 3: `5 × 4 ÷ 2 = 10` (the two 1s placed the same way). Shown: 10.
- L8 row `20 + 10 + 10 = ?`. Shown: 20, 10, 10.
- L9 `= 40`, success green, chime at the END of the line. Shown: 40.

**recap** (chapter "Recap")
- L1 card: tiles with the biggest highlighted, rule "product = sum ⇒ the other digits multiply to ≤ number of digits".
  No specific numbers.
- L2 card adds "find the sets → count orders → divide out repeat swaps". No numbers.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Try six digits next!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Multiply = Add?"** (alternative: "Same Answer Both Ways?").
- Figure big: four tiles `? ? ? ?` over `□ × □ × □ × □` and `□ + □ + □ + □` with a big "=" between them.
  Never 1, 1, 2, 4, never 12, never 24 or any choice, no captions, no choice row.

## meta.json (step 7)
- **title**: `Multiply the Digits or Add Them: Same Answer? | AMC 8 Number Theory` (67 chars)
- **description**:
  ```
  Multiply a four-digit number's digits, then add them. How many numbers get the same answer both ways?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on four-digit numbers whose digit product equals their digit sum, solved by bounding with the biggest digit and counting arrangements. (Level 5 of 5)
  Vantee finds the digits, counts the numbers two ways, explains every wrong choice, and gives you a five-digit version to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `How many four-digit numbers have a digit product equal to their digit sum? Comment your answer before you watch the solution!`
- `created`: 2026-11-19, `question_id`: `amc_practice_amc8_number_theory_template:c1-691`, `posts`: [].

## TTS watch-outs
- Digit lists ("one, one, two, four", "one, two, three, one") may merge into "eleven twenty-four" or "one thousand…". If
  `--check` flags one, reword to "the digits one, one, two and four" and report it.
- "two d" / "three d" / "four d" may come out as "two D's" or "today"; if flagged, use "two times d".
- "five-digit" vs "five digits", "four-digit" vs "four digits": check the transcript keeps the right one.
- Captions: with digits on, sol1-list L2 and traps L3 run near 100 characters. If a caption wraps to 3 lines, split the
  caption with a `captions` override (shorter wording), never the narration line.
- "five spots for one three" (variant-answer L6) may be heard as "thirteen"; if flagged, "five spots for the first three".
- "Twenty-four over two is twelve" may become "twenty-four or two"; if flagged, "twenty-four divided by two is twelve".
