# Builder brief: 2026-12-25-row-ten-divided-up

Question `amc_practice_amc10_counting_template:c1-576` (AMC 10, level 4, no bank figure).
Prompt: What is the value of \(\frac{1}{1}\binom{10}{0} + \frac{1}{2}\binom{10}{1} + \frac{1}{3}\binom{10}{2} + \cdots + \frac{1}{11}\binom{10}{10}\)?
Choices A 1024/11, B 1023/10, **C 2047/11** (correct_index 2), D 2048/11, E 2047/10. Variant (choose from 7) = **255/8**.
Core trick: C(10,k)/(k+1) = C(11,k+1)/11 (add a captain), so the sum is (2^11 − 1)/11.
Hook pattern: **surprise** (assigned; true: 10 of the 11 terms are whole). Sign-off: `<SignOff text="Happy solving!">`.
Contract: `narration.json` + `verify.py` (asserts every spoken number; re-run after any reword). App-first: `mp4: pending`, no mp4 render.
Replace the `CHAPTERS` line in `videos/2026-12-25-row-ten-divided-up/meta.json` with the chapter list from tts.py.
Nearest siblings (different sums): `2026-12-21-captain-and-snack-squares` (k² · 10 choose k, also a captain), `2026-12-25-seven-choose-two-apart`.

