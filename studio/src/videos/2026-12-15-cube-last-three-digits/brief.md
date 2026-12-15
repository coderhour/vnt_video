# Builder brief: 2026-12-15-cube-last-three-digits

Question `amc_practice_amc10_number_theory_template:c4-137` (AMC 10, level 5): how many of the integers 0, 1, …, 999 are
the last three digits of some perfect cube (8 counts, since 2³ = 008)? Choices A 101, **B 505** (correct), C 625, D 808, E 1000.
`verify.py` asserts every number below. App-first (`"mp4": "pending"`): build scenes, voice, stills and the Thumb, but do NOT
render video.mp4.

Hook pattern: **which is bigger / guess first** ("more than half of the 1000 endings, or less?"; true answer 505 > 500, barely).
Sign-off: "Now go try the variant again without me!" (`SignOff text="Try the variant without me!"` or the full line).
59 narration lines. Line numbers below = global 1-based order (scene id).

Title: "Last 3 Digits of a Cube: How Many? | AMC 10 Number Theory" (57 chars). **Thumb hook: "More Than Half?"**
(pairs considered: "Cube Endings: More Than Half?" / "000 to 999?"; "Which Endings Can a Cube Have?" / "Is 002 Possible?";
"Not Every Ending Is a Cube's" / "Think It's 1000?"; "Last Three Digits of Perfect Cubes" / "More Than Half?".
Chosen: the title carries the search words "last 3 digits" + "cube" that a parent types, and the thumb carries the
guess-first hook from the intro with no shared word.)

## Global rules
- Never show 505 (or a highlight on choice B, or a "505" tally) before line 36. Chime at the END of line 36.
- Never show 101 / 808 / 1000 as a result before the traps scene, except: 101 as the mod-125 count on lines 42–43 (Solution 2,
  after the reveal) and the "1000 endings" of the intro/question. 625 appears legitimately as a cube ending on line 26
  (125, 375, 625, 875): show it as an ending chip `…625`, never next to the choice row, never highlighted alone.
- The variant's 63 appears only on line 56; its 21 only on line 55; its 3 remainders {0, 1, 3} on line 54.
- Endings are always shown as 3-digit strings with leading zeros: `008`, `027`, `016`, `000`. Write cubes in full when they fit
  (`13³ = 2197`) and mark the last three digits (green box on `197`).
- Notation on screen: "last 3 digits" boxes; in Solution 2 use "remainder ÷ 8" / "remainder ÷ 125" (no `mod` jargon; a small
  grey `mod 8` subscript is fine). Math ≥ 48 px, stage above y ≈ 860, captions are 2 lines max (`caption_digits` is on).
- Colours: family one (last digit 1,3,7,9) green `#0cc281`, family two (0) grey, family three (5) purple `#7b61ff`,
  family four (2,4,6,8) amber `#f59e0b`. Keep these four colours for the families in both solutions and in the
  (4+1)(100+1) box on line 46. Traps red `#ef4343`.

## Scenes

**intro** (lines 1–2, chapter "The question"; figure from frame 0). Centre: an odometer / 3-wheel counter rolling `000 → 999`
(stepping digits, no blur through values; it may stop on `999`). Beside it three small cube examples that land as the counter
rolls: `2³ = 8 → 008`, `7³ = 343 → 343`, `11³ = 1331 → 331` (last three digits boxed). Line 1: chip "1000 endings".
Line 2: a horizontal bar 0…1000 with a dashed marker at 500 labelled "half", and a big "?" over it. Do NOT fill the bar.

**question** (lines 3–7). Full question card by ~8 s: "How many of the integers 0, 1, 2, …, 999 are the last three digits of
some perfect cube? (For example, 8 counts because 2³ = 008.)" Line 4: highlight the example `2³ = 008`. Lines 5–6: choice row
A 101 · B 505 · C 625 · D 808 · E 1000 (each letter lights as said). Line 7: name line.

**asked** (lines 8–9). Line 8: a "machine": `n → n³ → keep last 3 digits`, e.g. `12 → 1728 → 728`. Line 9: a bucket labelled
"different endings" with a "?" counter (no number).

**try1** (line 10): pause card, Countdown 5, question + choices visible.

**sol1-setup** (lines 11–12, chapter "Solution 1: sort by the last digit"). Line 11: `(1000a + r)³ = r³ + (multiple of 1000)`
with a concrete example: `1012³ = 1036433728` and `12³ = 1728`, both ending boxed `728`. Line 12: four family cards appear
left to right (colours above): `ends in 1, 3, 7, 9` · `ends in 0` · `ends in 5` · `ends in 2, 4, 6, 8`, each with an empty count slot.

**sol1-odd** (lines 13–23). Family-one card enlarges; the other three shrink to a strip at the top.
- 13–14: table `1³ = 1`, `3³ = 27`, `7³ = 343`, `9³ = 729`.
- 15: arrows on the last digits: 1→1, 3→7, 7→3, 9→9 (crossing arrows for 3 and 7). Check "each once".
- 16–17: column `3³ = 27`, `13³ = 2197`, `23³ = 12167`, `33³ = 35937`; box the last two digits: `27, 97, 67, 37`; the tens digit
  in each is bold.
