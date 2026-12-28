# Brief: 2026-12-24-library-pairs-meet
Question `amc_practice_amc8_mock_test_template:c2-171`, AMC 8-style, no bank figure. Answer **14 = choice B (index 1)**. Variant **15**.
Parent: `2026-12-01-buses-leave-in-pairs` (schedule board, block timeline, pair lists). `narration.json` + `verify.py` are the contract. Lines are 1-based per scene.

Prompt (verbatim): "On day 0, Ana, Ben and Cal are all at the library. After that, Ana goes every 4 days, Ben every 6 days and Cal every 10 days. On how
many of the days 1 through 120 are exactly two of them at the library?"  Choices: A 12, B 14, C 16, D 18, E 20.

## Changes everywhere
- Bus 1 / 2 / 3 → **Ana / Ben / Cal** (same teal / purple / amber), bus icons → a simple person or book chip. Board rows: `every 4 days`, `every 6 days`, `every 10 days`.
- Minutes and clock times → **day numbers**. No clocks, no AM/PM. "leave together" → "there together".
- **Day 0 is drawn as a grey start flag, outside the count.** So there is NO `+ 1` in any pair list (the parent adds one for minute 0).
- All-three day = the parent's tall gold marker; pair day = two stacked dots. Shown == said.
- The board has no scale and there is no timeline before the pause, so nothing can be used as a ruler.

## Must not be on screen before
- Before the pause: 60, 12-day / 20-day / 30-day meeting gaps, any timeline ticks. 12, 14, 16, 18, 20 only as choices.
- 14 not before `sol1-block` L8 (L7 shows `7 × 2 = ?`). Variant: 36 and the block count only in `variant-answer`; 15 not before its L6.

## Scenes
- **intro** (parent intro): board + three person chips, one fades to an outline with `?`. **question** (parent card): L2 chip `day 0: all three`; L3 board rows light in turn;
  L4 mark `days 1 through 120`, `exactly two`; L5 choice row.
- **asked** (parent asked L1): L1 two dots lit, one greyed ✗; L2 day line stub: grey flag `0`, green start at `1` (no other ticks). **try1** pause card.
- **sol1-lcm** (parent): L1 chips 4, 6, 10; L2 `4 = 2 × 2`, `6 = 2 × 3`, `10 = 2 × 5`; L3 glow both 2s of the 4, the 3, the 5; L4 `2 × 2 × 3 × 5 = 60`, gold markers on 60 and 120;
  L5 day line 0–120 shaded as **two** blocks (parent: four).
- **sol1-block** (parent; timeline 0 → 60, gold marker at 60, grey-gold flag at 0): L1 Ana ticks 4, 8, 12; Ben 6, 12; L2 join at 12, `LCM(4, 6) = 12`;
  L3 pairs at 12, 24, 36, 48 `4 times`; L4 pairs at 20, 40 `2 times`; L5 pair at 30 `1 time`; L6 gold marker glows; L7 `4 + 2 + 1 = 7`, `7 × 2 = ?`; L8 **14**, chime, choice B.
- **sol2** (parent columns, days 1–120): L1 `120 ÷ 12 = 10`; L2 `120 ÷ 20 = 6`, `120 ÷ 30 = 4`; L3 `10 + 6 + 4 = 20`, days 60 and 120 flash in every list;
  L4 `3 × 2 = 6`; L5 `20 − 6 = 14`; L6 parent's pill.
- **traps** (parent cards, order E, D, C, why, A, day 0): L6 the day line with the grey 0 flag, tag `all three, and before day 1`.
- **variant** (parent variant board): Mia every 4, Omar every 6, Lily every 9; `days 1 through 180`. **try2** pause card over it.
- **variant-answer** (parent block timeline, 0 → 36): L1 `LCM(4, 6, 9) = 36`, `180 ÷ 36 = 5 blocks`; L2 pairs at 12, 24; L3 pair at 18; L4 Mia + Lily at 36: Omar's dot joins, so it's the gold marker, card `0 times`;
  L5 `2 + 1 = 3`, `3 × 5 = ?`; L6 **15**, chime; L7 `15 + 10 + 5 = 30`, `3 × 5 = 15`, `30 − 15 = 15`.
- **recap** (parent): L1 and L2 cards with "friends" / "day"; L3 `<SignOff text="Happy reading!" />`.

## Traps
- E 20: 10 + 6 + 4, nothing removed. D 18: 20 − 2, all-three days removed once. C 16: 20 − 4, removed twice = at least two there.
- A 12: 20 − 8, removed four times. Day 0 is all-three and outside days 1–120.

## Thumb
Chip "AMC 8 Practice". Hook: **"Who's Missing?"** (last word red). Figure: the three-row board (4 / 6 / 10 days) with two person chips lit and one outline.
No 60, no timeline, no 12 / 14 / 16 / 18 / 20, no choice row.

## As built (differences)
- **asked** also shows the question card and the choices. People are simple figures (missing one = dashed outline with `?`).
- **sol1-lcm** L1: the board with "All three again: when?"; L4: small day line 0 / 60 / 120 beside the primes; L5 the same line full width with two shaded blocks.
- **sol2** L4: days 60 and 120 each send a ray to all three lists. **traps**: the strike goes over the wrong idea, never the equation; day 0 uses the same start line as `asked`.
- **variant-answer** L7: full screen of the three lists, the five all-three days 36, 72, 108, 144, 180, then `30 − 15 = 15`.
