# Build brief: 2026-12-24-strangers-to-sixty
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-174` (level 4). Answer **14** (choice C, index 2). Variant (1 to 80, with 84): **23**.
Parent: `2026-12-01-yara-raffle-tickets` (NEAR): only its struck-out number grid helps. The picture here is a wall of lockers.
Prompt (verbatim): "How many whole numbers from \(1\) to \(50\) share no common factor greater than \(1\) with \(60\)?"
Choices A–E: 12, 13, 14, 16, 20.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. No bank figure, nothing drawn to scale. Reveal lines: chime at line end. **try1 / try2**: PauseCard, countdown 5, question card still visible (try1 with choices, variant without).

## Not on screen before
- `2 · 2 · 3 · 5`: `sol1-primes` L1. Any locker except 7 (open) and 8 (shut) stays neutral until `sol1-first`. 49 is singled out only in `traps`.
- **14 as a result, ✓ on C: `sol1-answer` L2** (L1 shows `8 + 6 = ?`). 51, 35, 36 only in `sol2`.
- Variant: block of 42, the lists, 12, 11 and 23 only in `variant-answer`.

## Scenes
- **intro**: wall of 50 lockers (5 rows of 10), all neutral, a dial showing `60`. The wall rattles; no locker opens yet.
- **question**: L1 card, L2 "1 to 50" pulses, L3 "no common factor greater than 1" pulses, L4 choice row pulses as read.
- **asked**: L1 locker 8 red: `8 = 4 · 2`, `60 = 4 · 15`. L2 locker 7 pops open green, "shared: only 1".
- **sol1-primes**: L1 factor tree of 60. L2 three locks labelled 2, 3, 5.
- **sol1-first** (lockers 1–30; use rows of 10): L1 evens, then multiples of 3, then of 5 shut in three colours. L2 1, 7, 11, 13, 17, 19, 23, 29 open as read. L3 counter 8, locker 1 pulses.
- **sol1-rest**: L1 the pattern strip slides from 1–30 to 31–60, with 51–60 as ghosts. L2 31, 37, 41, 43, 47, 49 open, "+30" arrows. L3 ghost `53` past a wall at 50; counter 6.
- **sol1-answer**: L1 `8 + 6 = ?`. L2 `14` green, ✓ on C.
- **sol2**: three-circle Venn (2, 3, 5). L2 `25 + 16 + 10 = 51`. L3 card 6 in two circles. L4 `51 − 8 − 5 − 3 = 35`. L5 card 30 in the middle, `+3 −3 = 0`. L6 `35 + 1 = 36`. L7 `50 − 36 = 14`. L8 pill.
- **traps** (red cards): L1 B locker 1 wrongly shut. L2 A only the primes among the open lockers; 1 and 49 flash as missing. L3 `49 = 7 · 7`. L4 D two full strips `8 + 8 = 16`. L5 53 and 59 past the wall at 50.
  L6 E lock 3 falls off. L7 3, 9, 21 wrongly open (all six: 3, 9, 21, 27, 33, 39).
- **variant**: 80 lockers, dial `84`, card with the question in full.
- **variant-answer**: L1 `84 = 2 · 2 · 3 · 7`, block `2 · 3 · 7 = 42`. L2 1, 5, 11, 13, 17, 19. L3 23, 25, 29, 31, 37, 41, counter 12. L4 "+42" copies, `83` past a wall at 80, counter 11. L5 `12 + 11 = ?`. L6 `23` green.
- **recap**: L1 strip repeating. L2 strip cut at the wall. L3 `<SignOff start={at(scene, 2, 0.1)} text="Have fun!" />`.

## Traps, one line each
A 12 = only the primes on the open list (misses 1, 49) · B 13 = leaves out 1 · D 16 = two full blocks, up to 60 · E 20 = forgot the prime 3.

## Thumb
Chip "AMC 8 Practice", hook **"Which Lockers Open?"** (last word red). Locker wall, dial 60, all lockers shut and neutral. No open locker, no primes, no counts.
