# Build brief: 2026-12-21-divisor-sum-twice

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-236` (difficulty 5). Answer **3** (choice C,
index 2): n = 2, 4, 16. Variant (same range 1 to 25, S(S(n)) = 2n + 1) answer **2** (n = 3, 7).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (topic only): `2026-11-19-sum-of-divisors`** (AMC 10 divisor-sum Core Formula, divisor grid + brackets), also
`2026-12-01-divisors-sum-to-168`, `2026-11-30-odd-divisor-sums`. Keep visuals different: NO divisor grid, NO
"(1 + p + p²)(1 + q)" bracket product here. This video's visual is a two-step **chain** `n → S(n) → S(S(n))` and a
**25-row table** built in groups.

**No figure.** Number theory: no drawing, nothing to scale, no off-scale concern.

Bank prompt (verbatim on the question card): "Let \(S(n)\) be the sum of all the positive divisors of \(n\). For how many
numbers \(n\) from \(1\) to \(25\) is \(S(S(n)) = 2n\)?"
Choices (in this order, lettered A–E): 1, 2, 3, 4, 5.

Hook pattern: **surprise claim** ("Add up 2's divisors, then that total's divisors. Martin lands on exactly double!").
It shows only that n = 2 works, which every kid finds first; it rules out no choice and names no shortcut.

## TTS notes
- "S of n", "S of S of n", "two n", "two n minus one", "two n plus one" are written for the voice. If `--check` hears "es"
  as "is"/"as", or "two n" as "to n"/"twin", reword minimally (e.g. "the sum S of n", "two times n") and list the change.
- Reveal lines are "Three numbers! Choice C." and "Two numbers!" (a noun, so the digit captions don't read as 3! / 2!).

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s: both appear together on question L1 ("Hi, I'm Vantee.").
  Later question lines only highlight parts of the card / pulse chips.
- Never show 3 as the answer, a ✓ on the C chip, "3 winners" or any count of winners before sol1-rest L8. Each winner
  row (2, 4, 16) gets its own green ✓ when said, but NO running counter ("winner #1/#2/#3") anywhere.
- Never show the variant's answer 2, its winners 3 and 7 highlighted, or "2n + 1" values before variant-answer L2. The
  variant and try2 cards show only the variant question (no choices, no table).
- The pre-pause scenes (intro, question, asked, try1) show only the 2 → 3 → 4 chain; never 16, 31, 32, "prime + 1",
  "2n − 1" or "powers of 2" before try1.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line. Every spoken result stays on
  screen ≥ 2 s.
- Notation on screen: `S(n)`, `S(S(n))`, `2n`, `2n + 1`, `2n − 1`. KaTeX ≥ 56 px, numbers ≥ 48 px, no `\tfrac`.
  No chained false equations: write `S(8) = 15` and `S(15) = 24` as two rows, never `S(8) = 15 → 24 = 16`.
  "≠" is allowed for misses (`24 ≠ 16`).
- Colors: winners success `#21c45d` with ✓; misses error `#ef4343`; primes get a small violet `#7b61ff` "prime" tag.
  Trap cards in error red.
- Answer reveals (sol1-rest L8, variant-answer L5): chime at the END of the line. Strong motion beat only there.

## Shared visual: the chain and the table
**Chain** = three rounded number tiles with arrows: `n  →  S(n)  →  S(S(n))`, then a compare tag against `2n`
(green "= 2n ✓" or red "≠ 2n"). Arrow labels: "add divisors".
**Table** (from sol1-start on): columns `n | S(n) | S(S(n)) | 2n`, rows added in GROUPS (not 1..25 order), each group
with a light colored group label on the left: "1", "primes", "powers of 2", "9 and 25", "S(n) ≥ 2n", "the rest". 25 rows
don't fit at 48 px: use two panels side by side (left panel: 1, primes, powers of 2 = 13 rows; right panel: 9 and 25,
S(n) ≥ 2n, the rest = 12 rows), rows ~56 px tall, table digits 48 px. The active group sits large in the center; finished,
already-spoken groups shrink into the side panels (scale 0.6 is fine for those). Winners' rows stay green and visible to the end of sol1.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the chain big, center: `2 → ? → ?`. On "2's divisors" the middle tile fills **3**; on "that total's divisors"
the last tile fills **4**; on "exactly double" a green "double!" tag pops over the 4. A small name tag "Martin" above the
chain. Numbers: 2, 3, 4 (no "1 + 2" sums: not spoken).

