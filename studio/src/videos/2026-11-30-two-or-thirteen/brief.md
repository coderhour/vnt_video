# Builder brief: 2026-11-30-two-or-thirteen

Question `amc_practice_amc10_number_theory_template:c4-109`: for how many n, 1 ≤ n ≤ 1000, do n²+3 and n³+5 share a factor > 1?
Choices A 77, B 500, **C 539** (correct_index 2), D 577, E 616. `verify.py` passes (brute force 539; variant 60).
60 narration lines, `caption_digits: true`. Hook pattern: **surprise** (as assigned). Sign-off: "Keep that pencil moving!" (`SignOff text="Keep that pencil moving!"`).
Duplicate note: `2026-11-30-cubes-plus-three-gcd` also uses the Euclidean shrink on polynomials, but asks for the MAX gcd; this one asks a COUNT
(per-prime residues + inclusion-exclusion / period 26), so it is a different problem, not a renumbered copy.

## Visual language (number theory, no bank figure)
- Two "number tiles" are the recurring figure: left tile **n²+3** (primary green #0cc281 border), right tile **n³+5** (secondary purple #7b61ff border),
  each ~420×170, KaTeX ≥ 72 px, centred at (560, 300) and (1360, 300). A thin dashed bridge between them labelled "shared prime p?" (48 px).
- Equation rows go on a right/centre panel, one idea per row, KaTeX ≥ 56 px, rows end before x ≈ 1880, stage above y ≈ 860.
- Prime badges: round chips "2" (green) and "13" (purple-ish/amber), used from sol1-52 on to colour-code the two families everywhere.

## Scenes
**intro** (L1–2): tiles on screen from frame 0. L1: two prime badges "2" and "13" pop on the bridge on "two and thirteen". L2: chips "3", "5", "7"
appear faded and get a red strike each (#ef4343) on "no three, no five, no seven".
**question** (L3–7): full question card by ~8 s: prompt in KaTeX (`n^2+3`, `n^3+5`, `1\le n\le 1000`, "common factor > 1"), choice row
A 77 · B 500 · C 539 · D 577 · E 616 (each ≥ 48 px). Highlight each choice as it is read (L5–6). L7 = name line, no visual change.
**asked** (L8–9): Mark-sweep "share a factor bigger than one" → small note "= some prime p divides both". L9: plug n = 1: tiles show 1+3 = **4** and 1+5 = **6**,
both with a "÷2 ✓" check (green).
**try1** (L10): pause card, `<Countdown seconds={5}>`, question + choices still visible.

**sol1-shrink** (chapter "Solution 1: shrink, then count") L11–15: rule card on L12: "p | a and p | b ⇒ p | (k·a), p | (a − b)" with the kid example
optional. L13 row: `n\,(n^2+3) = n^3+3n`. L14 row: `(n^3+5) - (n^3+3n) = 5-3n`, the two n³ strike out with \cancel (both of them). L15: row `p \mid 3n-5` (boxed, carried to next scene).
**sol1-52** L16–20: L16 row `(3n-5)(3n+5)`; L17 `= 9n^2-25` (p | it); L18 `9(n^2+3) = 9n^2+27`; L19 the subtraction stacked vertically:
`9n^2+27` over `-(9n^2-25)` → `= 52`, the 9n² cancelling (strike both), "27 + 25" shown → **52** big, boxed. L20: factor tree 52 → 2 × 2 × 13, then the
two prime badges 2 and 13 fly up to the bridge between the tiles (callback to the hook).
**sol1-two** L21–24: two columns "n odd" / "n even". L21–22 odd column: n² odd, n³ odd → odd+3 = even, odd+5 = even, both tiles get green "even ✓".
L23 even column: n²+3 = even+3 = odd → red ✗. L24: chip "odd n: **500**" (1, 3, 5, …, 999) in the 2-colour.
**sol1-thirteen** L25–30: L25 row `13 \mid 3n-5`. L26: a 13-row table n = 1…13 with 3n−5 = −2, 1, 4, 7, 10, **13**, 16, 19, 22, 25, 28, 31, 34;
only the n = 6 row lights up (13). Two narrow columns are fine (n 1–7 | 8–13). L27: `6^2+3 = 39 = 3\times 13`; L28: `6^3+5 = 221 = 13\times 17`
(both green ✓). L29: small note "n → n + 13: same remainders ÷13". L30: number line strip with 6, 19, 32, … marked in the 13-colour (step 13), "…".
**sol1-count13** L31–32: strip ends at **994**. L32 row `994-6 = 988 = 76\times 13` → "76 jumps + 1 = **77**". Chip "13 family: 77".
**sol1-overlap** L33–36: on the 13-family strip, colour members alternately even (grey) / odd (2-colour): 6 even, 19 odd, 32 even, 45 odd…
L34: highlight 19, 45, …, 981 (step 26) → chip "both: **38**" ((981−19)/26 + 1 = 38). Optional Venn: circle "odd 500" and circle "13 family 77", lens "38".
L35: row `500 + 77 - 38 = 539`. L36: answer reveal: choice C 539 green, chime at END of L36, strongest motion beat.
**sol2** (chapter "Solution 2: blocks of 26") L37–46: L38–39: a 26-cell strip (2 rows of 13: 1–13, 14–26). L40: all 13 odd cells fill green; 19 gets a
13-colour ring too ("already in"). L41: cell 6 fills in the 13-colour → counter "14 per block". L42 row `1000 = 38\times 26 + 12`. L43 `38\times 14 = 532`.
L44: a 12-cell strip 989…1000 under a "like 1…12" label: odd cells 989, 991, 993, 995, 997, 999 (6) + 994 (13-colour) → "+7".
L45 `532 + 7 = 539` (green). L46: tip pill "rules repeat → count one block, multiply".
Never let a counter pass through 539 before L45 / a choice value before L36.
**traps** (chapter "Common traps"), one red trap card per line:
- L47 B: card "500 = odd n only" — Venn with only the odd circle, the 13 circle missing (dashed).
- L48 A: card "77 = 13 family only" — only the 13 circle.
- L49 D: card "500 + 77 = 577" with the lens 38 drawn twice / "counted twice" label.
- L50 E: card "616 > 577 = 500 + 77", i.e. more than both groups together → "too many".
**variant-q** (chapter "Your turn: a variant") L51–52: new tiles **n²+1** and **n³+3**, range `1\le n\le 100`. **try2** L53: pause card, Countdown 5.
**variant-a** L54–57: L54 rows `n(n^2+1)=n^3+n`, `(n^3+3)-(n^3+n)=3-n` → `p \mid n-3`. L55 `(n-3)(n+3)=n^2-9`, `(n^2+1)-(n^2-9)=10` → p = 2 or 5.
L56 chips "odd: 50", "remainder 3 ÷5 (3, 8, 13, …, 98): 20". L57 "ends in 3 (3, 13, …, 93): 10", row `50+20-10 = 60`, green reveal (chime at end of line).
(Check: n = 3 gives 10 and 30, both divisible by 2 and 5.)
**recap** (chapter "Recap") L58–60: L58 card "Shrink the pair → a number (52). Its primes are the only suspects." L59 "Count each prime's n, subtract the double count."
L60 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook (96 px): **"Only 2 Primes?"** (shares no key word with the title "n²+3 and n³+5: How Many Share a Factor? | AMC 10 GCD").
Figure: the two big tiles n²+3 (green) and n³+5 (purple), KaTeX ~110 px, joined by a dashed bridge with a large "p ?" badge. No 539, no choice row,
no 2/13 badges (keeps the surprise for the video).
Title pairs considered: (1) "n²+3 and n³+5: How Many Share a Factor? | AMC 10 GCD" / "Only 2 Primes?" ← chosen: the expressions are what someone searching
types, and the puzzle reads in ~40 chars; (2) "Only Two Primes Can Ever Work | AMC 10 Number Theory" / "n²+3 vs n³+5" — runner-up, but it hides the
expressions from search and leaks the key step; (3) "1000 Values of n, Two Suspects | AMC 10 Number Theory" / "Share a Prime?"; (4) "Why Only 2 and 13? | AMC 10 GCD
Counting" / "Count to 1000?"; (5) "Shared Factor: How Many n Up to 1000? | AMC 10 GCD" / "Just 2 Suspects".
