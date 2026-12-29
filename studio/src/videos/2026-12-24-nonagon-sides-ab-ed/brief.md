# Build brief: 2026-12-24-nonagon-sides-ab-ed

Question `amc_practice_amc8_mock_test_template:c2-392` (AMC 8-style, Level 4).
Answer **60°** (choice B, index 1). Variant (15 sides, same letters) answer **108**.
Prompt (verbatim): "\(ABCDEFGHI\) is a regular nonagon (\(9\) sides). Side \(AB\) is extended past \(B\) and side \(ED\) is extended past \(D\), and the two extensions meet at point \(P\). What is the measure of \(\angle BPD\)?"
Choices: 40°, 60°, 80°, **120°**, 140° (the parent has 100 in place of 120). The bank has no figure.
TWIN of **2026-11-18-nonagon-extended-sides**: same nonagon, same question. Reuse its Composition scenes with the changes below; unlisted lines are word for word.

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene. `caption_digits` is on.
- Colours: primary #0cc281, secondary #7b61ff, traps #ef4343, correct #21c45d, text #333. Numbers >= 48 px, KaTeX rows >= 56 px, stage above y = 860.
- The prompt card and the choice row appear together at the start of `question`, so the full question is up by about 8 s.
- Point letters A-E are not choice letters A-E: on "Choice A" light the CHIP, never the point.
- Answer reveals are their own line: the number appears (chime, one strong beat) at the END of that line.

## Figure
The parent's nonagon and coordinates, unchanged. It is regular, so it can't be drawn off scale without being wrong; as in the parent it stays accurate.
So before the first pause: no diagonal BD, no triangle BPD, no angle arcs with numbers. Put no "not to scale" note on it.
Variant: regular 15-gon, center (420,480), radius 260: A (366,734), B (474,734), C (573,690), D (645,610), E (679,507), P (605,734); the other ten corners go on counterclockwise every 24°. Label only A-E and P.

## Scenes
- intro: new line; the parent's drawing (dashed lines run out from B and D to P, "?" at P). "New corner" = P.
- question: L1-L2 as in the parent. L3 light "∠BPD". L4 chips as read (40, 60, 80, 120, 140). L5 name line.
- asked, try1, corner: the parent's scenes. The corner L2 caption is shortened by an override; the voice line is the parent's.
- triangle: L1-L5 as in the parent (L2 has new words, same picture). L6 row "180 − 60 − 60 =" with an empty box. L7 reveal 60°, chip B green. L8 the "equilateral" tag and the three side ticks.
- walk: all eight lines are the parent's.
- traps: L1 (40) and L2 (80) as in the parent. L3 NEW, 120: the robot turns at P, arc 120° between the line B-P carried on past P and P-D, next to the inside corner 60°. L4 NEW, 140: light angle ABC, then angle P. Drop the parent's caved-in shape and its 100 story.
- variant, try2: the 15-gon with dashed A-B-P and E-D-P, "∠BPD = ?". No angle labels.
- variant-answer: L1 "360 ÷ 15 = 24°". L2 tags 24° at B, C, D; "3 × 24 = 72". L3 "180 − 72 =" with an empty box. L4 reveal 108°.
- recap: L1-L2 the parent's cards (keep the "< 180°" condition). L3 a red stop sign (8 sides) with two sides stretching, then `<SignOff text="Keep exploring!" />`.

## Not on screen before
- 60 at P, a tick on B, "equilateral": before triangle L7. The 60° at B and D appears on triangle L5: label it "∠PBD" and "∠PDB", never the chip.
- 120 as the turn at P: before walk L4. 24, 72, 108: before variant-answer.

## Traps
A 40 = the outside angle at B. C 80 = 40 + 40. D 120 = three outside angles = the turn at P, not the inside corner. E 140 = the nonagon's own corner.

## Thumb
Chip "AMC 8 Practice"; hook "Where Lines Collide"; nonagon with the two dashed lines, bold "?" at P. No numbers, no triangle BPD. (The parent's hook is "How Sharp Is P?": don't reuse it.)

## As built
Asked scene keeps the question card + choices up and puts the three chips below the choices (the last sentence of the card lights instead of a separate angle chip). Triangle L5 rows read "∠PBD = 40°+20° = 60°" and "∠PDB = 60°"; the 180−60−60 row sits last, with the choice row under it. 15-gon letters C and D are drawn inside the corners (P is only about 40 px from C); the 24° tags sit outside, with leader lines from C and D. Dots mark A-E, a violet dot marks P; 108° stands next to the letter P with a small green wedge at P. Trap D ends with 60° at P, kept through trap E. Corner, triangle and walk cues are keyed to words.json.
