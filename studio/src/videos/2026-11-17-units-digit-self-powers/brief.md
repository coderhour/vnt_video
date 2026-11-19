# Build brief: 2026-11-17-units-digit-self-powers

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-216` (difficulty 5). Answer **4, choice C**
(last digits of 1¹ … 12¹² are 1, 4, 7, 6, 5, 6, 3, 6, 9, 0, 1, 6; they add to 54). `narration.json` (55 lines) and `verify.py`
are the contract: don't change maths or meaning (reword only for TTS, and list it). `caption_digits` is on, and lines with
powers or arithmetic have caption overrides in `narration.json` `captions` (superscripts, `+`, `×`). Keep them.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above
y ≈ 860 (captions).

Hook pattern: **trap-first** (the tempting 6 = choice D, from reading 9⁹ as ending in 1). Intro = 1 line, 13 words, ~5 s. The
hook is resolved twice: sol1-terms L7 (9⁹ ends in 9) / sol1-add L4 (callback), and traps L1–L2.

The bank has **no figure**. Choices (letters fixed): A 0, B 2, C 4, D 6, E 7.
Question (on screen, KaTeX): "What is the units digit of \(1^1 + 2^2 + 3^3 + \cdots + 12^{12}\)?"

## Visual vocabulary (one meaning each, whole video)
- **Power tile**: a rounded card showing one term, e.g. `7⁷` (KaTeX `7^{7}`, ≥ 64 px), with a small **last-digit slot** under it
  (a 64 × 64 square, dashed outline when empty). When a term's last digit is found, the digit drops into the slot in the
  accent color. 12 tiles in a row: x centers 150 + i·147 (i = 0…11), y ≈ 300 (tiles), slots at y ≈ 420.
  A `+` between tiles (small, grey). This row = the **sum strip**; it persists from sol1-terms to the end of sol2.
- **Last-digit spotlight**: in a long number, every digit grey except the last, which is in the accent color with a ring
  (e.g. 2 5 **6**). Use it every time a full number is shown (27, 43, 256, 343, 4,096, 1,331, 20,736 is NOT shown; see sol2 L8).
- **Cycle loop**: for a base digit d, its last digits on a small circular loop of dots (1, 2 or 4 dots) with an arrow going
  round; label `powers of d` above. Entries in order, starting at the top dot, clockwise: power 1, 2, 3, 4.
  `2: 2,4,8,6` `3: 3,9,7,1` `4: 4,6` `7: 7,9,3,1` `8: 8,4,2,6` `9: 9,1`; 1, 5, 6, 0 = a single dot with a self-arrow.
  A **lap counter** (a hand moving round the loop, a tick for each lap: `lap 1`, `lap 2`…) shows where power n lands.
  Loops go in a **cycle shelf** (right panel x 1180–1820, y 480–840, 2 rows × 3) as they are made, and stay for sol2.
- Correct answer: success green `#21c45d` ring/glow + chime. Traps: ✗ badge + error red `#e5484d`. Accent for last digits: one
  brand color (not red/green).
- Strike-throughs: when a trap's wrong digit replaces a right one, show the whole wrong row (e.g. `… + 1 + … = 46`) struck
  together with its total, never a struck digit beside an unstruck true total.

## Scenes

**intro** (chapter "The question"; one line; on screen from frame 0)
- Frame 0: the big sum `1¹ + 2² + 3³ + ⋯ + 12¹²` (≥ 80 px, centered y ≈ 380) and below it `units digit = ?`.
- On "Six is the tempting answer": a chip `6?` pops in error red, tilted, next to the `?`.
- On "One sneaky power": a magnifier sweeps across the sum and stops on the `⋯` (do NOT reveal 9⁹ here); the `6?` chip gets a ✗.

**question** (no chapter)
- The question card goes up at the START of this scene (during the name line) so the full question is on screen by about 8 s
  (≥ 52 px, x 120–1800, top half), choice row `(A) 0  (B) 2  (C) 4  (D) 6  (E) 7` under it (≥ 56 px).
- L2 Mark-sweep `1¹ + 2² + 3³`; L3 Mark-sweep `12¹²`; a small label under the sum: `each number to its own power`.
- L4 Mark-sweep `units digit`, then each choice chip lights as it's read.

