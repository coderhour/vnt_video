# Builder brief: 2026-12-25-twentieth-power-ends-01

Question id: `amc_practice_amc10_number_theory_template:c1-420` (AMC 10, level 4, no bank figure).
Prompt: For how many integers \(k\) with \(1 \le k \le 100\) does \(k^{20}\) leave remainder \(1\) when divided by \(100\)?
Choices A 20, B 40, C 50, D 60, E 80. Answer **B, 40**. Variant: same question with k^10 → **20**.
Core trick: k^20 ends in 01 exactly when k is coprime to 100 (Euler on 25, odd squares on 4; or: fifth power of "ends in 1, even tens digit" ends in 01).
`verify.py` asserts every number below. 60 lines, 17 scenes, 6 chapters. Line numbers are 0-based. Do not change the maths or the script.
APP-FIRST: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4. Replace the `CHAPTERS` line in its description with the chapter lines from tts.py.
Hook pattern: **real-world setup** (as assigned): an arcade machine; "winner" is then used all through the video.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Title + thumb hook
1. CHOSEN "k²⁰ Ends in 01: How Many k Work? | AMC 10 Number Theory" / **"3 Wins. 5 Loses."**
2. "Think It's 50? k^20 Has a Catch | AMC 10 Number Theory" / "Odd Isn't Enough"
3. "Twenty Copies, Two Last Digits | AMC 10 Number Theory" / "Ends in 01?"
4. "3^20 Ends in 01. Who Else Does? | AMC 10 Number Theory" / "Lucky Number 3"
5. "The Tens Digit Trick for k^20 | AMC 10 Number Theory" / "Even Tens Win"
1 beats 4: it holds the whole question as a searcher would type it, 4 copies an existing title pattern ("2³⁶ Ends in 36. Who Else Does That?"), and the thumb adds a new, true puzzle (why 3 and not 5?) with no shared words.

## Global rules
- Never show "40" as a count or answer, or highlight choice B, before s1-count L2. In s1-why L1 the 40 is `5 × 8 = 40`, a tens-digit sum; keep it as working beside the ladder, never as a badge.
- Never show 20 as the variant's answer before variant-sol L4.
- Do not write "all 4 endings win" or color all four endings green before s1-count L1. From s1-out L3 they are "still in the game" = neutral purple.
- No \equiv, "mod" or φ on screen. Use "ends in 01", "leaves 1", or chips like "÷25 → 1".
- Never write 81 × 81 = 61. Write `81 × 81 = 6561 → 61` with the dropped digits in grey.
- Write one-digit results with two digits when we talk about endings: 1 → 01, 9 → 09.
- Colors: teal #0cc281 = winner / tens digit of interest, purple #7b61ff = still in the game, red #ef4343 = out (always add ✗), green #21c45d = answer (always add ✓). Out numbers fade to grey after their red flash.
- KaTeX ≥ 48 px, stage above y ≈ 860, captions own the bottom.

## Shared figures
**Fig A, the machine** (intro, asked, variant): rounded box 700 × 360 centered at (960, 430), an input slot on the left with a card "k", the box shows "k × k × … × k" with a bracket "20 copies" (10 in the variant), output window on the right with "…" and two big digit slots "0 1" in teal.
**Fig B, the 100-board** (s1-out, s1-count, s2-cancel L5, traps): 10 rows × 10 columns, row g = 10g+1 … 10g+10, so COLUMN = last digit (1, 2, … 9, 0). Cell 72 × 64, gap 6: column c (0–9) center x = 160 + 78c, row r (0–9) center y = 180 + 70r (board spans x 124–898, y 148–842). Numbers 30 px in cells (texture); the last-digit header row (y ≈ 110) is 48 px. Right side x > 960 is free for text.
**Fig C, the tail ladder** (s1-three, s1-why): 5 cards 220 × 150 at x = 300, 630, 960, 1290, 1620, y = 420, with arcs "× 81" between them. Tails 81, 61, 41, 21, 01. Label under card j: "81¹ … 81⁵".
**Fig D, area model of 23²** (s1-square): square with side 20 + 3 drawn TO SCALE, 25 px per unit: 575 px, top-left (240, 200). Vertical cut at x = 740, horizontal cut at y = 700. Big square 20×20 = 400 (grey), right strip 3×20 = 60 (teal), bottom strip 20×3 = 60 (teal), corner 3×3 = 9 (orange, 75 px, so put "9" outside with a short leader). Side labels 20 and 3 on the top and left.

