# Build brief: 2026-12-24-not-first-not-last-row

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-482` (difficulty 4). Answer **78 (index 1; chip "(B) 78")**. Variant answer **14 (MATH: M not first, H not last)**.
Same problem, other story: 2026-12-24-ann-bob-fussy-five (TWIN, 78 too; its choices, order and variant differ). If its scenes are built, reuse them with letter tiles
for the kids. The listed parent 2026-12-14-treehouse-lock-code is a different problem (only its two-case card layout helps).
`narration.json` and `verify.py` are the contract.

Prompt (verbatim): "The letters A, B, C, D and E are arranged in a row. A may not be first, and B may not be last. How many arrangements are possible?"
Choices, in order: (A) 72 (B) 78 (C) 96 (D) 102 (E) 114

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
- 78 or a tick on its chip before sol1-overlap L5. No Venn circles before the pause. 14 before variant-answer L5.
- The tiles are A to E, the same as the choice labels: the narration names choices by value only, and so should every trap card (no "(A)" on it).

## Scenes
- **intro**: five tiles A to E shuffle in a row; the first and last spots glow. No rule shown yet.
- **question**: L2 tiles A B C D E in a row, prompt card. L3 a no-entry sign for A over the first spot, one for B over the last. L5 chips.
- **asked**: L1 C, D, E neutral. L2 B A C D E with a tick; A C D E B with two crosses.
- **sol1-groups**: L2 `5 × 4 × 3 × 2 × 1 = 120`, a big box "120 rows". L3 A locked first, four free spots. L4 `4 × 3 × 2 × 1 = 24`, red circle "A first".
  L5 B locked last, red circle "B last", `24`.
- **sol1-overlap**: L1 the circles overlap. L2 A _ _ _ B, `3 × 2 × 1 = 6` in the overlap. L3 the overlap is struck twice, then `+ 6`.
  L4 `120 − 24 − 24 + 6 =`; L5 `78`, strong beat, its chip ticks.
- **sol2**: L1 two case cards. L2-L3 B first, `24`. L4 C, D or E first, `3`. L5 last spot: three open letters, B crossed out, `3`.
  L6 middle `6`, `3 × 3 × 6 = 54`. L7 `24 + 54 = 78`. L8 "when to pick it" card.
- **traps**: L1 `120 − 24 − 24 = 72`. L2 `120 − 24 = 96`. L3 `120 − 24 + 6 = 102`. L4 `120 − 6 = 114`. L5 a row with one cross is out.
- **variant / try2**: tiles M A T H, no-entry sign for M over the first spot, for H over the last.
- **variant-answer**: L1 `4 × 3 × 2 × 1 = 24`. L2 M first `6`, H last `6`. L3 M A T H and M T A H, `2`. L4 `24 − 6 − 6 + 2 =`; L5 `14`.
- **recap**: L1 both circles leave the box. L2 the overlap comes back once. L3 SignOff "Have fun counting!".

## Traps
72: overlap never added back. 96: only "A first" removed. 102: one group removed, then 6 added. 114: only the 6 double-bad rows removed.

## Thumb
Chip "AMC 8 Practice". Hook "Two Picky Letters". Figure: five blank spots, a no-entry sign with A over the first and one with B over the last, tiles C D E below. No circles, no numbers.

## As built (Composition.tsx)
- Tiles 130 px in 160 px spots; no-entry signs sit above the first/last spot (question, asked, variant); A green, B violet (variant: M green, H violet, A and T grey).
- sol1-groups / sol1-overlap / variant-answer: row on top, equations in the left column, a box at the right (980-1860 x 560-835): "120 rows" / "24 rows", the A-first and B-last circles come in apart (24 each), slide together on "Careful" and the lens holds the 6 (2 in the variant). The final sum and the answer ring replace everything on the last two lines.
- sol2: spot 0 cycles B, C, D, E; case cards under the row; minis (A B D E, B crossed) for the last spot; `6 ways` above the middle bracket.
- traps: card shows only the value with a red cross (no choice letters); L1 / L3 / L4 Venn with the part taken away in red, L2 row C A D E B with B ringed, L5 row with one cross.
- recap: circles turn red and stay, the box outside them turns green (good rows); the lens is dark red (taken twice), then the same red as the circles (once).
