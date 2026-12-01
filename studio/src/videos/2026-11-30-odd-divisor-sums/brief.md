# Builder brief: 2026-11-30-odd-divisor-sums

Question `amc_practice_amc10_number_theory_template:c2-029` (AMC 10, level 5). Answer **75 = choice D** (index 3).
Variant: n from 1 to 500 -> **37** (22 squares + 15 doubles). `verify.py` checks every number below.
59 narration lines, `caption_digits: true`. Hook pattern: which is bigger / guess first.
No geometry figure: number theory. Visual language = number tiles + divisor chips + pairing arcs.
Colour code used throughout: odd divisors/odd results = primary green `#0cc281`; even = grey/purple `#7b61ff`;
squares = green tile, twice-a-square ("doubles") = purple tile; traps red `#ef4343`.
Write sigma on screen as `\sigma(n)` (KaTeX), ≥ 48 px. Line refs = scene line index (0-based).

## intro (chapter "The question") — figure on screen from frame 0
Two big cards side by side (left/right, ~x 300–900 and 1020–1620, y 200–700):
- Left: `18` -> chips `1 2 3 6 9 18` -> `= 39` + green "ODD" tag (line 0, first half).
- Right: `20` -> chips `1 2 4 5 10 20` -> `= 42` + grey "EVEN" tag (line 0, second half).
- Line 1: banner "1 to 2024: which kind wins?" with a "?" between the two cards; small "Guess now!" pill.
Never show 75 or 1949 here.

## question
- Line 0 "Hi, I'm Vantee." keep the two cards small at top.
- Line 1: card `σ(n) = sum of all positive divisors of n` (definition only; no unspoken example numbers).
- Line 2: `For how many n with 1 ≤ n ≤ 2024 is σ(n) odd?`
- Lines 3–4: Choices row A 44, B 62, C 74, D 75, E 76 (Choices helper, KaTeX).
## asked
- Line 0: highlight (Mark) "sum of all positive divisors". Line 1: highlight "odd" and "1 ≤ n ≤ 2024"; a pile of ~2024 tiny greyed tiles / "2024 sums?" with a "No thanks" shrug icon. No numbers other than 2024 ("two thousand" is said: show "≈ 2000 sums").
## try1: PauseCard hold 5, `<Countdown seconds={5}>`, question + choices visible.

