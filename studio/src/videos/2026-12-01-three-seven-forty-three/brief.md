# Brief: 2026-12-01-three-seven-forty-three  (amc_practice_amc10_algebra_template:c4-071, answer B = 1/2)

59 lines (cap 60: do not add lines). Contract: narration.json + verify.py (do not change maths or meaning). `caption_digits: true`.
Hook pattern: real-world setup (pouring 1/3, 1/7, 1/43 of a glass, forever). Sign-off: "Happy solving!".
Related video: 2026-11-30-leftover-telescoping-sum (different recurrence aₙ₊₁ = aₙ² − 2aₙ + 2, doubling tops, also = 1/2). Not a duplicate, but keep this one visually distinct: VERTICAL GLASS (not a horizontal budget bar) and a SPLITTING TREE / staircase (not a bar being eaten).
Title: "3, 7, 43, 1807: Add Their Reciprocals | AMC 10 Sequences" (56 chars). Thumb hook (chosen): **"Does It Ever Fill?"** (no shared word with the title).
Title pairs considered: (1) 1/3 + 1/7 + 1/43 + ⋯ Forever? | AMC 10 Infinite Series / Does It Ever Fill?  (2) Pour 1/3, Then 1/7, Then 1/43… Forever? | AMC 10 Series / How Full?  (3) 3, 7, 43, 1807: Add Their Reciprocals | AMC 10 Sequences / Does It Ever Fill?  (4) A Glass That Never Overflows? | AMC 10 Telescoping Sum / 1/3 + 1/7 + 1/43…  (5) It's Not 1! Pouring Forever | AMC 10 Infinite Sum / Full Glass?
Picked (3): the problem's own numbers are the puzzle, and "reciprocals" + "sequences" are the parent search words; (1) runner-up but its "1/a + … = ?" shape copies the sibling video's title.
meta.json description has a literal `CHAPTERS` line: replace it with tts.py's chapter list. `"mp4": "pending"` (app-first, no full render).

