# Builder brief: 2026-12-24-obtuse-5-12-x

Question `amc_practice_amc8_geometry_template:c1-567`, answer **C, 6** (index 2; x = 8, 9, 10, 14, 15, 16). Variant (7, 10, x): **8** values.
Parent `2026-11-17-acute-triangle-6-8` (same hinge, same two cases, but it asks for ACUTE: swap green/red meaning, see below).

Prompt: A triangle has side lengths \(5\), \(12\) and \(x\), where \(x\) is a whole number. One of its angles is greater than \(90^\circ\). How many values of \(x\) are possible?
Choices: A 3, B 4, C 6, D 7, E 8. No bank figure.

## Figure (reuse the parent's hinge helper with 6→5, 8→12)
A = (0,0), B = (12,0), C = 5(cos t, sin t). Label "12" under AB, "5" on AC, "x" on CB. Unit about 42 px, A about 38% across (C goes to -5).
| x | t | C | kind |
|---|---|---|---|
| 8 | 28.96° | (4.3750, 2.4206) | obtuse at C |
| 9 | 42.83° | (3.6667, 3.3993) | obtuse at C |
| 10 | 54.90° | (2.8750, 4.0908) | obtuse at C |
| 11 | 66.42° | (2.0000, 4.5826) | acute |
| 12 | 77.98° | (1.0417, 4.8903) | acute |
| 13 | 90° | (0, 5) | right at A |
| 14 | 103.00° | (-1.1250, 4.8718) | obtuse at A |
| 15 | 117.82° | (-2.3333, 4.4222) | obtuse at A |
| 16 | 136.47° | (-3.6250, 3.4437) | obtuse at A |

Right angle at C: t = 65.38°, C = (2.0833, 4.5453), x² = 119 (never show √119 or a decimal).
Before the pause (intro, question, asked, try1, Thumb): hold t = 80.3° (x drawn as 12.2 units, no angle mark, no right-angle mark); the caption/label is only "x".
Colours: here OBTUSE is what we count, so obtuse x = green chip; acute / right x = grey chip. Red only for traps.
No live "x = …" readout during a swing. Step C through whole-number positions, tween only on "swing" lines.

## Scenes (parent scene to reuse → changes)
- **intro**: parent intro figure, new labels 5, 12, x. One pill "Obtuse?" (drop the parent's acute-vs-obtuse duel).
- **question**: card + figure; choices on L4.
- **asked**: L1 two angle icons: over 90° "obtuse" ✓, square corner 90° ✗. L2 goal pill "Count whole numbers x with an obtuse angle".
- **try1**: Countdown 5, question visible.
- **hinge**: as parent. L4 rows "x > 12 − 5 = 7", "x < 5 + 12 = 17". L5 number strip 8 … 16 (9 chips), stays through count1.
- **angleA**: L2 C at (0,5), square mark. L3 row 5² + 12² = 25 + 144 = 169. L4 x² = 169, x = 13, tag 5-12-13. L5 swing to x = 14, 15, 16 positions, A marked obtuse; strip 14, 15, 16 green, 13 grey "right".
- **angleC**: L1 swing down to x = 9 position, mark C wide. L2 right-angle position, legs CA (5) and CB (x), long side AB (12). L3 x² + 25 = 144, x² = 119. L4 10² = 100 < 119, 11² = 121 > 119. L5 step to x = 10, 9, 8; strip 8, 9, 10 green.
- **angleB**: mark B, highlight side 5 opposite it: "smallest angle". No green tick.
- **count1**: L1 strip: two green groups {8, 9, 10} and {14, 15, 16}. L2 Answer badge "C  6", chime, confetti.
- **longest**: parent `longest`. L2 rule at 90°: (longest)² = sum of the other two squares; L3 the "=" becomes ">" for obtuse; L4 two empty case boxes, "x: 8 to 16".
- **cases**: parent `cases`. L1 144 > 25 + x². L2 x² < 119 → 8, 9, 10. L3 x² > 25 + 144. L4 = 169 → 14, 15, 16. L5 3 + 3 = 6. No overlap here (the parent's "8 in both lists" beat is gone).
- **traps** (one red card per line): 
  - L1 A 3: only the x-longest list 14, 15, 16; the list 8, 9, 10 greyed.
  - L2 B 4: 9, 10, 14, 15 kept, 8 and 16 crossed out; show 8 > 7 and 16 < 17.
  - L3 D 7: 13 let in; small 5-12-13 with square corner.
  - L4 E 8: strip 8 … 16 with only 13 crossed out; then 11 and 12 greyed "all acute" (121 and 144 lie between 119 and 169).
- **variant**: card with sides 7, 10, x. **try2**: Countdown 5.
- **variant-ans**: L1 3 < x < 17. L2 x² < 100 − 49 = 51. L3 7² = 49 → 4, 5, 6, 7. L4 x² > 49 + 100. L5 12² = 144 too small → 13, 14, 15, 16. L6 badge "8 values". Row 49 + 100 may show = 149 (true, not spoken).
- **recap**: L1 rule card (side across)² > (side)² + (side)² ⇔ obtuse. L2 `<SignOff start={at(scene, 1, 0.1)} text="Swing that door wide!" />`.

## Never on screen too early
- 13, 169, 119, the strip and any obtuse/acute label on a position: not before the line that says it.
- 6 (count) before count1 L2; 8 as a count of the variant before variant-ans L6.

## Thumb
Chip "AMC 8 Practice". Hook "Past 90°?". Figure: hinge at t = 80.3° with a faint radius-5 arc, labels 5, 12, x. No angle mark, no answer.
