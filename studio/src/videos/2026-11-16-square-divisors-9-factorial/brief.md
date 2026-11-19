# Build brief: 2026-11-16-square-divisors-9-factorial

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-197` (difficulty 5). Answer **12, choice C**.
Variant (10 factorial) answer **30**. `narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning
(reword only for TTS, and list every reworded line). `caption_digits` is on, and `captions` in `narration.json` overrides 33
captions ("seven 2s"-style plurals, the "9!" notation, × rows). Keep them; if you reword a line, move its override key too.
Line numbers are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.
No figure in the bank. Key visuals: the **question card**, the **factor strip** (1…9 broken into prime dots), the **prime
columns** (dot stacks per prime, with even "choice brackets"), the **square table** (4 × 3), the **pair list of 72**, the **trap cards**.

Choices (letters fixed): A 8, B 10, C 12, D 16, E 30.

## Notation
- On screen the question writes `9! = 1 \cdot 2 \cdot 3 \cdots 9` exactly as the bank does. Elsewhere on screen "9!" is fine
  AFTER question L2 (where the voice explains it). The voice never says "exclamation" again and always says "nine factorial".
- Prime powers may show as `2^7` etc., but always with a word label under it the first time ("seven 2s"), since the voice says
  "seven twos", not "two to the seventh". No floor brackets, no Σ, no "mod".

## Global rules
- Never show 12 as a count (or a counter reaching it) before `sol1-choose` L5. Never show 30 as the variant answer before
  `variant-answer` L5. The square table (which has 12 cells) appears only at `sol1-choose` L6.
- No live counter sweeping 8 → 30 (they are choices). Choice brackets STEP from even count to even count (0, 2, 4, 6), never tween.
- Numbers/maths ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction appears (none needed).
- Do not show 362,880 (the voice never says it).

## Colors (one meaning each, whole video)
- prime **2** = blue `C.blue` #3c83f6, prime **3** = violet #7b61ff, prime **5** = amber #f59f0a, prime **7** = teal #14b8a6.
  A prime "dot" = a 44 px circle in that color with the digit inside (white, bold).
- Chosen (used in the square) = filled dot; not chosen = outline only (30% opacity).
- Traps red #ef4343, the answer success green #21c45d, primary #0cc281 for "counts" badges.

## Figure A: factor strip (sol1-primes)
Nine tiles `1`…`9` in one row, tile 150×110, number 64 px bold, x from 150 step 180 (tile left edges 150, 330, …, 1590), top y = 150.
Under each tile, its prime dots stacked vertically (start y = 300, step 54): 1 → none, 2 → [2], 3 → [3], 4 → [2,2], 5 → [5],
6 → [2,3], 7 → [7], 8 → [2,2,2], 9 → [3,3]. Below the strip (y ≈ 560–760): the tally rows.

## Figure B: prime columns (sol1-primes L7, sol1-even, sol1-choose, sol1-hook, sol2, traps, variant-answer, Thumb)
Four vertical stacks of dots, bottom-aligned at y = 760, step 62 up, column x = 260 (2s), 480 (3s), 700 (5s), 920 (7s).
Header labels 56 px above each: "2s", "3s", "5s", "7s" with the count chip ("7", "4", "1", "1").
9!: 7 blue, 4 violet, 1 amber, 1 teal. Right panel x ≈ 1080–1860 for KaTeX rows and choice chips.
A **choice bracket** is a green bracket on the left of a column covering the bottom k dots (k = the chosen count), with a
label "use k". Choice chips for a column are a row of small pills under it (e.g. `0  2  4  6`), each lit as said.

## Scenes

**intro** (chapter "The question", ≤ 8 s, ONE line). Frame 0: the full question card is ALREADY on screen across the top
(prompt ≥ 48 px: "How many positive divisors of 9! = 1 · 2 · 3 ⋯ 9 are perfect squares?" rendered with KaTeX, choice chips A–E
under it). Below it, centered: a big row `1 × 2 × 3 × 4 × 5 × 6 × 7 × 8 × 9` (64 px) that builds left to right on "Multiply
one through nine", then a chip under it **"160 divisors"** (amber, 72 px) pops on "one hundred sixty divisors" (with a small
"!" wiggle; no 12 anywhere).

**question** (question card stays; the hook row shrinks/fades)
- L1 "Hi, I'm Vantee." nothing new.
- L2 Mark-sweep the "9!" in the prompt, with a callout "9! = nine factorial".
- L3 callout grows to `9! = 1 × 2 × 3 × ⋯ × 9`, the factors popping one by one as the voice runs up to nine.
- L4 Mark-sweep "perfect squares" (and "positive divisors").
- L5 choice chips pulse as read (8, 10, 12, 16, 30).

