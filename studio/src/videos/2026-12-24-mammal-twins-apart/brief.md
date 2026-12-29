# Build brief: 2026-12-24-mammal-twins-apart

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-248` (difficulty 4). Answer **10 (choice C, index 2)**. Variant answer **12 (LEVEL, no two matching letters touching)**.
Parent: 2026-11-17-letters-no-repeat (TWIN: three A's, three B's, one C; same "set the odd letter aside" method). Its own variant (A×3, B×2, C → 10) has this question's answer. Reuse its scenes for aside, zero and onepair with the letters below.
`narration.json` and `verify.py` are the contract.

Prompt (verbatim): "How many arrangements of the letters in the word MAMMAL have no two identical letters next to each other?"
Choices, in order: (A) 6 (B) 8 (C) 10 (D) 12 (E) 20

## Global rules
- No figure and nothing drawn to scale (letter tiles only), so there is no off-scale concern.
- Letter TILES are big white rounded squares (about 110 px); choice chips are pills "(B) 36". The word shares letters with the
  choice labels, so never put a lone choice letter near the tiles.
- Good = green #0cc281 / success #21c45d, bad = red #ef4343, the highlighted letters = purple #7b61ff.
- Line numbers are 1-based within each scene. A number appears on screen when it is said, not before. Never chain equations;
  one product per row. No factorial sign, no binomial symbol. Math at 48 px or more.
- Prompt card and choice row on screen by about 8 s; chips light up as they are read. The pause scenes keep the question visible.
- TTS: single letters must sound like letter names ("O's" = ohs, "A's" = ays). If a capital word is spelled out, write it in lowercase in
  the spoken text and keep the capitals with a `captions` override.

## Not on screen before its line
- 10 or a tick on chip C before onepair L8. While sorting the rows of MMMAA never show a count of all of them: there are also ten.
- Pre-pause scenes show no sorting, no gaps. 12 (LEVEL) before variant-answer L5.

## Scenes
- **intro**: tiles M A M M A L shuffle; touching twins flash red.
- **question**: prompt card, L4 chips.
- **asked**: L1 group MMM, AA, L. L2 rule cards M|M and A|A. L3 MAMMAL with the middle M M outlined red.
- **aside** (parent `aside`): L1 the L goes to a tray. L2 the L drops between two touching tiles and splits them.
  L3 two bins appear: "0 touching pairs", "1 touching pair" (a third grey bin "2 or more").
- **zero** (parent `zero`): L1 M A M A M in the first bin. L2 six arrows (4 gaps, 2 ends) take the L one at a time; `4 + 2 = 6`.
- **onepair** (parent `onepair`): L1 A A side by side with M's around: one split only, so two M's touch (example M A A M M).
  L2 core MM A M. L3 the other A at each end, pair first or last: AMMAM, MMAMA, AMAMM, MAMMA; `2 × 2 = 4`.
  L4-L5 M A M M A, L goes in: M A M L M A. The other three rows take the L between their M M too.
  L6 grey bin: MMMAA, AAMMM, MMAAM, MAAMM, AMMMA (no count). L7 `6 + 4 =`; L8 `10`, strong beat, chip C ticks.
- **sol2-m** (new): L2 three blank tiles with 4 arrows. L3 one arrow stays dark, cycle through the four.
- **sol2-fill** (new): six numbered spots. L1 M's at 1, 3, 5, then 2, 4, 6. L2 L steps through the 3 open spots, A's fill the rest, `3` each.
  L3 M's at 1, 3, 6 (open 2, 4, 5), then 1, 4, 6 (open 2, 3, 5). L4 touching open spots glow (4-5, then 2-3); L takes either, `2` each.
  L5 `3 + 3 + 2 + 2 = 10`. L6 "when to pick it" card.
- **traps**: L1 D `4 × 3 = 12`, A A allowed to touch (e.g. M L M A A M). L2 A `6`. L3 B `4 × 2 = 8`, beside the true 3, 3, 2, 2. L4 E `20`, M's at 1, 2, 3.
- **variant / try2**: tiles L E V E L.
- **variant-answer**: L1 V to the tray; L E L E and E L E L. L2 five arrows each, `2 × 5 = 10`. L3 L E E L and E L L E, V drops in the middle; `2`.
  L4 L L E E and E E L L in the grey bin as they are said, `10 + 2 =`; L5 `12`.
- **recap**: L1 L aside. L2 L splits one pair. L3 SignOff "See you soon!".

## Traps
A 6: only the perfect row. B 8: L gets 2 spots in all four patterns. D 12: A's may touch. E 20: any 3 of 6 spots for the M's.

## Thumb
Chip "AMC 8 Practice". Hook "Twins? Keep Out!". Figure: tiles M A M M A L with the touching M M outlined red. Not a valid row, no L between two M's, no arrows, no numbers.


## As built (Composition.tsx)
Own scenes (no parent code copied). Tiles: M purple, A neutral, L amber (LEVEL: L purple, V amber). onepair keeps the one-pair panel (left) and the
"2 or more pairs" panel (right, no count); `6 + 4 =` then badge 10 and chip C ticks on "Choice C". sol2-m: blank tiles with 4 arrows, one arrow
dims in turn while the other three get an M. sol2-fill: six-spot strip, L steps through open spots. Thumb hook "Who Sits Where?" (not the title's words).

After review: asked shows the question card and chips; sol2-fill steps the L through 2-4-6, then shows 1-4-6 glowing and fills 1-3-6, and keeps
both "ways each" tallies until the "When to pick it" card; variant-answer keeps "0 pairs: 10 rows" and "1 pair: 2 rows" beside the box.
