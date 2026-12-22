# Builder brief: 2026-12-21-four-slices-one-pizza

Question `amc_practice_amc10_mixed_template:c2-016` (AMC 10, level 5): how many quadruples (a, b, c, d) of positive integers,
a ≤ b ≤ c ≤ d, satisfy 1/a + 1/b + 1/c + 1/d = 1? Answer **14 (C)**. Variant (1/a + 1/b + 1/c = 3/4, a ≤ b ≤ c) answer **6**.
`verify.py` asserts every number below. 60 lines, about 6:30. Hook pattern: real-world setup (four friends split a pizza).
Related earlier video: `2026-11-15-polygons-around-point` solved 1/b + 1/c = 1/6 with the same factor trick (its
"b × c rectangle minus two strips" picture can be reused for `trick` L3–L4). This video's core is different: bound the
smallest of four, then nest cases.

**Title**: "1/a+1/b+1/c+1/d = 1: How Many Ways? | AMC 10 Number Theory" (58 chars).
**Thumb hook**: "Think It's 13?" (13 = the bank's tempting choice: forgetting 4, 4, 4, 4). No word shared with the title.
Pairs considered: (1) the chosen one; (2) "Four Unit Fractions Make 1: How Many? | AMC 10 Number Theory" + "Missed One?";
(3) "Split a Pizza Into 4 Unit Slices | AMC 10 Number Theory" + "1/? Four Times"; (4) "Egyptian Fractions Adding to 1 |
AMC 10 Number Theory" + "Find Them All"; (5) "Don't Miss 4, 4, 4, 4! | AMC 10 Number Theory" (gives a solution away).
The equation title won over (2): it is exactly what a kid or parent types/pastes into search, and it leads with the problem itself.

## Global rules
- Never show 14 as a total (or "C" highlighted) before `total` L1 ("The answer is C, fourteen!"). Case subtotals (5, 3, 1, 1,
  10, 2, 1, 1) are fine, but NO running grand total anywhere in Solution 1: it would pass through 12 and 13 (choices).
- Never show 6 as the variant total before `variant-answer` L5.
- Never show 4, 4, 4, 4 before `a3-a4` L4 (it is the trap of choice B; keep it out of the hook, examples and thumb).
- Line numbers are 1-based within each scene (L1 = first line).
- Math on screen as KaTeX ≥ 48 px, always `\dfrac` (fractions shrink fast). Keep the stage above y ≈ 860.
- Spoken "one over six" = `\dfrac16`. Spoken quadruple "two, four, six, twelve" = `(2, 4, 6, 12)`.
- Colors: green `#21c45d` = a quadruple that works (✓); red `#ef4343` = rejected / traps (✗); primary `#0cc281` for the
  "a" level of the case tree, secondary `#7b61ff` for the "b" level.
- Pizza: a circle (pie). Whenever a slice is drawn with a label, its angle must be TRUE to size (1/2 = 180°, 1/3 = 120°,
  1/42 ≈ 8.6°, …). Never draw "approximate" slices.

## Persistent layout from `bound-a` to `total`: the case board
Left half: the pizza (circle ~ r = 230 at (470, 430)) showing what is eaten and what is left for the current case
(eaten slices filled with soft colours and labelled `\dfrac1a` etc., leftover wedge outlined in dashed grey with its fraction).
Right half: the **case board**, a compact tree that grows as each case is finished:
```
a = 2 → b = 3 : 5    b = 4 : 3    b = 5 : 1    b = 6 : 1      (= 10)
a = 3 → b = 3 : 2    b = 4 : 1                                 (= 3)
a = 4 → 1
```
During each b-case, the working (test list) replaces the board on the right, then folds back into its board cell.
Found quadruples go in a green list strip (small chips, ≥ 40 px) along the top; they stay for the traps chapter.

## Scenes

**intro** (chapter "The question", ≤ 8 s). Frame 0: a pizza cut into four TRUE-size slices 1/2, 1/3, 1/7, 1/42, each labelled
`\dfrac1?` (question marks, not the numbers), four little friend icons/initials around it. L2: a big "How many ways?" with the
slices pulsing once. Do not show 4, 4, 4, 4 or equal quarters.

**question**. Full question card by ~8 s: "How many quadruples (a, b, c, d) of positive integers with a ≤ b ≤ c ≤ d satisfy
`\dfrac1a+\dfrac1b+\dfrac1c+\dfrac1d=1`?". L1 highlight `a \le b \le c \le d`; L2 highlight the equation and a small tag
"repeats allowed"; L3 choice row A 12 · B 13 · C 14 · D 15 · E 16 (KaTeX chips).

**name**: "Hi, I'm Vantee." (shared clip). Question stays visible.

**asked**. L1: card "4 unit fractions → sum 1", tag "each set once, smallest first". L2: example pizza TRUE-size: 1/2, 1/4, 1/8, 1/8,
with `\dfrac12+\dfrac14+\dfrac18+\dfrac18=1` and the chip `(2, 4, 8, 8)` (green ✓). This is one of the 14, fine to show.

**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**bound-a** (chapter "Solution 1: biggest slice first").
- L1: `a \le b \le c \le d` with arrows → `\dfrac1a \ge \dfrac1b \ge \dfrac1c \ge \dfrac1d`; tag "biggest slice = 1/a".
- L2: pizza with four slices that are each visibly a bit under a quarter, leaving a red gap (no labels), and the words
  "four slices, each under a quarter → less than 1". Do NOT write 1/4 + 1/4 + 1/4 + 1/4 = 1 (that shows 4, 4, 4, 4 early).
- L3: `\dfrac1a \ge \dfrac14 \Rightarrow a \le 4`.
- L4: `a = 1`: whole pizza in red ✗ ("nothing left"). Result chips `a = 2, 3, 4` in primary green; the case board appears with three empty rows.

**a2-bound**. Pizza: half eaten (`\dfrac12`), leftover half dashed with `\dfrac12`.
- L1: `1 - \dfrac12 = \dfrac12` for three slices.
- L2: `\dfrac1b \ge \tfrac13 \cdot \dfrac12 = \dfrac16`.
- L3: `\dfrac1b < \dfrac12`; result `b = 3, 4, 5, 6` (purple chips). Board row a = 2 gets four empty b-cells.

**b3**. Pizza: 1/2 + 1/3 eaten; leftover `\dfrac16` (60° wedge).
- L1: `\dfrac12 - \dfrac13 = \dfrac16`.
- L2: `\dfrac1{12} \le \dfrac1c < \dfrac16` (say why: bigger of two → at least half of 1/6).
- L3–L5: a test table, one row per c, filled on the word: c = 7 → `\dfrac16-\dfrac17=\dfrac1{42}` ✓ (L3), c = 8 → `\dfrac1{24}` ✓ (L3),
  c = 9 → `\dfrac1{18}` ✓, c = 10 → `\dfrac1{15}` ✓, c = 12 → `\dfrac1{12}` ✓ (L4), c = 11 → `\dfrac5{66}` red ✗ (L5; keep the row
  in its slot between 10 and 12, filled on L5). Each ✓ drops its chip (2, 3, 7, 42) … (2, 3, 12, 12) into the green strip.
  L5: board cell "b = 3 : 5".

**b456**.
- L1: leftover `\dfrac12-\dfrac14=\dfrac14`; range `4 < c \le 8`.
- L2: rows c = 5 → `\dfrac1{20}` ✓, c = 6 → `\dfrac1{12}` ✓, c = 8 → `\dfrac18` ✓ (c = 7 row left blank in its slot).
- L3: c = 7 → `\dfrac3{28}` ✗; board "b = 4 : 3".
- L4: leftover `\dfrac12-\dfrac15=\dfrac3{10}`; `\dfrac1c \ge \tfrac12\cdot\dfrac3{10}=\dfrac3{20}` → `5 \le c \le 6` (show `c \le 6\tfrac23` small).
- L5: c = 5 → `\dfrac1{10}` ✓ (chip (2, 5, 5, 10)); c = 6 → `\dfrac2{15}` ✗; board "b = 5 : 1".
- L6: leftover `\dfrac12-\dfrac16=\dfrac13`; `6 \le c \le 6`; chip (2, 6, 6, 6) ✓; board "b = 6 : 1".
- L7: board row a = 2: `5 + 3 + 1 + 1 = 10`.

**a3-a4**. Pizza: 1/3 eaten.
- L1: `1-\dfrac13=\dfrac23`; `\dfrac1b \ge \tfrac13\cdot\dfrac23=\dfrac29` → `b \le 4\tfrac12`.
- L2: `b = 3, 4`; for b = 3: `\dfrac23-\dfrac13=\dfrac13`.
- L3: c = 4 → `\dfrac1{12}` ✓ (3, 3, 4, 12); c = 6 → `\dfrac16` ✓ (3, 3, 6, 6); c = 5 → `\dfrac2{15}` ✗.
- L4: b = 4: `\dfrac23-\dfrac14=\dfrac5{12}`; `\dfrac1c \ge \dfrac5{24}` → `4 \le c < 5` → c = 4, leaves `\dfrac16` ✓ (3, 4, 4, 6).
  Board row a = 3: `2 + 1 = 3`.
- L5: a = 4: pizza in four TRUE quarters, green ✓ (4, 4, 4, 4); board row a = 4: 1. (First time 4,4,4,4 appears.)

**total**. Board sum `10 + 3 + 1 = 14` lands on the word "fourteen"; choice C lights green; the one strong motion beat + soft chime at
the END of the line. All 14 chips in the strip.

**trick** (chapter "Solution 2: the factor trick"). Equation rows on the right, one idea per row, in-between rows shown:
- L1: `\dfrac1c+\dfrac1d=\dfrac16`.
- L2: `\times\,6cd` tag → `6d + 6c = cd`.
- L3: `cd - 6c - 6d = 0` → `cd - 6c - 6d + 36 = 36`. Optional (reuse polygons-around-point): c × d rectangle with a 6-wide strip and
  a 6-tall strip cut off; the 6 × 6 corner cut twice, added back once.
- L4: `(c-6)(d-6) = 36`.

**trick-pairs**.
- L1: factor-pair chips `1\times36,\ 2\times18,\ 3\times12,\ 4\times9,\ 6\times6`.
- L2: each chip gets +6 on both numbers → `(7,42), (8,24), (9,18), (10,15), (12,12)` (same five as b3's table, matched by a glow).
- L3: `\dfrac14`: `(c-4)(d-4)=16` → `1\times16, 2\times8, 4\times4` → (5, 20), (6, 12), (8, 8).
- L4: case a = 2, b = 6: `\dfrac13`: `(c-3)(d-3)=9` → `1\times9 \to (4,12)`, `3\times3 \to (6,6)`; strike (4, 12) in red with tag "c < b".
- L5: `\dfrac3{10}` with tag "not 1/n: test by hand".
- L6: summary tag "leftover = 1/n + long list → factor trick".

**traps** (chapter "Common traps"). One red card per choice, each with its sum:
- L1: card B 13: `14 - 1 = 13`, the chip (4, 4, 4, 4) fading out, tag "equal numbers allowed".
- L2–L3: card A 12: `14 - 2 = 12`, chips (2, 5, 5, 10) and (3, 4, 4, 6) fading, tag "skipped 3/10 and 5/12".
- L4: card D 15: `14 + 1 = 15`; chip (2, 6, 4, 12) in red with an arrow re-sorting it to (2, 4, 6, 12), which is already in the strip.
- L5: card E 16: `14 + 2 = 16`; chip (4, 4, 3, 6) re-sorted to (3, 4, 4, 6), already in the strip.

**variant** (chapter "Your turn: a variant"). Card: `\dfrac1a+\dfrac1b+\dfrac1c=\dfrac34`, `a \le b \le c`, "How many triples?".
Pizza with three-quarters outlined (no slice sizes).

**try2**: pause card, `<Countdown seconds={5}>`, variant visible.

**variant-answer**.
- L1: `\dfrac1a \ge \tfrac13\cdot\dfrac34=\dfrac14` → `a \le 4`; `a = 1` ✗ (1 > 3/4) → a = 2, 3, 4.
- L2: `\dfrac34-\dfrac12=\dfrac14` → `(b-4)(c-4)=16` → (2, 5, 20), (2, 6, 12), (2, 8, 8).
- L3: `\dfrac34-\dfrac13=\dfrac5{12}`; b = 3 → `\dfrac1{12}` → (3, 3, 12); b = 4 → `\dfrac16` → (3, 4, 6).
- L4: `\dfrac34-\dfrac14=\dfrac12` → (4, 4, 4).
- L5: `3 + 2 + 1 = 6` on "Six triples!", chime at line end.

**recap** (chapter "Recap"). Three short rows: "Smallest number → biggest slice → bound it", "Then the next number, case by case",
"Each set once, in order, repeats allowed". L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 13?" at 96 px, "13" in red `#ef4343`. Figure: a big pizza cut into four TRUE-size slices
1/2, 1/3, 1/7, 1/42 (same as the intro), each labelled `\dfrac1{?}` in white, plus the equation `\dfrac1a+\dfrac1b+\dfrac1c+\dfrac1d=1`
under it. No 14, no 4,4,4,4, no choice row.