**asked** (no chapter)
- L1 a place-value strip of blank boxes `▢ ▢ ▢ ▢` (no digits; a number here would be unsaid) with the last box
  ringed in the accent color and labelled `units digit = ones place`.
- L2 `12¹² = 8,916,100,448,256` slides in, a brace under it `13 digits`, and a tag `too big by hand!`.
- L3 goal card "Find just the last digit of the total" (green outline). Choice row stays visible.

**try1** pause card `<Countdown seconds={5}>`, the question card + choice row still visible.

**sol1-idea** (chapter "Solution 1: follow the last digit")
- L1 rule card "Add or multiply → only the last digits matter."
- L2 column addition `27 + 16 = 43` with the spotlight on 7, 6, 3; beside it `7 + 6 = 13`, last digit 3 spotlit; `both end in 3` ✓.
- L3 `16 × 16 = 256` and `6 × 6 = 36`, spotlight on 6 / 6 / 6 and 6 / 6 / 6; `both end in 6` ✓.
- L4 the sum strip appears: 12 power tiles, all slots empty (dashed). Tag "track only the last digit".

**sol1-terms** (no chapter). Each line fills its tiles' slots; tiles not yet done stay dim.
- L1 tile `1¹` → slot 1; tile `2²` → `= 4` → slot 4; tile `3³` → `= 27` (spotlight 7) → slot 7.
- L2 tile `4⁴` glows; cycle loop for 4 builds: `4, 6` with the hand going round as it's said "four, six, four, six"
  (powers 1–4 labelled under the dots as the hand passes: `4¹ 4² 4³ 4⁴`); tag `even power → 6`; slot 6. Loop goes to the shelf.
- L3 tiles `5⁵` and `6⁶`: single-dot loops 5 and 6 with self-arrows; slots 5 and 6. Tag `never change`.
- L4 tile `7⁷`; loop 7 builds dot by dot: `7, 9, 3, 1` (small side note `7, 49, 343, 2401` with spotlights, optional; if shown,
  these four numbers are NOT said, so keep them tiny or skip them; preferred: skip). Arrow back to the top on "repeats".
- L5 lap counter on loop 7: brace `4 steps`; the hand does one full lap (`lap 1` = powers 1–4), then steps 5, 6, 7 to land on
  `3`; label `7 = 4 + 3`; slot 3.
- L6 tile `8⁸`; loop 8: `8, 4, 2, 6`; hand does exactly 2 laps, `2 laps` tick marks, lands on 6; slot 6.
- L7 tile `9⁹`; loop 9: `9, 1`; labels `odd powers → 9`, `even powers → 1`; slot **9** with a small star (the sneaky one; the
  star is the callback in sol1-add L4).