## Scenes
**intro** (≤ 8 s) Fig A from frame 0. L0 the k card slides in, 20 copies bracket appears. L1 the output slots fill with 01, small prize star. No number for k.
**question** By L0 the full question card is up: "For how many integers k with 1 ≤ k ≤ 100 does k^{20} leave remainder 1 when divided by 100?" L0 highlight 1 ≤ k ≤ 100 and k^{20}; L1 highlight "remainder 1", "100"; L2 choices A–E enter in order, neutral; L3 no change (name line).
**asked** L0 example `… 7 3 4 6 ÷ 100 → remainder 46` (7346 = 73 × 100 + 46), last two digits boxed. L1 `remainder 1 = ending 01`, small note "1 counts too: 1 → 01"; goal pill "count the winners".
**try1** PauseCard, Countdown seconds=5, question visible.

**s1-out** Fig B. L0 board appears. L1 even columns 2, 4, 6, 8, 0 fade out, column by column; side text `even × even = even ✗`. L2 column 5 fades, side text `5 × 5 = 25, 25 × 5 = 125 ✗`. L3 columns 1, 3, 7, 9 turn purple with their headers; on "But do ALL" a "?" over each. Do not count cells here.
**s1-three** L0 `3 × 3 × 3 × 3 = 81`, i.e. `3^4 = 81`. L1 `3^{20} = (3^4)^5 = 81^5`, "4 × 5 = 20", then "keep the last two digits". L2 Fig C, a card per spoken number, each with its working under it: `81 × 81 = 6561`, `61 × 81 = 4941`, `41 × 81 = 3321`, `21 × 81 = 1701`. Card 01 on "zero one" (after the pause), ✓ "3 wins".
**s1-why** Fig C stays, tens digits teal. L0 show why once: `61 × 81 = 61 × 80 + 61 = 4880 + 61` with "the last digit 1 × 8 tens = 8 more tens"; under the cards 8, 16, 24, 32, 40 (= tens added so far) with the last digit of each teal: 8, 6, 4, 2, 0. L1 `5 × 8 = 40`; then a small strip `5 × 0 = 0, 5 × 2 = 10, 5 × 4 = 20, 5 × 6 = 30, 5 × 8 = 40`, last digits boxed. L2–L3 rule card: "[even] 1 → fifth power → …01" (the empty box is the tens digit).
**s1-square** L0 title "Why is the tens digit even?", Fig D outline, `23 × 23`. L1 big square 400 = "4 hundreds, 0 tens". L2 strips light together: `60 + 60 = 6 tens + 6 tens`, "same strip twice = even". L3 corner 9; right panel lists `1×1 = 01, 3×3 = 09, 5×5 = 25, 7×7 = 49, 9×9 = 81`, light each on its word. L4 tens digits 0, 0, 2, 4, 8 teal. L5 `400 + 60 + 60 + 9 = 529`, 2 teal, and "odd square → even tens digit". Small note "(even tens) + (even tens) = even tens".
**s1-count** L0 table: k ends in 1, 3, 7, 9 → k² ends in 1, 9, 9, 1 → k⁴ ends in 1, 1, 1, 1. L1 chain `k^4 = (k^2)^2` = "odd square: even tens digit" + "ends in 1" → rule card → `(k^4)^5 = k^{20}` ends in 01; the four endings turn teal ✓. L2 Fig B, winners light row by row: `4 × 10`, then on the word `= 40`, choice B green ✓, chime at line END.

