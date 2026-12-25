# Builder brief: 2026-12-24-league-games-84-45

Question `amc_practice_amc10_number_theory_template:c3-023`: for how many integers 1 ≤ n ≤ 1260 is n(n − 1) divisible by 84 and n(n + 1) divisible by 45?
Answer **B, 8** (189, 225, 504, 540, 729, 945, 1044, 1260). Variant: n ≤ 180, 36 | n(n − 1), 15 | n(n + 1) → **4** (9, 45, 144, 180).
`verify.py` asserts every number below. Hook pattern: **real-world setup** (soccer league: n teams, each hosts every other once = n(n − 1) games).
Sign-off: `SignOff text="Keep that pencil moving!"` on recap L2. `caption_digits: true`.

Title: "Two Tests, 1,260 Numbers: Who Passes? | AMC 10 Divisibility". Thumb hook: **"Think It's 16?"**
Pairs considered: (1) the chosen one; (2) "84 Before, 45 After: Which n Fit? | AMC 10 Divisibility" + "Think It's 16?";
(3) "How Many Numbers Fit Both Rules? | AMC 10 Number Theory" + "Two rules clash"; (4) "The Prime Two Rules Fight Over | AMC 10
Number Theory" + "Which one?"; (5) "n(n−1) by 84, n(n+1) by 45 | AMC 10 Divisibility" + "How many n?".
(1) beat (2) because it reads without knowing the problem; (3) has no number and (4) hints at the method.

## Global rules
- Never show the count 8, "2 × 1 × 2 × 2", a "winners" list or choice B highlighted before sol1-count L4. Never show any of the eight winners before
  sol2-filter L2. Never show the variant's 4 or its winners before variant-answer L3 (and "2 × 1 × 2" not before L3).
- Never write "remainder 8" for n + 1 = multiple of 9 (it reads like the answer): write "n + 1 is a multiple of 9".
- "4" as a FACTOR must not look like choice A: factor tiles are coloured tiles, choices are the choice chips.
- Colours: 4 = green `#0cc281`, threes (3 and 9) = purple `#7b61ff`, 5 = orange `#f59e0b`, 7 = blue `#2f80ed`. Pass = `#21c45d` check, fail = `#ef4343` cross.
- Stage above y ≈ 860, maths ≥ 48 px. Colour is never the only cue: always a tick, cross or label too.
- Widget "neighbours": three tiles in a row, `n-1`, `n`, `n+1` (centres x = 660, 960, 1260, y ≈ 470, 200 × 130 px). A bracket ABOVE over the
  n−1, n tiles labelled `84`; a bracket BELOW under the n, n+1 tiles labelled `45`. Reuse in asked, sol1, traps, variant, recap (36 / 15 in the variant).
- Widget "checklist" (right side, x ≥ 1420): rows `4`, `9`, `5`, `7`, each gets its option count as it is earned. Never multiply them before sol1-count L4.

## Scenes
**intro** (L0–L1, figure from frame 0): a 5 × 5 host/guest table (rows "host", columns "guest", five team shirts in different colours AND letters
A–E), cell 100 px, centred x ≈ 620; diagonal cells grey with "–" (no team plays itself). L0: the 20 other cells fill row by row with small balls (row A first).
L1: right side `5 \times 4 = 20` small as the example, then big `n(n-1)` with labels "hosts" under n and "guests" under n − 1.

**question** (L0–L3): the full question card is up from L0, complete by ~8–10 s: "For how many integers n with 1 ≤ n ≤ 1260 is n(n − 1) divisible by 84
and n(n + 1) divisible by 45?" L0 highlight `1 \le n \le 1260`; L1 highlight `n(n-1)` & 84, then `n(n+1)` & 45, small league tag beside the second
"one more team". L2: choice row (A) 4 (B) 8 (C) 12 (D) 16 (E) 24, each lit equally as read. L3: name line; everything stays.

**asked**: L0 neighbours widget, "before" over n − 1, "after" over n + 1, brackets 84 and 45. L1: tiles become 20, 21, 22; row `21 \times 20 = 420 = 84 \times 5`,
green check on the 84 bracket. L2: row `21 \times 22 = 462 = 45 \times 10 + 12`, red cross on the 45 bracket; stamp "21 fails".

**try1**: `PauseCard`, `<Countdown seconds={5}>`, question card + choices visible.

**sol1-split** (chapter): L0: `84` and `45` as big blocks. L1: 84 splits into tiles 4 | 3 | 7, attached to `n(n-1)`. L2: 45 splits into 9 | 5, attached to `n(n+1)`.
L3: the purple 3 and the purple 9 pulse, a dashed link between them, label "threes in both rules".

