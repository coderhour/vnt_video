# Builder brief: 2026-12-01-hundred-hypotenuses

Question: amc_practice_amc10_mixed_template:c1-818 (AMC 10, level 5). Answer **42 = choice D** (index 3).
Variant (1 to 70): **28**. `verify.py` asserts every number below. 58 narration lines.
Hook pattern: which is bigger / guess first ("more numbers work, or fail?"; reveal: 42 work, 58 fail).
Sign-off: `<SignOff text="Keep exploring!" />` on the last recap line.

## Shared figures

- **Triangle T** (maths coords, y up, 1 unit = 90 px): right angle at (0,0), legs along +x (length 4) and +y (length 3),
  hypotenuse from (4,0) to (0,3). Right-angle square mark at the origin. Labels: legs "3", "4", hypotenuse "n" (or a number
  when a specific triangle is shown). Keep the 3:4 shape true for 3-4-5 / 6-8-10; for 5-12-13 redraw with legs 5 and 12 at a
  smaller unit (true proportions, never reuse the 3-4-5 shape with other labels).
- **Hundred grid G**: 10×10 cells of 1..100, row r = 10r+1..10r+10 (so multiples of 5 are the 5th and 10th columns).
  Cell ≈ 62 px, grid ≈ 620×620, right half of the stage (x ≈ 1180–1800, y ≈ 160–780). Numbers ≥ 28 px inside cells is fine
  (grid labels), but every number the voice says must also appear big (≥ 48 px) in a side row/pill.
  Shading colours: one colour per base prime family (5 = primary green, 13 = purple, 17 = amber, the rest = teal);
  doubles (65, 85) get a red ring when flagged.

## Scenes

**intro** (≤ 8 s, figure from frame 0): triangle T with "n ?" on the hypotenuse + grid G unshaded (all neutral).
Line 2: two pills "Work" vs "Fail" with "?" (no counts). Nothing shaded yet (no answer leak).

**question**: question card (full prompt text in KaTeX), choices row A 11, B 20, C 37, D 42, E 44 (line 4, light up one
by one as read). Triangle T small at the side.

**asked**: line 1 highlight hypotenuse of T (sweep along it) + "longest side, opposite the right angle". Line 2 labels
3, 4, 5 on T and show `3^2+4^2=5^2` (9 + 16 = 25). Line 3: "SOME" emphasised: Mark under "some triangle".

**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-scale** (chapter "Solution 1: find the base triangles"):
- L1 pill "Strategy: building blocks first".
- L2 triangle T scales ×2 (ghost of 3-4-5 inside), labels morph to 6, 8, 10; row `6^2+8^2=10^2` (36 + 64 = 100).
- L3 on grid G shade the multiples of 5 column-by-column (5, 10, 15 … 100) with a running counter (do NOT say 20 here;
  counter may stop at the column visuals, no total pill until sol1-count).
- L4 reverse: 6-8-10 shrinks back to 3-4-5; caption chip "basic = no common factor".

**sol1-recipe**: right panel rows, one per line:
- L1 chips "m > k".
- L2 `\text{legs: } m^2-k^2,\ \ 2mk`
- L3 `\text{hypotenuse: } m^2+k^2`
- L4 chips "no common factor" + "one odd, one even".
- L5 plug m=2, k=1: `4-1=3`, `2\cdot2\cdot1=4`, `4+1=5`; triangle T lights 3, 4, 5. Check tick.

**sol1-table**: a table of m² + k² (rows m = 2..9, columns k), only valid (coprime, opposite parity, ≤ 100) cells filled:
(2,1)5 (3,2)13 (4,1)17 (4,3)25 (5,2)29 (6,1)37 (5,4)41 (7,2)53 (6,5)61 (7,4)65 (8,1)65 (8,3)73 (9,2)85 (7,6)85 (8,5)89 (9,4)97.
- L2/L3: collect the 14 distinct values into a sorted strip as they are read (65 and 85 appear twice in the table; strip shows each once).
- L4: 25, 65, 85 get a grey strike + "= 5 × …" tags (25 = 5×5, 65 = 5×13, 85 = 5×17).
- L5: remaining 11 boxed: 5, 13, 17, 29, 37, 41, 53, 61, 73, 89, 97, label "11 base numbers, all prime".

**sol1-count**:
- L2–L4: count row builds: 5→20, 13→7, 17→5, 29→3, 37→2, 41→2, then 53, 61, 73, 89, 97 → 1 each (grouped "5 × 1").
  Grid G shades each family in its colour as it is read (13: 13 26 39 52 65 78 91; 17: 17 34 51 68 85).
- L5 row `20+7+5+3+2+2+5=44`.
- L6 cell 65 red ring + tag "5 × 13"; L7 cell 85 red ring + "5 × 17".
- L8 small note `5\times29=145>100`, `13\times17=221>100`.
- L9 row `44-2=42`, Answer reveal D 42 (chime at line END).
- L10 pills from the hook update: "Work 42" vs "Fail 58", Fail pill grows (100 − 42 = 58 shown).

**sol2** (chapter "Solution 2: the prime rule sieve"):
- L1–L2: the 11 primes in a row; under each, `÷4` remainder "R 1" pops one by one (5 = 4·1+1, 13 = 4·3+1, …); show at least 5 = 4+1, 13 = 12+1, 17 = 16+1 explicitly.
- L3 rule card: "n works ⇔ n has a prime factor with remainder 1 when ÷ 4".
- L4 3, 7, 11 with "R 3" in red, small 7 with "no triangle".
- L5–L8 fresh grid G (unshaded), sieve prime by prime, counting ONLY newly shaded cells: 5 → +20, 13 → +6 (65 already shaded,
  flash it), 17 → +4 (85 flash), 29 → +3, 37 → +2, 41 → +2, 53/61/73/89/97 → +1 each.
- L9 row `20+6+4+3+2+2+5=42` + check "same answer".
- L10 compare chips: "Recipe table: finds the base numbers" vs "Prime rule: skip the table".

**traps** (chapter "Common traps") one red card per line, each with its sum:
- A 11: "only the 11 primes" + 6-8-10 triangle (10 not prime, still works).
- B 20: grid with only the 5-columns shaded; 5-12-13 triangle (true proportions) with 13 highlighted as missed.
- C 37 (L3–L4): table cut at 50; missing 53, 61, 73, 89, 97 shown in red; sum `42-5=37`.
- E 44: `20+7+5+3+2+2+5=44`, 65 and 85 each shown twice, then struck once.
- D 42 stays green in the choices strip at the side.

**variant** (chapter "Your turn: a variant"): card "n from 1 to 70". **try2**: pause card 5 s.

**variant-sol**: primes row 5, 13, 17, 29, 37, 41, 53, 61 (8 primes); multiples row 14, 5, 4, 2, 1, 1, 1, 1 → `14+5+4+2+1+1+1+1=29`;
65 red ring "counted twice", 85 struck "> 70"; `29-1=28`, answer pill 28 (chime at line end).

**recap** (chapter "Recap"): L1 scale picture 3-4-5 → 6-8-10; L2 three icons: "base primes" → "count multiples" → "no doubles".
L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb
Chip "AMC 10 Practice". Hook (96 px): **"More Yes, or No?"** (shares no key word with the title).
Figure: big triangle T with "n" on the hypotenuse in purple + a small 10×10 grid of 1–100 with a few neutral "?" cells,
nothing shaded by family (no answer).
Title: "Which Numbers Can Be a Hypotenuse? | AMC 10 Number Theory" (57 chars).
