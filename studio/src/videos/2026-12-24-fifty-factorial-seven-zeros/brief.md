# Builder brief: 2026-12-24-fifty-factorial-seven-zeros

Question `amc_practice_amc10_number_theory_template:c2-072` (AMC 10, level 4). Answer **27 = choice C** (A 7, B 25, C 27, D 54, E 64).
Variant (30!, exactly 3 zeros) = **25**. 59 lines, about 6:40. `verify.py` asserts every number below.
Hook: "real-world setup" (people use base ten, computers base two). Sign-off: `<SignOff text="Keep that pencil moving!" />` on the last recap line.
Not a duplicate: other factorial videos count base-10 zeros or one prime (`factorial-zeros-double`, `sevens-in-factorial`, `twos-missing-factorial`);
`base-two-three-zeros` compares zeros of n itself. None asks for a base.

Title: "Same Number, 12 Zeros or 47? | AMC 10 Number Theory" (51). Thumb hook: **"Base 7? Nope!"**
Pairs considered: this one; "50! Ends in 7 Zeros. In Which Base? | AMC 10 Number Theory" + "Not Base 7!"; "Make 50! End in 7 Zeros" + "Pick a Base";
"The Base Where 50! Loses 5 Zeros" + "12 → 7?"; "54 Works, 64 Works. Smaller?" + "Go Lower!".
The winner beats the runner-up because one number with two zero counts is a puzzle in itself, and the thumb adds a separate trap.

## Global rules
- Colours per prime, same everywhere: 2 = blue, 3 = purple `#7b61ff`, 5 = orange, 7 = teal, 11+ = grey. Green `#0cc281` is only for "exactly 7 zeros" / right answers,
  red `#ef4343` only for traps and crossed-out bases.
- **Core visual = prime tokens packed into groups.** A base is a "recipe" box (18 = [2][3][3]); each full box filled = one zero. The scarce prime runs out, and leftover tokens stay outside the last box.
  Keep one token = one prime factor. Show every token for 3s, 5s and 7s (22, 12, 8). For the 47 twos use a bar labelled "47" or small tokens; never draw a wrong count.
- Supply chips, once built, stay in a strip: `2: 47 · 3: 22 · 5: 12 · 7: 8 · 11: 4 · 13+: ≤ 3`.
- Say "prime 7" vs "7 zeros" on screen: always write the word "zeros" next to a zero count (many 7s in this video).
- **Never before the line:** no highlight of 27 / choice C, no "27 → 7 zeros" and no 3×3×3 before `sol1-answer` (choice row and pause card show 27 neutrally). In `sol1-walk` the strip ends at 26 with the next tile hidden as "?".
  Don't mark 54 or 64 as "7 zeros" before `sol2-idea` / `sol2-list`. Variant: no 25 as an answer before `variant-sol` L6 (L5 shows the group 5 × 5, and its label "base 25" comes with L6).
  Counters must not run through a choice value or stop at 7 early.
- Factorials, exponents and fractions in KaTeX, digits ≥ 48 px. Write "rounded down", never floor symbols. Don't print all 65 digits of 50!; draw it as a long number bar with only its tail shown.
- Captions are overridden in `narration.json` ("captions", keyed by the exact line text): if a line is reworded, update its key. Stage above y ≈ 860.