**asked** (question card shrinks to the top strip; two concept cards on the stage)
- L1 card "divisor": `9! ÷ d` → "nothing left over" ✓.
- L2 card "perfect square": `4 = 2 × 2` (a 2×2 dot square drawing is a nice touch).
- L3 two chips: `4` → tags "divides ✓  square ✓" + green "counts"; `10 = 2 × 5` → "divides ✓  square ✗" + red "no".

**try1** (pause, hold 5): PauseCard, question + choices visible, `<Countdown seconds={5}>`.

**sol1-primes** (chapter "Solution 1: count the primes"; Figure A)
- L1 the nine tiles appear; title chip "primes = building blocks".
- L2 dots appear under 4 (2,2), 6 (2,3), 8 (2,2,2), 9 (3,3) as each is said; 2, 3, 5, 7 get their single dot at the same time
  (they are primes themselves); tile 1 gets a small "no primes" tag.
- L3 all blue dots glow tile by tile: 2 → "1", 4 → "2", 6 → "1", 8 → "3" (small count tags above the dots).
- L4 row `1 + 2 + 1 + 3 = 7` → chip "seven 2s".
- L5 violet dots glow: 3 → "1", 6 → "1", 9 → "2"; row `1 + 1 + 2 = 4` → chip "four 3s".
- L6 amber dot under 5 and teal dot under 7 glow: "one 5", "one 7".
- L7 all dots fly down into Figure B columns (7, 4, 1, 1); row `9! = 2^7 \cdot 3^4 \cdot 5 \cdot 7` with word labels
  "seven 2s · four 3s · one 5 · one 7". Keep Figure B from here on.

**sol1-even** (Figure B moves left/shrinks; right panel)
- L1 row `6 \times 6 = (2 \cdot 3) \times (2 \cdot 3)` with the dots colored.
- L2 dots regroup: two blue, two violet → tags "2s: 2 (even)", "3s: 2 (even)"; side note "squaring doubles every count".
- L3 the reverse: a loose pile of dots with even counts (2 blue, 2 violet, the same 36 dots, unlabelled) splits into two
  identical halves, each "2 · 3": "half × half = a square ✓". Label halves only by their dots (no new numbers).

**sol1-choose** (Figure B full; right panel rows)
- L1 title "even number of each prime".
- L2 under the 2s column: chips `0 2 4 6`, each lit as said; the bracket steps 0 → 2 → 4 → 6 on the column; "0 = leave them all out"
  tag on "zero is even too"; count chip "4 choices".
- L3 under the 3s: chips `0 2 4`, bracket steps; "3 choices".
- L4 5s column: a ghost second dot appears above the single 5 with a red ✗ "two 5s won't fit"; chip `0` "1 choice";
  then the same for 7: `0` "1 choice".
- L5 row `4 \times 3 \times 1 \times 1 = 12` → reveal (the one strong beat), Answer badge "C", chime at the END of the line.
- L6 the square table (replaces Figure B on the right half or full stage): columns headed by blue "0, 2, 4, 6 twos",
  rows by violet "0, 2, 4 threes":
  ```
  1    4    16    64
  9    36   144   576
  81   324  1296  5184
  ```
  Top row appears on "one, four, sixteen, sixty-four"; on "times nine" an arrow "× 9" between rows and rows 2 and 3 drop in.
  Cell text ≥ 52 px. Keep the table for sol1-hook.

**sol1-hook** (table small on the left, Figure B small, rows right)
- L1 the 2s column gets chips `0 1 2 3 4 5 6 7` (all lit) → "8 choices"; the 3s column chips `0 1 2 3 4` → "5 choices".
- L2 5s and 7s: chips `0 1` "in / out" → "2 choices" each.
- L3 row `8 \times 5 \times 2 \times 2 = 160`; the hook chip "160 divisors" returns, beside a green chip "12 squares". (12 is
  already revealed here.)

**sol2** (chapter "Solution 2: list the square roots"; Figure B left, "k" shown as a box labelled "the number")
- L1 a box "?" with `? × ? = square divisor` (no letter: the voice never says one). The "?" box is "the number" all scene.
- L2 two copies of "?" each holding 3 blue dots → 6 blue fit inside the 7-dot 2s column ✓; then 4 dots each → 8 > 7, the 8th dot
  overflows the column in red ✗. Chip "at most three 2s".
