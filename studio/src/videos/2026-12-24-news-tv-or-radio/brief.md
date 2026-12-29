# Build brief: 2026-12-24-news-tv-or-radio
Question `amc_practice_amc8_counting_template:c1-433`. Answer **60** (D, index 3). Variant answer **46**. NEAR (new script); layout helpers may come from
`2026-11-29-camp-three-activities` (three-circle Venn, list bars, trap cards).
Prompt (verbatim): In a survey of \(100\) people, \(60\) read the news, \(50\) watch TV, and \(40\) listen to the radio. \(25\) read the news and watch TV, \(20\) read the news and listen to the radio, \(15\) watch TV and listen to the radio, and \(10\) do all three. (The pair counts include the \(10\).) How many people do exactly one of the three?
Choices A-E: 30, 40, 50, 60, 90.

Global: 1920x1080, stage above y = 860, numbers at 48 px or more, one KaTeX idea per row. Shown == said, line by line.
Reveal lines get the one strong motion beat + chime at the END of the line. Traps red #ef4343, correct green #21c45d.
Line numbers are 1-based inside each scene. Pause scenes: PauseCard + Countdown seconds={5}, question still visible.
Venn: three EQUAL circles, centers about (820,390) (1100,390) (960,630), radius 210; not sized by count, no dots or people drawn
in it before the pause. Group sizes are labels OUTSIDE the circles. No lengths, so nothing can be measured.
Colors: news teal #0cc281, TV purple #7b61ff, radio amber #f5a524.
Regions: only news 25, only TV 20, only radio 15; exactly two: news+TV 15, news+radio 10, TV+radio 5; all three 10; nobody outside.

## Not on screen early
- Exactly-two regions 15 / 10 / 5 (as region labels): not before sol2 L3. Before that a pair count is a bracket over the WHOLE lens, center included.
- Only-news 25 before sol1-news L5; only-TV 20 and only-radio 15 before sol1-rest L1, L2. 60 as a result before sol1-rest L5
  (as the news size and a choice it is given). 150 before sol2 L2. Variant 18 / 15 / 13 / 46 before their lines.

## Scenes
- intro: empty Venn, circle names, "?" pulsing in each outer-only region.
- question: Venn left, full prompt right, choice row at the bottom from L1. L2 sizes appear outside the circles. L3 brackets 25, 20, 15 on
  the whole lenses, then 10 in the center. L4 highlight "include the 10". L5 chips pulse.
- asked: L1 outer-only regions glow. L2 the news+TV lens glows as a whole (25), then its center part (10).
- sol1-news: only the news circle in color. L1 60. L2 the TV lens is hatched (-25), then the radio lens (-20). L3 the center shows two
  hatchings, tag "taken twice". L4 one hatching lifts, "+10". L5 row 60 - 25 - 20 + 10 = 25; put 25 in the only-news region.
- sol1-rest: L1 row 50 - 25 - 15 + 10 = 20. L2 row 40 - 20 - 15 + 10 = 15. L3 row 25 + 20 + 15 =. L5 60 lands. L6 chip D green.
- sol2: three list bars, lengths 60 : 50 : 40. L2 row 60 + 50 + 40 = 150. L3 25-10=15, 20-10=10, 15-10=5, then 15+10+5=30.
  L4 30 x 2 = 60. L5 10 x 3 = 30. L6 150 - 60 - 30 = 60. L7 "same answer" tag.
- traps: one card per choice. A 15+10+5=30 exactly two. B radio circle 40, of which 25 are in overlaps. C TV circle 50, 30 in overlaps.
  E (L4, L5) row 150 - 25 - 20 - 15 = 90, then the three exactly-two regions flash, 90 - 30 = 60.
- variant / try2: fresh Venn bikes / skates / climbing, sizes 40, 35, 30, lenses 15 (bike+skate), 12 (bike+climb), 10 (skate+climb), center 5, chip "80 kids".
- variant-answer: rows 40-15-12+5=18, 35-15-10+5=15, 30-12-10+5=13, 18+15+13 = 46 (46 only on L5).
- recap: L1 one circle with both lenses taken out and the center put back. L3 SignOff text "Stay curious!".

## Thumb
Hook "News, TV, Radio?" + the Venn with three icons (newspaper, TV, radio) and "?" in the outer-only regions; no counts other than the sizes 60 / 50 / 40
outside the circles would give a choice away, so draw NO numbers. Not the answer 60, not 30.

## As built (builder notes)
- Composition.tsx is new (layout helpers adapted from `2026-11-29-camp-three-activities`). Venn centre (cx 470-500, cy 400-450) at scale 0.7-0.9; group labels sit outside the circles, pair counts have leader lines to the whole lens, "Circles are not drawn to scale" note in question / asked / try1 / variant / try2.
- Pause scene: card left, small Venn + 0.72-scale countdown right. Traps: cards A, B, C then E; at L5 A-C fade, E slides left and the Venn with the three exactly-two regions (15 / 10 / 5) appears.
- sol1: hatched lenses (45 deg / -45 deg), the TV lens hatch lifts off the centre at "add ten" (centre stays hatched once). sol2: list bars + stacked rows.
- traps `hold` 1 -> 2.2 s (so 90 - 30 = 60 stays on screen >= 2 s); timeline regenerated (chapters 3:31 / 4:02 / 4:35 in meta.json).
- After review: pair-count leaders end at the outer tip of the whole lens; sol1 / recap text column at x 1010; sol2 keeps "exactly two 15 + 10 + 5 = 30" under the bars;
  trap cards 560 high, E in two rows; variant line 2 is cued from the `variant:1:segs` speech segments (whisper's word times are wrong there); "Pair counts include the 5" on screen.
