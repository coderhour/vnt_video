# Build brief: 2026-12-24-doodle-os-before-ds

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-256` (difficulty 4). Answer **30 (choice B, index 1)**. Variant answer **210 (RACCOON: both C's left of both O's)**.
Parent: 2026-11-18-aardvark-letters (NEAR: same "keep the right share" idea; there one letter is last of four, here two pairs in one of six orders).
`narration.json` and `verify.py` are the contract.

Prompt (verbatim): "How many arrangements of the letters in the word DOODLE have both O's to the left of both D's?"
Choices, in order: (A) 15 (B) 30 (C) 45 (D) 60 (E) 90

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
- 30 or a tick on chip B before sol1-total L3. "6 orders" not before sol1-orders L3. Pre-pause scenes show no spots and no list of orders.
- Never write "30 each" beside the six orders in sol1-orders. 210 before variant-answer L4.

## Scenes
- **intro**: tiles D O O D L E as racers; the O's try to pass the D's.
- **question**: prompt card; L3 highlights "both O's to the left of both D's"; L4 chips.
- **asked**: L1 group DD (red-orange), OO (purple), L, E (neutral). L2 an arrow "O's before D's". L3 row O L O D E D gets a tick, DOODLE a cross on its first D.
- **sol1-all**: L2 `6 × 5 × 4 × 3 × 2 × 1`, L3 `= 720`. L4 swap the D's, then the O's: same row. L5 `720 ÷ 4 = 180`.
- **sol1-orders**: L1 L and E fade; four tiles left. L2 OODD, ODOD, ODDO stack up, second O marked. L3 trade colors: DDOO, DODO, DOOD; "6 orders".
  L4 L and E slide through two of the orders the same way.
- **sol1-total**: L1 OODD glows, the other five dim. L2 `180 ÷ 6 =`; L3 `30`, strong beat, chip B ticks.
- **sol2**: L1 six empty spots. L2 L takes one of 6, E one of 5 (e.g. spots 2 and 5), `6 × 5 = 30`. L3 O, O, D, D fill the rest from the left: O L O D E D.
  L4 `30`. L5 "when to pick it" card.
- **traps**: L1 C `180 ÷ 4 = 45`; L2 four letters, six orders. L3 E `180 ÷ 2 = 90`; L4 O D O D. L5 D `60`, OODD and ODOD lit; L6 the early D in ODOD in red.
  L7 A `15`; L8 L then E and E then L in the same two spots, two rows.
- **variant / try2**: tiles R A C C O O N.
- **variant-answer**: L1 seven spots; R, A, N drop in. L2 C, C, O, O fill the rest. L3 `7 × 6 × 5 =`; L4 `210`.
- **recap**: L1 six equal shares, one lit. L2 free letters placed, ordered ones fall in. L3 SignOff "See you at the next one!".

## Traps
A 15: spots for L and E picked but never swapped. C 45: 180 ÷ 4. D 60: keeps OODD and ODOD. E 90: 180 ÷ 2, only two orders imagined.

## Thumb
Chip "AMC 8 Practice". Hook "Who Gets There First?". Figure: the tiles D O O D L E on a race track, O's purple, D's red. Not a valid row, no spots, no order OODD.
