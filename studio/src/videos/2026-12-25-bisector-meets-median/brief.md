# Builder brief: 2026-12-25-bisector-meets-median

Question `amc_practice_amc10_mock_test_template:c2-123` (AMC 10, level 4)
Prompt: In triangle ABC, the bisector of ∠BAC meets BC at D, and M is the midpoint of AC. Segments AD and BM are perpendicular, AB = 5 and BM = 6. What is AD?
Choices: A 4 · B 9/2 · C 5 · **D 16/3 (correct)** · E 6. Variant (AB = 13, BM = 10): **16**.
Core trick: a bisector perpendicular to BM makes triangle ABM isosceles (AM = AB = 5, AC = 10); then similar triangles or areas (1 : 2) reach D.
`verify.py` asserts every number below. Line refs = `scene[i]`, 0-based. K = where AD crosses BM, R = extra point of Solution 1 (our labels, not in the question).
Hook pattern: **surprise** (AC is never given, yet the right angle fixes it), paid off at `sol1-fold[3]`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

Title + thumb pairs considered:
1. **"Bisector Crosses Median at 90°: Find AD | AMC 10 Geometry" + "Think It's 4?"** (chosen)
2. "One Right Angle Gives Away a Side | AMC 10 Geometry" + "Think It's 4?"
3. "Fold the Triangle, Find the Length | AMC 10 Geometry" + "Not 4!"
4. "Two Numbers, One Right Angle: Find AD | AMC 10 Geometry" + "Stop at 4?"
5. "Don't Stop Where the Lines Cross | AMC 10 Geometry" + "How Far?"
Chosen over #2: it holds the words people search for (bisector, median), and the thumb adds the trap without repeating a title word.

## Global rules
- Never show 16/3 as a result or highlight choice D before `sol1-kd[4]` (the plain choice row is fine earlier).
- Never show AM = 5 or AC = 10 before `sol1-fold[3]`; BK = KM = 3 before `sol1-ak[0]`; AK = 4 before `sol1-ak[1]`; KD = 4/3 before `sol1-kd[3]`. No equal ticks on AB / AM or on BK / KM before those lines. Ticks AM = MC (midpoint) are given, so they are fine from `question[1]`.
- K is labelled from `asked[1]`, R and line CR only from `sol1-extend[0]`; remove R, CR and KR for Solution 2 and the traps (except the bow-tie inset of `traps[2]`).
- D is NOT the midpoint of BC (BD : DC = 1 : 2): no ticks on BC. The angle at B is about 77° and is not right. Right-angle marks only at K, at R, at the foot of B's height in `sol2-whole[2]`, and at the feet of D's distances in `sol2-split`.
- Colours: triangle outline `#333`; bisector AD purple `#7b61ff`; median BM primary `#0cc281`; line CR orange dashed; traps `#ef4343`; answer `#21c45d`.
- KaTeX with `\dfrac`, digits ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figure (maths plane, y up, equal scale, exact)
A(0, 0), B(4, 3), C(8, −6), D(16/3, 0), M(4, −3), K(4, 0), R(8, 0). AD runs horizontally, BM vertically; CR is vertical too.
- View `P` (default, left): (150 + 76x, 370 − 76y): A(150,370) B(454,142) C(758,826) D(555,370) M(454,598) K(454,370) R(758,370). Right panel x 900–1880.
- View `W` (intro, centred, no panel): (650 + 76x, 370 − 76y), i.e. P moved right by 500.
Labels: A left, B above, C right of the point, D upper right, M lower left, K upper left (clear of the right-angle mark, which sits lower left of K), R right. "5" outside AB (upper left). "6" for BM: a dimension bracket left of BM would hit K, so write "BM = 6" in a pill beside the lower part, right of KM (x ≈ 475–540, y ≈ 480), inside the triangle; drop it once KM = 3 shows. Equal-angle arcs at A above and below AD.

