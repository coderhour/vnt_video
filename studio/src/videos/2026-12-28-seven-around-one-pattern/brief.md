# Build brief: 2026-12-28-seven-around-one-pattern

Question `amc_practice_amc10_mock_test_template:c1-617` (level 4). Answer **B = 24** (index 1). Variant (1 to 6 around a circle) answer **8**.
Parent: `2026-12-01-nine-around-no-threes` (1 to 9, answer 864). `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "The numbers \(1\) through \(7\) are placed around a circle, one on each of seven spots. Arrangements that differ only by a rotation are the same. How many arrangements have no two neighbors whose sum is a multiple of \(3\)?"
Choices: A \(12\), B \(24\), C \(48\), D \(72\), E \(144\).

## What differs from the parent
- 7 spots, not 9. TWO grays (3, 6), not three; TWO purples (2, 5), not three; greens 1, 4, 7 as before.
- Two runs of fixed lengths 3 and 2, so there are no run-length sets, no six run orders, and no separate "3 and 6 swap" factor in Solution 1.
- **3** is pinned (parent: 9). The 6 is forced.
- ONE color pattern (parent: four); `patterns` and `fill` are rewritten. Don't bring back the 2x2 grid of small rings, 216 or 864.
- Every trap story is new or renumbered; the variant is 1 to 6 (parent: 1 to 8, answer 72; here 72 is a wrong choice).

## Visual language (same as parent)
- Remainder 0 = gray `#9ca3af`, 1 = green `#0cc281`, 2 = purple `#7b61ff`, for the whole video. Number tokens: circles r ~ 44, white bold 52 px digits. "Color-only" token = no digit.
- Banned pair = red `#ef4343` link + small cross; allowed = green `#21c45d` tick.
- Main ring: 7 spots, spot 0 at the top, clockwise on screen, centre (560, 470), R = 290:
  0 (560,180), 1 (787,289), 2 (843,535), 3 (686,731), 4 (434,731), 5 (277,535), 6 (333,289). Thin light ring line through them.
- Example placement (valid; neighbor sums 4, 5, 11, 13, 8, 7, 8): spots 0..6 = **3, 1, 4, 7, 6, 2, 5**. Never show an invalid placement without a red cross.
- Right panel rows x ~ 1000-1880.

## Not on screen too early
- Intro: the color pattern is fine; no counts. 24 (outside the choice chips) or a tick on B not before pin L5.
- pin: factors appear one per line (`2`, then `x 6`, then `x 2`); the product row ends in `= ?` until "twenty-four" in L5.
- fill: `= 24` not before L2. variant and try2: empty ring, no colors, no pin. 8 not before variant-sol L4.
- The mirror ring in traps only from L6.

## Scenes
- **intro**: frame 0 the ring with the example, digits, all tokens one neutral color. "Color ... by remainder": tokens tint. "just ONE ... survives": digits fade, the color-only ring stays and glows.
- **question**: question card (prompt verbatim) with an empty 7-spot ring. L2 icon "turn = same". L3 highlight "no two neighbors" and "multiple of 3". L4-L5 chips light as read.
- **asked**: L1 two neighboring spots with a "+" bubble, tag "not a multiple of 3". L2 the example ring steps round by one spot (tag "same"), then flips left-right (tag "new").
- **try1**: PauseCard, question visible.
- **colors**: tokens 1..7 in a row (y ~ 300). L1 3, 6 to column "remainder 0"; L2 1, 4, 7 to "remainder 1"; L3 2, 5 to "remainder 2". L4 row `4 + 5 = 9`, under it `1 + 2 = 3` (both multiples of 3).
- **rules**: L0 gray + gray `0 + 0 = 0` cross. L1 green + purple `1 + 2 = 3` cross. L2 ticks: `1 + 1 = 2`, `2 + 2 = 4`, `0 + 1 = 1`, `0 + 2 = 2`. The two crossed pairs stay as a small legend through `pin`.
- **runs**: color-only ring. L0 two gray tokens side by side flash a cross, then sit at spots 0 and 4; the two gaps are outlined as arcs. L1 green next to purple in a run flashes a cross. L2 one arc turns all green, the other all purple. L3 labels "3 greens" (spots 1-3), "2 purples" (spots 5-6).
- **pin** (Solution 1): L0 the 3 token drops on spot 0 with a pin icon. L1 clockwise arrow; toggle between the two layouts: greens on 1-3, gray on 4, purples on 5-6; and purples on 1-2, gray on 3, greens on 4-6. Row `2`. End on greens first.
  L2 the 6 lands on spot 4 (tag "forced", no factor). L3 1, 4, 7 fill spots 1-3: `3 x 2 x 1 = 6`. L4 2, 5 fill spots 5-6: `2 x 1 = 2`. L5 `2 x 6 x 2 = 24`. L6 `<Answer>` B 24.
