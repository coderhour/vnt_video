# 2026-12-24-two-roads-one-lamp (NEAR; with / without a special dot as in 2026-12-24-hexagon-center-dot; assigned parent 2026-11-29-ten-dot-sharp-triangles is unrelated)
Question `amc_practice_amc8_counting_template:c1-557`. Answer **42** (B, index 1). Variant answer **64**.
Prompt: "Lines \(\ell\) and \(m\) meet at point \(O\). Four points other than \(O\) are marked on \(\ell\), and three points other than \(O\) are marked on \(m\), as shown. How many triangles have all three vertices among these 8 points, including \(O\)?"
Choices: 30, 42, 46, 52, 56.

## Rules for every scene
Lines are 1-based within each scene (`at()` is 0-indexed). Numbers >= 48 px, KaTeX >= 56 px, fractions with `\dfrac`. Shown == said. Stage above y = 860.
Right #21c45d / dots #0cc281, traps #ef4343, main shape #7b61ff, blocked or edge marks amber #f59e0b. Reveal lines: chime at line end.
question: full prompt card + choice chips A to E on screen by ~8 s, each chip lights as spoken. try1 / try2: PauseCard, countdown 5, question and figure still visible.
The voice says "L" and "M"; on screen and in the captions they are always the bank's italic \(\ell\) and \(m\).

## Figure
Bank SVG times 3 (viewBox 260 x 180), shifted to the left half: O at the lower left; ℓ rises to the right with 4 dots, m is level with 3 dots; both lines go right from O. ℓ violet, m amber, dots green r 14, O bigger. No lengths. Right panel x >= 960.
**Before the pause: no "5 on ℓ" or "4 on m" count, no flat group marked.** Must not show before sol1-total L2: 42, a tick on B. Not before sol1-flat L6: 14.

## Scenes
- intro: the two lines as roads, dots as street lamps, O the lamp at the junction; one ordinary triangle of string lights (two lamps on ℓ, one on m), "?".
- question L2: lines and O light up. L3: tags "4 more" on ℓ, "3 more" on m, "8 points". asked L1: three dots join. L2: O pulses.
- sol1-pick L1: plan card. L2: slots 8 x 7 x 6 = 336. L3: one triangle's 6 orders, 3 x 2 x 1 = 6. L4: 336 / 6 = 56.
- sol1-flat L1: a flat trio squashes to a line. L2: ℓ lifted out as a row of 5 dots, 4 + 1 = 5. L3: 5 x 4 x 3 / 6 = 10. L4: m as a row of 4, 3 + 1 = 4, one dot greyed in each of 4 copies, "4 flat". L5: another line sweeps, crossing marks on ℓ and m, at most 2. L6: only O is in both rows, 10 + 4 = 14.
- sol1-total L1: 56 - 14 (no result). L2: = 42, B ticks.
- sol2, two columns "with O" / "without O". L2: O and two dots of ℓ go red and flat. L3: 4 x 3 = 12. L4: a triangle with two corners on ℓ. L5: 4 x 3 / 2 = 6, 6 x 3 = 18. L6: 3 x 4 = 12. L7: 12 + 18 + 12 = 42. L8: pill.
- traps: L1 E 56 = nothing removed. L2 C 46 = 56 - 10. L3 D 52 = 56 - 4. L4-5 A 30 = 18 + 12, O greyed out, then its 12 triangles come back.
- variant: same two lines, 4 dots on each + the meeting point, "9 points", no choices, no 64.
- variant-answer L1: 9 x 8 x 7 = 504. L2: 504 / 6 = 84. L3: 5 dots per line, 10 + 10 = 20. L4: 84 - 20 (no result). L5: = 64.
- recap L1: all groups minus flat ones. L2: O glows in both rows. L3 SignOff "Safe travels!" with the roads.

## Thumb
Hook "Meet at the Lamp". The two lines with their 8 dots, O glowing; no triangle through O, no 42, no 56.
