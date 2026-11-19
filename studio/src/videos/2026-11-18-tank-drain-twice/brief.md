# Builder brief: 2026-11-18-tank-drain-twice

Question `amc_practice_amc8_arithmetic_template:c1-395` (no bank figure). Answer **C = 16** (each drain keeps the same
fraction: keep × keep = 36/64 = 9/16 = (3/4)², so each drain takes 1/4 of 64 = 16). Variant answer **15**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 47 lines. Hook pattern: which is bigger / guess first
(the guess = which drain takes more juice; payoff in `sol1-small` L4–L5: the first, 16 vs 12).
`caption_digits: true` is set. Add `captions` overrides where digits read oddly: fractions as `5/8`, `3/4`, `9/16`, `16/25`,
`4/5`, `7/16`; "sixty-four liter tank" → "64-liter tank"; "seventy-five liter" → "75-liter".

Choices (letters fixed): A `7`, B `14`, C `16`, D `24`, E `28`.
Prompt on screen: "A 64-liter tank is full of pure juice. Some liters are drained and the tank is refilled with water and
stirred. Then the same number of liters is drained again and the tank is refilled with water. Now the tank holds 36 liters
of juice. How many liters were drained each time?"

## Global rules
- **Never show 16 / "C" as a result before `sol1-small` L3.** (D = 24 is tested first in `sol1-big`; that's fine, it fails.)
  Never show 15 (or "1/5 of 75") before `variant-answer` L2. No slider/counter that sweeps through choice values.
- **Central object: the tank as an 8 × 8 grid of 64 one-liter cells** (a clear tank outline, cells with thin gaps).
  Juice cell = orange `#f5a524`, water cell = light blue `#7cc4f5`. Draining = removing whole ROWS of 8 from the top
  (cells slide out of a tap on the right into a "drained" tray); refilling = water cells drop back into the empty rows.
  **Stirring** = cells shuffle (seeded, deterministic) so water ends up spread EVENLY: exactly the same number of water
  cells in every row (16-drain: 6 juice + 2 water per row; 24-drain: 5 juice + 3 water per row). This is what makes
  "the second drain takes the same fraction of juice" visible. Never animate a shuffle through rows with uneven counts at
  the end; tween positions only, and land on the even layout.
- Counters beside the tank: "juice: __ L" (orange) and "water: __ L" (blue). They only change at the moments the
  narration says the new number.
- Before the pause (intro, question, asked, try1): **draw the drain OFF-scale / unknown**: the tank full (64 juice cells),
  a tap with a "? L" tag and a generic drained puddle, and an end tank labelled "36 L juice" drawn as a blended-color tank
  (NOT an 8×8 grid with 36 orange cells in a readable layout that shows 2 drained rows). Nothing that lets a viewer count
  16 or 28 rows/cells.
- Equation rows on a right panel, one idea per row, KaTeX ≥ 48 px, `\dfrac`, every row ends before x ≈ 1880. Stage above
  y ≈ 860. Trap red `#ef4343` for trap cards and strikes; success `#21c45d` for checks; primary `#0cc281`; text `#333`.
- No jargon on screen ("concentration", "ratio of squares", "exponential decay" are out). "keep" is the name for the
  fraction that stays: show it as a chip `keep` (purple `#7b61ff`).
- Shown == said: the numbers listed per line must be on screen during that line, and nothing extra.

## intro (1 line, chapter "The question")
- L0 (frame 0): the tank (full, orange) with a tap; two tap icons labelled "drain 1" and "drain 2", each with a "? L" tag,
  and a big "Which takes more juice?" with a 1 / 2 pair of buttons. Shown: nothing numeric.

## question (4 lines), full prompt + choices on screen by ~8 s
- L0: prompt card appears in full at the START of L0 (top); tank shrinks aside. Mark-sweep "64-liter tank" / "pure juice".
  Shown: 64.
- L1: mark "drained", "refilled with water and stirred". Tank: a vague (off-scale) drain + blue water swirl.
- L2: mark "the same number of liters is drained again".
- L3: mark "36 liters of juice" and the question. **At the END of L3 the choices row pops in** (A 7, B 14, C 16, D 24,
  E 28); not read. Shown: 36. Poster fallback: ~0.5 s after the choices appear.

## asked (3 lines)
- L0: name line (shared clip). Question card shrinks to the top.
- L1: start chip "start: 64 L juice" → arrow (two taps, "same size ?") → end chip "end: 36 L juice". Shown: 64, 36.
- L2: goal chip "size of each drain = ?"; a small tank icon after refill shows orange+blue with a "juice AND water" label
  (blended, off-scale).

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## sol1-big, Solution 1: test the choices (5 lines). Key visual: the 8×8 grid, drain D = 24 = 3 rows.
- L0: choice D chip highlighted "test D: 24 L". Grid full: 64 orange. Shown: 24.
- L1: top 3 rows (24 cells) slide out to the tray; counter juice 40. Then 24 blue cells drop into those rows. Row
  `64 - 24 = 40`. Shown: 64, 24, 40.
- L2: stir: shuffle so every row holds 5 orange + 3 blue. Row `\dfrac{40}{64} = \dfrac{5}{8}` with a small "÷ 8" note
  on top and bottom. Highlight one row: "5 of 8 are juice". Shown: 8, 40, 64, 5/8.
- L3: drain 3 rows again (24 cells); tray shows 15 orange + 9 blue, counted 5 + 5 + 5. Row
  `\dfrac{5}{8} \times 24 = 15`. Shown: 24, 5/8, 15.
- L4: row `40 - 15 = 25` (true, keep it unstruck) with a red tag beside it "need 36 → drain too big". Shown: 40, 15,
  25, 36.

## sol1-small (6 lines). Same grid, drain C = 16 = 2 rows.
- L0: reset grid to 64 orange; chip "test C: 16 L". Remove top 2 rows; row `64 - 16 = 48`; refill 16 blue. Shown: 16, 64, 48.
- L1: stir: every row 6 orange + 2 blue. Row `\dfrac{48}{64} = \dfrac{3}{4}`. Shown: 48, 64, 3/4.
- L2: drain 2 rows: tray shows 12 orange + 4 blue. Row `\dfrac{3}{4} \times 16 = 12`. Shown: 3/4, 16, 12.
- L3: row `48 - 12 = 36` ✓ (green); at the END of L3 the answer badge "16 L — choice C" + chime. Shown: 48, 12, 36, 16, C.
- L4: back to the intro's two taps: "drain 1: 16 L of juice" vs "drain 2: 12 L of juice" (orange bars, 16 vs 12, to scale
  now). Shown: 16, 12.
