# Build brief: 2026-12-24-six-flips-prime-heads

AMC 8-style, question `amc_practice_amc8_counting_template:c1-904` (difficulty 4). Answer **41/64** (choice C, index 2). Variant answer **21/32 (five flips)**.
Nearest video: `2026-11-18-coin-no-two-heads` (NEAR: it is about no two heads in a row; sibling `2026-12-24-kai-six-flips` too. Reuse only the coin row and the "x2 under each flip" chip).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920x1080, stage above y = 860. Text at least 48 px,
one equation per row, a number appears when it is said. Badge "AMC 8-style · Level 4". Main green `#0cc281`, second color purple `#7b61ff`,
traps `#ef4343`, right answers `#21c45d`. Chime at the end of each reveal line. Pauses: PauseCard, countdown 5.

Prompt (verbatim): "A fair coin is flipped \(6\) times. What is the probability that the number of heads is a prime number?"
Choices: A \(\frac{1}{2}\), B \(\frac{35}{64}\), C \(\frac{41}{64}\), D \(\frac{47}{64}\), E \(\frac{3}{4}\).

## Not on screen before its line
- The list 2, 3, 5 as "the primes": sol1-primes L2. 15: sol1-two L2. 20: sol1-more L2. 41 or a tick on C: sol1-answer L2. 23: sol2 L6. Variant 21/32: variant-answer L5.
- Before the pause: no pile sizes, no histogram.

## Shared visual
Seven bins labelled 0 to 6 "heads" along the bottom, x 160 to 1160; bars grow to 1, 6, 15, 20, 15, 6, 1 when counted. Six coin slots above. Equations x 1220 to 1860.

## Scenes
- intro: six coins spin, the count is a "?". question: prompt card, L4-L5 choice row. asked: L1 card "prime: exactly 2 divisors", no examples. L2 six slots, x2 under each, `2^6 = 64`.
- sol1-primes: L1 empty bins 0 to 6. L2 bins 2, 3, 5 turn green, 4 and 6 gray. L3 0 and 1 gray.
- sol1-two: L1 two H's hop over the slots, `6 x 5 = 30`. L2 flips 1-2 and 2-1 merge, `30 / 2 = 15`, bar 2 grows.
- sol1-more: L1 `6 x 5 x 4 = 120`. L2 `120 / 6 = 20`, bar 3. L3 one T hops through six slots, bar 5 = 6.
- sol1-answer: L1 `15 + 20 + 6` over 64, sum left open. L2 `41/64`, chip C green.
- sol2: L2 gray bins light red. L3 bars 0 and 6 = 1. L4 bar 1 = 6. L5 two T's hop, bar 4 = 15. L6 `1 + 6 + 15 + 1 = 23`. L7 `64 - 23 = 41`. L8 both piles fill the 64 box.
- traps: below. variant: five slots, "prime?". No bins.
- variant-answer: L1 `2^5 = 32`, bins 2, 3, 5. L2 `5 x 4 / 2 = 10`. L3 10 and 1. L4 `10 + 10 + 1` over 32. L5 `21/32`.
- recap: L1 bins, green ones join. L2 "1 no, 2 yes". L3 SignOff "Go flip a coin!".

## Traps
- 35/64 B: 15 + 20, five heads forgotten (bank note). 47/64 D: 41 + 6, one head counted as prime (bank note).
- 1/2 A: 3 primes among the numbers 1 to 6, as if all counts were equally likely. 3/4 E: 48 of 64, 7 too many; every other bin is 0, 1, 4 or 6.

## Thumb
Hook "Prime Heads?" (chip "AMC 8 Practice"). Figure: six coins, H, T and four "?". No bin sizes, no fraction.
