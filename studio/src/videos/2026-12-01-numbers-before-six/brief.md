# Builder brief: 2026-12-01-numbers-before-six

Question `amc_practice_amc10_counting_template:c5-063` (AMC 10, level 5). A fair die is rolled until a 6 appears;
expected number of different numbers seen, counting the 6. Answer **C = 7/2** (correct_index 2).
`verify.py` checks it with an exact DP over "set seen so far" (Fractions), the exact distribution of the count
(uniform: 1/6 each for 1..6), all 720 orders for the "spot of the 6" claim, a Monte Carlo run, every trap sum and the
variant (7/3). 48 narration lines. Hook pattern: **surprise** ("the six is as likely to come first as to come after all
five other numbers": asserted P(count = 1) = P(count = 6) = 1/6).
Title: "Roll Until a Six: How Many Numbers? | AMC 10 Probability" (56 chars).
Thumb hook: **"Does 3 Sneak In?"** (no word shared with the title). Sign-off: `<SignOff text="Keep that pencil moving!" />`.
App-first: meta.json has `"mp4": "pending"`, description has a `CHAPTERS` placeholder line for the chapter list.
`caption_digits: true` (captions show digits).

Title pairs considered: (1) "Roll Until a Six: How Many Numbers?" / "Does 3 Sneak In?" — chosen; (2) "Will a 3 Beat the 6? |
AMC 10 Expected Value" / "Roll Till 6" — runner-up, but it gives away the trick and drops "roll until"; (3) "Roll Till a 6:
How Many Numbers Show?"; (4) "Six Ends the Game: How Many Faces Show?"; (5) "Roll a Die Until a 6: How Many Different?" (62
chars, too long). Query test: "roll a die until six expected number", "AMC 10 expected value die" → title + description lines 1 and 3.

## Shared visuals
**Die tile:** rounded square 110×110 px (radius 18), white fill, #333 stroke 4 px, the number as a big digit (≥ 64 px,
Nunito 800) — digits, not pips, so the numbers read at once. The **6 tile** always uses primary #0cc281 fill with white
digit (it is the stopper). Colour codes for the race: the "racer" number (3) in secondary #7b61ff fill, white digit.
Crossed-out tiles: opacity 0.25 with a grey diagonal strike.
**Roll strip:** tiles in a row, 130 px pitch, centred, y ≈ 300 (moves to y ≈ 220 when equations sit below). Tiles drop in
one by one (step per roll, ~6 frames each, small pop), never all at once.
Equations on a right panel or under the strip at ≥ 56 px, `\dfrac` everywhere. Trap red #ef4343, success #21c45d.
Line indices below are 0-based within each scene.

## Scenes
**intro** (chapter "The question", ≤ 8 s, figure from frame 0): a roll strip already on screen at frame 0: rolls
`4 · 4 · 2 · 6` (the 6 tile green). L0: a die tile tumbles in (stepped rotation, seeded) at the end of the strip. L1: split
into two mini strips side by side: left "6 first" = a single green `6` tile; right "6 after all five" = `3 1 5 2 4 6`
(six tiles, smaller, 80 px). Put an equals sign between them and a "same chance!" pill. Do NOT show 1/6 here (it is
said later, in sol2-avg L1).