## sol1-list (chapter "Solution 1: pair up the divisors")
- Line 0: a 4×5 grid of tiles 1..20 (rows 1–5, 6–10, 11–15, 16–20), each tile shows only n (no σ values: they aren't spoken).
  For reference, σ(1..20) = 1,3,4,7,6,12,8,15,13,18,12,28,14,24,24,31,18,39,20,42; tiles get an "odd"/"even" dot colour only.
- Line 1: the seven odd ones light up green one by one: 1, 2, 4, 8, 9, 16, 18. A counter "7".
- Line 2: the seven regroup into two rows: squares `1 = 1², 4 = 2², 9 = 3², 16 = 4²` (green) and doubles
  `2 = 2·1², 8 = 2·2², 18 = 2·3²` (purple).

## sol1-parity
- Line 0: rule card "adding an even number keeps odd/even" -> show `odd + even = odd`, `even + even = even`.
- Line 1: rule: "σ(n) odd ⟺ number of ODD divisors is odd" (Mark the ODD).
- Line 2: `36` with all its divisors as chips `1 2 3 4 6 9 12 18 36`; even ones fade grey, odd ones `1 3 9` stay green.
- Line 3: `36 = 4 × 9`; the 4 (the twos) slides away, "odd part = 9". Label "divisors of 9 = 1, 3, 9".
- Line 4: pairing arcs over 1 3 9: arc 1–9 labelled `1 × 9 = 9`; 3 gets a loop to itself `3 × 3 = 9` (highlight 3 as the lonely middle).
- Line 5: "3 odd divisors -> odd count" and `σ(36) = 91` with green ODD tag (91 is said).
- Line 6: `12 = 4 × 3`, odd part 3, odd divisors `1 3` joined by one arc `1 × 3 = 3`, "even count" -> `σ(12)` EVEN tag
  (do NOT show 28: it isn't spoken).
- Line 7: caption card "only a perfect square has a middle divisor" (3 under √9).
- Line 8: boxed rule: `σ(n) odd ⟺ odd part of n is a perfect square`.

## sol1-shape
- Line 0: `n = 2^k × (odd square)`.
- Line 1: even k: `16 × 9 = 12²` (green), with `16 = 2⁴` under the 16 (four twos).
- Line 2: odd k: `8 × 9 = 2 × 6²` (purple), with `8 = 2³` under the 8 (three twos). Don't show the unspoken 144 / 72 here.
- Line 3: boxed: `n = square  or  n = 2 × square`.

## count (chapter "Counting up to 2024")
Two columns: left "squares" (green), right "doubles 2k²" (purple). A number line / ladder per column.
- Line 0: left: `44² = 1936 ≤ 2024` ✓.
- Line 1: `45² = 2025 > 2024` ✗ (red); count badge `1², 2², …, 44²  -> 44`.
- Line 2: right: `2k² ≤ 2024`.
- Line 3: `k² ≤ 1012`, `31² = 961 ≤ 1012` ✓.
- Line 4: `32² = 1024 > 1012` ✗; badge `2·1², …, 2·31² -> 31`.
- Line 5: between columns a "≠" / no-overlap note: "square: even # of 2s · double: odd # of 2s".
- Line 6: `44 + 31 = 75` -> Answer reveal (choice D chip lights, chime at END of the line). Strong motion beat here.
- Line 7: callback to the hook cards: odd 75 vs even 2024 − 75 = 1949 as a bar (tiny green sliver vs big grey bar).
  Voice says only 75, so label the grey bar "even" without a number, or show `2024 − 75` without evaluating.
  Never animate a readout counting through other values.

## sol2 (chapter "Solution 2: one prime at a time")
- Line 1: `n = 2^a · 3^b · 5^c ⋯` and `σ(n) = σ(2^a) · σ(3^b) · σ(5^c) ⋯`.
- Line 2: `72 = 8 × 9`, `σ(72) = (1+2+4+8)(1+3+9) = 15 × 13` (195 not spoken: don't show it).
- Line 3: "odd × odd × … = odd; one even factor -> even" (Mark EVERY).
- Line 4: `1 + 2 + 4 + 8 + ⋯` with 1 green, the rest grey "even" -> "always odd".
- Line 5: `1 + 3 = 4` even (grey), `1 + 3 + 9 = 13` odd (green). Optionally ghost `1+3+9+27 = 40` even — NOT spoken, so omit.
- Line 6: `1 + p + p² + ⋯ + p^k`: k+1 odd terms; "k even -> odd # of terms -> odd sum".
- Line 7: `n = 2^{any} × (odd primes)^{even}`.
- Line 8: -> `square or 2 × square` -> `75` again (no chime needed, small check).
- Line 9: tip pill "Pick it when: you know the formula and only need odd/even".

## traps (chapter "Common traps") — red-edged trap cards, one per line group
- Line 0: A `44` = squares only; show the missing doubles `2, 8, 18` struck in red.
- Lines 1–2: B `62 = 31 + 31`; right side shows `squares ≤ 31²` crossed and corrected to `≤ 44²`.
- Lines 3–4: C `74 = 75 − 1`; show `n = 1: divisors {1}, σ(1) = 1` odd, `1 = 1²`.
- Line 5: E `76 = 44 + 32`; `2 × 32² = 2048 > 2024` in red.
(D is correct, so no trap card for it.)

## variant (chapter "Your turn: up to 500") + try2
- `For how many n with 1 ≤ n ≤ 500 is σ(n) odd?` then PauseCard hold 5, `<Countdown seconds={5}>`. No choices.
## variant-answer (chapter "Up to 500: the answer")
- Line 0: `22² = 484 ≤ 500` ✓, `23² > 500` ✗ (529 is NOT spoken: write `23² > 500`).
- Line 1: badge `22 squares`; then `2k² ≤ 500 -> k² ≤ 250`.
- Line 2: `15² = 225 ≤ 250` ✓, `16² = 256 > 250` ✗.
- Line 3: `15 doubles`, `22 + 15 = 37` Answer chip (chime at line end).

## recap (chapter "Recap")
- Line 0: odd divisor chips 1 3 9 with the pairing arcs again (mini).
- Line 1: boxed rule `σ(n) odd ⟺ n = k² or 2k²`.
- Line 2: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame, chip "AMC 10 Practice")
- Hook (96 px): **"Which Wins?"** (shares no word with the title "Sum of Divisors Odd? Count to 2024").
- Figure: the two hook cards big: `18 -> 1+2+3+6+9+18 = 39` (green ODD) vs `20 -> 1+2+4+5+10+20 = 42` (grey EVEN),
  with a large "vs". No 75, no choices, no captions.

## meta.json
Title: "Sum of Divisors Odd? Count to 2024 | AMC 10 Number Theory" (57 chars). Description has the `CHAPTERS` placeholder.