- L8 tile `10¹⁰` → slot 0 (single-dot loop 0); tile `11¹¹` → `ends like 1` → slot 1.
- L9 tile `12¹²`; an arrow `12¹² ends like 2¹²` (the base's 1 fades, the 2 stays); loop 2: `2, 4, 8, 6`.
- L10 hand does 3 laps on loop 2 (`3 laps of 4` ticks), lands on 6; slot 6.
- At the end the strip reads `1 4 7 6 5 6 3 6 9 0 1 6` (must match verify.py).

**sol1-add** (no chapter)
- L1 the 12 slots pull down into a row of digits; bracket the first six: `1 + 4 + 7 + 6 + 5 + 6 = 29`.
- L2 bracket the last six: `3 + 6 + 9 + 0 + 1 + 6 = 25`; then `29 + 25 = 54`, with the spotlight on the 4.
- L3 the 4 of `54` rings green, `units digit = 4` in success green + chime at the END of the line; (C) 4 chip lights green.
- L4 callback: the `6?` chip from the intro returns beside the `9⁹` tile (which glows, star); tag `→ traps`.

**sol2** (chapter "Solution 2: knock off fours")
- L1 the cycle shelf comes forward: loops of length 1, 2, 4 grouped under labels `1 step`, `2 steps`, `4 steps`.
- L2 rule card: "Add 4 to the power → same last digit" (example strip `2¹ → 2⁵` both end in 2 is OK only if said; it isn't, so
  just the rule card + a hand doing one 4-step lap).
- L3 power tiles `1¹ 2² 3³ 4⁴` get a small ✓ `already small`; a note `stop at power 1 to 4` and a struck-out `0` power
  (e.g. `power 0 ✗`).
- L4 `5⁵ → 5¹ = 5`; `6⁶ → 6² = 36` (spotlight 6). Each shrink shows the exponent dropping by 4s with a small `−4` hop per step.
- L5 `7⁷ → 7³ = 343` (spotlight 3); `8⁸ → 8⁴`.
- L6 `8⁴ = 4,096` (spotlight 6); `9⁹ → 9⁵ → 9¹ = 9` (two `−4` hops: "loses two fours").
- L7 `10¹⁰ → 10² = 100` (two hops; spotlight 0); `11¹¹ → 11³ = 1,331` (two hops; spotlight 1).
- L8 `12¹² → 12⁴` (two hops), then `ends like 2⁴ = 16` (spotlight 6). Do NOT show 20,736 (not said).
- L9 the new digits slide into the same 12 slots: `1 4 7 6 5 6 3 6 9 0 1 6` match the old ones (✓ each); `54` → `4` again ✓.
- L10 card "Huge powers? Knock off fours." with a ghost example `99⁹⁹` (no answer worked).

**traps** (chapter "Common traps")
- Choice row at the top; each wrong chip gets a ✗ badge when its trap starts. Order: D, A, B, E.
- L1 chip D `6`: the 9⁹ slot shows `1` in error red with the loop 9 (`9, 1`) and the hand landing on the wrong dot.
- L2 loop 9 labels `even → 1`, `odd → 9`; `9 is odd`. Row `9 − 1 = 8`, then the wrong total row
  `54 − 8 = 46` → `ends in 6` (whole row in error red, ✗). Never strike only the 9.
- L3 chip A `0`: tiles `4⁴ 8⁸ 12¹²` with wrong slots `4`, `8`, `2` (their bases' last digits) in error red.
- L4 loops 4, 8, 2 side by side; for each, the hand finishes its full laps on the LAST dot `6` (green ring); tag `full laps → last step`.
- L5 `6 + 6 + 6 = 18` vs `4 + 8 + 2 = 14`; `18 − 14 = 4`; wrong total `54 − 4 = 50` → `ends in 0` (error red, ✗).
- L6 chip B `2`: tile `12¹²` with its exponent shrinking too: `12¹² → 2²` (struck as a whole: the arrow and `2²` in error red).
- L7 `2² = 4` vs the true `6`; `6 − 4 = 2`; wrong total `54 − 2 = 52` → `ends in 2` (error red, ✗). Tag `only the base shrinks`.
- L8 chip E `7`: the sum strip with the last two tiles dimmed (`11¹¹`, `12¹²` greyed with a "forgot" tag);
  `1 + 4 + 7 + 6 + 5 + 6 + 3 + 6 + 9 + 0 = 47` (error red, ✗ on the 7).
- L9 the two tiles light back up: `1 + 6 = 7`, `47 + 7 = 54` ✓ (green).

**variant** (chapter "Your turn: thirteen to eighteen")
- Question card: "What is the units digit of \(13^{13} + 14^{14} + \cdots + 18^{18}\)?" (no choices), Mark-sweep the sum.

**try2** pause card `<Countdown seconds={5}>`, the variant card still visible. Show NO loops or slots here.

**variant-answer** (chapter "Thirteen to eighteen: the answer")
- A 6-tile sum strip `13¹³ 14¹⁴ 15¹⁵ 16¹⁶ 17¹⁷ 18¹⁸` with empty slots.
- L1 `13¹³ → 13¹` (three `−4` hops), `ends in 3`; slot 3.
- L2 `14¹⁴`: loop 4, `even power → 6`; slot 6. `15¹⁵` → slot 5; `16¹⁶` → slot 6.
- L3 `17¹⁷ → 17¹` (four hops), slot 7; `18¹⁸ → 18²`, `ends like 8² = 64` (spotlight 4); slot 4.
- L4 `3 + 6 + 5 + 6 + 7 + 4 = 31`; the `1` rings, `units digit = 1` in success green + chime at the END of the line.

**recap** (chapter "Recap")
- L1 card row 1: "Adding or multiplying? Only the last digits matter." (mini `27 + 16 = 43` with spotlights).
- L2 card row 2: "Last digits of powers repeat every 1, 2 or 4 steps. Find where each power lands." (mini loops 5, 9, 7).
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Go hunt last digits!" />` (0-based line index 2).

## Numbers that must be on screen per line (shown == said)
- intro: 6. question L2: 1¹, 2², 3³; L3: 12¹²; L4: 0, 2, 4, 6, 7. asked L2: 12¹², 13 (and the full 8,916,100,448,256 as the
  thing being counted, OK because it IS "twelve to the twelfth").
- sol1-idea L2: 27 + 16 = 43, 7 + 6 = 13, 3; L3: 16 × 16 = 256, 6 × 6 = 36, 6.
- sol1-terms L1: 1¹, 1, 2², 4, 3³, 27, 7; L2: 4⁴, 4, 6, 4, 6, power 4, 6; L3: 5⁵, 5, 6⁶, 6; L4: 7⁷, 7, 9, 3, 1; L5: 4 steps,
  power 7, 1 lap, 3 more steps, 3; L6: 8⁸, 8, 4, 2, 6, power 8, 2 laps, 6; L7: 9⁹, 9, 1, 9, 1, 9; L8: 10¹⁰, 0, 11, 1, 11¹¹;
  L9: 12¹², 2¹², 2, 4, 8, 6; L10: power 12, 3 laps of 4, 6.
- sol1-add L1: 12 digits, 6, 29; L2: 6, 25, 29 + 25 = 54; L3: 4, C; L4: 9⁹.
- sol2 L1: 1, 2, 4 steps; L2: 4; L3: 1¹, 4⁴, power 1 to 4; L4: 5⁵, 5¹, 5, 6⁶, 6², 36; L5: 7⁷, 7³, 343, 8⁸, 8⁴; L6: 8⁴, 4,096,
  9⁹, two 4s, 9; L7: 10¹⁰, 10², 100, 11¹¹, 11³, 1,331; L8: 12¹², 12⁴, 2⁴, 16; L9: 12 digits, 54, 4; L10: 99⁹⁹.
- traps L1: D, 6, 9⁹, 1; L2: 1, 9, 8, 46; L3: A, 0, 4⁴, 8⁸, 12¹²; L4: 6; L5: three 6s, 18, 4 + 8 + 2 = 14, 4, 50, 0;
  L6: B, 2, 12¹², 2²; L7: 2², 4, 6, 2, 52; L8: E, 7, 10¹⁰, ten digits, 47; L9: 11¹¹, 12¹², 1 + 6, 7, 54.
- variant: 13¹³, 14¹⁴, 18¹⁸ (+ ⋯). variant-answer L1: 13¹³, 13¹, 3; L2: 14¹⁴, 6, 15¹⁵, 5, 16¹⁶, 6; L3: 17¹⁷, 17¹, 7, 18¹⁸,
  18², 8², 64; L4: 3, 6, 5, 6, 7, 4, 31, 1.
- recap: L2: 1, 2, 4.
- Never show the answer 4 / 54 before sol1-add L2–L3. Never show 31 or the variant's 1 before variant-answer L4 (not in traps,
  not on try2). Never show 9⁹ as "the sneaky one" before sol1-terms L7.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Last digit?"** with a red "Think it's 6?" sticker, or just **"Think it's 6?"** in red
(the trap, which is wrong, so it does not reveal the answer). Figure: the sum `1¹ + 2² + 3³ + ⋯ + 12¹²` big (KaTeX), with a
magnifier over the end of it and an empty dashed last-digit slot `?`. No 4, no 54, no loops filled in, no choice row, no
captions.

## meta.json text (step 7)
- **title** (65 chars): `AMC 8 Practice: Units Digit of a Sum of Powers — One Sneaky Power`
- **description**:
  ```
  AMC 8 practice problem on the units digit of a sum of powers, solved by following last-digit patterns (cycles) and knocking fours off the exponent. (Level 5 of 5)
  What is the units digit of 1^1 + 2^2 + 3^3 + ... + 12^12? The numbers are far too big to work out, but their last digits repeat in short patterns.
  Vantee tracks each power's last digit, shows a faster shrink-the-power trick, and explains every trap. Then try 13^13 up to 18^18 yourself.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `What is the units digit of 1^1 + 2^2 + 3^3 + ... + 12^12?\n(A) 0  (B) 2  (C) 4  (D) 6  (E) 7\n\nComment your answer before you watch the solution!`
