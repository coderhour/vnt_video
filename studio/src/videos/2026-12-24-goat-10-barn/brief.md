# 2026-12-24-goat-10-barn (amc_practice_amc8_mixed_template:c1-811)
**Answer:** 80π, choice D (index 3). **Variant** (barn 10 by 6, rope 12, same corner): 118π.

**Prompt (verbatim):** A goat is tied with a \(10\) meter rope to corner \(P\) of an \(8\) by \(6\) meter barn, as shown. The goat must stay outside the barn. What is the area of the grass the goat can reach, in square meters?
**Choices:** A 75π, B 76π, C 79π, D 80π, E 100π

**Figure:** barn 8 wide, 6 tall, seen from above; P = bottom-left corner. Sweep = 3/4 circle of radius 10 (green, 75π) + quarter circle
of radius 4 above the barn (violet, 4π) + quarter circle of radius 2 right of the barn (amber, π).
Before the pause: barn + slack curved rope only, goat standing 6.6 barn-metres from P (`IDLE_D`, asserted in verify.py); no reach region.

## Scenes (scene:line, lines from 0)
- intro:0 barn, goat, slack rope labelled 10, "How much grass?"
- question:0 rope and P marked; :1 barn 8 by 6; :2 goal; :3 name line. Full question card + choices up by frame 240.
- asked:0 "?" over the grass; :1 barn pulses. try1:0 pause card, figure + choices.
- big:0 goat walks; :1 rope pulls straight, sweeps 3/4 circle, radius 10; :2 right angle at P, short red stubs crossed out at the corner; :3 lost quarter
  flashes; :4 π × 10 × 10 = 100π; :5 3/4 × 100π = 75π.
- top:0 goat walks up a wall; :1 left wall 6, 10 − 6 = 4; :2 rope swings over the top corner; :3 radius 4 piece; :4 1/4 × π × 4 × 4 = 16π/4 = 4π.
- right:0 bottom wall 8, 10 − 8 = 2; :1 rope swings up the right wall; :2 1/4 × π × 2 × 2 = 4π/4 = π.
- check:0 4 < 8 on the top wall; :1 2 < 6 on the right wall; :2 pieces are apart; :3 75π + 4π + π; :4 reveal 80π, D.
- fix (solution 2):0 no barn, 100π; :1 barn back, −25π, 75π; :2 +4π, +π; :3 100π − 25π + 4π + π = 80π; :4 check 75π < 80π < 100π.
- traps:0 A; :1 B; :2 C; :3 E; :4 habit: how much rope is left at every corner?
- variant:0 barn 10 by 6, rope 12; :1 same corner. try2:0 pause.
- variant-answer:0 144π; :1 108π; :2 12 − 6 = 6, 9π; :3 12 − 10 = 2, π; :4 6 < 10 and 2 < 6; :5 108π + 9π + π; :6 reveal 118π.
- recap:0 circle pieces; :1 the rope bends at both corners; :2 sign-off.

## Never before it is spoken
80π or ✓ on D before check:4; the reach region or any corner piece before `big`; the leftovers 4 and 2 before top:1 / right:0.
Variant: 118π before variant-answer:6, and no reach region or leftover rope (6, 2) before variant-answer.

## Thumb
Hook "10 Meters of Rope" (the parent's is "How Much Grass?"). Barn with 8 and 6, goat, slack rope labelled 10, big "?". No answer,
and no dashed three-quarter circle (the parent's thumb has one; here it would draw trap A).

## Traps
- A 75π: only the three-quarter circle, no corner pieces.
- B 76π: 75π + π, misses the radius 4 piece above the barn.
- C 79π: 75π + 4π, misses the radius 2 piece to the right.
- E 100π: the full circle, barn ignored.

## Parent: 2026-11-17-goat-rope-shed (TWIN)
- Parent: shed 6 by 4, rope 8, answer 53π. Here: barn 8 by 6, rope 10, corner named P, "barn" and "grass" as in the bank.
- Same leftovers (4 and 2) and corner pieces (4π, π); every other number changes: 64→100, 16→25, 48→75, walls 6→8 and 4→6.
- New variant (the parent's variant barn is this question's 8 by 6 barn).
- Script cut from 54 to 50 lines: facts line dropped (asked), radius line merged (right), solution 2 shortened with a new
  between-check, variant quarter step merged; both totals have their own reveal line.
