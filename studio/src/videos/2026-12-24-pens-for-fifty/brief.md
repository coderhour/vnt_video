# 2026-12-24-pens-for-fifty (amc_practice_amc8_arithmetic_template:c1-296)
**Answer:** 45 pens, choice C (index 2). **Variant answer:** 36 markers

**Prompt (verbatim):** Pens cost \(1.20\) dollars each. At checkout, you get \(1\) dollar off for every full \(10\) dollars of pens you buy. What is the most pens Jay can buy with \(50\) dollars?
**Choices:** A \(41\) · B \(44\) · C \(45\) · D \(46\) · E \(50\)

**Parent:** none (NEAR; 2026-12-01-whole-outputs-x4 is unrelated). All scenes are new. Lines are scene:line, counted from 0.

## Figure
A receipt with three rows: "tag total", "discount", "Jay pays". From sol1 on, also a tag-total number line with ticks at 0, 10, 20 … 60; a green "-$1" flag at every ten. Pens in packs of ten, violet #7b61ff.
Before the pause: one pen with a "$1.20" tag, a $50 note and the sign "$1 off every full $10". No number line, no pen pile that could be counted.

## Not on screen before
- 55 as a tag total: sol1-tag:2. No "45" in any form (not even $45 paid) before the reveal. 45 pens: sol1-pens:4, badge C: sol1-pens:5. Variant 54: variant-answer:1; 36: variant-answer:4.

## Scenes
- intro:0 the note and a stack of flags. question:1 pen "$1.20"; :2 the sign; :3 "most pens with $50?"; :4 choices.
- asked:0 "$18 of pens → $1 off"; :1 receipt appears, "tag total" row glows. try1 pause card.
- sol1-tag:0 marker at 50; :1 five flags, receipt discount row "-$5", "Jay pays" row still blank; :2 "$5 left", then marker slides 50 → 55; :3 receipt 55 - 5 = 50, tick; :4 stretch 55 to 60 turns red; :5 receipt 60 - 6 = 54, red; :6 "tag total ≤ $55".
- sol1-pens:0 four packs of ten, 4 x $12 = $48; :1 55 - 48 = 7; :2 five single pens, $6, "$1 left"; :3 "40 + 5 = ?"; :4 reveal; :5 badge C.
- sol2:0 receipt 41 pens, $49.20; :1 -$4, "left $4.80"; :2 four pens fly in, 4 x $1.20 = $4.80; :3 receipt $54 - $5 = $49; :4 pen 46 tried: $55.20 - $5 = $50.20, red; :5 one pen "+$1.20" against "-$1 at most", the bill arrow points up; :6 45, tick; :7 tip card.
- traps, one red card each: :0 A 41, discount row blank; :1 and :2 B 41 + 3, then the $0.80 change joins the $4: 4 pens; :3 and :4 D "10% off each" crossed out, 46 pens: $55.20 - $5 = $50.20; :5 E 50 pens: $60 - $6 = $54.
- variant:0 marker pen "$1.50"; :1 sign "$2 off every full $20"; :2 $50 note, "most markers?". No choices. try2 pause.
- variant-answer:0 line 40 to 60, two flags of -$2; :1 receipt 54 - 4 = 50; :2 receipt 60 - 6 = 54, red; :3 pairs of markers, $3 each, 18 x 3 = 54, "2 x 18 = ?"; :4 reveal 36.
- recap:0 "estimate → test nearby"; :1 SignOff "Keep testing!".

## Traps
- A 41: no discount. B 44: 41 pens, then only the $4 off is spent (3 pens). D 46: 10% off every pen ($1.08 each). E 50: $1 a pen.

**Thumb:** chip "AMC 8 Practice", hook "Spend it all?" (last word red); the $50 note, one pen "$1.20", the sign "$1 off every full $10". No receipt, no pen count.
