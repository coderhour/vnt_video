# Brief: 2026-11-30-opposite-pairs-sum  (amc_practice_amc10_mixed_template:c4-106, answer E = 2870)

59 lines (cap 60: do not add lines). Contract: narration.json + verify.py (do not change maths or meaning). `caption_digits: true`.
Hook pattern: real-world setup (9 coins split 1 part : 8 parts = the k = 3 / k = −3 pair, since 9/(1+8) = 1 and 9/(1+1/8) = 8). Sign-off: "See you at the next one!".
Thumb hook (chosen): **"Think It's 1435?"** ("1435" in #ef4343 = choice C, the "half of k² per pair" trap). Title: "41 Ugly Fractions, One Neat Total | AMC 10 Symmetric Sum" (56 chars; no shared word with the thumb).
Title pairs considered: (1) 41 Ugly Fractions, One Neat Total | AMC 10 Symmetric Sum / Think It's 1435?  (2) Sum k²/(1+2ᵏ) from −20 to 20? | AMC 10 Series Trick / Pair Them Up?  (3) Bottoms Over a Million, Exact Total? | AMC 10 Sums / Think It's 1435?
(4) One Coin, Eight Coins: A Hidden Pairing | AMC 10 Series / 41 Fractions?  (5) Think It's 1435? Pair k With −k | AMC 10 Series / Sum to 20? (hook in title, gives the method away).
Picked (1): a number from the problem plus a clear puzzle ("ugly" vs "neat"), reads on its own in ~33 chars, and "symmetric sum" is the search phrase; (2) runner-up, but a formula title is the format the sibling telescoping video just used.
meta.json description has a literal `CHAPTERS` line: replace it with tts.py's chapter list. `"mp4": "pending"` (app-first, no full render).

## Core figure A: the coin split (intro, sol1-small L8–9, sol2 L3–5, traps L4, recap L2, thumb)
A "pot" of 9 gold coins (circles r = 34, gold #f5b301 with darker rim) in a row, x 560→1360 (spacing 100) at y ≈ 420. A vertical divider slides in after coin 1: left group 1 coin labelled "1 part" (primary #0cc281 bracket), right group 8 coins labelled "8 parts" (secondary #7b61ff bracket). Under the brackets: \(\dfrac{9}{1+8}=1\) under the left group, \(\dfrac{9}{1+\frac18}=8\) under the right group. In sol2 the same picture is generalised: pot labelled \(k^2\), brackets "1 part" / "\(2^k\) parts", total "\(1+2^k\) parts".

## Core figure B: the pair ladder (sol1-small → sol1-add)
A two-column table, rows k = 1, 2, 3, …, 20 (only 1, 2, 3 filled with numbers, then "⋮", then 20). Left cell = the k term, right cell = the −k term, a "+" between, and a result chip at the far right (green #21c45d) showing \(1^2, 2^2, 3^2,\dots,20^2\). Columns x ≈ 300 / 800 / chip at 1400. A single centred row above for k = 0: \(\dfrac{0}{1+1}=0\) (added in sol1-add L1).

## Scenes
**intro** (L1–2, ≤ 8 s, visuals from frame 0): top: the sum \(\displaystyle\sum_{k=-20}^{20}\frac{k^2}{1+2^k}\) at ≥ 72 px, centred y ≈ 200; under it figure A. L1: 9 coins pop in (one soft pop each, quick), divider slides, "1" and "8" group labels. L2: a dashed arrow from the coins up to the sum + "?" badge. No answer.
**question** (L1 name line; L2–5): full question card by ~8 s: "What is the value of" + the sum, as in the bank. L2 highlight the fraction \(\dfrac{k^2}{1+2^k}\); L3 highlight the limits −20 and 20 with a small number line chip "−20, −19, …, 19, 20". L4–5 choice chips A 210, B 420, C 1435, D 2470, E 2870, each lights as read (L4 lights A–C, L5 D–E).
**asked** (2 lines): L1 chip "41 fractions" (count: 20 negative + 0 + 20 positive) and \(2^{20}=1{,}048{,}576\) (bigger than a million). L2 goal pill "exact total".
**try1** pause: Countdown seconds={5}, question card + chips visible.

**sol1-small** (Solution 1: pair up opposites, 9 lines): figure B builds row by row.
- L1 table headers "k" | "−k".
- L2 row 1 left: \(\dfrac{1^2}{1+2}=\dfrac13\).
- L3 small side note \(2^{-1}=\dfrac12\).
- L4 row 1 right: \(\dfrac{1}{1+\frac12}=\dfrac{1}{\frac32}=\dfrac23\) (voice: "one over one and a half").
- L5 "+" and chip \(\dfrac13+\dfrac23=1=1^2\) (Mark sweep on 1²).
- L6 row 2: \(\dfrac{4}{1+4}=\dfrac45\) and \(\dfrac{4}{1+\frac14}=\dfrac{16}{5}\) (side note \(2^{-2}=\tfrac14\), "one and a quarter" = \(1\tfrac14\)).
- L7 chip \(\dfrac{20}{5}=4=2^2\).
- L8 row 3: \(\dfrac{9}{1+8}=1\) and \(\dfrac{9}{1+\frac18}=8\); figure A appears small beside row 3 (1 coin | 8 coins).
- L9 chip \(1+8=9=3^2\); the three green chips pulse together ("pattern").
**sol1-why** (5 lines): equation column on the right, one idea per row:
- L1 \(\dfrac{k^2}{1+2^{-k}}\cdot\dfrac{2^k}{2^k}\) (the multiplier in secondary colour).
- L2 bottom: \((1+2^{-k})\cdot2^k=2^k+1\) — highlight that it equals the partner's bottom \(1+2^k\) (both bottoms glow the same colour).
- L3 top: \(k^2\cdot2^k\) → row \(=\dfrac{k^2\,2^k}{1+2^k}\).
- L4 \(\dfrac{k^2}{1+2^k}+\dfrac{k^2\,2^k}{1+2^k}=\dfrac{k^2(1+2^k)}{1+2^k}\) (Mark the matching \(1+2^k\) top and bottom).
- L5 `\cancel` both \((1+2^k)\) → boxed \(=k^2\).
**sol1-add** (9 lines): figure B again, compact.
- L1 k = 0 row: \(\dfrac{0^2}{1+2^0}=\dfrac{0}{2}=0\).
- L2 green chips stacked into \(1^2+2^2+3^2+\cdots+20^2\).
- L3 formula card \(1^2+2^2+\cdots+n^2=\dfrac{n(n+1)(2n+1)}{6}\).
- L4 \(1+4+9=14\).  L5 \(\dfrac{3\cdot4\cdot7}{6}=\dfrac{84}{6}=14\) ✓ (Check).
- L6 \(\dfrac{20\cdot21\cdot41}{6}\).  L7 show the cancel: \(6=2\cdot3\), \(20\div2=10\), \(21\div3=7\) → \(10\cdot7\cdot41\).
- L8 "The answer is…" (no number shown, no 70·41 product shown).  L9 Answer "2870", chip E glows (chime at END of L9).
**sol2** (Solution 2: write it twice, 10 lines): two stacked rows of terms, "forward" (k = −20 … 20) and "backward" (k = 20 … −20), drawn as small tiles: show tiles for k = −20, −19, …, −1, 0, 1, …, 20 with ellipses (draw ~7 tiles per row: −20, −19, ⋯, 0, ⋯, 19, 20).
- L1 the forward row appears; the backward row slides in below it (reversed order).
- L2 vertical column outlines: each column pairs a k tile above its −k tile.
- L3 zoom into one column: top tile \(k^2\cdot\dfrac{1}{1+2^k}\) with figure A generalised (pot \(k^2\), bracket "1 part").
- L4 bottom tile \(k^2\cdot\dfrac{2^k}{1+2^k}\) (bracket "\(2^k\) parts"; the "same trick" = ×2ᵏ/2ᵏ from sol1-why, show it small).
- L5 column total "1 + 2ᵏ parts out of 1 + 2ᵏ" → \(=k^2\); the k = 0 column: \(\dfrac02+\dfrac02=0=0^2\) ✓.
- L6 under the columns: \(2\times\text{sum}=(-20)^2+\cdots+(-1)^2+0^2+1^2+\cdots+20^2\) (41 squares).
- L7 \((-k)^2=k^2\): colour-matched pairs → \(=2\,(1^2+\cdots+20^2)\).
- L8 \(2\times\text{sum}=2\times2870\).  L9 Answer "sum = 2870" (chime at end).  L10 small "pick this when…" card: "reads the same backward".
  Do not use S or T as a variable on screen; write "sum".
**traps** (Common traps, 5 lines): red trap cards:
- A 210 (L1): \(1+2+\cdots+20=210\) with "k, not k²".
- B 420 (L2): \(2\times(1+2+\cdots+20)=420\) ("|k| over both signs": \(20+\cdots+1+0+1+\cdots+20\)).
- C 1435 (L3): \(\tfrac12(1^2+\cdots+20^2)=\tfrac12\cdot2870=1435\). L4: figure A again, 1 coin + 8 coins = 9 = 3², NOT \(\tfrac92\) (strike-through on "half").
- D 2470 (L5): \(1^2+\cdots+19^2=2470\), and \(2870-2470=400=20^2\) shown as the missing piece.
**variant** (Your turn: a new middle, 2 lines): card \(\displaystyle\sum_{k=-5}^{5}\frac{k^2+2}{1+3^k}\). L2 highlight the k = 0 slot ("middle term?"). **try2** pause 5 s (Countdown seconds={5}).
**variant-answer** (5 lines):
- L1 \(\dfrac{k^2+2}{1+3^k}+\dfrac{k^2+2}{1+3^{-k}}=k^2+2\).
- L2 \((1^2+\cdots+5^2)+5\cdot2=55+10=65\) (show 1+4+9+16+25 = 55).
- L3 \(\dfrac{0+2}{1+3^0}=\dfrac{2}{1+1}=1\) (red "not 0!" tag).
- L4 "So the total is…"  L5 Answer "66" (chime at end).
**recap** (3 lines): L1 big card \(\dfrac{k^2}{1+2^k}+\dfrac{k^2}{1+2^{-k}}=k^2\). L2 figure A ("1 part + 2ᵏ parts = the whole pot") plus a small "+ middle term" chip. L3 SignOff start={at(recap, 2, 0.1)} text="See you at the next one!".

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 1435?" (96 px, "1435" in #ef4343). Figure: the sum \(\displaystyle\sum_{k=-20}^{20}\frac{k^2}{1+2^k}\) big (≥ 110 px), with a pair of curved arrows linking a "k" tile and a "−k" tile underneath (no k² result shown). No 2870, no choice row.