## Core figure A: the glass (intro, Solution 1, traps, thumb)
Tall glass outline (slightly tapered look is OK, but the INSIDE must be a true rectangle so heights are to scale): inside x 1180→1480, bottom y = 820, top (= 1 full glass) y = 220, so 600 px per unit.
Pours stack from the bottom, each a different tint (primary #0cc281 family), labelled to the LEFT of the glass at the layer's middle (KaTeX ≥ 48 px, leader line):
- 1/3 = 200 px (y 820→620)
- 1/7 ≈ 85.7 px (620→534.3)
- 1/43 ≈ 13.95 px (534.3→520.3)
- 1/1807 ≈ 0.33 px (needs the zoom lens)
Halfway line: dashed, y = 520, label "½" on the right. It appears ONLY from sol1-pour L5 ("halfway line"), never earlier. No tick marks or fractions on the glass wall before that.
Gap to ½ (bracket on the RIGHT of the glass, red-ish #ef4343 thin bracket, label right of it): after 1 pour 100 px (y 620→520) = 1/6; after 2 pours ≈ 14.3 px (534.3→520) = 1/42; after 3 pours ≈ 0.33 px = 1/1806 → zoom lens (circle r≈110 at x≈1640,y≈420, ×60 magnification of the region around y = 520) showing the sliver and the dashed line.
All layers to scale. The intro shows the fill to scale (nothing labelled ½); that's the honest picture and not the answer.

## Core figure B: the splitting staircase (Solution 2, variant answer)
Left-to-right staircase of splits, each step one row lower (rows y ≈ 300, 430, 560, 690; x columns 200, 620, 1040, 1460):
Row 1: \(\dfrac12\) → arrow splits into \(\dfrac13\) (KEEP: green #21c45d box) + \(\dfrac16\) (LEFTOVER: purple #7b61ff box).
Row 2: from \(\dfrac16\): \(\dfrac17\) (keep) + \(\dfrac1{42}\) (leftover).
Row 3: from \(\dfrac1{42}\): \(\dfrac1{43}\) (keep) + \(\dfrac1{1806}\) (leftover).
The leftover box of each row is the start of the next row (it slides down-right). Kept boxes collect into a column on the far left or a top row "\(\tfrac13+\tfrac17+\tfrac1{43}+\cdots\)" by sol2-split L5. Above each split show the general mould \(\dfrac1n=\dfrac1{n+1}+\dfrac1{n(n+1)}\) only from sol2-why L3 on.

## Scenes
**intro** (L1–2, ≤ 8 s, glass on screen from frame 0, empty): L1 three pours land in turn with labels 1/3, 1/7, 1/43 (pour stream from a jug at top-right, layer rises). L2 a "⋯ forever?" stream keeps dripping; big "How full?" pill above the glass. No ½ line.
**question** (L1 name line; L2–5): full question card by ~8 s (glass shrinks to the right, ~0.6 scale): \(a_1=3,\quad a_{n+1}=a_n^2-a_n+1\); \(\dfrac1{a_1}+\dfrac1{a_2}+\dfrac1{a_3}+\cdots\). L2 Mark a₁ = 3, L3 Mark the rule, L4 Mark the sum. L5 choice chips A 1/3, B 1/2, C 2/3, D 3/4, E 1 (\(\dfrac{}{}\) ≥ 48 px), each lit as read.
**asked** (3 lines): L1 row \(a_2=3^2-3+1=9-3+1=7\). L2 row \(a_3=7^2-7+1=49-7+1=43\); then 3, 7, 43 link to the glass labels (arrows: "1/3, 1/7, 1/43 are our pours"). L3 goal pill "exact total of infinitely many fractions".
**try1** pause: Countdown seconds={5}, question card + chips visible.

**sol1-pour** (Solution 1: watch the gap, 5 lines): figure A full size right, sum rows left (x ≤ 1100). L1 glass empties, restarts. L2 pour 1/3, row "total \(=\dfrac13\)". L3 pour 1/7, row \(\dfrac13+\dfrac17=\dfrac7{21}+\dfrac3{21}=\dfrac{10}{21}\). L4 pour 1/43, row \(\dfrac{10}{21}+\dfrac1{43}=\dfrac{430}{903}+\dfrac{21}{903}=\dfrac{451}{903}\). L5 dashed ½ line draws in across the glass (first time it appears).
**sol1-gap** (10 lines): gap brackets on the glass + a gap table on the left (3 rows, each row: total | gap). L1 \(\dfrac12-\dfrac13=\dfrac36-\dfrac26=\dfrac16\), bracket 100 px. L2 \(\dfrac12-\dfrac{10}{21}=\dfrac{21}{42}-\dfrac{20}{42}=\dfrac1{42}\), bracket 14.3 px. L3 \(\dfrac12-\dfrac{451}{903}=\dfrac{903}{1806}-\dfrac{902}{1806}=\dfrac1{1806}\), zoom lens. L4 under the gaps: "6 = 7 − 1", "42 = 43 − 1" (Mark the 6 and 7, the 42 and 43 in matching colours). L5 pattern row: gap after pour n \(=\dfrac{1}{a_{n+1}-1}\). L6 row \(a_4=43^2-43+1=1849-43+1=1807\) and "1806 = 1807 − 1" ticks the third gap. L7 the three brackets shrink side by side: 1/6 → 1/42 → 1/1806 → "→ 0". L8 the glass layer top meets the dashed line (zoom lens shows them merging). L9 Answer reveal "1/2" (chime at END of L9), chip B glows. L10 small card "pattern ≠ proof → Solution 2".

**sol2-split** (Solution 2: split the half, 5 lines): figure B. L1 title "unit fractions: 1 on top". L2 row 1 split: \(\dfrac12=\dfrac13+\dfrac16\) (keep 1/3 green, leftover 1/6 purple). L3 row 2 \(\dfrac16=\dfrac17+\dfrac1{42}\). L4 row 3 \(\dfrac1{42}=\dfrac1{43}+\dfrac1{1806}\). L5 kept boxes 3, 7, 43 Mark-swept; label "our sequence!".
**sol2-why** (9 lines): equation column right (x ≥ 1000), staircase dimmed left. L1 "any whole number n". L2 \(\dfrac1n-\dfrac1{n+1}\). L3 \(=\dfrac{(n+1)-n}{n(n+1)}=\dfrac1{n(n+1)}\) (show the top (n+1) − n = 1); then the mould \(\dfrac1n=\dfrac1{n+1}+\dfrac1{n(n+1)}\). L4 "kept bottom a = n + 1, so n = a − 1". L5 leftover bottom \((a-1)\cdot a=a^2-a\). L6 next kept bottom \(a^2-a+1\) and beside it the rule \(a_{n+1}=a_n^2-a_n+1\) with a green Check. L7 invariant row "pours + leftover \(=\dfrac12\)" (point at the staircase: kept boxes + last purple box). L8 purple leftovers 1/6, 1/42, 1/1806 shrink → 0; Answer "1/2 exactly" (chime at END of L8). L9 small "pick this when…" card.

**traps** (Common traps, 7 lines): red trap cards, glass (figure A, small) on the right with the dashed ½ line.
- A 1/3 (L1): card "only the first pour: \(\dfrac13\)", the glass shows just the bottom 200 px layer, then the other layers stacking above it.
- C 2/3 (L2–3): L2 card \(\dfrac13+\dfrac16+\dfrac1{12}+\cdots=\dfrac23\) ("if each pour were half the one before"). L3 compare \(\dfrac17<\dfrac16=\tfrac12\cdot\dfrac13\) (✗ on the halving).
- E 1 (L4–5): card "forever ≠ full", glass top edge at y 220 marked 1, the fill stuck far below it.
- D 3/4 (L6): card "\(\dfrac34\) too big".
- L7: the gap bracket stays > 0 on the glass; a wall at ½: "every total < \(\dfrac12\)"; 2/3, 3/4, 1 chips crossed out together.
**variant** (Your turn: start at four, 2 lines): card \(a_1=4\), same rule \(a_{n+1}=a_n^2-a_n+1\), \(\dfrac1{a_1}+\dfrac1{a_2}+\dfrac1{a_3}+\cdots=\,?\). **try2** pause 5 s (Countdown seconds={5}).
**variant-answer** (5 lines): mini staircase (figure B style). L1 terms row 4, 13, 157 with working \(4^2-4+1=13\), \(13^2-13+1=157\). L2 start box \(\dfrac13\) with "3 = 4 − 1". L3 \(\dfrac13=\dfrac14+\dfrac1{12}\), "12 = 13 − 1". L4 \(\dfrac1{12}=\dfrac1{13}+\dfrac1{156}\), "156 = 157 − 1". L5 Answer "1/3" (chime at END of L5).
**recap** (Recap, 4 lines): L1 big card \(\dfrac1{a_n}=\dfrac1{a_n-1}-\dfrac1{a_{n+1}-1}\) with labels under the two right terms: "leftover before" / "leftover after". L2 stacked rows \(\Big(\tfrac12-\tfrac16\Big)+\Big(\tfrac16-\tfrac1{42}\Big)+\Big(\tfrac1{42}-\tfrac1{1806}\Big)+\cdots\) with the middle terms struck in pairs (strike EVERY cancelled term), label "telescoping sum". L3 \(\text{sum}=\dfrac1{a_1-1}\) (small subtitle "for \(a_{n+1}=a_n^2-a_n+1\)"). L4 SignOff start={at(recap, 3, 0.1)} text="Happy solving!".

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook "Does It Ever Fill?" (96 px, "Fill?" in #7b61ff or primary). Figure: the glass (figure A) big, three pour layers labelled 1/3, 1/7, 1/43 (KaTeX, large), a jug pouring a thin stream, and "+ ⋯" beside the stream. NO ½ line, no "1/2" anywhere, no choice row, no 1807.
