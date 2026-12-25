# Brief: 2026-12-24-six-coins-distinct-totals
Question `amc_practice_amc8_counting_template:c1-664`. Answer **22, choice A (index 0)**. Variant (5 coins) answer **18**. NEAR, no parent.
Prompt (verbatim): "Using exactly \(6\) coins, each a nickel, dime or quarter, how many different total amounts are possible?"
Choices A–E: 22, 23, 24, 25, 28. No bank figure.

## Shared visuals
Tokens (all videos in this coin group; from `2026-12-24-mo-pays-the-machine` if built): P small copper 1¢, N grey 5¢, D small with violet #7b61ff ring 10¢, Q big with green #0cc281 ring 25¢. Same kind = identical.
Nothing here has a length or a scale: no bar, no ruler. Every pile picture before the pause is a loose heap, never a valid mix.
Lines are 1-based within each scene. Numbers appear when spoken, not before. Answer reveals: chime at the line END.
- "Step strip": 25 equal cells, steps 0–24, one step = 5¢ above 30¢. One colored row per number of quarters sits above it; a cell fills once.

## Not on screen too early
- Before try1 ends: no steps, no strip, no tie between two real piles, no 30¢.
- Never label the strip "25 cells", and don't mark the gaps, before the traps. 22 first at sol1-rows L8. 18 as an answer only at variant-answer L5
  (step 18 on the strip is fine).

## Scenes
- **intro**: a closed hand / pouch with six blank discs, "total = ?".
- **question** L1–L2: card, tokens. L3: Mark "different total amounts". L4: chips light as read.
- **asked** L1: "totals ✓, piles ✗". L2: two covered piles with one shared tag "same amount → 1".
- **try1**: pause card, 5 s.
- **sol1-steps** L1: six N, `6 × 5 = 30¢`, step 0. L2: N→D, +5¢, 1 step. L3: N→Q, +20¢, 4 steps. L4: empty strip.
- **sol1-rows** L1: 0 Q: 0–6. L2: 1 Q: 4–9. L3: 2 Q: 8–12; 3 Q: 12–15. L4: 4 Q: 16–18; cells 0–18 glow. L5: "19". L6: 5 Q: 20, 21; 6 Q: 24.
  L7: `19 + 2 + 1`. L8: `= 22`, chip A ✓, chime.
- **sol2-trade** L1: two piles, "tie?". L2: D D D D = Q N N N, both 40¢, both 4 coins. L3: in a pile of 5 D + N, four D flip to Q + 3 N.
  L4: "dimes: 0, 1, 2, 3". L5: Q jump = 4 steps, three D = 3 steps, short of it.
- **sol2-count** L1: grid Q 0–3 × D 0–3, `4 × 4 = 16`. L2: 4 Q: 3, 5 Q: 2, 6 Q: 1. L3: `16 + 3 + 2 + 1`. L4: `= 22`, chime.
- **traps** (chip lit per line) L1: 28, rows' overlaps in red. L2: 25, whole strip 0–24. L3: cells 19, 22, 23 red
  (tags 125¢, 140¢, 145¢ optional). L4: 24 `25 − 1`, 23 `25 − 2`.
- **variant** L1: five blank discs. L2: "how many totals?". No choices. **try2**: pause card, 5 s.
- **variant-answer** L1: trade card. L2: Q 0–2 × D 0–3, `3 × 4 = 12`. L3: 3 Q: 3, 4 Q: 2, 5 Q: 1. L4: `12 + 3 + 2 + 1`. L5: `= 18`, chime.
- **recap** L1: six N + swap arrows. L2: two piles, one tag. L3: SignOff "Catch you later!".

## Traps
- 28: every pile, ties counted twice (bank note). 25: every multiple of 5¢ from 30¢ to 150¢. 24 / 23: 25 with only one / two of the three gaps found.

## Thumb
Hook "Same Money Twice?". Six blank coins in an open palm, "= ?¢" tag. No D D D D = Q N N N, no 22.
