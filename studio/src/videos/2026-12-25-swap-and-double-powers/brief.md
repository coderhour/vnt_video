# Builder brief: 2026-12-25-swap-and-double-powers

Question `amc_practice_amc10_algebra_template:c2-065` (AMC 10, level 4).
Prompt: Positive integers a and b, both greater than 1, satisfy a^b = b^(2a). What is the sum of a+b over all such pairs (a,b)?
Choices A 18, B 38, C 54, D 56, E 74. **Answer 74 (E)**: pairs (2,16), (4,16), (9,27), sums 18 + 20 + 36.
Core trick: a divides b, so b = ka and a^(k-2) = k^2; test k (or: a and b are powers of one shared base).
Variant: a^b = b^a with 1 < a < b → only **(2, 4)**.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. Replace the `CHAPTERS` line in its description with the chapter lines from tts.py.
`verify.py` asserts every number below. Hook pattern: **which is bigger / guess first** (as assigned).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
Captions with maths are overridden in `narration.json` (`captions`, keyed by line text); if you reword a line, reword its key too.

Title: "aᵇ = b²ᵃ: Can You Find Every Pair? | AMC 10 Exponents". **Thumb hook: "When Do They Tie?"**
Pairs considered: (1) the chosen one; (2) "Swap Base and Exponent, Then Double It | AMC 10 Algebra" + "When Do They Tie?"; (3) "2²⁰ or 20⁴: Which Is Bigger? | AMC 10 Exponents" + "Guess First"; (4) "Three Whole-Number Pairs, One Equation | AMC 10 Algebra" + "Spot Them All" (gives away the count); (5) "How Many Ties Can aᵇ = b²ᵃ Have? | AMC 10 Exponents" + "Keep Testing".
(1) beat (3) because it shows the real equation and the real task; (3) promises a comparison the question never asks for.

59 narration lines, estimated 6:45. Line refs are `scene[line]`, 0-based. All-algebra video, no geometric figure. The star visual is the **k board** in `sol1-test`.

## Global rules
- Colours everywhere: **a** green `#0cc281`, **b** purple `#7b61ff`, **k** orange (not the error red), shared base **n** blue. Exponents take the colour of their letter.
- Always write the equation as KaTeX `a^{b} = b^{2a}`; the 2 belongs to the exponent. Double the backslashes in JS strings.
- **Never show 9 or 27 as a pair before `sol1-test[0]`, (4,16) before `sol1-test[1]`, (2,16) before `sol1-test[4]`.** Don't say how many pairs there are, or draw exactly three empty slots, before then: use an open-ended "pairs found" tray.
- **74 appears only as a choice chip before the END of `sol1-sum[1]`.** Never highlight choice E earlier. No pair sums (36, 20, 18) before `sol1-sum[1]`.
- **Variant: never show 2 and 4 as a pair before `variant-a[2]`, or "only pair" before `variant-a[3]`.**
- "divides" always means "goes in with nothing left over"; show that gloss as a small pill the first time (`sol1-fit[1]`).
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. One idea per row; the towers of exponents need ≥ 64 px so the exponent digits stay readable.

## Scenes
**intro** (≤ 8 s). Frame 0: two big cards, `2^{20}` left and `20^{4}` right, a "?" between. Line 0: each card pulses on its words. Line 1: the "?" becomes "= ?". Do not show which is bigger.

**question**: full question card from the first frame: "Positive integers a and b, both greater than 1, satisfy a^b = b^{2a}. What is the sum of a + b over all such pairs (a, b)?" Line 0: "a, b > 1" underlined. Line 1: the equation glows, left then right. Line 2: "sum of a + b over all such pairs" underlined. Line 3: chips A–E (18, 38, 54, 56, 74) light in turn. Line 4 (name line): nothing new.