## Scenes
**intro** (figure at frame 0): one long bar "one giant number" (don't name it yet). Left: a person writing, "base 10". Right: a computer, "base 2".
L1 pulses the two sides. L2 left tail `…000000000000` with "12 zeros", right tail `…000…0` with "47 zeros" (if the zeros are drawn one by one, draw exactly 12 and 47; else use "…0 (47 zeros)").

**question**: full prompt card from the first frame: "Here \(n!\) means \(1\times2\times\cdots\times n\). What is the smallest base \(b\ge2\) for which \(50!\), written in base \(b\), ends in exactly \(7\) zeros?"
L1 highlights the definition, L2 "smallest base", "b ≥ 2" and 50!, L3 "exactly 7 zeros", L4 choice row (each pulses, none stays lit), L5 name line.

**asked**: L1 the intro bar returns labelled `50!`; `base 10 → 12 zeros`, `base 2 → 47 zeros`. L2 third row `base ? → exactly 7 zeros`, with 6 and 8 struck out. L3 "smallest" underlined; two neutral "?" bases with an arrow to the left one.

**try1**: calm pause card, question + choices visible, `<Countdown seconds={5}>`.

**sol1-idea**:
- L1 `600 = 6 × 10 × 10`: each 10 slides out and turns into one trailing 0 of 600.
- L2 `N = (rest) × b × b × … × b` with an arrow to `…0 0 … 0`: one b, one zero. Small note "in base b, multiplying by b adds a 0".
- L3 `12 = 3 × 2 × 2`; place row 8, 4, 2, 1 over digits 1, 1, 0, 0; `8 + 4 = 12`; both zeros ringed and linked to the two 2s.
- L4 goal pill: `50! = b × b × b × b × b × b × b × (rest)`, "exactly 7 b's; the rest has no more b in it".

**sol1-supply**: rows build one per line, then collapse into the supply strip.
- L1 `50! = 1 × 2 × … × 50`, "count the primes".
- L2 tiles 5, 10, …, 50 (ten); one 5 token under each; a second under 25 and 50. `10 + 2 = 12`.
- L3 `16 + 5 + 1 = 22` with labels "multiples of 3 / of 9 / of 27". This 27 is just a multiple of 3: no emphasis.
- L4 halving chain `50 → 25 → 12 → 6 → 3 → 1` "rounded down", then `25 + 12 + 6 + 3 + 1 = 47`.
- L5 tiles 7, 14, 21, 28, 35, 42, 49; 49 = 7 × 7 gets two tokens. `7 + 1 = 8`.
- L6 tiles 11, 22, 33, 44 → 4; "13 and up: at most 3" (13, 26, 39).

**sol1-walk**: base strip 2…26 as tiles (5 rows of 5, reading order), then a hidden "?" tile. Supply strip on top. Each line colours and labels its group; the zero count sits in each tile.
- L1 11, 13, 17, 19, 22, 23, 26 → grey, "≤ 4 zeros", crossed out.
- L2 7, 14, 21 → teal, "8 zeros"; side: `14 = 2 × 7`, 8 sevens fill 8 boxes and 2s are left over. (3s are 22, also plenty.)
- L3 5, 10, 15, 20 → orange, "12 zeros"; side note for 20 = 2 × 2 × 5: 47 twos make 23 pairs, so the 5s run out first.
- L4 25 = 5 × 5: 12 fives pack into 6 pairs → "6 zeros", crossed out.
- L5 the ten left glow: 2, 3, 4, 6, 8, 9, 12, 16, 18, 24.
- L6 `18 = 2 × 3 × 3`: 22 threes pack into 11 pairs, twos left over → "11 zeros".
- L7 fill all ten: 2→47, 3→22, 4→23, 6→22, 8→15, 9→11, 12→22, 16→11, 18→11, 24→15. Banner "lowest: 11 zeros". All crossed out.

**sol1-answer**: L1 the "?" tile flips to 27, `27 = 3 × 3 × 3` recipe box. L2 22 tokens pack into 7 boxes of 3, 1 left over: `22 = 7 × 3 + 1`. L3 "exactly 7 zeros ✓", choice C goes green, Answer chime at line END. The one strong motion beat.

**sol2-idea**:
- L1 `54 = 2 × 27 = 2 × (3 × 3 × 3)` recipe box: a [2] piece and a [3 3 3] piece.
- L2 two gauges: "2: 47 groups" and "3 3 3: 7 groups"; the short gauge decides → "54: 7 zeros".
- L3 the [2] piece drops away; gauge stays at 7; `54 → 27`, "same 7 zeros".
- L4 general recipe box with pieces such as [2 2] [3] [5]; the one that runs out first is ringed. Use base 60 as the sample: 4→23, 3→22, 5→12; keep the 5.
- L5 `60 → 5`: "12 zeros → 12 zeros", "base got smaller".
- L6 banner "smallest base = p × p × … × p (one prime)". A single copy of the prime counts too: show `p, p², p³, …`.

**sol2-list**: table with columns prime / supply / group size → groups.
- L1 header; target "7 groups".
- L2 `47 ÷ 5 → 9`, `47 ÷ 6 → 7` ✓ `2^6 = 64`.
- L3 `22 ÷ 3 → 7` ✓ `3^3 = 27`.
- L4 `5: 12, then 6`; `7: 8, then 4` "skips 7 ✗" for both. Add grey row `11+: at most 4 ✗`.
- L5 64 vs 27; 27 circled green, "same answer ✓".
- L6 tip card: "Short list → walk up" / "Long list → scarce piece".

**traps**: one red card per choice, the matching choice chip lit; small green chip "27 → 7 zeros" in a corner.
- L1 A `7`: seven tiles 7…49, 49 = 7 × 7 → `7 + 1 = 8 zeros ✗`.
- L2 B `25`: `7 zeros × 2 fives = 14 needed`, `12 available` → 6 zeros ✗.
- L3 D `54`: "7 zeros ✓, smallest ✗", `54 = 2 × 27`.
- L4 E `64`: `64 = 2^6`, `47 ÷ 6 → 7 zeros ✓`, "smallest ✗", arrow to `27 = 3^3`.

**variant**: card "What is the smallest base in which \(30!\) ends in exactly 3 zeros?" L1 rings 30!, L2 "smallest" and "exactly 3 zeros".
**try2**: pause card with the variant visible, `<Countdown seconds={5}>`.

**variant-sol**:
- L1 supply strip with working: `2: 15+7+3+1 = 26`, `3: 10+3+1 = 14`, `5: 6+1 = 7`, `7: 4`.
- L2 `26 ÷ 7 → 3` , `2^7 = 128` (side note: 6 at a time still gives 4).
- L3 `14 ÷ 4 → 3`, `3^4 = 81` (side note: 3 at a time still gives 4).
- L4 `7: 4, then 2 ✗`, `11+: at most 2 ✗`.
- L5 7 five-tokens pack into 3 pairs, 1 left over: `7 = 3 × 2 + 1`.
- L6 128, 81, 25 side by side; `5^2 = 25` goes green; chime at line END.

**recap**: L1 `50! = 27 × … × 27 × (rest)` with 7 copies → 7 zeros. L2 recipe box with the scarce piece ringed. L3 SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Base 7? Nope!"** ("Nope!" in red). Figure: big `50!` over a number bar whose tail is exactly seven zeros `…0000000` (glowing),
with a small subscript tag "base ?". Never show 27, no choice row, nothing else.
