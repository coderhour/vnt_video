# 2026-12-24-isosceles-cd-equals-cb (amc_practice_amc8_mock_test_template:c2-395)
**Answer:** 40°, choice C (index 2). **Variant** (angle ACD = 18°): 48°. The parent's variant is this question's mirror, so the variant is new.
**Parent:** 2026-10-31-isosceles-angle-chase (TWIN)

**Prompt (verbatim):** In triangle \(ABC\), \(AB = AC\). Point \(D\) is on side \(AB\) so that \(CD = CB\), and \(\angle ACD = 30^\circ\), as shown. What is the measure of \(\angle A\)?
**Choices:** A \(30^\circ\), B \(35^\circ\), C \(40^\circ\), D \(50^\circ\), E \(70^\circ\)

**Figure = the parent's, mirrored left–right:** A top, B bottom left, C bottom right, D on the LEFT side AB. Segment CD. Ticks: AB, AC single;
CD, CB double. Mirror `geo` / `Fig` in x and swap the names B and C: parent arcABD → ACD (given, orange), arcDBC → DCB (= a, violet),
arcC → angle B, arcBDC → CDB, arcB → whole angle ACB (blue). D's letter goes to the LEFT of the side.

**Coordinates** (y up, B = (0,0), C = (400,0); printed by verify.py):
- question / asked / try1 / thumb: OFF-scale, apex 46°: A (200, 471.2), D (122.1, 287.7). Drawn: A 46° and DCB 46° (nearest choice is 50°),
  ACD 21° but labelled 30°. Add "not to scale".
- from `big` on: true shape, apex 40°: A (200, 549.5), D (93.6, 257.1).
- variant / try2: apex 42°: A (200, 521.0), D (102.7, 267.7), labelled 18°, "not to scale". variant-answer: apex 48°: A (200, 449.2), D (132.3, 297.3).

## Scenes (scene:line, lines from 0)
- intro:0 figure, 30° glows, "?" at A (parent Intro).
- question: :0 AB, AC ticks; :1 D pulses, CD, CB ticks; :2 30° at ACD; :3 "?" at A; :4 name line. Choices above.
- asked: :0 ABC shaded green; :1 CDB shaded purple; :2 goal A. try1:0 pause, countdown 5.
- big (parent Big): :0 a at A; :1 equal arcs at B and C; :2 base = 90 − a/2.
- small (parent Small): :0 CDB = B; :1 DCB = 180 − B − B; :2 = 180 − (180 − a) = a; :3 both a's pulse.
- solve (parent Solve): :0 ACB = 30 + a; :1 30 + a = 90 − a/2; :2 a + a/2 = 60; :3 three halves: a/2 = 20 (three bars of 20, two make a);
  :4 REVEAL 40°, C, chime; :5 check 70 − 40 = 30 ✓.
- exterior (parent Exterior): :0 triangle ACD shaded; :1 rule card; :2 CDB = a + 30; :3 B = a + 30, ACB = a + 30; :4 3a + 60 = 180;
  :5 3a = 120, a = 40; :6 "no fractions!".
- traps (parent Traps; choice chips, then a small test table top / base / base − top): :0–1 A; :2 E, arc at B; :3 B, 70 ÷ 2; :4 D, 3a + 30 = 180;
  :5 30 + 30 = 60 at both base angles; :6 test rule "base − top = 30"; :7 row 50 → 65 → 15 ✗. The row 40 → 70 → 30 ✓ may close the table.
- variant:0 ticks; :1 18°, "?". try2:0 pause.
- variant-answer: :0 CDB = a + 18; :1 B, ACB = a + 18; :2 3a + 36 = 180; :3 3a = 144; :4 REVEAL 48°; :5 66 − 48 = 18 ✓.
- recap: parent Recap card, mirrored figure; :2 sign-off.

## Traps
- A 30: the given angle, not the asked one.
- B 35: half of the base angle 70.
- D 50: adds 30 only once, 3a + 30 = 180.
- E 70: the base angle at B, not the top angle.

## Not on screen early
- a = angle DCB before small:2; a/2 = 20 before solve:3; 40 before solve:4; 48 before variant-answer:4.
- Thumb: hook "What's on top?", off-scale figure with 30° and "?", no a's.
