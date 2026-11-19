# Builder brief: 2026-11-17-acute-triangle-6-8

Question `amc_practice_amc8_geometry_template:c1-571` (no bank figure, so draw our own).
Sides 6, 8, x (whole number), all angles acute. Answer **C, 4** (x = 6, 7, 8, 9). `python3 verify.py` checks every number below.
Choices on screen: A 2, B 3, C 4, D 5, E 11. Hook pattern: which is bigger / guess first (acute vs obtuse; obtuse wins 6 to 4).

## The figure (used in almost every scene)

Maths coordinates, y up, 1 unit = about 55 px:
- A = (0, 0), B = (8, 0): the side of length 8 lies flat. Label "8" under AB.
- Side AC has length 6, hinged at A: C = (6 cos t, 6 sin t). Label "6" beside AC, "x" beside CB (CB dashed or a different color, say primary green `#0cc281`; AC purple `#7b61ff`; AB text gray).
- C for each whole x (from verify.py):

| x | hinge t | C | kind |
|---|---|---|---|
| 3 | 18.57° | (5.6875, 1.9111) | obtuse at C |
| 4 | 28.96° | (5.2500, 2.9047) | obtuse at C |
| 5 | 38.62° | (4.6875, 3.7453) | obtuse at C |
| 6 | 48.19° | (4.0000, 4.4721) | acute |
| 7 | 57.91° | (3.1875, 5.0833) | acute |
| 8 | 67.98° | (2.2500, 5.5621) | acute |
| 9 | 78.58° | (1.1875, 5.8813) | acute |
| 10 | 90° | (0, 6) | right at A |
| 11 | 102.64° | (-1.3125, 5.8547) | obtuse at A |
| 12 | 117.28° | (-2.7500, 5.3327) | obtuse at A |
| 13 | 135.95° | (-4.3125, 4.1716) | obtuse at A |

- Right angle at C (x² = 28): C = (4.5, 3.9686), t = 41.41°. Right angle at A: C = (0, 6).
- Draw a faint dotted arc of radius 6 around A (the path of C), from t = 0 to t = 180°.
- The figure must span x from -6 to 8 (C goes left of A when wide open), so put A around 40% across the stage, not at the left edge. Keep it above y ≈ 860.
- When the hinge swings, animate t smoothly only where the voice is about the continuous swing (hinge, angleA line 5, angleC lines 1 and 5). When a line lists whole values, STEP C through the table positions (no tween through values not being counted). Never show a live "x = …" readout during a swing before count1 line 2 (it would pass through 4 and the trap values). A readout is fine after count1 line 2.
- Angle marks: arc at the angle being talked about; red `#ef4343` when obtuse, square mark when exactly 90°, green `#21c45d` when acute.

## Scenes

**intro** (1 line, 14 words, chapter "The question" at 0:00). Figure from frame 0: AB = 8 flat, AC = 6 at a middle position (x = 7), CB labelled "x". Two big pills: "Acute?" (green) and "Obtuse?" (red) with a "?" between, or "Acute vs Obtuse". No numbers besides 6, 8, x.

**question** (4 lines). Question card with the full prompt (KaTeX: sides \(6\), \(8\), \(x\); "all three angles less than \(90^\circ\)") and the figure. Line 4: choice row A 2, B 3, C 4, D 5, E 11 (`Choices`). Line 1 "Hi, I'm Vantee." needs nothing new. Full question visible by about 8 s.

**asked** (2 lines). Line 1: show three small angle icons in the order said: acute (< 90°, green check), obtuse (> 90°, red cross), right (= 90°, red cross). Line 2: goal pill "Count whole numbers x: all 3 angles acute".

**try1** pause, hold 5, `<Countdown seconds={5}>`, question still visible.

**hinge** (chapter "Solution 1: swing a hinge").
- L2: draw AB, label A, B, "8"; then AC with "6" at A (hinge dot at A).
- L3: swing AC open a little and back (door motion); label C; CB appears labelled "x".
- L4: swing nearly shut (t ≈ 3°): show "x > 8 − 6 = 2"; then swing wide (t ≈ 177°): show "x < 6 + 8 = 14". Both rows stay.
- L5: number strip 3 4 5 6 7 8 9 10 11 12 13 under the figure (stays for the rest of Solution 1), with "real triangles". Optional: step C through the 11 table positions as faint ghosts.

**angleA**
- L1: angle mark at A (the hinge), currently acute (t = 60°ish, green).
- L2: swing C to (0, 6); square right-angle mark at A.
- L3: row \(6^2 + 8^2 = 36 + 64 = 100\).
- L4: row \(x^2 = 100 \Rightarrow x = 10\); tag "6-8-10".
- L5: swing past (to x = 12 position), angle mark at A turns red, "obtuse". Then row "angle A acute ⇔ x < 10". On the strip, 10–13 get a red tint ("A not acute"), 10 marked "right".

**angleC**
- L1: back to small x: swing C down toward AB (x = 4 position); angle mark at C, red and wide.
- L2: C at (4.5, 3.9686): square mark at C. Highlight CA (6) and CB (x) as legs, AB (8) as the long side.
- L3: row \(x^2 + 36 = 64\), then \(x^2 = 28\).
- L4: rows \(5^2 = 25 < 28\) (red) and \(6^2 = 36 > 28\) (green).
- L5: swing C up past that point (x = 6 position), C's mark turns green. Row "angle C acute ⇔ x ≥ 6". Strip: 3, 4, 5 red-tinted.

