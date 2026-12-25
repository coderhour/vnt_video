# Builder brief: 2026-12-24-twos-missing-factorial

Question `amc_practice_amc10_mixed_template:c4-119` (AMC 10, level 4). Answer **27 = choice C** (A 6, B 21, C 27, D 28, E 34).
Variant (n from 2 to 40) = **19**. 58 lines. `verify.py` asserts every number below.
Hook: "surprise" (100! has exactly 97 twos). Sign-off: `<SignOff text="Happy solving!" />` on the last recap line.
Not a duplicate: `2026-12-21-four-binary-ones` and `2026-12-21-binary-bulbs-apart` count bits only; `2026-11-30-threes-in-3n-factorial`
counts 3s in a quotient by digit sums. None is "n! vs 2^(n−2)".

Title: "100! Hides Exactly 97 Twos. Why? | AMC 10 Number Theory" (55). Thumb hook: **"Always Short?"**
Pairs considered: this one; "Is n! Divisible by 2ⁿ⁻²?" + "How Often?"; "Count the 2s Inside n!" + "3 Missing?";
"720 = 16 × 45: A Factorial Secret" + "Only Four?"; "2 to 100: Which n! Has Enough 2s?" + "Two Short Is OK".
The winner beats "Is n! Divisible by 2ⁿ⁻²?" because a concrete odd fact (100 vs 97) makes you want the reason.

## Global rules
- **Block picture (the core visual):** a power of two = a row of that many small squares. "Halving" colours half of the squares green
  (`#0cc281`, darker/lighter tint per step), then half of what's left, and so on; the ONE last square stays with a red dashed outline
  (`#ef4343`) and label "1 short". 8 = 4 + 2 + 1 green + 1 red. 4 = 2 + 1 green + 1 red. 1 = just 1 red, no green.
  Every square is a unit; keep the same square size inside a scene. Never draw 32 or 64 as unit squares at that size: use plain
  labelled bars there (drawn to scale: 64 : 32 : 4), each ending in one red notch.
- Purple `#7b61ff` = block labels / shortage numbers. Green = twos we have. Red = twos missing (and trap cards).
- The word "short"/"shortage" always means n − (number of 2s in n!). Keep a small legend chip `shortage = n − (2s in n!)` during `sol2` and `sol2-list`.
- **Never before the line:** do not split 100 into 64 + 32 + 4 before `sol1-blocks` L10 (intro shows only "100" and "97").
  No 27, no "C" highlight, no `6 + 21` before `sol1-count` L6 (choice row and reveal excepted); 6 appears on L2, 21 on L4.
  Counters must not run through 27 or 28 beforehand. Variant: no 19 before `variant-sol` L4.
- `n!` and exponents in KaTeX: `2^{n-2}`; digits (exponent included) ≥ 48 px.
- `\lfloor \rfloor` never appears: write "half, rounded down".
- Captions are overridden in `narration.json` (keep them if a line is reworded: the key is the line text). Stage above y ≈ 860.

## Scenes
**intro** (figure at frame 0): big `100!` card with an arrow to `2^{97} × (odd number)`.
L1: "97" pulses green. L2: two bars, "100" and "97 twos", the 97 bar 3 units shorter (draw to scale), gap ringed in red "3 short", then "Luck?".

**question**: full prompt card from the scene's first frame: "For how many integers \(n\) with \(2\le n\le100\) is \(n!\) divisible by \(2^{n-2}\)?
(Here \(n!=1\cdot2\cdot3\cdots n\).)". L1 highlights the definition, L2 the range, L3 the condition. L4: choice row 6, 21, 27, 28, 34, each chip
pulsing as it is read, none kept highlighted. L5 name line.

**asked**: L1 `6! = 720 = 16 × 45`. L2 `16 = 2·2·2·2` (four 2 tiles) and `6 − 2 = 4` → "n = 6 counts ✓".
L3 goal pill: `2s in n! ≥ n − 2` = "at most two short".

**try1**: calm pause card, question + choices visible, `<Countdown seconds={5}>`.

**sol1-halve**: number tiles 1…12 in one row; under each tile stack its 2s. Right or below: running rows.
- L1 tiles appear, `12! = 1 × 2 × … × 12`.
- L2 a first `2` token drops under 2, 4, 6, 8, 10, 12; row `12 → 6`.
- L3 a second token under 4, 8, 12; row `6 → 3`.
- L4 a third token under 8; row `3 → 1` (note "half of 3, rounded down").
- L5 `6 + 3 + 1 = 10`, then `12 − 10 = 2` → red "2 short".

**sol1-blocks**: the key scene.
- L1 recipe strip: `12 → 6 → 3 → 1` with "halve · round down · add".
- L2 row of 8 squares; 4 turn green, then 2, then 1, in sync; `4 + 2 + 1 = 7`.
- L3 the last square gets the red dashed outline, "1 short".
- L4 small table: `2 → 1`, `4 → 2+1 = 3`, `8 → 7`, `16 → 8+4+2+1 = 15`; column "short: 1" on each row.
- L5 12 squares split into a block of 8 and a block of 4 (gap between). Halve both together: 4|2, then 2|1, then 1|0, matching 6, 3, 1
  from the last scene; labels "7 twos", "3 twos". Show `6 = 4 + 2`, `3 = 2 + 1`, `1 = 1 + 0`.
