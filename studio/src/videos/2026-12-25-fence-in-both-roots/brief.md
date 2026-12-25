# Builder brief: 2026-12-25-fence-in-both-roots

Question `amc_practice_amc10_algebra_template:c6-016` (AMC 10, level 4).
For how many integers k does x² − kx + 2k = 0 have two different real roots, both greater than 0 and less than 10? Choices A 3, B 4, C 5, D 6, E 12. **Answer 4 (B)**: k = 9, 10, 11, 12.
Core trick: fence in both roots of a quadratic (discriminant, middle, height at each end). Second way: the curve is pinned at (2, 4), so (r − 2)(s − 2) = 4.
Variant: x² − kx + 3k = 0, both roots greater than 0 and less than 12 → k = 13, 14, 15 → **3** (twist: k = 16 puts a root exactly on the fence).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **surprise** (as assigned): the curve moves with k but one point never does; it pays off in `sol2-pin`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "Trap Both Roots Between 0 and 10 | AMC 10 Quadratics". **Thumb hook: "Think it's 5?"**
Pairs considered: (1) the chosen one; (2) "Fence In Both Roots: How Many k? | AMC 10 Quadratics" + "Is 8 allowed?"; (3) "This Curve Has a Point That Never Moves | AMC 10 Algebra" + "Find the pin!"; (4) "Two Roots, Two Fences | AMC 10 Algebra" + "12 or 13?"; (5) "Which k Keeps Both Roots Under 10? | AMC 10 Algebra" + "Not 12!".
(1) beat (2) because "both roots between 0 and 10" is the actual search phrase and the thumb names the bank's own trap.

60 narration lines. Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: curve purple `#7b61ff`; roots green `#0cc281` dots; fences at 0 and 10 = two gold/orange vertical posts; the fixed point (2, 4) = a dark pin with a gold ring. Red only for traps and broken rules.
- **Never show the count 4, the list 9, 10, 11, 12, or highlight B before `sol1-count[1]`** (the plain choice row is fine).
- Never show "k > 8" before `sol1-two[2]`, or "12.5" before `sol1-ten[4]`.
- Never label the pinned point's coordinates before `sol2-pin[1]`; in `intro` it only gets a ring. Do not show the pin in Solution 1.
- When a curve moves with k before `sol1-count`, show NO k readout.
- **Variant: never show 13, 14, 15 or the count 3 as its answer before `variant-a[5]`.**
- The bound 12.5 is a height-zero case, not an allowed value: draw 8 and 12.5 as OPEN circles on every k number line (same for 12 and 16 in the variant).
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.

**Graph** (most scenes): y = x² − kx + 2k drawn from the formula, y UP, clipped to the window x ∈ [−1, 12], height ∈ [−18, 28]. About 75 px per x unit and 14 px per height unit (NOT equal scales: tick 0, 2, 4, 6, 8, 10 on the x-axis; no height ticks, only labelled points). Useful values:

| k | roots | middle k/2 | lowest height | height at 10 |
|---|---|---|---|---|
| 5 | none | 2.5 | 3.75 | 60 |
| 8 | 4 (touch) | 4 | 0 | 36 |
| 9 | 3 and 6 | 4.5 | −2.25 | 28 |
| 12 | ≈ 2.54, 9.46 | 6 | −12 | 4 |
| 12.5 | 2.5 and 10 | 6.25 | −14.06 | 0 |
| 13 | ≈ 2.47, 10.53 | 6.5 | −16.25 | −4 |

Every one passes through (2, 4). For generic pictures ("r and s") use k = 11 (roots ≈ 2.63, 8.37) with letters only.

## Scenes
**intro** (≤ 8 s). Frame 0: the graph with the equation x² − kx + 2k = 0 above it and the curve at k = 11. Line 0: k slides smoothly 11 → 5 → 13 → 11 leaving 3–4 faint ghosts (no k readout); on "NEVER moves" a gold ring pops on the point all curves share. Line 1: the ring pulses, tag "?".

**question**: the FULL question card (equation, "For how many integers k … two different real roots, both greater than 0 and less than 10?", choice row) is up from line 0. Line 1 underlines "two different real roots", then "greater than 0 and less than 10". Line 2 lights each choice as read. Line 3 (name line) nothing new.

**asked**
- line 0: curve k = 11, no label; the two axis crossings pop as green dots, tag "real roots".
- line 1: fence posts rise at x = 0 and x = 10; the band between them tints lightly; small note "0 and 10 themselves don't count".
- line 2: pill "count k, not x".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-zero** (chapter): rows on the left, graph with letters r, s on the right. A checklist on top with three empty slots stays for all of Solution 1: "fence at 0", "two different roots", "fence at 10".
- line 0: slot 1 lights, post at 0 glows.
- line 1: x² − kx + 2k = (x − r)(x − s).
- line 2: (x − r)(x − s) = x² − (r + s)x + rs ; matching terms glow in pairs: r + s = k ; rs = 2k.
- line 3: r > 0, s > 0 → k = r + s > 0. Chip "k > 0" drops into slot 1.
- line 4: small reverse row: k > 0 → rs = 2k > 0 (same sign) → r + s = k > 0 (both positive ✓). Note "when the two roots exist".

**sol1-two**: slot 2 lights.
- line 0: x = (k ± √(k² − 8k)) / 2 (`\dfrac`), the part under the root glows; small b² − 4ac = (−k)² − 4 · 1 · 2k.
- line 1: k² − 8k > 0, tag "two different roots".
- line 2: k(k − 8) > 0 ; "+" above k ; so k − 8 > 0 → k > 8 into slot 2.
- line 3: graph at k = 8 touching the axis at x = 4 (dot, label "4"); row 8² − 8 · 8 = 0; tag "one root".