**asked**: equation at top.
- line 0: "a = 2, b = 20" drops in; under it 2a = 4, so `2^{20}` vs `20^{4}`; then `2^{20} = 1{,}048{,}576`.
- line 1: `20^{4} = 160{,}000`; a ">" lands between; grey tag "no tie".
- line 2: empty open-ended tray "pairs that tie", then "total of all a + b = ?".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-fit** (chapter): equation at top all scene. Header tag "Case 1: b ≥ 2a".
- line 0: "b = 2 × a? 3 × a? …" as a grey question.
- line 1: `a^{b} = a^{2a} \cdot a^{b-2a}`, the first factor boxed. Gloss pill "divides = goes in with nothing left over".
- line 2: arrow from the box to the right side: `a^{2a}` divides `b^{2a}`.
- line 3: the two exponents 2a glow, then the reason, as copy bars for any one prime p: "2a × (copies of p in a) ≤ 2a × (copies of p in b)", then "copies in a ≤ copies in b"; result "a divides b".
- line 4: `b = k \cdot a`, k in orange, small "k = 1, 2, 3, …".

**sol1-other**: header tag "Case 2: b < 2a".
- line 0: `b^{2a} = b^{b} \cdot b^{2a-b}`, `b^{b}` boxed, arrow to `a^{b}`; "b divides a".
- line 1: `a = m \cdot b`; then three rows: `(mb)^{b} = b^{2mb}`, `(mb)^{b} = (b^{2m})^{b}`, `mb = b^{2m}`. All three are on screen before the line ends.
- line 2: `m = b^{2m-1}`.
- line 3: mini table with b at its smallest, 2: m = 1, 2, 3 against `2^{2m-1}` = 2, 8, 32; note "×4 each step, m only +1". Red stamp "no pairs here" on Case 2.

**sol1-equation**: `a^{b} = b^{2a}` at top, "b = ka" beside it.
- line 0: left: `a^{ka} = (a^{k})^{a}`.
- line 1: right: `(ka)^{2a} = ((ka)^{2})^{a}`.
- line 2: outside exponents a glow in both and fade; `a^{k} = (ka)^{2} = k^{2}a^{2}`.

**sol1-small**: `a^{k} = k^{2}a^{2}` at top.
- line 0: k = 1: `a = a^{2}`, a = 1, struck, "needs a > 1".
- line 1: k = 2: `a^{2} = 4a^{2}`, struck.
- line 2: k ≥ 3: ÷ a² on both sides, boxed `a^{k-2} = k^{2}` (strong beat). It stays at the top for the next two scenes.

**sol1-test** (the k board): a table with columns k, `a^{k-2} = k^{2}`, "a", "b = ka". Rows k = 3…8, then 9 in the next scene. Suggested: row height 82, header y ≈ 200, rows centred y = 280 + 82·(k − 3), so k = 9 is at y ≈ 772. Column centres x ≈ 220, 620, 1050, 1350; right panel from x ≈ 1500 = "pairs found" tray. A row appears only on its line.
- line 0: k = 3: `a^{1} = 9`, a = 9, b = 3 × 9 = 27, tick; (9, 27) flies to the tray.
- line 1: k = 4: `a^{2} = 16`, a = 4, b = 4 × 4 = 16, tick; (4, 16) to the tray.
- line 2: k = 5: `a^{3} = 25`; note `2^{3} = 8 < 25 < 27 = 3^{3}`, cross.
- line 3: k = 6: `a^{4} = 36`, note `16 < 36 < 81`, i.e. 2⁴ and 3⁴; k = 7 on its words: `a^{5} = 49`, note `32 < 49 < 243`, i.e. 2⁵ and 3⁵; both crossed.
- line 4: k = 8: `a^{6} = 64 = 2^{6}`, a = 2, b = 8 × 2 = 16, tick; (2, 16) to the tray. Strongest beat of the scene.
The notes sit in the a / b columns of the crossed rows, so they need no extra slot.

**sol1-stop**: same board.
- line 0: k = 9: `a^{7} = 81`, note `2^{7} = 128 > 81`, cross.
- line 1: board dims; two growing bars for k = 9, 10, 11: `2^{k-2}` = 128, 256, 512 and `k^{2}` = 81, 100, 121. Pill "a = 2 is the smallest a, and it is already too big". Stop sign.

**sol1-sum**:
- line 0: `9^{27} = (3^{2})^{27} = 3^{54}` and `27^{18} = (3^{3})^{18} = 3^{54}`; "18 = 2 × 9". Small ticks for the other pairs: `4^{16} = 16^{8} = 2^{32}`, `2^{16} = 16^{4}`.
- line 1: 9 + 27 = 36, 4 + 16 = 20, 2 + 16 = 18 on their words, then 36 + 20 + 18 = **74 · E**, light confetti, chime at the END of the line.

