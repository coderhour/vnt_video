# Build brief: 2026-12-28-even-n-odd-divisor-sum

Question `amc_practice_amc10_number_theory_template:c1-134` (AMC 10, level 4). Answer **D = 37** (index 3; 22 doubles + 15 even squares).
Variant (even n up to 400) answer **24** (14 doubles + 10 even squares).
Parent: `2026-11-30-odd-divisor-sums` (all n from 1 to 2024, answer 75). Reuse its Composition.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For how many even positive integers \(n \le 1000\) is the sum of the positive divisors of \(n\) odd?"
Choices: A \(15\), B \(22\), C \(31\), D \(37\), E \(53\).

## What differs from the parent
- Only EVEN n, up to 1000. The prompt has no sigma: the question card says "sum of the positive divisors", and `\sigma(n)` first appears in asked L1.
- Same scenes and lines: intro, try1, sol1-parity, sol1-shape, try2. sol1-list has a new L3. sol2 L0-L5, L7 and L9 are the parent's lines; L6 merges two of its lines, L8 is new.
- New: question, asked L1-L2, count (doubles first, then EVEN squares), traps, variant, variant-answer, recap L2-L3.
- Leftovers to remove from the copied code: 2024, 1012, 44, 45, 1936, 2025, 961 / 1024 as doubles cutoffs, 62, 74, 75, 76, 500 as the variant limit, the odd-versus-even bar at the end of count, trap cards for n = 1 and 2048.

## Not on screen too early
- "square or twice a square" boxed: not before sol1-shape L3 (sol1-list L2 may group its seven tiles).
- 22 as a count: not before count L2. 15: not before count L4. 37 or a tick on D: not before count L6. The question card's choices are the only exception.
- "14 doubles": end of variant-answer L0. 10: not before L2. 24: end of L2.
- Counters step in whole items or simply appear; never roll through a choice value before its reveal.

## Colours
Odd sums and squares green `#0cc281`; even sums grey; doubles purple `#7b61ff`; traps red `#ef4343`.

## Scenes
- **intro**: the parent's two cards from frame 0. L0 left (x 300-900, y 200-700) `18`, chips `1 2 3 6 9 18`, `= 39`, tag ODD; right (x 1020-1620) `20`, chips `1 2 4 5 10 20`, `= 42`, tag EVEN.
  L1 a "?" between them and the banner "even numbers up to 1000: how rare is an odd sum?".
- **question**: L0 card "even positive integers n <= 1000". L1 the full prompt. L2-L3 choices as read.
- **asked**: L0 the prompt stays. L1 mark "sum of the positive divisors", then `\sigma(n)` = that sum. L2 mark "even" and "odd"; `2, 4, 6, ..., 1000` with "500 sums?".
- **try1**: full question and choices.
- **sol1-list**: L0 grid of tiles 1-20, 4 rows of 5 (tile 120 px, pitch 140: x = 680 + 140c, y = 200 + 140r for centres). L1 light 1, 2, 4, 8, 9, 16, 18, counter 7.
  L2 regroup: `1 = 1², 4 = 2², 9 = 3², 16 = 4²` and `2 = 2·1², 8 = 2·2², 18 = 2·3²`. L3 fade 1 and 9; ring 2, 4, 8, 16, 18.