- L5: "drain 1" bar glows green "more juice!"; drain 2's tray shows its 4 blue water cells highlighted ("part is water").
  Shown: nothing new (16, 12 may stay).

## sol2, Solution 2: the fraction that stays (9 lines)
- L0: title chip "what fraction STAYS?".
- L1: a stirred tank (grid with blue spread evenly).
- L2: a generic drain from the stirred grid (no numbers): label "take some fraction of the TANK → take the SAME
  fraction of the JUICE". Shown: no numbers.
- L3: two tap icons "same size" + "full tank each time" → `keep` chip appears under each: "drain 1 keeps `keep`",
  "drain 2 keeps `keep`".
- L4: row `64 \times keep \times keep = 36`. Shown: 64, 36.
- L5: row `keep \times keep = \dfrac{36}{64} = \dfrac{9}{16}` with "÷ 4" on top and bottom. Shown: 36/64, 4, 9/16.
- L6: row `\dfrac{3}{4} \times \dfrac{3}{4} = \dfrac{3 \times 3}{4 \times 4} = \dfrac{9}{16}`; `keep = 3/4` chip. Shown:
  9/16, 3/4, 3×3, 4×4.
- L7: rows `\text{keep } \dfrac{3}{4} \Rightarrow \text{take } \dfrac{1}{4}` and `\dfrac{1}{4} \times 64 = 16` + "Same
  answer!" check. Shown: 3/4, 1/4, 64, 16.
