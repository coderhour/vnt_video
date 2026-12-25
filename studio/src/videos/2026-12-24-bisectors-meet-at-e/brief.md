# Build brief: 2026-12-24-bisectors-meet-at-e

Question `amc_practice_amc8_geometry_template:c1-076` (AMC 8-style, Level 4).
Answer **32** (choice B, index 1). Variant (angle A = 84) answer **42**.
Prompt (verbatim): "In triangle \(ABC\), \(\angle A = 64^\circ\). Side \(BC\) is extended to \(D\). The bisector of \(\angle ABC\) and the bisector of \(\angle ACD\) meet at \(E\). What is \(x\), the measure of \(\angle BEC\)?"
Choices: 26, 32, 58, 64, 116. NEAR: no parent scenes to reuse (2026-11-19-angle-chase-44 is another problem).
Sibling: 2026-12-24-halving-lines-meet-outside (same idea, 68°, letter F). Its second solution is a bow tie; ours tests numbers. Keep the look different.

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene. `caption_digits` is on.
- Colours: primary #0cc281, secondary #7b61ff, traps #ef4343, correct #21c45d, text #333. Numbers >= 48 px, KaTeX rows >= 56 px, stage above y = 860.
- The prompt card and the choice row appear together at the start of `question`, so the full question is up by about 8 s.
- Point letters A-E are not choice letters A-E: on "Choice A" light the CHIP, never the point.
- Answer reveals are their own line: the number appears (chime, one strong beat) at the END of that line.

## Figure (OFF scale, coordinates from verify.py section 6)
A (403,222), B (200,780), C (700,780), D (980,780), E (1063,176). Drawn A = 48°, B = 70°, x = 24° (nearest choice 26, not 32).
- Always: base line B-C extended (thinner) to D; sides AB, AC; the two halving lines B-E and C-E in purple.
- Equal halves: one small arc on each half at B, a double arc on each half at C (ACE and ECD). Mark x at E between EB and EC.
Label "64°" at A. Note "Not to scale" from the question card on. In solution scenes scale to about 0.8 at the left; rows go right (x >= 1150).
Variant figure: A (481,590), B (200,780), C (640,780), D (900,780), E (713,623); label "84°" at A, "?" at E.

## Scenes
- intro: figure draws itself, "?" at B, C and E. No 64 needed.
- question: L2 light A and 64°. L3 grow C-D, light angle ACD. L4 the bisectors draw, B's then C's; dot at E. L5 "x" at E. L6 chips as read.
- asked: L1 the two arcs at B, then the two at C. L2 pulse x; pulse the "Not to scale" note.
- try1: countdown 5, question still visible.
- sol1-tool: a small separate triangle at right (no numbers): far angles in green and purple slide into the outside angle on L1.
  L2 row "outside + neighbor = 180°" and row "far + far + neighbor = 180°". L3 strike "neighbor" in both. L4 main figure: "p" on both halves at B.
- sol1-small: L1 tint triangle BCE, p at B and x at E. L2 light ECD; row "∠ECD = x + p".
- sol1-big: L1 tint triangle ABC, 64° and 2p. L2 row "∠ACD = 64° + 2p". L3 C-E cuts it; row "∠ECD = half of 64° + p". L4 line up the two ECD rows, p under p, both p fade. L5 reveal x = 32°, chip B green.
- sol2: test table with columns B, half of B, outside at C, half outside, x. Row 1 fills on L1-L4: 50, 25, 114, 57, 32. Row 2 on L5: 70, 35, 134, 67, 32. L6 "p drops out" card. L7 tip "Test a few numbers".
- traps: L1 chip D, A lights. L2-L3 chip E, row 180 − 64 = 116, then B and C of triangle ABC light. L4 chip C, 116 ÷ 2 = 58. L5 light the INSIDE halves at B and at C in red, then the real bisector C-E outside in green. L6 chip A, 90 − 64 = 26.
- variant, try2: variant figure and its question, no choices.
- variant-answer: L1-L2 the two ECD rows with 84. L3 row x = half of 84. L4 reveal 42°. L5-L6 check: B = 40, outside 124, half 62, 62 − 20 = 42.
- recap: L1 both triangles pulse. L2 card "∠E = half of ∠A (inside bisector at B, outside bisector at C)". L3 `<SignOff text="Draw one and test it!" />`.

## Not on screen before
- 32 in any form, "64 ÷ 2" worked out, a tick on B: before sol1-big L5. "∠E = half of ∠A" as a rule: before sol1-big L4. p: before sol1-tool L4.
- 42: before variant-answer L4.

## Traps
A 26 = 90 − 64 (no right angle given). C 58 = 116 ÷ 2 (halves the inside angle at C). D 64 = angle A itself. E 116 = angles B + C.

## Thumb
Chip "AMC 8 Practice"; hook "Two Secret Corners?"; the off-scale figure with 64° at A, "?" at B, C and E. No p, no 32.