- **sol1-parity**: as the parent. L0 `odd + even = odd`, `even + even = even`. L1 "sum odd <=> an ODD number of odd divisors". L2 chips of 36, evens fade, `1 3 9` stay.
  L3 `36 = 4 x 9`, the 4 slides off, "odd part 9". L4 arc 1-9 (`1 x 9 = 9`), loop on 3 (`3 x 3 = 9`). L5 "3 odd divisors", `sigma(36) = 91`.
  L6 `12 = 4 x 3`, arc 1-3, EVEN tag (don't show 28). L7 3 as the lonely middle of 9. L8 boxed: "sum odd <=> odd part is a perfect square".
- **sol1-shape**: L0 `n = 2^k x (odd square)`. L1 `16 x 9 = 12²`, `16 = 2⁴`. L2 `8 x 9 = 2 x 6²`, `8 = 2³`. L3 boxed `n = square or n = 2 x square`.
- **count**: two columns, doubles left (purple, x 160-900), even squares right (green, x 1020-1760).
  L0 left header "doubles 2k²", chips `2, 8, 18, ...`, "all even" tick. L1 `2k² <= 1000`, `k² <= 500`. L2 `22² = 484` tick, `23² > 500` cross (529 is not spoken), badge `22 doubles`.
  L3 right header "even squares", `2², 4², 6², ...`. L4 `30² = 900` tick, `32² > 1000` cross (1024 is not spoken), then `2, 4, 6, ..., 30`, badge `15 even squares` (small working: `30 / 2 = 15`).
  L5 note between the columns: "square: even number of 2s, double: odd number of 2s", no overlap. L6 `22 + 15 = 37`, D lights: the strong beat.
- **sol2**: as the parent. L1 `n = 2^a 3^b 5^c ...`, sigma of n = product of the sums. L2 `72 = 8 x 9`, `(1+2+4+8)(1+3+9) = 15 x 13` (don't show 195). L3 "odd x odd x ... = odd", EVERY marked.
  L4 `1 + 2 + 4 + ...`, 1 green, the rest grey. L5 `1 + 3 = 4` even, `1 + 3 + 9 = 13` odd. L6 `1 + p + p² + ... + p^k`, "k even: odd number of odd terms: odd sum".
  L7 `n = 2^any x (odd primes)^even`. L8 add "n even, so at least one 2"; `even square or 2 x square`, `37` with a small tick. L9 pill "know the formula, only need odd or even".
- **traps**: one card per choice. L0 A `15` = even squares only, `2, 8, 18` in red as missing. L1 B `22` = doubles only, `4, 16` missing. L2 C `31` = `1², 2², ..., 31²`, odd squares marked, doubles missing.
  L3 E `53 = 31 + 22`. L4 strike the odd squares `1², 3², ..., 31²` (16 of them), `53 - 16 = 37`.
- **variant** / **try2**: "For how many even n <= 400 is the sum of the divisors of n odd?" (no choices).
- **variant-answer**: same two columns. L0 `2k² <= 400`, `k² <= 200`, `14² = 196` tick, `15² > 200` cross (silent check), badge `14 doubles`. L1 `2², 4², ..., 20² = 400` tick, "up to 400 includes 400".
  L2 badge `10 even squares`, `14 + 10 = 24`.
- **recap**: L0 chips `1 3 9` with the arc and the loop. L1 boxed `n = k² or 2k²`. L2 the odd squares fade; "two lists: doubles, even squares". L3 `<SignOff text="See you at the next one!" />`.

## Traps in one line each
A 15: even squares only · B 22: doubles only · C 31: all squares up to 1000 (31² = 961, not spoken), no doubles · E 53: the answer for ALL n up to 1000, "even" forgotten.

## Thumb
Chip "AMC 10 Practice", hook **"Spot the Rare One"** ("One" red). Figure: cards `18` with `1+2+3+6+9+18 = 39` and `20` with `1+2+4+5+10+20 = 42`, a "?" between. No ODD / EVEN tags, no squares, no 37.

## As built
- list: parent layout kept (grid left, chips right); L3 dims 1 and 9, rings 2, 4, 8, 16, 18 and adds a gold "even:" list.
- count: L5 fades both columns and shows "even squares ≠ doubles" cards; L6 "22 doubles + 15 even squares = 37" with the choice row from the spoken "thirty-seven".
- sol2: L6 holds the odd-prime lines (k even note included); L7 `n = 2^any x (odd primes)^even`; L8 note, boxed rule and "Same count: 37".
- traps: card E also holds the struck odd squares and `53 - 16 = 37`; variant-answer: `14 + 10 = 24` sits under the right column.
- Thumb: "Spot the Rare One", cards 18 and 20 with a "?" (no tags).

## Changed in review
- intro L1 is now "How rare are odd sums?" (intro 7.9 s). question: all five choices from the start, ringed as read. asked: choices stay on screen.
- sol1-parity: L1 shows odd + odd + odd = odd, odd + odd = even; L8 shows 36 = 4 x 9 (pass) and 12 = 4 x 3 (fail) under the box.
- traps: choice tab ("A · 15") sits inside the card's top-right corner; card E says "16 odd squares".