- L8: small side card: "same share, again and again → keep × keep", tiny icon of two price tags (discount twice). No
  numbers.

## traps (6 lines), red trap cards, one per line (each card: choice letter + value + the working)
- L0: card E `28`: `64 - 36 = 28` "all juice lost, BOTH drains". Shown: 28, 64, 36.
- L1: card B `14`: `28 \div 2 = 14`, struck as a whole (strike `= 14` too); beside it the real losses `16 + 12 = 28`
  (green). Shown: 14, 28, 16, 12.
- L2: card A `7`: `16 - 9 = 7` under the fraction `\dfrac{9}{16}`. Shown: 7, 9/16, 16, 9.
- L3: same card: `\dfrac{7}{16} \text{ of the juice gone}`, row `\dfrac{7}{16} \times 64 = 28` → "7 sixteenths, not 7 liters".
  Shown: 7/16, 64, 28.
- L4: card D `24`: mini replay of sol1-big's result: "drain 24 → 25 L juice left" (≠ 36). Shown: 24, 25.
- L5: card "48?": `\dfrac{3}{4} \times 64 = 48` "what STAYS after one drain, not the drain". Shown: 3/4, 64, 48.

## variant, Your turn: a bigger tank (3 lines)
- L0: new card "Your turn!" + a tank labelled "75 L, pure juice" (blended color, off-scale; NOT a grid). Shown: 75.
- L1: two taps "same size ? L" each followed by a water refill icon.
- L2: end chip "48 L juice" + "drained each time = ?". Shown: 48. No choices.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, the variant card visible.

## variant-answer, Bigger tank: the answer (5 lines)
- L0: row `keep \times keep = \dfrac{48}{75} = \dfrac{16}{25}` with "÷ 3". Shown: 48/75, 3, 16/25.
- L1: rows `4 \times 4 = 16`, `5 \times 5 = 25`, then `keep = \dfrac{4}{5}`. Shown: 4×4, 16, 5×5, 25, 4/5.
- L2: row `\dfrac{1}{5} \times 75 = 15`; at the END of L2 the answer badge "15 L" + chime. Shown: 1/5, 75, 15.
- L3: check rows `75 - 15 = 60`, `\dfrac{60}{75} = \dfrac{4}{5}`. Shown: 75, 15, 60, 4/5.
- L4: rows `\dfrac{4}{5} \times 15 = 12`, `60 - 12 = 48` ✓. Shown: 4/5, 15, 12, 60, 48.

## recap (3 lines)
- L0: rule card: "Same drain, full stirred tank → the same fraction of juice stays." Tank icon with `keep` chip.
- L1: `\text{keep} \times \text{keep} = \dfrac{\text{end}}{\text{start}}` (words, no numbers).
- L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook at 96 px: **"Which Drain Takes More?"**; figure: the tank with orange juice and blue water
swirl, two taps labelled "1" and "2", each with a "? L" tag. No numbers that hint 16 / 12, no choices, no answer.

## meta.json (step 7)
- title: `Drain the Tank Twice: Which Takes More? | AMC 8 Mixture Problem`
- description:
```
A 64-liter juice tank is drained, refilled with water, then drained by the same amount again. 36 liters of juice are left. How much was drained each time?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on a juice-and-water mixture drained and refilled twice, solved by testing the choices and by tracking the fraction that stays. (Level 5 of 5)
Guess first: does the first drain or the second drain pull out more juice?
Then try a 75-liter tank on your own.

<chapter lines from tts.py>
```
- pinned_comment: `A 64-liter tank of pure juice is drained, refilled with water, then drained by the same amount again and refilled. 36 liters of juice are left. How many liters were drained each time, and which drain took out more juice? Comment your answer before you watch the solution!`
- question_id: `amc_practice_amc8_arithmetic_template:c1-395`, created `2026-11-18`, posts `[]`, no status.