**sol1-ten**: slot 3 lights.
- line 0: post at 10 glows; a dashed vertical height bar from the axis to the curve, label "?".
- line 1: 10² − k · 10 + 2k = 100 − 10k + 2k = 100 − 8k.
- line 2: curve k = 11 (letters only): the part under the axis between r and s shaded, tags "above", "below", "above".
- line 3: post at 10 to the right of s, bar above the axis, "height at 10 > 0".
- line 4: 100 − 8k > 0 → 8k < 100 → k < 12.5 into slot 3.
- line 5: middle dashed line at k/2 halfway between r and s; row k < 12.5 → k/2 < 6.25 < 7, so the middle is left of 10; ghost of a curve with both roots past 10, struck in red. 10 is outside the roots and right of the middle, so it is past both.

**sol1-count**
- line 0: k number line 6 to 14, open circles at 8 and 12.5, the segment between glows; 8 < k < 12.5.
- line 1: 9, 10, 11, 12 pop one by one with a counter → answer chip **4 · B**, light confetti, chime at the END of the line.
- line 2: x² − 9x + 18 = (x − 3)(x − 6), roots 3 and 6 on the axis between the posts.

**sol2-pin** (chapter)
- line 0: the intro animation returns with the ring; "x = 2" dashed vertical.
- line 1: 2² − k · 2 + 2k = 4 − 2k + 2k = 4 (strike BOTH 2k terms); the pin gets its label (2, 4).
- line 2: height at 2 = (2 − r)(2 − s) = 4.
- line 3: number line 0 to 10 (about 90 px per unit) with posts at 0 and 10 and a mark at 2; "product 4 is positive → same side"; two arcs from 2 to the two root dots labelled "distance", "distance". Row: distance × distance = 4. Dots at letters r, s (k = 11 positions), no values.
- line 4: ghost dots at 0.5 and 1.2 left of 2 in red, "each distance < 2".
- line 5: "product < 2 × 2 = 4 ✗"; the ghosts fade, the right side of 2 glows.

**sol2-slide**: same number line, k gauge underneath (8 to 12.5).
- line 0: arcs become p (small) and q (big): r = 2 + p, s = 2 + q ; pq = 4 ; k = r + s = 4 + p + q.
- line 1: p = q = 2 → both dots meet at 4 → k = 4 + 2 + 2 = 8, open circle on the gauge, tag "same root ✗".
- line 2: the bigger dot slides right from 4, the smaller slides left, p = 4/q kept exactly by the formula. Stop at q = 4, p = 1 (roots 3 and 6): row 1 × 4 = 4.
- line 3: (p + q)² = (q − p)² + 4pq = (q − p)² + 16 ; note "4pq = 4 × 4 = 16"; gap arrow and sum arrow both grow.
- line 4: q arc reaches the post at 10: 2 + q < 10 → q < 8.
- line 5: q = 8 → p = 4/8 = 1/2 → k = 4 + 1/2 + 8 = 12.5 (`\dfrac12`); open circle on the gauge.
- line 6: 8 < k < 12.5 ; ticks 9, 10, 11, 12 light. Note "k slides through every value between".
- line 7: two tip cards: "k cancels at one input → pinned point" / "any quadratic → check one rule at a time".

**traps** (chapter): choice row on top from the first frame, B green. Graph on the right follows the card. Order C, E, D, A.
- line 0, C: ✗ 8, 9, 10, 11, 12 → 5 ; graph k = 8 touches at 4: "4 and 4: same root".
- line 1, E: ✗ 1, 2, …, 12 → 12 ; tag "skipped: two different roots".
- line 2: 1–7 struck: k² − 8k < 0; graph k = 5 floating above the axis. (8 is struck too: only touches.)
- line 3, D: ✗ 8, 9, …, 13 → 6 ; graph k = 13: height at 10 = 100 − 104 = −4, bigger root ≈ 10.53 past the post in red.
- line 4, A: ✗ 9, 10, 11 → 3.
- line 5: graph k = 12: height at 10 = 100 − 96 = 4 > 0, bigger root ≈ 9.46 inside the post, ✓; "9.46 < 9.5" readable.

**variant-q** (chapter): new card. Line 0: x² − kx + 3k = 0. Line 1: "two different real roots, both greater than 0 and less than 12", "How many integers k?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**: the same three-slot checklist; graph window x ∈ [−1, 14], posts at 0 and 12.
- line 0: r + s = k > 0 (small: rs = 3k > 0).
- line 1: k² − 12k = k(k − 12) > 0 → k > 12.
- line 2: 12² − 12k + 3k = 144 − 9k > 0 → k < 16.
- line 3: k/2 < 8 < 12, middle marked left of the post.
- line 4: k = 16: x² − 16x + 48 = (x − 4)(x − 12), a red dot ON the post at 12, tag "not less than 12".
- line 5: number line, open circles at 12 and 16; 13, 14, 15 pop → **3** chip, chime at END of line.

**recap** (chapter): line 0: the curve between two posts, three checks tick as named: "two different roots: k² − 8k > 0", "middle k/2 between the fences", "height above 0 at both fences" (heights 2k and 100 − 8k); small note "for a curve that opens up". Line 1: k number line with 8 ✗, 12 ✓, 13 ✗. Line 2: `SignOff`.
Check that this chapter is ≥ 10 s after TTS (raise the hold if not).

## TTS notes
Words at risk: "k x", "p", "q", "r and s". If one mishears, reword around it ("k times x") without changing the maths. If a line changes, change its key in `captions` too.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think it's 5?" at 96 px, "5?" in red. Figure: the k = 11 curve, big and thick, dipping between two gold posts labelled 0 and 10, two green root dots on the axis with no values. No k values, no pin, no choices, no 4.