- L3 two copies of 2 violet dots → 4 fill the 3s column exactly ✓. Chip "at most two 3s".
- L4 5s/7s: a doubled amber dot overflows ✗, same for teal ✗: "no 5, no 7".
- L5 rows `2 \cdot 2 \cdot 2 = 8`, `3 \cdot 3 = 9`, `8 \times 9 = 72`; chip "? divides 72".
- L6 pair list appears: `1 × 72`, `2 × 36` (each pair as two chips joined by a line).
- L7 `3 × 24`, `4 × 18`, `6 × 12`, `8 × 9` appear as said.
- L8 counter "6 pairs → 12 divisors" → "12 squares ✓" (check mark, matches Solution 1).
- L9 small "when?" card: "want to SEE every square, not just count".

**traps** (chapter "Common traps"; one card per choice, left: card, right: small Figure B for the edited columns)
- L1 card A (8): the 9 tile with its two violet dots, one dot greyed: "9 = 3 × 3 forgotten".
- L2 3s column shows only 3 dots; chips `0 2` → "2 choices"; row `4 \text{ (2s)} \times 2 = 8` ✗ red.
- L3 card D (16): 3s chips `0 2 4 6` → row `4 \text{ (2s)} \times 4 = 16`.
- L4 the "6" chip goes red: six dots overflow the 4-dot 3s column ✗.
- L5 card B (10): the square table with two cells greyed out — 1296 and 5184 — and a "10 found?" tag ✗.
- L6 the 5184 cell is highlighted: `72 \times 72 = 5184` (voice says "seventy-two times seventy-two"; the 5184 value is visible in
  the table cell, fine). Chip "count choices → none missed".
- L7 card E (30): row `4 \text{ (2s)} \times 3 \text{ (3s)} = 12`, `30 > 12` ✗ "too many".
- L8 habit card: "Break into primes → count the even choices for each → multiply".

**variant** (chapter "Your turn: ten factorial"): card "How many positive divisors of 10! = 1 · 2 · 3 ⋯ 10 are perfect squares?"
L1 builds `1 × 2 × ⋯ × 9 × 10` with the "× 10" highlighted; L2 shows "10!" label = "ten factorial". No choices.

**try2** (pause, hold 5): PauseCard with the variant card visible, `<Countdown seconds={5}>`.

**variant-answer** (Figure B, updated)
- L1 tile `10 = 2 × 5`: one blue dot and one amber dot fly into the 2s and 5s columns.
- L2 columns now 8, 4, 2, 1 with chips "eight 2s, four 3s, two 5s, one 7".
- L3 2s chips `0 2 4 6 8` → "5 choices"; 3s `0 2 4` → "3 choices".
- L4 5s chips `0 2` → "2 choices"; 7s `0` → "1 choice".
- L5 row `5 \times 3 \times 2 = 30` reveal, chime at END of the line.
- L6 chips `9! → 12` and `10! → 30`, and the E chip from the question lights up ("choice E = 30 for 10!").

**recap** (chapter "Recap")
- L1 summary card: Figure B small with even brackets; "square = even number of each prime".
- L2 flow row "primes → even choices for each → multiply".
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Go find hidden squares!" />` (`at()` is 0-indexed: 2 = the third line).

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Which divisors are SQUARES?"** ("SQUARES" in red). Figure: big `9! = 1 · 2 · 3 ⋯ 9`
on top and Figure B's four colored dot columns (7 / 4 / 1 / 1) below, with the "160 divisors" amber chip. No 12, no table,
no choices, no captions.

## meta.json text
- title: `AMC 8 Practice: Perfect Square Divisors of 9! — Out of 160 Divisors` (67 chars)
- description line 1: `AMC 8 practice problem on counting the perfect square divisors of 9 factorial (1 × 2 × 3 × ⋯ × 9), solved by counting primes and by listing square roots. (Level 5 of 5)`
- description lines 2–4:
  `Multiply 1 through 9 and you get a number with 160 divisors. How many of them are perfect squares?`
  `Vantee breaks 9! into primes, shows what makes a number a perfect square, then checks the count a second way, and explains every wrong choice.`
  `Then try the variant: the perfect square divisors of 10 factorial.`
  (then a blank line and the chapter lines from tts.py)
- pinned_comment: `How many positive divisors of 9! = 1 × 2 × 3 × ⋯ × 9 are perfect squares? 8, 10, 12, 16 or 30? Comment your answer before you watch the solution!`
