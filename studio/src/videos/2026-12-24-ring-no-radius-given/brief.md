# Brief: 2026-12-24-ring-no-radius-given (NEAR; nearest 2026-11-18-circles-in-semicircle and 2026-10-30-nested-circles-ring share only the topic)
Question `amc_practice_amc8_mixed_template:c1-816`. Answer **C, 64π** (index 2). Variant answer **49π**.
Twin: `2026-12-24-line-grazes-inner-circle` (c1-761) asks the same question with other choices; build this one first and share its scenes.

Prompt (verbatim): "Two circles have the same center. A chord of the large circle touches the small circle and has length \(16\), as shown. What is the area of the shaded ring?"
Choices: A 16π, B 32π, C 64π, D 128π, E 256π.

## Figure
- Center O, large radius 340 px, small radius 150 px, chord horizontal above O at the height of the small circle's top. Half the chord is about 305 px.
- Ring grey-green, small circle white, chord orange with label 16. The chord forces the ring's area, so this figure can't be off-scale;
  the proportions only keep both radii from reading as whole numbers (about 8.9 and 3.9 against the 16). The bank's figure is a 6-8-10 one: do not copy its proportions.
- Before the pause: no radius, no right angle mark, no half ticks.
- Colours: large radius purple #7b61ff, small radius green #0cc281, half chord orange, traps #ef4343.

## Not on screen before
- Small radius and right-angle mark: sol1-touch L1. Large radius: L4. 8 as half the chord: sol1-half L3. 64π and the marked choice: answer L2. 64 alone: not before that either.
- Variant: 7 before variant-answer L1; 49π before L3.

## Scenes (lines 1-based)
1. **intro**: ring and chord, ring shading sweeps round once; two empty radius tags with "?".
2. **question**: L2 circles draw, then the chord; L3 ring shades, label 16 lands on the chord; L4 chips A to E.
3. **asked**: L1 chord glows, touching point pulses. L2 big disk − small disk = ring as three icons; the 16 pulses.
4. **try1**: Countdown 5, question and figure stay.
5. **sol1-touch**: L1 small radius to the touching point T, right-angle mark. L2 a dot runs along the chord away from T, its line to O grows. L3 that line swings back to T. L4 large radius to the right end, triangle fills.
6. **sol1-half**: L1 large radius to the left end, second triangle. L2 one flips onto the other, equal ticks on the half chords. L3 `16 ÷ 2 = 8`, label 8.
7. **sol1-ring**: L1 `(small r)² + 8² = (big R)²`, coloured. L2 `R² − r² = 8²`. L3 `ring = πR² − πr² = π(R² − r²)` on two rows.
8. **answer**: L1 `π × 8²`. L2 "64π" green, ring pulses, chime at line end. L3 chip ticked. L4 the two radii fade to "?".
9. **sol2**: L1 three rings with different holes, each with a chord of 16 (small radius 2, 5, 9 in the chord's units). L2 the small circle shrinks to a dot; the chord stays 16 long and slides
   to the center, the large circle shrinks to radius 8. L3 chord = diameter, radius 8. L4 full disk `π × 8² = 64π`. L5 tip card.
10. **traps**: L1 E: `π × 16²` with the whole chord red. L2 A: `16 → 16π`, no step in between. L3 B: `8 × 8 ÷ 2 = 32`. L4 D: `8² + 8² = 128`. L5 both triangles share the same R and r; one greys out.
11. **variant**: new ring (small radius 200, large 330 px), chord label 14. No choices.
12. **try2**: Countdown 5.
13. **variant-answer**: L1 7 | 7 under the chord. L2 `π × 7²`. L3 "49π" green, chime at line end. L4 dot trick: disk with diameter 14, radius 7.
14. **recap**: L1 `ring = π × (half the chord)²` beside the figure. L2 SignOff "Keep exploring!".

## Traps in one line each
A 16π: 16 used as it is. B 32π: half of 8². D 128π: 8² counted twice. E 256π: the whole chord squared (bank).

## Thumb
Chip "AMC 8 Practice". Hook **"Is 16 Enough?"** ("Enough?" red). The ring with the chord and 16. No radius, no right triangle, no 8, no 64.