**s2-split** (chapter) L0 `100 = 4 × 25`. L1 two gates "÷4 → 1" and "÷25 → 1" joining into "÷100 → 1"; note "k^{20} − 1 is a multiple of 4 and of 25, so of 100". L2 `k^2 − 1 = (k − 1)(k + 1)`, number line k−1, k, k+1 with the outside two marked even; example `7^2 − 1 = 6 × 8`. L3 "even × even = multiple of 4", `k^2 → leaves 1`, `(k^2)^{10} = k^{20} → leaves 1`; gate 4 ✓ "k odd".
**s2-shuffle** L0 top row, 20 cards: 1 2 3 4 6 7 8 9 11 12 13 14 16 17 18 19 21 22 23 24; 5, 10, 15, 20 crossed out and dropped. Use 2 rows of 10 (card 130 × 90, pitch 150) so digits stay ≥ 48 px. L1 same layout below, "× 3, keep the remainder by 25": 3 6 9 12 18 21 24 2 8 11 / 14 17 23 1 4 7 13 16 19 22 (example callout `9 × 3 = 27 → 2`); on "Same twenty" cards fly to matching tops. L2 two generic cards a and b with a "?" match, `3 × (a − b) = multiple of 25?`. L3 "3 has no factor 5, so a − b must be a multiple of 25", bar "gap ≤ 23" ✗. Small note: "and none becomes a multiple of 5".
**s2-cancel** L0 P = the product of the top row; "before: P", "after: P × 3^{20}", tag "same remainder ÷25". L1 the twenty 3s gather: `(3·1)(3·2)…(3·24) = 3^{20} × P`. L2 `P × 3^{20} − P = P × (3^{20} − 1)` = multiple of 25 (show the subtraction first; the voice calls 3^{20} − 1 "one less than three to the twentieth"). L3 P chip "no factor 5" → `3^{20} − 1` is a multiple of 25 → "3^{20} leaves 1"; gate 25 ✓. L4 swap 3 → k, "k not a multiple of 5"; gate 4 "k odd". L5 Fig B or bars: `50 − 10 = 40` ✓. L6 tip card "power 20 = 20 cards in the shuffle".

**traps** One card per line, red ✗ on the choice; Fig B small beside it if it fits. L0 A: `4 × 5 = 20`, rows 1–50 only, rows 51–100 with "forgot these". L1 C: odd columns 50, column 5 (ten cells: 5, 15, …, 95) red, `5^{20}` ends in 25. L2 D: `50 + 10 = 60` "losers, not winners", `100 − 60 = 40`. L3 E: `100 − 20 = 80`, `2^{20} = 1048576` ends in 76 ✗.
**variant** L0 Fig A with "10 copies". L1 card "For how many integers k with 1 ≤ k ≤ 100 does k^{10} leave remainder 1 when divided by 100?" L2 `10 = 2 × 5`, `k^{10} = (k^2)^5`. **try2** PauseCard seconds=5 with the card.
**variant-sol** L0 last-digit header 1–9, 0 with evens and 5 greyed. L1 `k^{10} = (k^2)^5`, rule card. L2 1² = 01, 9² = 81 → digits 1 and 9 teal ✓. L3 3² = 09, 7² = 49 → `9, 1, 9, 1, 9` (last digits of 1–5 copies of 9) ✗; example `3^{10} = 59049`. L4 `2 × 10 = 20` on the word, green ✓, chime at line END.
**recap** L0 two steps: "1. throw out" (evens, 5s) → "2. check the rest". L1 rule card again "[even] 1 → fifth power → …01". L2 SignOff.

## Thumb (`ThumbFrame`)
Chip "AMC 10 Practice". Hook in two lines: "3 Wins." (teal) / "5 Loses." (red), 96 px. Figure: two stacked cards about 580 px wide, `3^{20} = …01` with a green ✓ and `5^{20} = …25` with a red ✗, tail digits ≥ 110 px. Never 40, no choices. Check at scale 0.25.
