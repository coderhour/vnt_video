# 2026-12-24-five-eighths-two-thirds-gap (amc_practice_amc8_arithmetic_template:c1-010)
**Answer:** 11, choice B (index 1), by 7/11. **Variant** (between 3/4 and 4/5): 9, by 7/9.
**Parent:** none (NEAR; the nearest video is about something else). All scenes are new; stock pause / name lines are reused.

**Prompt (verbatim):** What is the smallest whole number \(d\) such that some fraction with denominator \(d\) is greater than \(\frac{5}{8}\) and less than \(\frac{2}{3}\)?
**Choices:** A \(9\), B \(11\), C \(12\), D \(24\), E \(48\)

Use \dfrac. Colours: 5/8 violet, 2/3 orange, the fraction being tested blue, ✓ green, ✗ red.

## Scenes (scene:line, lines from 0)
- intro:0 a zoomed number line with two posts, 5/8 and 2/3, and a "?/?" chip hovering over the gap. No other ticks.
- question: :0 prompt card; :1 light up 5/8 and 2/3; :2 choice row; :3 name line.
- asked: :0 "top / bottom", arrow to the bottom = d; :1 both posts become open circles, "strictly between". try1: countdown 5.
- list: table, columns "bottom | best try under 2/3 | past 5/8?", rows appear one by one:
  :3 1 → 0 ✗, 3 → 1/3 ✗ (slots kept in numeric order); :4 2 → 1/2, 4 → 2/4, 6 → 3/6 ✗, chip 1/2 = 4/8; :5 5 → 3/5; cross arrows 3 × 8 and 5 × 5; :6 24 < 25 ✗;
  :7 7 → 4/7, 32 < 35 ✗; :8 8 → 5/8, "equal" ✗; :9 9 → 5/9, a ninth-bar shorter than an eighth-bar ✗; :10 10 → 6/10 = 3/5 ✗;
  :11 row "7/?" with 7 × 8 = 56 > 55 (= 5 × ?) ✓; :12 21 < 22 (= 2 × ?) ✓; :13 REVEAL ? = 11, choice B, chime.
- gap: :0 n/d; :1 8n − 5d ≥ 1; :2 2d − 3n ≥ 1; :3 × 3: 24n − 15d ≥ 3; :4 × 8: 16d − 24n ≥ 8;
  :5 add, 24n cancels, d ≥ 3 + 8; :6 d ≥ 11, 7/11 ✓; :7 two cards "Test" / "Gaps".
- traps: five-card row, one at a time. :0 A 6/9 = 2/3; :1 C 8/12 = 2/3, 7/12: 56 < 60; :2 D 15/24 and 16/24; :3 no tick between them;
  :4 E 30/48, 31/48, 32/48, then 11 < 48.
- variant: number line posts 3/4 and 4/5, "?/?" chip. try2: countdown 5.
- variant-answer: same table. :0 1 → 0, 2 → 1/2, 3 → 2/3 ✗; :1 4 → 3/4, 8 → 6/8 "equal"; 5 → 3/5, 6 → 4/6 ✗; :2 7 → 5/7, 20 < 21 ✗;
  :3 (row 8 is already filled from :1) "7/?" 28 > 27 ✓; :4 REVEAL d = 9; :5 7/9: 35 < 36 ✓.
- recap: :0 mini table "best try"; :1 both ends open; :2 sign-off.

## Scale
Before the pause the number line is a zoomed strip, not to scale, with no ticks or distances to measure; the "?/?" chip hovers above it, not at a point.

## Traps
- A 9: 6/9 equals 2/3, not strictly less.
- C 12: 8/12 = 2/3 and 7/12 < 5/8, so nothing fits.
- D 24: the common denominator; 15/24 and 16/24 are next to each other, so nothing fits.
- E 48: 31/48 fits, but 48 isn't the smallest.

## Not on screen early
- 11 or 7/11 before list:13 (write "?" for the bottom in :11 and :12). 9 as the variant's d and 7/9 before variant-answer:4.
- No row for bottom 11 waiting empty in the table before list:11 (it would count to the answer).

## Thumb
Hook "Squeeze one in?". Figure: the two posts 5/8 and 2/3 with a "?/?" chip pushed between them. No 7/11, 6/9, 24 or any choice.
