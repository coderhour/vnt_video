# 2026-12-24-two-boys-leave-club (amc_practice_amc8_mixed_template:c1-202)
**Answer:** 150.5, choice C (index 2)
**Variant:** 152 (4 girls at 140, 6 boys at 160)
**Parent:** none closely related (NEAR). Stock lines from 2026-11-29-leaving-lifts-mean and 2026-11-29-mean-meets-median.

**Prompt (verbatim):** A club of \(12\) students has a mean height of \(150\) cm. The \(5\) girls have a mean height of \(146\) cm. Two boys leave the club, and the mean height of the boys who stay is \(155\) cm. What is the mean height of the \(10\) students still in the club?
**Choices:** A \(149.5\), B \(150.0\), C \(150.5\), D \(151.0\), E \(152.5\)

References are scene:line, lines counted from 0. Numbers on screen at 48 px or more; fractions with `\dfrac`.
On screen write 150.5 for "one hundred fifty and a half" (also 149.5, 152.5). Girls violet #7b61ff, boys green #0cc281.
Before the pause: 12 equal-height plain figures only (5 violet, 7 green). Never draw heights to scale and never a height axis.

## Scenes
- intro:0 row of 12 figures; two green ones walk off to the right; tag "average height: ?".
- question: :0 name line, card and dimmed choices appear; :1 "12 students, mean 150 cm"; :2 bracket under 5 violet "mean 146"; :3 two green leave, bracket under 5 green "mean 155"; :4 bracket under all ten "mean ?"; :5-:6 choices light up.
- asked: :0 row "total = mean × how many"; :1 goal chip "mean of the 10 who stay". No totals yet.
- try1:0 pause card, countdown 5, question still visible.
- sol1-who: :0 12 − 5 = 7 boys; :1 7 − 2 = 5 boys, 5 + 5 = 10 students.
- sol1-totals: :0 5 × 146 = 730 (violet bar); :1 5 × 155 = 775 (green bar); :2 bars join, 730 + 775 = 1505.
- sol1-answer: :0 \dfrac{1505}{10} = with empty slot; :1 REVEAL 150.5, chime; :2 "cm", C chip ticked, small up arrow 150 → 150.5.
- sol1-check: :0 12 × 150 = 1800; :1 1800 − 1505 = 295 (the two who left); :2 295 ÷ 2 < 150, up arrow on the mean.
- sol2 (number line 146 to 155): :0 dots at 146 and 155; :1 bracket 9; :2 "5 girls" and "5 boys" weights of equal size; :3 marker slides to the middle, 9 ÷ 2 = 4.5; :4 146 + 4.5 = 150.5; :5 pill "same size groups → halfway".
- traps (one red card per choice): :0 B; :1 A; :2 5 × 4 = 20 below, 5 × 5 = 25 above; :3 25 − 20 = 5, 5 ÷ 10 = 0.5 up; :4 D, 150.5 rounded to 151; :5 E, halfway mark on 150 to 155; :6 the 150 tagged "all 12, with the two who left".
- variant: :0-:2 new card (12 students 151; 4 girls 140; boys who stay 160; mean of the ten?). try2:0 pause, countdown 5.
- variant-answer: :0 12 − 4 = 8, 8 − 2 = 6; :1 "4 ≠ 6: use totals"; :2 4 × 140 = 560, 6 × 160 = 960; :3 1520 ÷ 10 =; :4 REVEAL 152, chime.
- recap: :0 card "total of each group → add → share"; :1 SignOff "Bye for now!".

## Traps
- A 149.5: half a centimeter moved the wrong way from 150.
- B 150.0: kept the club's old mean (bank note).
- D 151.0: rounded 150.5 up.
- E 152.5: halfway from 150 to 155, but that 150 still includes the two who left.

## Not on screen early
- 730, 775, 1505, "5 boys stay" before their sol1 lines; 150.5 (outside the choices) before sol1-answer:1; the halfway mark before sol2:3; 152 before variant-answer:4.

## Thumb
Hook "Who's Still Here?"; chip "AMC 8 Practice"; row of figures with two walking off, tag "mean 150 → ?". No totals, no 150.5, no up arrow.