### question, 4 lines
Chain shrinks to top-left (scale 0.5). Prompt card center AND the choice row under it both come in on L1 ("Hi, I'm Vantee."), so they're up by ~4 s.
- L2: highlight "sum of all the positive divisors of n" → definition chip `S(n) = sum of all divisors of n`.
- L3: highlight "from 1 to 25" and "S(S(n)) = 2n". Numbers: 1, 25, 2.
- L4: the A–E chips (already on screen since L1) pulse one by one as named: A 1, B 2, C 3, D 4, E 5.

### asked, 2 lines
Right panel "What we know".
- L1: row "Step 1: add the divisors of n. Step 2: add the divisors of that total." Numbers: 2 (as "2 steps").
- L2: row "Goal: S(S(n)) = 2n" and the small chain `2 → 3 → 4 = 2 × 2` from the intro returns beside it. Numbers: 2, 3, 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-start (chapter "Solution 1: check every n"), 4 lines
- L1: empty table header `n | S(n) | S(S(n)) | 2n` slides in. No numbers.
- L2: fact card (keep visible, top-right, until sol1-primes ends): "prime p: divisors 1 and p → S(p) = p + 1". Numbers: 1.
- L3: row `1 | 1 | 1 | 2`, the last two cells compared: red "1 ≠ 2". Numbers: 1, 2.
- L4: row `2 | 3 | 4 | 4`; "prime" tag on the 3; green ✓ and `4 = 2 × 2`. Numbers: 2, 3, 4.