**question**: question card top (the prompt with "fair six-sided die", "rolled until a 6", "expected number of different
numbers", "counting the 6"), choices row underneath: A 5/2, B 10/3, C 7/2, D 15/4, E 9/2 (`Choices` with `\dfrac`).
Full card up by ~8 s. L0–L1 highlight (Mark) "until a 6" then "different numbers … counting the 6". L2–L3 highlight each
choice as it is read.

**asked**: L0 = name line (no visual change beyond the card shrinking up). L1: roll strip `2 5 2 6` drops in tile by tile;
then the second `2` dims (repeat) and the three different numbers 2, 5, 6 get a ring each; a counter "different: 3"
appears. L2: small text "expected = average over all ways the rolls go". L3: a number line 1 … 6 with a bracket
"count is 1 to 6"; the 6 tile pinned as "always counts".

**try1** (pause): `PauseCard` / `<Countdown seconds={5}>`, the question card and choices visible.

**sol1-split** (chapter "Solution 1: One number at a time"): L0: five grey tiles 1–5 in a row plus the green 6 tile apart
on the right with "+1 always". L1: a "?" bubble pops over tile 1, then tile 2 ("before the 6?"), then 3, 4, 5. L2: each
tile gets a small "yes → +1" tag; equation `\text{average} = 1 + P(1) + P(2) + P(3) + P(4) + P(5)` where P(k) is written
as `P(k\text{ before }6)` (if too wide, use the short form and a legend line "P(k) = chance k shows up before the first 6").

**sol1-race**: L0: example strip `4 1 4 3 5 6`, the 3 tile purple. L1: the 4, 1, 4, 5 tiles cross out (one by one).
L2: what's left is `3 … 6`; the 3 came first → green "yes". Then a second quick example strip `5 6` → 5 crossed out, 6
first → red "no" (keep both strips visible, the second smaller below). L3: a balance/coin graphic: purple 3 tile vs
green 6 tile, each "1/6 per roll", result `\dfrac{1}{2}`. L4: tiles 1, 2, 4, 5 each get a "1/2" tag beside the 3's.

**sol1-add**: L0: `1 + 5 \times \dfrac{1}{2}`. L1: `= 1 + \dfrac{5}{2} = \dfrac{7}{2}`. L2: answer reveal (`Answer`,
chime at the END of the line): choice C highlighted green. Strong motion beat here.

**sol2-list** (chapter "Solution 2: Where does the six land?"): L0: a long strip that keeps going (fade at the right edge,
"…"): `4 4 2 6 2 1 4 5 1 3 …`. L1: walk through it: each first appearance pops up into a "first-appearance list" row
below (`4 2 6 1 5 3`), repeats dim. Checked: first appearances of `4 4 2 6 2 1 4 5 1 3` are exactly 4, 2, 6, 1, 5, 3.
L2: the list row gets six numbered slots "spot 1 … spot 6" under it; a "every order equally likely" pill. L3: in the long
strip, a stop line after the first 6 (4th roll): `4 4 2 | 6 …` grey-out after it. L4: bracket over list spots 1–3
(`4 2 6`) = what we see; "3 different numbers" — the 6 sits in spot 3.

**sol2-avg**: L0: the green 6 tile hops (stepped, not tweened) through spots 1 → 6, a "1/6" tag on each spot.
L1: spot 1 and spot 6 glow, label "both 1/6" (this is the intro's surprise; flash the intro mini strips small if room).
L2: `\dfrac{1+2+3+4+5+6}{6}`. L3: `= \dfrac{21}{6} = \dfrac{7}{2}` with a "same answer!" check. L4: tip pill
"random order hiding inside? → find the spot".

**traps** (chapter "Common traps"): four red trap cards, one per choice, each with its sum:
- L0: **A 5/2**: `5 \times \dfrac12 = \dfrac52` with the green 6 tile shown missing (dashed outline) → "forgot the 6".
- L1: **E 9/2**: `1 + 1 + 5 \times \dfrac12 = \dfrac92` → the "1" for the 6 drawn twice, second one struck.
- L2–L3: **B 10/3**: `\dfrac{2+3+4+5+6}{6} = \dfrac{20}{6} = \dfrac{10}{3}`; on L3 the six spots row with spot 1 empty/red,
  and a single green 6 tile (first roll is a 6) labelled "forgot spot 1".
- L4–L5: **D 15/4**: `\dfrac{15}{4} - 1 = \dfrac{11}{4}`, then `\dfrac{11}{4} \div 5 = \dfrac{11}{20}`; L5: compare
  `\dfrac{11}{20} > \dfrac{1}{2}` with the coin graphic → "each race is a fair coin flip".
Then the correct card C 7/2 in green can sit last for contrast (no extra line needed).

**variant** (chapter "Your turn: a variant"): card "Roll a fair die until a 5 or a 6 appears. Expected number of different
numbers, counting the last roll?" Tiles: 5 and 6 both green (stoppers). No answer choices needed.

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-answer**: L0: stoppers 5 6 with "+1 (the last roll counts once)"; tiles 1–4 grey with "?". L1: race graphic:
purple 3 vs the two green tiles 5 and 6 ("1 face vs 2 faces"). L2: `\dfrac{1}{3}` on the 3, then "1/3" tags on 1, 2, 4.
L3: `1 + 4 \times \dfrac13 = \dfrac73` (green check, soft chime at end of line).

**recap** (chapter "Recap", hold 2.5 so the chapter lasts ≥ 10 s): L0: key-idea card "Average count = add up the chances
of each yes-or-no question". L1: small race graphic 3 vs 6 again. L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep that
pencil moving!" />`.

## Thumb (`Thumb`, `ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". Hook "Does 3 Sneak In?" at 96 px (the "3" in secondary purple). Figure: a big roll strip
`4 · 1 · 3 · 5 · 6` with tiles ~150 px — the 3 purple, the 6 green, others white — and a curved arrow/question mark from
the 3 toward the 6. No answer, no fractions, no choices.