## Scenes
- **intro** (view W): frame 0 has the whole figure: triangle, AD, BM, arcs at A, right-angle mark, "5", "BM = 6", M ticks. [0] side AC glows with "AC = ?". [1] the right-angle mark pulses once. Don't print 10.
- **question** (view P): full prompt card + choice row A–E on the right from the scene's first frame. [0] AD draws, arcs pulse. [1] M pops, ticks on AM and MC. [2] right-angle mark, then "5" and "BM = 6" pulse as said. [3] AD glows, sweep "AD" on the card. [4] name line, no wordmark.
- **asked**: facts list on the right. [0] "∠BAD = ∠DAC", "AM = MC". [1] K dot + label, "AD ⟂ BM at K". [2] all of AD glows from A to D, "AD = ?".
- **try1**: pause card, question and figure still visible.
- **sol1-fold**: [0] tint ABK (blue), AMK (pink), rest dims. [1] three checks appear with their words: the two arcs at A, the two right angles at K, shared side AK (thick). [2] fold: copy of ABK flips over line AK (scaleY 1 → −1 about y = 370) and lands exactly on AMK. [3] ticks AB = AM, "AM = AB = 5", then "AC = 2 · 5 = 10" along AC.
- **sol1-ak**: [0] ticks BK = KM, "BK = KM = 6 ÷ 2 = 3". [1] triangle ABK, "AK² = 5² − 3² = 25 − 9 = 16", "AK = 4". [2] choice A chip gets a red "only to K!"; segment KD glows with "KD = ?".
- **sol1-extend**: [0] orange dashed line through C, parallel marks on BM and CR; AD's line extends dashed from D to R; label R, right-angle mark at R (parallel to BM, and BM ⟂ AD). [1] outline AKM inside ARC, shared angle at A + right angles at K and R. [2] "AC = 2 · AM", then "AR = 2 · 4 = 8", "CR = 2 · 3 = 6".
- **sol1-kd**: [0] tint BKD and CRD (the bow tie), dim the rest. [1] right angles at K and R, equal vertical arcs at D. [2] "BK = 3", "CR = 6", "×2"; "DR = 2 · KD". [3] zoom bar of KR: "KR = 8 − 4 = 4", cut into three equal parts (one KD, two DR), "KD = 4/3". [4] "AD = 4 + 4/3 = 12/3 + 4/3 = 16/3", badge D, chime at the end of the line.
- **sol2-whole** (R and CR gone): [0] recap chips "AK = 4", "AC = 10". [1] fill ABM, "½ · 6 · 4 = 12". [2] fill CBM in a second colour; ticks AM = MC; dashed height from B to line AC (foot (1.12, −0.84), right-angle mark there), "same height". [3] "12 + 12 = 24".
- **sol2-split**: BM fades, AD stays. [0] perpendiculars from D to AB's line (foot (256/75, 64/25) ≈ (3.413, 2.56), on segment AB) and to AC (foot (3.413, −2.56)), equal ticks "h". [1] tint ABD and ACD; "½ · 5 · h" and "½ · 10 · h", "ABD : ACD = 1 : 2". [2] bar of 24 in three equal shares, one for ABD, two for ACD; "ABD = 24 ÷ 3 = 8".
- **sol2-finish**: [0] triangle ABD alone, base AD thick, BK back with its right-angle mark, "height BK = 3". [1] "½ · AD · 3 = 8" → "AD · 3 = 16" → "AD = 16/3 ✓", chime at the end. [2] pill "know the area? use the length as a base".
- **traps** (figure left, one card at a time on the right, red): [0] A: AK red, KD flashes, "AK = 4 is only part of AD". [1] E: small inset of a generic triangle with two real medians crossing, "2 : 1" on each; caption "true for two medians". [2] "4 + 2 = 6 ✗" (4 : 2 is 2 : 1); main figure: BD and DC labelled "1 part", "2 parts", bow tie tinted. [3] B: "BK = 4, KM = 2 ✗" as red text (don't move K on the figure). [4] "√(25 − 16) = 3", "3 · 3/2 = 9/2 ✗", then "fold: 3 and 3 ✓". [5] C: "5 − 4 = 1 ≠ 4/3".
- **variant**: card "AD bisects ∠A, M is the midpoint of AC, AD ⟂ BM, AB = 13, BM = 10. AD = ?" Figure exact: A(0,0) B(12,5) C(24,−10) D(16,0) M(12,−5) K(12,0); view (110 + 31x, 330 − 31y): A(110,330) B(482,175) C(854,640) D(606,330) M(482,485) K(482,330); panel x 960–1880. No values other than 13 and 10, no ticks on AB / AM or BK / KM.
- **try2**: pause card, card + figure visible.
- **variant-sol**: [0] fold flash, "BK = KM = 5", "AK² = 169 − 25 = 144", "AK = 12". [1] "½ · 10 · 12 = 60", "2 · 60 = 120". [2] "AC = 26 = 2 · 13", "ABD = 120 ÷ 3 = 40". [3] "½ · AD · 5 = 40" → "AD · 5 = 80" → "AD = 16", badge, chime at the end.
- **recap** (view P): [0] fold replays, "AB = AM". [1] triangle ABD, "24 ÷ 3 = ½ · AD · 3". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Think It's **4?**" (96 px, "4?" in red). Figure on the right, big: triangle ABC filled light, purple AD with a "?" on it, green BM, right-angle mark at the crossing, equal arcs at A, labels "5" on AB and "6" on BM. No K, no other values, no 16/3.