- 18: a **ring of ten digits** 0–9 (clock layout, 0 at top). Arrows hop 2 → 9 → 6 → 3, each labelled "+7".
- 19: `(n + 10)³ = n³ + 30n² + 300n + 1000`; underline `300n + 1000` grey "multiple of 100", highlight `30n²`.
- 20: `n ends in 3 → n² ends in 9`, `3 × 9 = 27 → jump 7`.
- 21: the ring keeps hopping in steps of 7 until all ten digits are lit: order 2, 9, 6, 3, 0, 7, 4, 1, 8, 5 (these are the tens
  digits of 3³, 13³, …, 93³; one hop per ~0.3 s, discrete). Side chips: `ends in 1 or 9: jump 3`, `ends in 7: 3 × 49 = 147 → jump 7`,
  `ends in 3: jump 7`. Small second ring for "+3" optional.
- 22: column `3³ → 027`, `103³ → …727`, `203³ → …427`, `303³ → …127`; the hundreds digit bold, hops 0 → 7 → 4 → 1 ("+7").
  Small line `(n + 100)³ = n³ + 300n² + (multiple of 1000)`.
- 23: a 4 × 10 × 10 block (4 last digits × 10 tens × 10 hundreds) → family-one count slot fills `400`.

**sol1-zero-five** (lines 24–26). Line 24: `10³ = 1000 → 000`, `20³ = 8000 → 000`; family-two slot `1`.
Line 25: `(5k)³ = 125 · k³`, "odd" tag. Line 26: `5³ = 125`, `15³ = 3375`, `25³ = 15625`, `35³ = 42875` with endings boxed
`125, 375, 625, 875`; a number line 0–1000 with ticks at the multiples of 125, the four odd ones lit purple. Family-three slot `4`.

**sol1-even** (lines 27–34).
- 27: `n even → n³ = 8 × (…)`, `no 5 in n → no 5 in n³`.
- 28: `1000 ÷ 8 = 125` multiples of 8, minus `1000 ÷ 40 = 25` multiples of 40 → `125 − 25 = 100`.
- 29: "100 candidates"; target chip `016 = 8 × 2`.
- 30: `2 → 2 + 125 = 127`.
- 31: `8 × 125 = 1000` with "invisible in the last 3 digits".
- 32: `127` ends in 7 → family one; `303³ = 27818127` ending boxed `127` (link back to line 22's `303³ → …127`).
- 33: `606 = 2 × 303`, `606³ = 8 × 303³`, `8 × …127 = …1016 → 016` ✓.
- 34: family-four slot `100`.

**sol1-total** (lines 35–36). Line 35: `400 + 1 + 4 + 100` built from the four coloured slots. Line 36: `= 505` (chime at line end),
choice B lit green, the intro's 0–1000 bar returns with 505 filled just past the 500 "half" marker.

**sol2** (lines 37–47, chapter "Solution 2: split 1000 into 8 × 125").
- 37: `1000 = 8 × 125`.
- 38: an ending card `e` with two dials: "remainder ÷ 8" and "remainder ÷ 125".
- 39: "each pair ↔ exactly one ending 0…999" (e.g. `251 → (3, 1)`; do NOT reveal 251's role yet beyond this, or use another
  example such as `016 → (0, 16)`).
- 40: table `n: 0 1 2 3 4 5 6 7`, `n³ ÷ 8 leaves: 0 1 0 3 0 5 0 7`; then the set `{0, 1, 3, 5, 7}` → "5".
- 41: `(5k)³ = 125k³ → remainder 0`.
- 42: "1, 2, 3, 4, 6, …, 124: all appear" (from the 400 family-one endings), count `100`.
- 43: `5` for 8, `100 + 1 = 101` for 125.
- 44: target `(3, 1)`: `3³ = 27 → 3` for 8, `1³ = 1` for 125.
- 45: `n = 251: 251 = 8 × 31 + 3 = 125 × 2 + 1`; `251³ = 15813251 → 3 and 1` ✓.
- 46: `5 × 101 = 505`; then a 2 × 2 box `(4 + 1)(100 + 1)` with cells `4 × 100 = 400` (green), `1 × 100 = 100` (amber),
  `4 × 1 = 4` (purple), `1 × 1 = 1` (grey), matching the family colours.
- 47: tip chip "parts with no common factor: 8 and 125".

**traps** (lines 48–51, chapter "Common traps"). One red trap card per line:
- A `101`: only the ÷125 dial, the ÷8 dial greyed out.
- C `625`: `5 × 125 = 625`; strike: `5³, 10³, … → all 0` (multiples of 5 collapse).
- D `808`: `8 × 101 = 808`; strike: remainders 2, 4, 6 for 8 never appear (`even³ = 8 × …`).
- E `1000`: `002?` ✗ "even cube → multiple of 8".

**variant** (line 52, chapter "Your turn: a variant"): card "How many of 0, 1, …, 99 are the last two digits of a perfect cube?"
**try2** (line 53): pause card, Countdown 5, variant card visible.
**variant-answer** (lines 54–56). 54: `100 = 4 × 25`; `n³ ÷ 4: 0, 1, 0, 3 → {0, 1, 3}` → 3. 55: `25 − 5 = 20` others + `0` → `21`.
56: `3 × 21 = 63` (chime at end).

**recap** (lines 57–59, chapter "Recap"): key-idea card "Split into parts with no common factor → count remainders for each →
multiply", with `1000 = 8 × 125 → 5 × 101`. Line 59: `<SignOff>`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "More Than Half?" at 96 px (no red needed; "Half" may be green). Figure: a big 3-wheel odometer
`000 … 999` with a cube `n³` feeding into it and two sample endings `008`, `343` boxed; under it a 0–1000 bar with a dashed
"500" marker and a "?" (bar NOT filled). No 505, no choices, no captions.