**angleB**
- L1: angle mark at B; highlight side AC "6" (it faces B); text "shorter side ↔ smaller angle".
- L2: highlight AB "8" (faces C): "6 < 8, so angle B < angle C"; then "Only the biggest angle can reach 90°"; B's mark green.

**count1** (answer reveal)
- L1: strip: 6, 7, 8, 9 highlighted between the two red zones; row \(6 \le x < 10\).
- L2: step C through x = 6, 7, 8, 9 positions (green triangles); `Answer` badge "C  4" with chime at end of line, Confetti.
- L3: strip: 3, 4, 5 red with label "C obtuse"; 11, 12, 13 red with label "A obtuse".
- L4: 10 marked "right". Tally: "obtuse 6" vs "acute 4", obtuse pill wins (ties back to intro pills).

**longest** (chapter "Solution 2: test the longest side")
- L1: generic triangle; longest side bold, the angle across from it marked (arrow from side to angle).
- L2: text "biggest angle acute ⇒ all acute".
- L3: small replay of the hinge at 90° (x = 10) and at a squeezed angle (x = 8 position): far side shorter than 10.
- L4: rule card: (longest side)² < (other side)² + (other side)².
- L5: "6 < 8, so 6 is never the longest" → two case boxes appear (Case 1 / Case 2).

**cases** (equation rows in two columns)
- L1: Case 1 header: "8 longest: \(x \le 8\)".
- L2: \(64 < 36 + x^2\) → \(x^2 > 28\).
- L3: list 6, 7, 8 → "3 values".
- L4: Case 2 header: "x longest: \(x \ge 8\)".
- L5: \(x^2 < 36 + 64 = 100\) → list 8, 9.
- L6: circle 8 in both lists, merge into 6, 7, 8, 9 → "4" (8 counted once).
- L7: text "No time to draw? Square and compare."

**traps** (chapter "Common traps"; one red card per line, each with its working)
- L1: E 11: strip 3 … 13 all highlighted, "every triangle, no acute test".
- L2: D 5: 6, 7, 8, 9, 10 with 10 crossed out, small 6-8-10 triangle with square mark: "right, not acute".
- L3: D 5 again: "3 + 2 = 5" with the 8 doubled: {6,7,8} + {8,9}; strike the 5 AND the "= 5" (keep the row true), show "8 counted twice".
- L4: B 3: only Case 1 list 6, 7, 8 (Case 2 grayed).
- L5: A 2: only Case 2 list 8, 9 (Case 1 grayed).

**variant** (chapter "Your turn: a variant"). Card: sides \(5\), \(12\), \(x\) (whole), all angles acute, how many x? Optional figure: AB = 12 flat, AC = 5. No answer.

**try2** pause, hold 5, `<Countdown seconds={5}>`, variant card visible. Nothing about the answer before this.

**variant-ans** (rows)
- L1: Case 1: "12 longest: \(x \le 12\)".
- L2: \(12^2 = 144\), \(5^2 = 25\).
- L3: \(x^2 > 144 - 25 = 119\).
- L4: \(10^2 = 100\) (red, too small), \(11^2 = 121\) (green) → 11, 12.
- L5: Case 2: "x longest": \(25 + 144 = 169\).
- L6: \(13^2 = 169\): right triangle (5-12-13, square mark), crossed out → only 12.
- L7: merge: 11, 12 (12 once) → "2 values" badge.

**recap** (chapter "Recap")
- L1: rule card: \((\text{longest})^2 < (\text{side})^2 + (\text{side})^2\) ⇔ all angles acute.
- L2: number line with the two right-triangle edges for 6 and 8 (\(x^2 = 28\) and \(x = 10\)) and the acute zone between them (6–9 shaded).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep those angles sharp!" />`

## Shown == said

Every number above appears on screen on the line that says it, and no other new numbers appear. Exceptions: the 3–13 number strip (said in hinge L5) stays up through Solution 1, and the choice row may stay small in a corner. In `cases` L3 show "3 values" (said); in L5 show only the list 8, 9 (no count; none is said). Don't show √28 or "about 5.3" (never said); show \(x^2 = 28\). Don't speak or show decimals.

## Thumb (`lib/Thumb.tsx` ThumbFrame)

Chip "AMC 8 Practice". Hook (96 px): "Acute or Obtuse?" (or "Which Wins?" over it). Figure big: AB = 8 flat, AC = 6 hinged at A, faint radius-6 arc, 2–3 ghost positions of C (say x = 4, 7, 12 positions), CB labelled "x", labels 6 and 8. One green acute triangle and one red obtuse ghost. Never the answer (no 4, no 6–9 list, no choice row).

## meta.json text

- title: `AMC 8 Practice: Acute Triangle Side Lengths — More Acute or Obtuse?` (67 chars)
- description:
```
AMC 8 practice problem on acute triangles: which whole-number third sides make every angle acute, solved with a swinging hinge and the Pythagorean theorem. (Level 5 of 5)
Two sides are 6 and 8. Find every whole-number third side that keeps all three angles under 90 degrees.
We swing the triangle open like a door, find the right triangles at the edges, then test the longest side the fast way.
Then try a variant with sides 5 and 12 on your own.

<chapter lines from tts.py>
```
- pinned_comment: `A triangle has sides 6, 8 and x, where x is a whole number, and all three angles are less than 90°. How many values of x are possible? Comment your answer before you watch the solution!`
