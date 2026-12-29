# Build brief: 2026-12-24-lopsided-star-missing-tip
Question `amc_practice_amc8_mixed_template:c1-662`. Answer **40** (choice B, index 1). Variant answer **25** degrees.
Prompt: "The five-pointed star shown is made of five straight segments. The figure is not drawn to scale. What is \(x\)?" Choices: 36, 40, 50, 220, 400.
Parent: `2026-12-15-pentagon-star-area` (NEAR: areas, regular star). Nearer in idea: `2026-11-17-star-seven-tips`. Script is new.

## Global
Line numbers are 1-based within a scene (`sol1-x L2`). `caption_digits` is on, with `captions` overrides. Math at 48 px or more.
Right answers green #21c45d, traps red #ef4343, main accent #0cc281, second accent #7b61ff. Full question + A-E chips on screen by about 8 s;
each chip pulses as it is read. try1 / try2: PauseCard + 5 s countdown (hold 5) with the question still visible; try2 has no choices.
Recap last line: SignOff card. The chosen chip turns green only on the reveal line.

## Figure (bank SVG units, y down; scale about 3.2)
Path T (131,34) → BL (50,223) → R (223,109) → L (34,107) → BR (201,226) → T. Tips: T 30°, L 35°, BL 40°, BR 35°, R x°.
Crossings: U (158, 109) = L-R with T-BR (the upper corner of the small triangle at x); V (171, 144) = BL-R with T-BR (the lower one); K (126, 173) = BL-R with L-BR (the bow tie knot).
Drawn tips measure T 43, BL 33, R 34, L 35, BR 35 degrees, so the drawn x is nearest to choice 36, not to the answer. Keep the bank's shape and a "not to scale" tag.

## Scenes
- intro: the star draws itself in one stroke; tip R pulses "?".
- question: L2 star, L3 the labels appear as read (30, 35, 40, 35, then x), L4 "not to scale" tag, L5 chips.
- asked: L1 a protractor with a red cross. L2 five tip wedges and "total = ?".
- sol1-tool: L1 a plain triangle a, b, c, `a + b + c = 180°`. L2 one side stretched, outside angle beside c, `c + outside = 180°`. L3 `outside = a + b`.
- sol1-star: L1 triangle R-U-V shaded, U and V dotted. L2 triangle L-U-BR in violet. L3 angle RUV = `35 + 35 = 70°`. L4 triangle T-V-BL in green.
  L5 angle RVU = `30 + 40 = 70°`. L6 `70 + 70 = 140`. L7 `180 − 140 = ?`. L8 40, chip B green.
- sol1-rule: the five wedges fly into triangle R-U-V; `30 + 40 + 35 + 35 + x = 180°`.
- sol2: L1 dashed BL-BR. L2 triangles K-BL-BR and K-L-R as the bow tie. L3 equal angles at K; "same total" for the other pairs. L4 wedges 35 and x slide from L and R to
  the ends of the dashed line; label the PAIR (their sum), since each single angle at BL or BR is not 35 or x. L5 triangle T-BL-BR, all five in. L6 `180 − 140 = 40`. L7 pill.
- traps: A (L1) regular star, `180 ÷ 5 = 36`. C (L2) `180 − 130 = 50`, 130 crossed out, 140. D (L3) `360 − 140 = 220`. E (L4) `540 − 140 = 400`. L5 both chips ✗, "a tip < 180°".
- variant: a different lopsided star, tips 20°, 50°, 60°, y, y. Off-scale: draw the y tips at about 35° or more. "Each equal tip = ?".
- variant-answer: L1 `20 + 50 + 60 = 130`. L2 `180 − 130 = 50`, split in two, no result. L3 25°.
- recap: the star wobbles while "total 180°" stays; then sign-off.

## Not on screen early
"180" as a total for the tips before sol1-rule; x = 40 before sol1-star L8 (the 40° at BL is given); 25 before variant-answer L3.

## Traps
A equal tips. C known tips added to 130. D total 360. E total 540. (The bank has no choice notes for this question.)

## Thumb
Chip "AMC 8 Practice". Hook: "Solve This **Star**". Figure: the star with 30°, 35°, 40°, 35° and a red x°. No dashed line, no 180.

## As built (Composition.tsx)
Scale 3.2 (star left, x 150–755); right panel x ≥ 900. Card and chips are up by video frame 240 (question L0), pulses on L4. Pause cards: card x 900 w 960, chips y 384 w 520 (try1), Countdown (1650, 610) at 90 % (`Clock`).
asked: protractor + red cross (L0), five tip wedges + "total of the 5 tips = ?" (L1). sol1-tool: generic triangle a, b, c with outside angle e (own layout, no star).
sol1-star: rows `35+35=70°`, `30+40=70°`, `70°+70°+x° = 180°`, `70+70=140`, `180−140=?` → `= 40°`, badge 40°, chip "B · 40° ✓"; x° label turns 40° only at the reveal.
sol1-rule: the labels stay on the star; `35° + 35° + 30° + 40° + x°` builds term by term, pairs coloured like the triangle's 70° corners, then `= 180°`. sol2: the pair chips 35° and x° fly into the lower triangle (no box), no single-angle labels.
traps: A shows `180 ÷ 5 = 36°` + "the tips aren't all equal"; C/D/E strike the wrong total (130, 360, 540); L4 both chips ✗ + `a tip < 180°`.
variant star: drawn tips 25, 40, 45, 35, 35 (real 20, 50, 60, 25, 25); labels 20°, 50°, 60°, y°, y°; answer bar splits 50° into y° y°, 25° only on L2. Thumb: star with 30°, 35°, 40°, 35°, red x°; hook "Solve This Star".
