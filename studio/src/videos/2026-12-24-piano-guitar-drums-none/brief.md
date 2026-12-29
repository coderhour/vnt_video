# Build brief: 2026-12-24-piano-guitar-drums-none
Question `amc_practice_amc8_counting_template:c1-446`. Answer **4** (A, index 0). Variant answer **7**. NEAR (new script); the list bars, camper chips with stickers and
trap cards of `2026-11-29-camp-three-activities` fit here.
Prompt (verbatim): In a group of \(50\) people, \(28\) play piano, \(22\) play guitar, and \(16\) play drums. Exactly \(12\) people play exactly two of these, and \(4\) play all three. How many people play none of them?
Choices A-E: 4, 8, 12, 16, 20.

Global: 1920x1080, stage above y = 860, numbers at 48 px or more, one KaTeX idea per row. Shown == said, line by line.
Reveal lines get the one strong motion beat + chime at the END of the line. Traps red #ef4343, correct green #21c45d.
Line numbers are 1-based inside each scene. Pause scenes: PauseCard + Countdown seconds={5}, question still visible.
Venn: three EQUAL circles, centers about (820,390) (1100,390) (960,630), radius 210; not sized by count, no dots or people drawn
in it before the pause. Group sizes are labels OUTSIDE the circles. No lengths, so nothing can be measured.
The single regions and single pair overlaps are NOT determined: never write a number in them. Only the center 4 is known; "12" is a tag over all
three pair overlaps together. The Venn sits inside a box "50 people"; a "?" sits in the box outside the circles.
Colors: piano teal #0cc281, guitar purple #7b61ff, drums amber #f5a524.

## Not on screen early
66 before sol1-names L2; 30 and 46 before sol1-answer L1, L2; 4 as the "none" result before sol1-answer L4 (before that a 4 may appear only as
"4 play all three" and as choice A). Variant 70, 17, 53, 7 before their lines.

## Scenes
- intro: Venn in the box with a pulsing "?" outside the circles.
- question: Venn left, full prompt right, choice row from L1. L2 sizes outside the circles. L3 "12" tag on the pair overlaps, 4 in the center. L4 the "?" glows. L5 chips.
- asked: L1 four bins labelled 0, 1, 2, 3, bin 0 glows. L2 one chip slides onto both the piano and drums cards.
- sol1-names: three list bars (28 : 22 : 16) join into a 66-slot bar. L2 row 28 + 22 + 16 = 66. L3 a 50-slot bar under it. L4 12 x 2 = 24. L5 4 x 3 = 12.
- sol1-answer: L1 66 - 24 - 12 = 30, tag "exactly one". L2 bins fill: 30, 12, 4, sum 46. L3 50 - 46 =. L4 4 lands in bin 0. L5 chip A green; the two 4s (bin 0, bin 3) wink.
- sol2: chips with stickers; the first sticker stays, extras get crossed off. L2 12 x 1 = 12. L3 4 x 2 = 8. L4 12 + 8 = 20, 66 - 20 = 46. L5 50 - 46 = 4.
- traps: B card L1-L3 (66 - 12 - 12 = 42, 50 - 42 = 8, then "one name stays" on a three-sticker chip). C "given". D 50 - 30 - 4 = 16 with the "12" bin flashing.
  E 50 - 30 = 20 with bins 2 and 3 flashing.
- variant / try2: box "60 families", circles cat 30, dog 26, fish 14, center 3, tag 11.
- variant-answer: 30 + 26 + 14 = 70; 11 x 1 = 11, 3 x 2 = 6; 11 + 6 = 17, 70 - 17 = 53; 60 - 53 =; 7 (L5).
- recap: L1 the four bins again. L3 SignOff text "Keep the rhythm going!".

## Thumb
Hook "How Many Left Out?". Figure: a piano, a guitar and a drum in three overlapping circles inside a box, one person icon with "?" outside the circles.
No numbers in the figure (4 is both a given and the answer).

## As built
- Venn box: three equal circles in a "50 people" box, names + sizes in labels outside the box, "not drawn to scale" note at its bottom left, "?" in the box's bottom-left corner. Pair-only regions pink (12 tag), center 4.
- asked: question + choices left, small Venn + four "plays N" bins right; one token slides into the piano and drums circles. try1: question, choices, Venn and a scaled countdown (bottom left).
- sol1-names: list bars (28/22/16) merge into a 66-slot bar with the list names under it, then a 50-slot people bar, slots past 50 glow; tokens with 2 / 3 stickers. sol1-answer: eq, bins 30/12/4, 46, 50 - 46, bin 0 gets 4 at "four", choice A green on line 5.
- sol2: three tokens (1/2/3 stickers, extras crossed), color legend, 5 equation rows that stay, "When to use it" card beside them on the last line.
- traps: 2x2 grid of cards (B, C, D, E); B has crossed stickers then "one name each stays" with two of three stickers crossed; D and E use a 30 / 12 / 4 mini-bin row with the forgotten bins flashing.
- Narration reword: line 4 of sol1-names "signed twice" -> "are on two lists" (TTS heard "sign").