- **patterns** (Solution 2): color-only ring, no pin, slowly turning step by step. L1 the green run glows with a small flag; turning stops. L2 a walker goes clockwise from the greens: gray, purple, purple, gray. L3 tag "1 pattern".
- **fill**: L0 `3! = 6` on the greens. L1 `2! = 2` on the purples, then `2! = 2` on the grays. L2 `6 x 2 x 2 = 24`, tick. L3 tag "landmark = free pin".
- **traps** (red cards):
  - L0-L1 card C `2 x 6 x 2 x 2 = 48`, last factor red ("swap 3 and 6"). L1: ring 3, 1, 4, 7, 6, 2, 5; swap gives 6, 1, 4, 7, 3, 2, 5; step round until 3 is on top: 3, 2, 5, 6, 1, 4, 7. Tag "already counted".
  - L2-L4 card D `6 x 6 x 2 = 72`, first factor red. L3 the six orders after the 3 as strips: 6-G-P, 6-P-G, G-P-6, P-G-6, G-6-P, P-6-G. L4 cross the first four at the point where G meets P; tick the last two.
  - L5 card E `6 x 6 x 2 x 2 = 144`, both slips red.
  - L6-L7 card A `24 / 2 = 12`; example ring beside its mirror, clockwise 3, 5, 2, 6, 7, 4, 1. Greens read 1, 4, 7 one way and 7, 4, 1 the other: "different".
- **variant** / **try2**: card "1 to 6 around a circle. Turns are the same. No two neighbors add to a multiple of 3. How many?" with an empty 6-spot ring, centre (1400, 470), R = 250:
  0 (1400,220), 1 (1617,345), 2 (1617,595), 3 (1400,720), 4 (1183,595), 5 (1183,345).
- **variant-sol**: L0 3 and 6 gray. L1 1, 4 green; 2, 5 purple; "2 spots each". L2 3 pinned on spot 0, 6 on spot 3, three steps counted. L3 run toggle `2`, then `x 2`, `x 2`; example 3, 1, 4, 6, 2, 5 (sums 4, 5, 10, 8, 7, 8). L4 `2 x 2 x 2 = 8`.
- **recap**: L0 strip "numbers -> remainders -> pattern -> fill". L1 the ring with the pin on the 3. L2 `<SignOff text="Happy solving!" />`.

## Traps in one line each
A 12: mirror images merged · C 48: extra swap of 3 and 6 · D 72: 6 not forced between the runs · E 144: both C's and D's slips. (The bank has no choice notes: these are "what you'd get by" stories.)

## Thumb
Chip "AMC 10 Practice", hook **"Dodge the 3s"** ("3s" red). Figure: the 7-spot ring with the digits of the example in one neutral color (no remainder colors: they are the key idea). No answer, no choices.
Beats "Who Sits Next?" because it names the rule; shares no word with the title.

## As built (differences from the plan above)
- question / asked / try1 show the prompt card (48 px) and the five choice chips in one row; the question card and chips are visible from the start of `question`.
- asked: the "not a multiple of 3", "turn = same" and "flip = new" tags sit in the centre of the ring (no right-panel tag).
- runs: L0 shows a "gray + gray, can't touch" card with a cross before the two grays land on spots 0 and 4; "3 greens" / "2 purples" labels sit inside the ring.
- pin: product row `2 x 6 x 2 = ?` (becomes `= 24` on "twenty-four") plus four detail chips; the ring stays through the answer (B, 24 beside it).
- patterns: the ring turns one spot at a time (7 steps) and stops at "stops"; the glow band and flag turn with it; a word row "gray, purple, purple, gray" is spoken-keyed.
- traps: strips are rows of color-only dots (6, greens, purples); crosses sit where green meets purple.
- variant-sol: left panel rows "1, 4: green" / "2, 5: purple" / "2 spots each", then `2 x 2 x 2 = 8` with an 8 badge.
- All reveals are keyed to words.json (`wt` / `wq` in parts.tsx throw on a missing phrase).