**sol2-base** (chapter):
- line 0: `9 = 3^{2}, 27 = 3^{3}`; `4 = 2^{2}, 16 = 2^{4}`; `2 = 2^{1}, 16 = 2^{4}`. Then "Luck?".
- line 1: for one prime p: "(copies in a) × b = (copies in b) × 2a", under `a^{b} = b^{2a}`.
- line 2: rearranged: "copies in a : copies in b = 2a : b", tag "same for every prime". Picture: ratio 2 : 3 example, p dots split into 2 equal groups in a and 3 equal groups in b; one group from each prime makes n. Label it "for example, ratio 2 : 3".
- line 3: `a = n^{x}`, `b = n^{x+h}`, "h ≥ 1, because b > a".

**sol2-solve**: rows stay on the left, table on the right.
- line 0: `n^{x \cdot b} = n^{(x+h) \cdot 2a}`, then `x \cdot b = (x+h) \cdot 2a`, then ÷ a with `b/a = n^{h}`: `x \cdot n^{h} = 2x + 2h`. All three before the line ends.
- line 1: `x(n^{h} - 2) = 2h` boxed; small note "x ≥ 1, so 0 < bracket ≤ 2h" (this is why few n fit).
- line 2: h = 1: `x(n-2) = 2`: n = 3, x = 2 → (3², 3³) = (9, 27); n = 4, x = 1 → (4¹, 4²) = (4, 16).
- line 3: h = 2: `x(n^{2}-2) = 4`: n = 2, x = 2 → (2², 2⁴) = (4, 16), greyed "same pair". Small: n = 3 gives a bracket of 7, too big.
- line 4: h = 3: `x(n^{3}-2) = 6`: n = 2, x = 1 → (2¹, 2⁴) = (2, 16). Then h = 4: `2^{4} - 2 = 14 > 8`, struck, "and it only gets worse".
- line 5: the three pairs link to the Solution 1 tray; two tip cards "test k: quick" and "shared base: shows why".

**traps** (chapter): the three pair cards (9,27) 36, (4,16) 20, (2,16) 18 stay on top; the lost ones grey out on each line. Each wrong choice gets a card, struck red after its line.
- line 0, D: 36 + 20 = 56, (2,16) greyed, "stopped at k = 4; k = 8 was waiting".
- line 1, B: 20 + 18 = 38, (9,27) greyed, "only 2, 4, 8, 16, …".
- line 2, C: 36 + 18 = 54, (4,16) greyed.
- line 3, A: 18 alone, (9,27) and (4,16) greyed.

**variant-q** (chapter): new card. Line 0: `a^{b} = b^{a}` (the 2 fades out of the old equation). Line 1: "1 < a < b, whole numbers"; "Find every pair."

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**:
- line 0: `a^{a}` divides `a^{b} = b^{a}`, so a divides b; `b = k \cdot a`; note "k ≥ 2, since b > a".
- line 1: `(a^{k})^{a} = (ka)^{a}`, then `a^{k} = ka`, then ÷ a: `a^{k-1} = k`.
- line 2: k = 2: `a^{1} = 2`, a = 2, b = 2 × 2 = 4; `2^{4} = 16 = 4^{2}` ✓.
- line 3: k = 3: `2^{2} = 4 > 3`; k = 4: `2^{3} = 8 > 4`; "doubling beats +1". Chip **(2, 4) only**, chime at the END of the line.

**recap** (chapter): line 0: `(\,a^{k}\,)^{a} = (\,k^{2}a^{2}\,)^{a}` with the outside exponents glowing, then the insides. Line 1: mini k board with k = 8 ticked and a "why can we stop?" flag at k = 9. Line 2: `SignOff`. Check the chapter is ≥ 10 s after TTS.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "When Do They Tie?" at 96 px, "Tie?" in red. Figure: `a^{b} = b^{2a}` as large as fits (a green, b purple), and below it two empty boxes "a = ?" and "b = ?". No numbers, no choices, no k, no shared base. Check the 2a exponent reads at scale 0.25.

## TTS watch
Single letters: if `--check` confuses m and n, or hears "a" as the article, reword only that line (for example "the number a"). `sol1-other` uses m, Solution 2 uses n; keep them apart.
