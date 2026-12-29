# Build brief: 2026-12-24-painters-five-hours-less
AMC 8-style, `amc_practice_amc8_mixed_template:c1-098` (level 4). Answer **10** hours (choice C, index 2). Variant (12 h together, 7 h less): **21** hours.
Nearest video: `2026-11-18-kate-leo-job` (NEAR, a different problem: there the gaps are to the together time). Borrow its Bars, JobBar, Chip, TrapCard look.
Prompt (verbatim): "Two painters working together paint a room in \(6\) hours. Alone, the faster painter would take \(5\) hours less than the slower painter. How many hours would the faster painter take alone?"
Choices A–E: 5, 8, 10, 12, 15.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080.

## Core figure: three time bars, OFF-scale before each pause (chip "Not to scale")
Left-aligned at x ≈ 420, labels on the left. Together (green #0cc281), fast alone (violet #7b61ff), slow alone (amber) = the fast length + a lighter gap piece.
- Main: together 480 px "6 h"; fast 620 px "?"; gap piece 140 px "+5 h". Variant: together 480 px "12 h"; fast 600 px "?"; gap 140 px "+7 h".
- These lengths are wrong on purpose (checked in verify.py: no labelled length, used as a ruler, reads nearest 10). Don't adjust them.
Job bar: one long outlined bar = one whole room, filled violet (fast part) and amber (slow part), TRUE scale, after the pause only.

## Not on screen before
- 10 as a result, 6/10, 6/15, ✓ on C: `sol1-eight` L5. `4 × 9 = 36`, extra = 4: `sol2` L8. "Double" / 6 + 6: `traps`.
- Variant: 144 at `variant-answer` L1, 9 × 16 at L2, 21 at L4 (L3 shows `12 + 9 = ?`).

## Scenes
- **intro**: a bare room wall, two painters (violet and amber roller), wall half painted in two colours with a wavy, unequal, unlabelled edge; "?" clock.
- **question**: L1 card in; L2 "6 hours" pulses; L3 "5 hours less" pulses; L4 choice row, chips pulse as read.
- **asked**: L1 the three bars, "6 h" on Together. L2 the +5 h piece slides on, goal chip "fast alone = ?".  **try1**: PauseCard, countdown 5, card and choices visible.
- **sol1-twelve**: L1 empty job bar, tag "in 6 hours". L2 `fast part + slow part = 1 room`. L3 card "Try 12": violet fills 1/2 (`6/12 = 1/2`).
  L4 `12 + 5 = 17`, amber fills 6/17, `6/17 < 1/2`. L5 the gap at the end of the bar glows red, stamp "too slow".
- **sol1-eight**: L1 card "Try 8": violet 3/4, `6/8 = 3/4`. L2 `8 + 5 = 13`, amber 6/13 runs over the end, `6/13 > 1/4`. L3 overflow red, stamp "too fast".
  L4 number strip with the five choices: 12 and 15 dim (too slow), 5 and 8 dim (too fast), a "?" over the one left. L5 10 turns green, ✓ on C, chime at line end.
  L6 job bar fills exactly: `6/10 + 6/15 = 3/5 + 2/5 = 1`.
- **sol2**: two timelines. Fast alone: [6 h: own part][extra: slow's part]. Slow alone: [6 h: own part][extra + 5: fast's part]. Colour each piece by WHOSE part it paints.
  L1 fast timeline, L2 extra piece, L3 link it to the slow painter's 6 h piece (tag "same work"). L4 slow timeline, L5 the "extra + 5" piece linked to the fast 6 h piece.
  L6 `extra / 6 = 6 / (extra + 5)`. L7 `extra × (extra + 5) = 36`. L8 `4 × 9 = 36`, extra = 4. L9 `6 + 4 = 10`. L10 pill "No choices? Trade the work".
- **traps** (red cards): L1–L2 A: the +5 h gap piece alone, then `5 h alone < 6 h together` struck out. L3 B: the overflowing bar. L4 D: `2 × 6 = 12`, two equal halves,
  tag "only if equally fast". L5 E: `10 + 5 = 15`, tag "slower painter".
- **variant** / **try2**: a park with two gardeners and the three variant bars. L3 goal chip. Countdown 5.
- **variant-answer**: L1 `extra × (extra + 7) = 12 × 12 = 144`. L2 `9 × 16 = 144`, extra = 9. L3 `12 + 9 = ?`. L4 `21 hours` green, chime at line end. L5 `12/21 + 12/28 = 4/7 + 3/7 = 1`.
- **recap**: L1 job bar in two colours, "parts add up to 1". L2 "Whose time?" chip. L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy painting!" />`.

## Traps, one line each
A 5 = the difference · B 8: 3/4 + 6/13 is more than one room · D 12 = 2 × 6, only for equal painters · E 15 = the slower painter's time.

## Thumb
Chip "AMC 8 Practice", hook **"Who's Quicker?"** (last word red). The two-colour wall with both painters and one tag "6 h together". No other number, no halves (trap D).

## As built
Sol2 pieces are off-scale (6 h = 300 px, extra = 330, extra + 5 = 440; checked in verify.py). Sol2 has a legend (fast/slow painter's part), dashed "same work" links (L3, L5) and the extra pieces; the ratio chip is at L6. sol1-eight L4 shows `8 < fast alone < 12` over a five-chip strip. Thumb: unfinished wall (bare middle), painters A and B, tag above it "whole room: 6 h together", hook "Who's Quicker?". Job bars carry "fast" / "slow"; trap A asks "5 h alone beats 6 h together?" (no strike); sol2 and the intro wall say "not drawn to scale".