## Packaging
Title (57 chars): **11 Ugly Fractions, 10 Whole Numbers | AMC 10 Binomial Sum**. **Thumb hook: "Skip the Adding?"** (no shared word).
Pairs considered: (1, chosen); (2) "Think It's 2048/11? One Off!" / "Who's Missing?"; (3) "Pascal's Row 10, Divided by 1, 2, 3…" / "Hidden Mirror?";
(4) "Add a Captain, Solve the Sum" / "11th Kid?"; (5) "The Sum Where 10 Terms Turn Whole" / "All But One?".
(1) beats (2): it is a checkable oddity, while (2) shows a value one step from the answer.
Query test: "AMC 10 binomial sum", "sum of binomial coefficients divided by k+1", "10 choose k sum": all covered by title + first description lines.
Thumb (`ThumbFrame`): chip "AMC 10 Practice"; lines "Skip the", "Adding?" at 96 px ("Adding?" red #ef4343). Figure at right: three terms stacked and huge,
\(\frac{1}{1}\binom{10}{0}\), \(+\frac{1}{2}\binom{10}{1}\), \(+\frac{1}{3}\binom{10}{2}\), then "+ ⋯". No values, no choices.

## Figures (px on 1920×1080, y down; stage above y = 860)
Colors: fraction bottoms orange, the picked number green, the captain purple #7b61ff. Use `\dfrac` / `\dbinom`; digits ≥ 48 px, also in chips.

**SUM**: the question's expression on one row, exactly as in the prompt, with "⋯".

**TABLE**: eleven columns, centers x = 160 + 160·k (k = 0…10, so 160…1760), cells 140 wide. Three rows: counts y = 300 (label \(\binom{10}{k}\) small above each,
≥ 48 px digits in the cell), "÷ 1 … ÷ 11" y = 430 (orange), results y = 560. Cells are empty until spoken.
Counts mirror in the k = 5 column (x = 960). The ten WHOLE results mirror on the line between k = 4 and k = 5 (x = 880): two different mirror lines, never draw both at once.

**KIDS**: eleven round shirts, r = 46, centers x = 160 + 160·i (i = 0…10), y = 330. Sample team = kids {2, 5, 8}, captain = kid 5 (purple, small star). Picked = solid, others = faint outline.
Equations go below, y = 480–830.

## Never show early
- 2047/11 as a result, or any mark on C, before sol1-add L4 (2047 alone at L3). The neutral choice row may show it from `question`.
- The term values (1, 5, 15, …) not before sol1-divide; in `intro` stamp "whole" on ten cards without values. Values of the counts only as spoken in sol1-row.
- 2048 and \(2^{11}\) not before sol2-count L2 (choice row excepted). "÷ 11 for every term" not before sol2-swap.
- Variant: 8 kids, 256, 255, 255/8 and the term values only in `variant-sol`. Pause cards: question only.

## Scenes (L1 = first line)
**intro**: from frame 0 eleven cards in two rows (6 + 5), each \(\frac{1}{k+1}\binom{10}{k}\) for k = 0…10. L2: a green "whole" stamp lands on the first ten one after another; the last card gets nothing.

**question**: card "What is the value of" + SUM + "?" from L1, all of it at once. L1 term 1, then term 2 marked. L2 term 3, "⋯", then the last term marked. L3–L5 choices A–E in one row, neutral, each on its words. L6 small name moment, no wordmark.

**asked**: L1 \(\binom{10}{2}\) big, "pick 2 out of 10", ten dots, two filled (don't show 45). L2 \(\frac{1}{3}\binom{10}{2}\): green 2, orange 3, arrow "+1"; beside it terms 1, 2 and the last with the same "+1" (0→1, 1→2, 10→11). L3 "eleven terms, one total: ?" with SUM.

**try1**: `<Countdown seconds={5}>`, SUM and choices visible.

**sol1-row**: L1 TABLE count row, empty cells with labels. L2 1, 10. L3 "(10 × 9) ÷ 2 = 45", first 90 then 45; note "Ann, Bo = Bo, Ann". L4 "(10 × 9 × 8) ÷ 6 = 120", note "3 × 2 × 1 = 6 orders".
L5 "(10 × 9 × 8 × 7) ÷ 24 = 210", "(10 × 9 × 8 × 7 × 6) ÷ 120 = 252". L6 ten dots split "6 picked | 4 left out", mirror line at the k = 5 column, then 210 120 45 10 1 copy across.

**sol1-divide**: L1 the orange ÷ row appears; "1 ÷ 1 = 1", "10 ÷ 2 = 5". L2 "45 ÷ 3 = 15", "120 ÷ 4 = 30". L3 "210 ÷ 5 = 42", "252 ÷ 6 = 42". L4 "210 ÷ 7 = 30", "120 ÷ 8 = 15", "45 ÷ 9 = 5", "10 ÷ 10 = 1"; ten results glow, mirror line at x = 880. L5 last cell \(\dfrac{1}{11}\), orange.

**sol1-add**: result row parked at the top. L1 left five bracketed "1 + 5 + 15 + 30 + 42 = 93". L2 "2 × 93 = 186", then \(186 + \dfrac{1}{11}\). L3 "186 × 11 = 2046", "2046 + 1 = 2047". L4 \(\dfrac{2046}{11} + \dfrac{1}{11} = \dfrac{2047}{11}\), `Answer` badge "C", chime at line END.

**sol2-story**: L1 the ten whole results with their mirror line; "why?". L2 KIDS, kids {2, 5, 8} light, star on kid 5; "team of 3, 1 captain". L3 restart: kid 5 turns purple first ("11 choices"), then 2 and 8 fill ("pick 2 of the other 10"): \(11 \times \binom{10}{2}\).
L4 restart: all three fill green first, \(\binom{11}{3}\), then the star hops over the three and lands on kid 5: \(\binom{11}{3} \times 3\). L5 \(11 \times \binom{10}{2} = \binom{11}{3} \times 3\); below "11 × 45 = 495", "165 × 3 = 495" (note "(11 × 10 × 9) ÷ 6 = 165").

**sol2-swap**: L1 the equation, then "÷ 3" and "÷ 11" under both sides; the 11 cancels on the left, the 3 on the right (strike both). L2 \(\dfrac{\binom{10}{2}}{3} = \dfrac{\binom{11}{3}}{11}\), under it "45 ÷ 3 = 15", "165 ÷ 11 = 15".
L3 KIDS: team size steps 1, 2, …, 11 (kid 5 always the captain). L4 SUM's terms turn one by one into \(\dfrac{\binom{11}{1}}{11} + \dfrac{\binom{11}{2}}{11} + \dfrac{\binom{11}{3}}{11} + \cdots + \dfrac{\binom{11}{11}}{11}\) (aha beat).

**sol2-count**: L1 \(\dfrac{\text{number of teams}}{11}\), tag "any size, 1 to 11". L2 KIDS without captain, each with "×2" (in / out), \(2^{11} = 2048\). L3 all shirts faint: "nobody: not a team", "2048 − 1 = 2047". L4 \(\dfrac{2047}{11}\), `Answer` "C", chime at END. L5 tip card "Big counts? Add a captain."

**traps** (one card at a time): L1 D "2048/11: nobody's team still counted", "2048 − 1 = 2047". L2 A "1 + 10 + 45 + 120 + 210 + 252 + 210 + 120 + 45 + 10 + 1 = 2^{10} = 1024", over 11. L3 same card, eleven KIDS with the captain purple, "2^{11}, not 2^{10}".
L4 E "2047/10 ✕", "11 choices for captain". L5 B ten KIDS, \(\dfrac{2^{10} - 1}{10} = \dfrac{1023}{10}\), small tag "that is the sum for 9 choose k".

**variant**: L1–L2 card "What is the value of \(\frac{1}{1}\binom{7}{0} + \frac{1}{2}\binom{7}{1} + \frac{1}{3}\binom{7}{2} + \cdots + \frac{1}{8}\binom{7}{7}\)?", whole card from L1, spoken terms marked.
**try2**: `<Countdown seconds={5}>`, variant card visible, no hints.
**variant-sol**: L1 seven shirts + one purple captain, "7 + 1 = 8 kids". L2 \(\dfrac{\binom{8}{1}}{8} + \dfrac{\binom{8}{2}}{8} + \cdots + \dfrac{\binom{8}{8}}{8}\). L3 \(2^8 = 256\), "256 − 1 = 255". L4 \(\dfrac{255}{8}\), chime at END.
L5 the terms: \(1,\ \frac{7}{2},\ 7,\ \frac{35}{4},\ 7,\ \frac{7}{2},\ 1,\ \frac{1}{8}\); the four fractions in orange.

**recap**: L1 \(\dfrac{\binom{10}{2}}{3}\) with green 2, orange 3 and "+1", arrow to \(\dfrac{\binom{11}{3}}{11}\), captain star. L2 \(\dfrac{2^{11} - 1}{11}\), labels "all teams", "minus the empty one". L3 `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
