# Brief: 2026-11-30-leftover-telescoping-sum  (amc_practice_amc10_algebra_template:c6-056, answer C = 1/2)

60 lines (at the cap: do not add lines). Contract: narration.json + verify.py (do not change maths or meaning). `caption_digits: true`.
Hook pattern: real-world setup (coins double, price follows a squaring rule; share = coins / price). Sign-off: "See you at the next one!".
Thumb hook (chosen): **"Think It's 1/3?"** ("1/3" in #ef4343 = the minus-one-vs-minus-two trap, choice B). Title: "1/4 + 2/10 + 4/82 + ⋯ = ? | AMC 10 Telescoping Series" (53 chars; no shared word with the thumb).
Title pairs considered: (1) 1/4 + 2/10 + 4/82 + ⋯ = ? | AMC 10 Telescoping Series / Think It's 1/3?  (2) Doubling Tops, Squaring Bottoms: What's the Sum? | AMC 10 Series / Where Does It Land? (over 60 chars)
(3) Coins Double, Prices Square: Total? | AMC 10 Infinite Sum / Think It's 1/3?  (4) It's Not 1/3! The Leftover Trick | AMC 10 Series / Sum Forever?  (5) An Infinite Sum That Telescopes | AMC 10 Sequences / Think It's 1/3? (generic).
Picked (1): the problem's own numbers are the puzzle and read at a glance, "telescoping series" is the search phrase; (3) runner-up, but "prices" is our framing, not search words.
meta.json description has a literal `CHAPTERS` line: replace it with tts.py's chapter list. `"mp4": "pending"` (app-first, no full render).

## Core figure A: the budget bar (Solution 2, recap, thumb)
Horizontal bar = the budget 1/2, x 160→1660 at y ≈ 470, height 70 (3000 px per unit, so the bar is 1500 px long). Light outline, fill = remaining leftover (primary #0cc281 tint).
Shares are eaten from the LEFT as coloured blocks (secondary #7b61ff), labelled above: 1/4 = 750 px (x 160→910), 2/10 = 600 px (910→1510), 4/82 ≈ 146.3 px (1510→1656.3), 8/6562 ≈ 3.7 px (needs a zoom lens).
Leftover after each: 750 px (1/4 = 2/8), 150 px (1/20 = 4/80), ≈ 3.66 px (1/820 = 8/6560). Leftover label in a box UNDER the bar's remaining piece, in the form "2^n / (next term − 2)": \(\dfrac{2}{8}\), \(\dfrac{4}{80}\), \(\dfrac{8}{6560}\) with the bottom number coloured to match "term − 2". Zoom lens (circle, ×40) around the right end from the 4/82 step on. All to scale; widths are not equal, which is the message.

## Core figure B: the squeeze number line (Solution 1)
Number line 0→1, x 160→1760 (1600 px per unit), y ≈ 620, choice ticks: 1/4 at 560, 1/3 at 693.3, 1/2 at 960, 2/3 at 1226.7, 1 at 1760 (labels as KaTeX ≥ 48 px, NO highlight on 1/2 until sol1-add L8). Partial-sum marker (a dot) jumps: 1/4 → 9/20 (x=880) → 409/820 (x≈958.0). A magnifier around x≈960 shows the window [0.4987, 0.5001] (the tick at 1/2 is inside; 409/820 at its left edge).

## Scenes
**intro** (L1–2, ≤ 8 s, visuals from frame 0): two rows. Top: coin stacks 1, 2, 4, 8 (doubling). Bottom: price tags 4, 10, 82, 6562. L1: coins pop per column, price tags flip in. L2: between each pair a share fraction 1/4, 2/10, 4/82, 8/6562 appears, then a "+ + + ⋯ = ?" row. No sum value shown.
**question** (L1 name line; L2–5): full question card by ~8 s: \(a_1=4,\ a_{n+1}=a_n^2-2a_n+2\); \(\dfrac{1}{a_1}+\dfrac{2}{a_2}+\dfrac{4}{a_3}+\dfrac{8}{a_4}+\cdots\). L2 highlight a₁ = 4, L3 the rule, L4 the sum. L5 choice chips A 1/4, B 1/3, C 1/2, D 2/3, E 1 (\(\dfrac{}{}\) at ≥ 48 px), each chip lights as read.
**asked** (3 lines): L1 Mark the tops 1, 2, 4, 8 (doubling arrows ×2) and the bottoms a₁…a₄. L2 working row \(a_2=4^2-2\cdot4+2=16-8+2=10\). L3 goal pill "exact value of the infinite sum".
**try1** pause: Countdown seconds={5}, question card + chips visible.

**sol1-terms** (Solution 1: add and squeeze, 6 lines): L2 header "subtract 1". L3 \(a^2-2a+1=(a-1)^2\). L4 \(a_{n+1}-1=(a_n-1)^2\) (the "+2" becomes "+1" after subtracting 1: show \(a_{n+1}-1=a_n^2-2a_n+1\) as the in-between row). L5 ladder 3 → 9 → 81 → 6561 with "²" arrows. L6 "+1" arrows down to 4, 10, 82, 6562 (a₁…a₄ labels).
**sol1-add** (9 lines): left = sum rows, bottom = figure B. L1 \(\dfrac14+\dfrac{2}{10}=\dfrac{5}{20}+\dfrac{4}{20}=\dfrac{9}{20}\), dot jumps to 9/20. L2 \(\dfrac{9}{20}+\dfrac{4}{82}=\dfrac{9}{20}+\dfrac{2}{41}=\dfrac{369}{820}+\dfrac{40}{820}=\dfrac{409}{820}\), dot to ≈0.4988. L3 \(\dfrac12=\dfrac{410}{820}\) beside it (no gap number: 1/820 is only named later, in sol2-why L7). L4 \(\dfrac{8}{6562}\approx0.0012\) (small chip). L5 row "each next share < \(\tfrac{1}{1000}\) × the one before" (text only; no extra numbers the voice doesn't say; verify.py checks this for every later share). L6 magnifier window \(0.4987 < \text{sum} < 0.5001\). L7 chips 1/4, 1/3 fade left of window, 2/3, 1 fade right. L8 Answer reveal "1/2" (chime at END of L8), chip C glows. L9 small card "estimate ≠ proof → Solution 2".
**sol2-leftover** (Solution 2: track the leftover, 7 lines): figure A. L2 bar appears full, label "budget \(\tfrac12\)". L3 eat 1/4, leftover box \(\dfrac14=\dfrac{2}{8}\). L4 "8 = a₂ − 2 = 10 − 2" under the 8; eat 2/10. L5 row \(\dfrac{2}{8}-\dfrac{2}{10}=\dfrac{20}{80}-\dfrac{16}{80}=\dfrac{4}{80}\), "80 = a₃ − 2 = 82 − 2". L6 eat 4/82 (zoom lens), leftover \(\dfrac{8}{6560}\). L7 "6560 = a₄ − 2"; show the three leftover boxes in a row with the shape \(\dfrac{2^n}{a_{n+1}-2}\) (Mark sweep).
**sol2-why** (9 lines): equation column, one idea per row: L1 "any term: a". L2 \(\dfrac{1}{a-2}-\dfrac{1}{a}\). L3 \(=\dfrac{a-(a-2)}{a(a-2)}=\dfrac{2}{a(a-2)}\) (show the top a − (a − 2) = 2). L4 boxed \(=\dfrac{2}{a(a-2)}\). L5 \(a(a-2)=a^2-2a=(a^2-2a+2)-2=a_{\text{next}}-2\). L6 with top t: \(\dfrac{t}{a-2}-\dfrac{t}{a}=\dfrac{2t}{a_{\text{next}}-2}\) ("top doubles" arrow t → 2t). L7 leftovers 1/4, 1/20, 1/820 shrinking (bar's leftover piece shrinks to a sliver). L8 bar fully spent, Answer "1/2 exactly" (chime at end). L9 small "pick this when…" card.
Also start of L2 or L8: note budget \(\dfrac12=\dfrac{1}{a_1-2}=\dfrac{1}{4-2}\) (needed for recap L2) — put it as a label on the bar from L2 of sol2-leftover: "\(\tfrac12=\tfrac{1}{4-2}\)".

**traps** (Common traps, 5 lines): red trap cards:
- A 1/4 (L1): "stop after 1 term: \(\dfrac{1}{4}\)" (one block of the bar only).
- B 1/3 (L2–3): \(\dfrac{1}{a_1-1}=\dfrac{1}{4-1}=\dfrac13\) ✗ vs \(\dfrac{1}{a_1-2}=\dfrac{1}{4-2}=\dfrac12\) ✓; L3 two tags: "squaring shortcut: −1" and "leftover: −2".
- D 2/3, E 1 (L4–5): figure B with the partial-sum dots 1/4, 9/20, 409/820 all left of 1/2, a wall at 1/2 ("leftover > 0 ⇒ every partial sum < 1/2"); 2/3 and 1 crossed out.
**variant** (Your turn: start at three, 2 lines): card \(a_1=3\), same rule, \(\dfrac{1}{a_1}+\dfrac{2}{a_2}+\dfrac{4}{a_3}+\cdots\). **try2** pause 5 s (Countdown seconds={5}).
**variant-answer** (7 lines): L1 ladder 2 → 4 → 16 → 256 ("²" arrows). L2 "+1": 3, 5, 17, 257. L3 budget \(\dfrac{1}{3-2}=\dfrac11=1\) (bar now length 1). L4 \(\dfrac13+\dfrac25=\dfrac{5}{15}+\dfrac{6}{15}=\dfrac{11}{15}\), leftover \(1-\dfrac{11}{15}=\dfrac{4}{15}\). L5 "15 = a₃ − 2 = 17 − 2". L6–7 Answer "1" (chime at end of L7).
**recap** (3 lines): L1 big card leftover \(=\dfrac{2^n}{a_{n+1}-2}\) with the bar shrinking. L2 \(\text{sum}=\dfrac{1}{a_1-2}\) (with "rule \(a_{n+1}=a_n^2-2a_n+2\), \(a_1>2\)" as a small subtitle). L3 SignOff start={at(recap, 2, 0.1)} text="See you at the next one!".

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 1/3?" (96 px, "1/3" in #ef4343). Figure: the sum \(\dfrac14+\dfrac{2}{10}+\dfrac{4}{82}+\dfrac{8}{6562}+\cdots\) big, and the budget bar (figure A) with the first blocks eaten and a zoom lens on the tiny end. No "1/2" anywhere (also no "1/2" bar label), no choice row.