- L6 `7 + 3 = 10`; two red squares, "2 blocks → 2 short".
- L7 13 squares = 8 | 4 | 1; the lone square: `1 → 0` (half, rounded down).
- L8 that square turns red: "0 twos, 1 short" (13 is 3 short: `13! has 10 twos`).
- L9 rule banner: "n cut into different powers of 2: **shortage = number of blocks**". Small side note only: "= the number of 1s of n in base 2".
- L10 to-scale bars 64 | 32 | 4, each with one red notch: `100 − 3 = 97` ✓ callback to the intro's 3 short gap.

**sol1-count**:
- L1 two slots: "1 block" and "2 different blocks"; "3+ blocks" greyed with ✗.
- L2 chips 2, 4, 8, 16, 32, 64; counter "6 numbers" at line end.
- L3 seven chips 1, 2, 4, 8, 16, 32, 64 (the 1 chip slides in, note "1 alone is out of range, but it can be a partner").
- L4 `\dfrac{7 \times 6}{2} = 21`; flash two sample pairs one at a time: `8 + 4 = 12`, `4 + 2 = 6`.
- L5 `64 + 32 = 96 ≤ 100` ✓; "different pairs → different numbers".
- L6 `6 + 21 = 27`; choice C goes green; Answer chime at line END. One strong motion beat here.

**sol2**: legend chip from L1. No blocks in this scene.
- L1 mini table n / 2s in n! / shortage, filled for n = 2 (1, 1) and n = 4 (3, 1).
- L2 arrow 4 → 5: `5! = 4! × 5`, "5 is odd: no new 2s".
- L3 row n = 5 (3 twos, shortage 2); label "+1" in purple on the arrow.
- L4 `6! = 1·2·3·4·5·6`, tiles 2, 4, 6 light up. Also show 3 → 6 as a "×2" arrow.
- L5 `2·4·6 = 2^3 × (1·2·3) = 2^3 × 3!`; 1, 3, 5 greyed: "odd: no 2s".
- L6 `3 → 6: +3`, `2s: 1 → 4: +3`, "shortage 2 → 2, same!" Rule chips: "even → next odd: +1" and "×2: same".

**sol2-list**: a doubling table that grows (all rows left-aligned; × 2 arrows to the right).
- L1 top row `1 → 2 → 4 → 8 → 16 → 32 → 64`, the 1 greyed ("out of range"), label "shortage 1 · 6 numbers".
- L2 the first column below: 3, 5, 9, 17, 33, 65, each with a "+1" arrow from 2, 4, 8, 16, 32, 64.
- L3 rows fill: `3 6 12 24 48 96` / `5 10 20 40 80` / `9 18 36 72` / `17 34 68` / `33 66` / `65`; row counts 6, 5, 4, 3, 2, 1 on the right.
- L4 trace one back: `40 → 20 → 10 → 5 → −1 → 4` with the path glowing; 4 is in the top row.
- L5 `6+5+4+3+2+1 = 21`, `21 + 6 = 27` ✓ "same answer".
- L6 tip card: "Test one n → blocks" / "Build the list → doubling".

**traps**: one red card per choice; green chip `6 + 21 = 27` stays small in a corner.
- L1 A `6` : "powers of 2 only"; counterexample `6 = 4 + 2`, two short, allowed ✓.
- L2 B `21`: "exactly two short only"; `8 = one block` shown as better: `7 ≥ 6`.
- L3 D `6 + 21 + 1 = 28`: the chip n = 1 crossed out, `2 ≤ n`.
- L4 E `28 + 6 = 34`: the six power-of-2 chips drawn twice, second copy crossed out.

**variant**: card "For how many integers \(n\) with \(2\le n\le 40\) is \(n!\) divisible by \(2^{n-2}\)?" with 40 highlighted. No choices.

**try2**: pause card, variant visible, `<Countdown seconds={5}>`. Do not show 48.

**variant-sol**: L1 chips 2, 4, 8, 16, 32 → 5. L2 add chip 1: `\dfrac{6\times5}{2} = 15`. L3 `32 + 16 = 48 > 40` ✗ red, `15 − 1 = 14`
(small check: next biggest `32 + 8 = 40` ✓ fits). L4 `5 + 14 = 19`, Answer chime at line END.

**recap**: L1 the 8 | 4 block picture with its two red squares and "12! → 2 short". L2 `n! ÷ 2^{n−2}?` morphs into "1 or 2 blocks?". L3 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook, two lines at 96 px: "Always" / "Short?" ("Short?" in red). Figure on the right, big: the row picture of
8 squares as a 4 × 2 grid, 7 filled green with a white "2" in each and 1 red dashed empty square with "?"; under it `8!` in KaTeX.
True (8! has 7 twos) and shows neither 27 nor the block rule. Few large shapes, so it reads at 0.25 scale.

## Packaging
`meta.json` is written, `"mp4": "pending"`; replace the line `CHAPTERS` in the description with the chapter lines from `tts.py`.