**sol1-threes** (the aha scene): number line of 10 ticks labelled by position only, every third tick purple ("multiple of 3").
- L0: slide a two-wide window over the line (tick to tick, no tween between ticks): it never holds two purple ticks. `3` steps bracket.
- L1: tiles n and n + 1 with the 9 tile: "3 here, 3 there" split struck out red; "all of the 9 on ONE of them".
- L2: case "n + 1 is a multiple of 9": n + 1 purple; n and n − 1 stay plain with red "no 3". 
- L3: 84 bracket flashes red "needs a 3", cross; word "crash!" (the scene's strong beat, no sound).
- L4: case "n is a multiple of 9": n purple; both brackets get a green check. Checklist row `9`: "n = multiple of 9 → 1 option".

**sol1-others**: neighbours widget left, checklist right.
- L0: n − 1 and n as odd/even pair: "only one is even → it has the whole 4". L1: `n \div 4`: remainder 0 or 1; checklist `4`: 2 options.
- L2: 7 on n or n − 1: remainder 0 or 1; checklist `7`: 2 options. L3: 5 on n or n + 1: remainder 0 or 4 (label "4 means n + 1 is a multiple of 5");
  checklist `5`: 2 options.

**sol1-count**: L0: four remainder dials (4, 9, 5, 7 positions) and `4 \times 9 \times 5 \times 7`. L1: `= 1260` mixes ↔ `1260` numbers, two equal bars.
L2: two numbers a, b with the same four remainders: `b - a` divisible by 4, 9, 5 and 7 ⇒ by 1260; "too far apart to both fit in 1 to 1260".
L3: one-to-one arrows, "every mix exactly once". L4: the checklist counts travel into `2 \times 1 \times 2 \times 2 = 8` (order 4, 9, 5, 7), `Answer` 8,
choice B highlighted, chime at the END of the line.

**sol2-families** (chapter): L0: heading "Make a list" (don't show winners yet). L1: `9 \mid n` as words "n is a multiple of 9", and "5 divides n or n + 1".
L2: family 1 row: 45, 90, 135, … (jump arrows "+45"). L3: family 2 row: 9, 54, 99, …; show 9 + 1 = 10, 54 + 1 = 55, 99 + 1 = 100 in orange. L4: "+45" jumps on row 2, "start 9".

**sol2-filter**: family 1 = grid of 28 cells, 4 rows × 7 columns, cell 150 × 90 px, numbers 45m, m = 1…28 (45 … 1260), digits ≥ 34 px here is OK because
winners are repeated at ≥ 56 px in the winners row.
- L0: grid 1 full. The caption "28 numbers each". L1: cells failing the 4 test fade; the 14 kept have m ≡ 0, 1 mod 4:
  45, 180, 225, 360, 405, 540, 585, 720, 765, 900, 945, 1080, 1125, 1260.
- L2: 7 test: kept 225, 540, 945, 1260 turn green with ticks (drop to the winners row as named).
- L3: swap to grid 2 (45m + 9, m = 0…27: 9 … 1224); fade failures of both tests, 189, 504, 729, 1044 turn green, join the winners row.
- L4: `4 + 4 = 8`, winners row sorted: 189, 225, 504, 540, 729, 945, 1044, 1260; one check line `189: 188 = 4·47, 189 = 9·21 = 7·27, 190 = 5·38`; chime.
- L5: card "Need the numbers? → Solution 2". L6: card "Just a count? → Solution 1".

**traps** (chapter): one red card per wrong choice, the sum on the card, neighbours widget with the example's numbers beside it.
- L0: D 16: `2 \times 2 \times 2 \times 2 = 16` ("n + 1 may hold the 9": forgot the 3 in 84). L1: tiles 223, 224, 225: 225 = 9 × 25; under 223 and 224 "no 3"; 84 bracket red cross, 45 bracket green.
- L2: E 24: `2 \times 3 \times 2 \times 2 = 24` ("multiple of 3 is enough": remainders 0, 3, 6 by 9). L3: tiles 83, 84, 85: `84 \times 85 = 7140`, 84 = 3 × 28 "one 3", 45 bracket red cross.
- L4: A 4: `1 \times 1 \times 2 \times 2 = 4` ("4 must divide n"). Tiles 224, 225, 226: 224 = 4 × 56, green check on 225 "it works!".
- L5: C 12: `2 \times 1 \times 3 \times 2 = 12` ("5 may divide n − 1"). L6: tiles 35, 36, 37: orange 5 on 35; `36 \times 37 = 1332` red cross on the 45 bracket
  (84 bracket is a green check: `36 \times 35 = 1260 = 84 \times 15`).

**variant** (chapter): L0–L1 card "For how many integers n with 1 ≤ n ≤ 180 is n(n − 1) divisible by 36 and n(n + 1) divisible by 15?" (no choices).
**try2**: `PauseCard`, `<Countdown seconds={5}>`, variant card visible.

**variant-answer**: L0: 36 → 4 | 9 (on n(n − 1)), 15 → 3 | 5 (on n(n + 1)), purple link. L1: neighbours widget with 36 above and 15 below: n − 1 purple "multiple of 9",
n and n + 1 "no 3", red cross on the 15 bracket. L2: checklist 9: 1 option, 4: 2 options, 5: 2 options. L3: `2 \times 1 \times 2 = 4`, Answer 4,
then chips 9, 45, 144, 180 with `9 \times 8 = 72 = 36 \times 2`, `9 \times 10 = 90 = 15 \times 6`; chime at the end.

**recap** (chapter): L0: 84 → 4 | 3 | 7 and 45 → 9 | 5 with the purple link. L1: neighbours widget, purple only on n, "threes: 1 option". L2: `SignOff` at line start.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice"; hook **"Think It's 16?"** at 96 px, "16" in red. Figure: the neighbours widget, big (three tiles n−1, n, n+1; `÷ 84` bracket above the left
pair, `÷ 45` bracket below the right pair, digits ≥ 90 px). No purple hint on n, no 8, no captions, no choice row.