### sol1-primes, 4 lines
Group label "primes".
- L1: rows 3, 5, 7, filling cells as said: `3 | 4 | 7`, `5 | 6 | 12`, `7 | 8 | 15` (2n cells still empty). Numbers: 3, 4, 7, 5, 6, 12, 8, 15.
- L2: fill 2n cells 6, 10, 14; each row red ≠. On "Seven came close" pulse the 7 row: `15 ≠ 14`. Numbers: 6, 10, 14, 7, 15.
- L3: row `13 | 14 | 24 | 26`, red `24 ≠ 26`. Numbers: 13, 14, 24, 26.
- L4: rows 11, 17, 19, 23 with ONLY n and S(S(n)) cells filled: 28, 39, 42, 60, and one red tag over the four rows:
  "way past double" (S(n) and 2n cells for these four stay as a faint dash: those numbers aren't spoken).
  Numbers: 11, 17, 19, 23, 28, 39, 42, 60.

### sol1-powers, 3 lines
Group label "powers of 2".
- L1: row `4 | 7 | 8 | 8`, "prime" tag on 7, green ✓. Numbers: 2, 4, 7, 8.
- L2: row `8 | 15 | 24 | 16`; under 15 a grey tag "not prime"; red `24 ≠ 16`. Numbers: 8, 15, 24, 16.
- L3: row `16 | 31 | 32 | 32`, "prime" tag on 31, green ✓. Numbers: 16, 31, 32.

### sol1-rest, 8 lines
- L1: group "9 and 25": row `9 | 13 | 14 | 18`, "prime" tag on 13, red `14 ≠ 18`. Numbers: 9, 13, 14, 18.
- L2: row `25 | 31 | 32 | 50`, red `32 ≠ 50`. Numbers: 25, 31, 32, 50.
- L3: group "S(n) ≥ 2n": row `6 | 12 | 28 | 12`; under it a rule chip "S(m) is always more than m (m > 1)" with an
  up-arrow "only climbs". Numbers: 6, 12, 28.
- L4: rows 12, 18, 20, 24 with S(n) cells 28, 39, 42, 60 and red tags "> 2n" (S(S(n)) and 2n cells: dash).
  Numbers: 12, 18, 20, 24, 28, 39, 42, 60.
- L5: group "the rest": rows 10, 14, 15, 21, 22 (only the n cells). Numbers: 10, 14, 15, 21, 22.
- L6: fill their S(S(n)) cells 39, 60, 60, 63, 91 and one red tag "way past double". Numbers: 39, 60, 91, 63.
- L7: zoom out to the whole table; the three green rows 2, 4, 16 glow. Numbers: 2, 4, 16. No count yet.
- L8: big "3 numbers" + the C chip turns green ✓ (strong beat, chime at line end). Numbers: 3.

### sol2 (chapter "Solution 2: why powers of two win"), 5 lines
Center column of equation rows (one idea per row).
- L1: chain with a prime middle tile: `n → prime p → p + 1`. No numbers.
- L2: rows `S(n) + 1 = 2n` then `S(n) = 2n − 1`. Numbers: 1, 2.
- L3: `1 + 2 + 4 = 7` and `7 = 2 × 4 − 1` (show the divisors 1, 2, 4 as blocks of size 1, 2, 4 lining up one short of a
  block of 8 → a one-cell gap: the visual "aha"). Numbers: 1, 2, 4, 7.
- L4: small table `n: 2, 4, 8, 16` / `S(n): 3, 7, 15, 31`. Numbers: 2, 4, 8, 16, 3, 7, 15, 31.
- L5: 3, 7, 31 get "prime" tags; 15 a red "not prime" and the 8 column strikes red. Then a "When to use it" pill:
  "find winners fast; the table proves nothing else works". Numbers: 15, 8.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by the chip letter + value; the voiced card full opacity, others dimmed.
- L1 (B, 2): "missed 16" with the 16 row ghosted; "biggest power of 2 ≤ 25 = 16". Numbers: 2, 16, 25.
- L2 (E, 5): list `2, 4, 9, 16, 25` with S(n) all prime (3, 7, 13, 31, 31 not spoken → show only the n list and the
  label "S(n) is prime"). Numbers: 5, 2, 4, 9, 16, 25.
- L3: rows `S(S(9)) = 14` and `S(S(25)) = 32` with a red "not double" tag (18 / 50 not spoken, don't show them).
  Numbers: 1, 9, 25, 14, 32.
- L4 (D, 4): `2, 4, 8, 16` with the 8 struck red. Numbers: 4, 2, 8.
- L5 (A, 1): "primes only" → `2` green, other primes grey. Numbers: 1, 2.

### variant (chapter "Your turn: double plus one"), 2 lines
Variant card: "Same S(n), n from 1 to 25. For how many n is S(S(n)) = 2n + 1?" L1 highlight "1 to 25"; L2 the equation.
Numbers: 1, 25, 2. No choices, no table.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Double plus one: the answer"), 5 lines
- L1: the full sol1 table returns (compact), header cell changes `2n` → `2n + 1`. No numbers.
- L2: rows `3 → 7 = 2 × 3 + 1` and `7 → 15 = 2 × 7 + 1`, both green. Numbers: 3, 7, 2, 1, 15.
- L3: all other rows dim red; a chip "3 and 7: each one below a power of 2" (no 4 / 8 shown). Numbers: 3, 7, 1, 2.
- L4: lead-in, no number.
- L5: big "2 numbers" green badge, chime at line end. Numbers: 2.

### recap (chapter "Recap"), 3 lines
- L1: card "Go one step at a time. Prime p → S(p) = p + 1". Numbers: 1.
- L2: card "S(n) prime → need S(n) = 2n − 1 (powers of 2 fit)". Numbers: 2, 1.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy adding!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Who Else Doubles?"**. Figure: the chain `2 → 3 → 4` big with arrows labelled
"add divisors", a green "× 2" swoosh from 2 to 4, and a row of grey "?" tiles for 5…25 fading out. Never 3, 16, 31 or 32,
no choice row.

## Title + thumb options (picked #1)
1. "Sum of Divisors, Twice: Exactly 2n? | AMC 8 Number Theory" / thumb "Who Else Doubles?"
2. "Add the Divisors Twice, Get Double? | AMC 8 Number Theory" / thumb "2 → 3 → 4"
3. "S(S(n)) = 2n: How Many Up to 25? | AMC 8 Number Theory" / thumb "Add Divisors Twice"
4. "Divisor Sum of a Divisor Sum = 2n? | AMC 8 Number Theory" / thumb "Double Back?"
5. "Two Divisor Sums, Exactly Double | AMC 8 Number Theory" / thumb "Only Number 2?"
#1 beats #3: "sum of divisors" is what a parent searches; S(S(n)) notation reads as noise in a feed.
