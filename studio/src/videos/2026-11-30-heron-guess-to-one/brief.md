# Brief: 2026-11-30-heron-guess-to-one  (amc_practice_amc10_mock_test_template:c4-106, answer B = 6)

57 lines. Contract: narration.json + verify.py (do not change maths or meaning). Hook pattern: real-world setup (Heron's averaging method). Sign-off: "Happy solving!".
Thumb hook (chosen): **"Think It's 7?"** (7 in red = the forgot-to-halve trap). Title: "Heron's Trick Races to 1: How Many Steps? | AMC 10 Sequences" (no shared word with the thumb).
Title pairs considered: (1) Heron's Trick Races to 1: How Many Steps? / Think It's 7?  (2) Averaging Guesses Toward 1 / 10⁻¹⁰ Close? (62 chars, too long)
(3) How Fast Does This Sequence Hit 1? / Think It's 7?  (4) It Isn't 7! This Sequence Races to 1 (repeats the trap in title+thumb)  (5) Start at 2, Average to 1 (no search words fit).
Picked (1): a name plus a number from the problem, a clear puzzle, exactly 60 chars; (3) was the runner-up but is generic.
meta.json description has a literal `CHAPTERS` line: replace it with tts.py's chapter list. `"mp4": "pending"` (app-first, no full render).

## Core figure: "the gap number line" (reused through the video)
Horizontal number line on the left stage, x 120→1180, y ≈ 520. Tick 1 at x=200, tick 2 at x=1100 (900 px per unit). Points:
a1 = 2 → x=1100; a2 = 5/4 → x=425; a3 = 41/40 → x=222.5; a4 = 3281/3280 → x=200.27 (on top of 1: draw it with a zoom lens).
Hops = arcs above the line from each term to the next (primary #0cc281). Gap = a red-orange bracket from 1 to the point under the line, labelled "gap".
Zoom lens: a circle magnifier around x=200 showing a 1→1.05 window (so 41/40 = 1.025 sits halfway, 3281/3280 still glued to 1). Never draw a point at a6 or show any value that equals a choice before the reveal.
Positions are exact to scale; no coincidence issues (the points are not evenly spaced, which IS the message: hops shrink fast).

## Scenes
**intro** (L1–2, ≤ 8 s, figure from frame 0): number line on the 0.5→2 scale (intro + asked only): 0.5 at x=150, 1 at x=450, 2 at x=1350 (600 px/unit); a2 = 5/4 → x=600, a3 = 41/40 → x=465. L1: dot at 2, small label "Heron, ~2000 years ago" + chip "average your guesses". L2: hop arcs 2 → 5/4 → 41/40 toward the tick at 1; pill "how fast?" near 1. (Sol2 switches to the 1→2 scale above.)
**question** (L1 name line; L2–4): full question card by ~8 s: \(a_1=2,\ a_{n+1}=\dfrac{a_n^2+1}{2a_n}\). Smallest \(n\) with \(a_n<1+10^{-10}\)? Choice chips A 5, B 6, C 7, D 22, E 35 (KaTeX ≥ 48 px). Highlight each chip as read on L4.
**asked** (3 lines): L1 rewrite \(\dfrac{a^2+1}{2a}=\dfrac{a+\frac1a}{2}\) (morph: split the fraction). L2 on the 0.5→2 line: dots at 2 and 1/2, midpoint 5/4 lights up (the average = the midpoint). L3: gap bracket from 1 to the point; goal row "gap < 10⁻¹⁰" (Mark sweep).
**try1** pause: Countdown seconds={5}, question card + chips visible.

**sol1-list** (Solution 1: spot the pattern, 7 lines): right panel table, one row per term, appearing on L2/L3: a1 = 2, a2 = 5/4, a3 = 41/40, a4 = 3281/3280. L4–L6: each fraction morphs to doubled form: 10/8, 82/80, 6562/6560 (L5 first two, L6 fourth), L7: 2 = (3+1)/(3−1). Now every row reads (N+1)/(N−1) with N = 3, 9, 81, 6561 — colour N in secondary #7b61ff in all rows.
**sol1-pattern** (5 lines): L1 pull the N column out: 3, 9, 81, 6561. L2 arrows between them labelled "²" (3²=9, 9²=81, 81²=6561), name "N = big number". L3 general row \(a=\dfrac{N+1}{N-1}\). L4 substitution working, one idea per row: \(\dfrac{N+1}{N-1}\to\dfrac{N^2+1}{N^2-1}\) (show the in-between: a²+1 = 2(N²+1)/(N−1)², 2a = 2(N+1)/(N−1), divide). L5: \(a-1=\dfrac{2}{N-1}\) (show \(\dfrac{N+1}{N-1}-\dfrac{N-1}{N-1}\)).
**sol1-count** (6 lines): L1 inequality rows \(\dfrac{2}{N-1}<\dfrac{1}{10^{10}}\Rightarrow N-1>2\times10^{10}\) ("20 billion" bar as a threshold line). L2 ladder of N: 3, 9, 81, 6561, 3¹⁶ ≈ 43,000,000 → red ✗ "too small" (below the threshold line). L3 3³² ≈ 1.85×10¹⁵ → green ✓ above the threshold line. Use a log-scale vertical bar chart of N (rungs: term 1…6) so the 20-billion line sits between rungs 5 and 6. L4 number the rungs 1–6 as they are counted. L5–6: Answer reveal "6" (Answer chime at end of L6), chip B glows.

**sol2-rule** (Solution 2: watch the gap, 4 lines): equation column: L2 \(a_{n+1}-1=\dfrac{a^2+1-2a}{2a}\); L3 \(=\dfrac{(a-1)^2}{2a}\), then label: new gap = (old gap)² / 2a. L4: \(a>1\Rightarrow\) new gap \(<\dfrac{(\text{gap})^2}{2}\).
**sol2-gaps** (7 lines): number line 1→2 (scale above) with gap brackets shrinking; right panel list of gaps: 1, 1/4, 1/40, 1/3280 (L1). L2 row \(\dfrac{(1/3280)^2}{2\cdot\frac{3281}{3280}}\); L3 \(=\dfrac{1}{21{,}523{,}360}\approx\dfrac{1}{21\text{ million}}\), compare to \(10^{-10}\) → ✗ "term 5". L4 \(<\dfrac{1}{20{,}000{,}000}\), L5 \(\text{gap}_6<\dfrac{(1/20{,}000{,}000)^2}{2}=\dfrac{1}{800\text{ trillion}}\) → ✓. Zoom lens keeps magnifying (×10, ×1000…) to dramatise. L6 "6 again" chime. L7 a small "pick this when…" card.

**traps** (Common traps, 6 lines): one red trap card per choice, sums on the cards:
- A 5 (L1): ladder starting at 9: 9, 81, 6561, 3¹⁶, 3³² → hits at term 5. Card: "start N = 9 instead of 3 → off by one".
- C 7 (L2–4): card "gap² only (no ÷2a)": 1/4 → 1/16 → 1/256 → 1/65536 → term 6 ≈ 1/4,000,000,000 (> 10⁻¹⁰ ✗) → term 7. Label terms 2…6 under each fraction.
- D 22 (L5): "N × 3 each step: N = 3ⁿ" → 3²¹ ≈ 1.05×10¹⁰ too small, 3²² ≈ 3.1×10¹⁰ → 22.  (only the card text; voice says "tripled")
- E 35 (L6): "gap ÷ 2 each step: 1, 1/2, 1/4, …" → 2³⁴ ≈ 1.7×10¹⁰ → term 35, "too slow" snail-ish slow hop on the line.
**variant** (Your turn: start at three, 2 lines): card \(a_1=3\), same rule; goal \(a_n<1+\dfrac{1}{1000}\). **try2** pause 5 s (Countdown seconds={5}).
**variant-answer** (6 lines): L1 \(3=\dfrac{2+1}{2-1}\), N = 2. L2 ladder 2 → 4 → 16 → 256 → 65536 with "²" arrows. L3 \(\dfrac{2}{N-1}<\dfrac{1}{1000}\Rightarrow N-1>2000\). L4 255 ✗, 65535 ✓. L5 number rungs 1–5. L6 Answer "5" (chime at end).
**recap** (3 lines): L1 big card \(a=\dfrac{N+1}{N-1}\); L2 "N → N²" arrow + tiny shrinking-gap line; L3 SignOff start={at(recap, 2, 0.1)} text="Happy solving!".

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 7?" (96 px, "7" in #ef4343). Figure: the number line 1→2 with big hop arcs 2 → 5/4 → 41/40 crowding into 1, the rule \(a_{n+1}=\dfrac{a_n^2+1}{2a_n}\) large, and "< 1 + 10⁻¹⁰ ?" by the 1 tick. No answer (no 6), no choice row.
