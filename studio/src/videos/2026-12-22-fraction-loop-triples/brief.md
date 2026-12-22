# Builder brief: 2026-12-22-fraction-loop-triples

Question `amc_practice_amc10_mixed_template:c2-015` (AMC 10, level 4). Answer **B, 2**: the triples (0,0,0) and (1,1,1).
`verify.py` checks everything (exact real roots of g(g(g(x))) = x, a numeric scan, every identity in the script, the traps, the variant).
Hook pattern: **surprise** (2y²/(1+y²) ≤ y for y ≥ 0). Sign-off: "Keep that pencil moving!" (`SignOff text="Keep that pencil moving!"`).
60 lines. No figure in the bank; this is an algebra video, so the "figure" is the **loop diagram** below.

## Packaging
Title: `3 Equations in a Loop: How Many Triples? | AMC 10 Algebra` (57 chars).
Pairs considered:
1. "3 Equations in a Loop: How Many Triples?" + thumb "Just (1,1,1)?"  <- chosen
2. "x, y, z Feed Each Other: How Many Triples?" + "Only One Answer?"
3. "Is (1,1,1) the Only Answer?" + "Count Them All"
4. "This Fraction Never Grows: Count the Triples" + "Bigger Than y?"
5. "Not ±1! A Loop of 3 Equations" + "How Many?"
#1 beats #2: a concrete number plus the search word "triples", and its thumb names the real trap (choice A) without repeating title words.

**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook "Just (1,1,1)?" in red #ef4343 at 96 px. Figure = the loop diagram, big:
three circles labelled x, y, z (Nunito ≥ 72 px) at triangle corners, curved arrows y→x, z→y, x→z, and in the middle a
rounded "machine" box showing the KaTeX `\dfrac{2t^2}{1+t^2}`. No answer, no "2", no (0,0,0).

## Shared visual: the loop diagram (`LoopDiagram`)
Stage-left (or centre, scene-dependent), about 700 × 600 px: nodes as 120 px circles. Suggested centres in a 700×600 box:
x at (350, 90) top, y at (110, 500) bottom-left, z at (590, 500) bottom-right. Arrows (each passes through the machine):
y → x, z → y, x → z (read "y feeds x" etc.). Machine box in the centre (350, 360) with `\dfrac{2t^2}{1+t^2}`.
Arrow direction matters: x = g(y), so the arrow goes FROM y TO x. Check all three arrowheads point the right way.
Colours: primary #0cc281 nodes, secondary #7b61ff machine box.

## Global rules
- Never show "2" as the answer count, the triple (0,0,0), or a "B" highlight before sol1-solve line 6 ("So x is zero or one…"). The count "2" appears first at sol1-solve last line.
- Never show x = y = z before sol1-chase line 6 ("…So all three are equal!").
- In the variant, never show 3 (count) or (2,2,2) before variant-sol last line.
- The inequality hook (intro) shows y ≥ 0 every time it shows 2y²/(1+y²) ≤ y (false for negative y).
- All equations in KaTeX with `\dfrac`, ≥ 48 px. Captions come from `captions` in narration.json.

## Scenes
**intro** (≤ 8 s, chapter "The question")
- L0: big centred `\dfrac{2y^2}{1+y^2} \le y` with a small pill "for y ≥ 0" beside it. A Mark highlight sweeps "≤ y".
- L1: the three equations slide in underneath as a stack (they are the full question set; fine to show now); loop diagram fades in small at right.

**question**
- L0 "Hi, I'm Vantee.": question card stays.
- L1: card header "AMC 10-style" + "How many ordered triples (x, y, z) of real numbers satisfy:" (must be fully on screen by ~8 s).
- L2–L4: highlight each equation row as it is read: `x=\dfrac{2y^2}{1+y^2}`, `y=\dfrac{2z^2}{1+z^2}`, `z=\dfrac{2x^2}{1+x^2}`.
- L5: Choices row (A 1, B 2, C 3, D 4, E 8), each chip lights as read.

**asked**
- L0: loop diagram centre stage; machine box with `\dfrac{2t^2}{1+t^2}` pulses; "put in t" arrow in, output arrow out.
- L1: animate the three arrows in turn: y→x, z→y, x→z (a dot travelling along each arrow). Label "loop!".

**try1** pause: Countdown seconds=5, question + choices visible.

**sol1-signs** (chapter "Solution 1: chase the order")
- L0: a "?" next to "negative?" over x, y, z.
- L1: on one equation, colour the top `2y^2` ("2 × square ≥ 0") green and the bottom `1+y^2` ("> 0") blue.
- L2: result row `x, y, z \ge 0`; keep it pinned top-right as a sticky note for the rest of the video.

**sol1-grow**
- L0: `\dfrac{2t^2}{1+t^2} = 2 - \dfrac{2}{1+t^2}`.
- L1: working row: `2-\dfrac{2}{1+t^2}=\dfrac{2+2t^2-2}{1+t^2}=\dfrac{2t^2}{1+t^2}` with `+2` and `−2` struck out together (both cancelled).
- L2: a small table or slider t = 0, 1, 2, 3 under it, showing `1+t^2` = 1, 2, 5, 10 and `\dfrac{2}{1+t^2}` = 2, 1, 0.4, 0.2 shrinking (arrows "grows" / "shrinks"). Do NOT show machine outputs that equal a choice in a way that suggests the answer; outputs 0, 1, 1.6, 1.8 are fine to show as "goes up" if wanted.
- L3: rule card (green border): "For inputs ≥ 0: bigger input → bigger output". Optional tiny graph of y = 2t²/(1+t²) for t from 0 to 4 rising toward 2 (no dots at (0,0) or (1,1) labelled).

**sol1-chase** (the aha; one strong motion beat on L5)
- L0: row 1 `x \ge y` (assumption, tagged "suppose").
- L1: loop diagram small at left: highlight x and y nodes entering the machine; outputs labelled "x → z", "y → x".
- L2: row 2 `z \ge x` (arrow from row 1 labelled "machine").
- L3: row 3 `y \ge z` (from feeding z and x).
- L4: chain `x \ge y \ge z \ge x` built left to right, the last "x" in the same colour as the first; a curved arrow back to start.
- L5: chain collapses into `x = y = z` (strong beat: pop + chime at end of line).
- L6: small grey note: `x \le y` → all signs flip → same result.

**sol1-solve**
- L0: `x = \dfrac{2x^2}{1+x^2}`.
- L1: `x + x^3 = 2x^2`.
- L2: `x^3 - 2x^2 + x = 0`.
- L3: `x(x-1)^2 = 0` (show each row stacked; never skip).
- L4: `x = 0` or `x = 1` → triples (0, 0, 0), (1, 1, 1) appear as two cards.
- L5: check `\dfrac{2\cdot 1^2}{1+1^2} = \dfrac{2}{2} = 1` ✓ on the (1,1,1) card.
- L6: Answer reveal: "2 triples" + choice B highlighted green, chime at END of line.

**sol2** (chapter "Solution 2: the shrinking machine")
- L0: the intro inequality returns: `\dfrac{2y^2}{1+y^2} \le y\ (y \ge 0)`.
- L1: `y - x = \dfrac{y + y^3 - 2y^2}{1+y^2}` (with x replaced by the fraction: show `y - \dfrac{2y^2}{1+y^2}` then the combined fraction).
- L2: top rewritten: `y^3 - 2y^2 + y = y(y-1)^2`, so `y - x = \dfrac{y(y-1)^2}{1+y^2}`.
- L3: under each factor: y "≥ 0", (y−1)² "≥ 0", 1+y² "> 0" → "gap ≥ 0".
- L4: `x \le y`; machine box gets a "never grows" badge.
- L5: rows `y \le z`, `z \le x`.
- L6: chain `x \le y \le z \le x` squeezes (animate the three letters pressing together) → `x = y = z`.
- L7: gap = 0 → `y(y-1)^2 = 0` → y = 0 or 1 → "2 triples" (answer already revealed, fine).
- L8: two-row comparison card: "Chase the order: machine only goes up" / "Shrinking machine: output ≤ input".

**traps** (chapter "Common traps"; one red card per wrong choice, each card shows the count)
- L0–L1: card A "1": shows only (1,1,1) with a "stopped too early" tag; then (0,0,0) added with check `\dfrac{0}{1}=0` ✓ → total 2.
- L2: card C "3": `x(x-1)^2` with roots listed 0, 1, 1 → "1 counted twice" crossed out → distinct roots 0, 1.
- L3: card D "4": "needs triples with unequal numbers" → struck with "x = y = z (proved)".
- L4: card E "8": 2 × 2 × 2 grid of ±1 choices (8 small triples).
- L5: plug (−1, −1, −1): `\dfrac{2(-1)^2}{1+(-1)^2} = \dfrac{2}{2} = 1 \ne -1` in red; 7 of the 8 crossed out, only (1,1,1) survives (verify.py checks this).

**variant** (chapter "Your turn: a variant")
- L0–L1: the new system: `x=\dfrac{3y^2}{2+y^2}`, `y=\dfrac{3z^2}{2+z^2}`, `z=\dfrac{3x^2}{2+x^2}`, loop diagram with the new machine `\dfrac{3t^2}{2+t^2}`.
**try2** pause: Countdown seconds=5, variant system visible.
**variant-sol**
- L0: `\dfrac{3t^2}{2+t^2} = 3 - \dfrac{6}{2+t^2}` + "only goes up" tag.
- L1: `t = \tfrac32 \to \dfrac{27}{17}` (use `\dfrac{3}{2}` and `\dfrac{27}{17}`), with `\dfrac{27}{17} > \dfrac{3}{2}` and a red "shrinking trick ✗" badge.
- L2: "chase ✓ → x = y = z".
- L3: `2x + x^3 = 3x^2`.
- L4: `x(x-1)(x-2) = 0`.
- L5: reveal (0,0,0), (1,1,1), (2,2,2) → "3 triples" (chime at end).

**recap** (chapter "Recap", hold 3)
- L0: card 1 "Check signs: x, y, z ≥ 0".
- L1: card 2: loop diagram + "machine only goes up → chase the order".
- L2: card 3 "x = y = z".
- L3: `<SignOff start={at(scene, 3, 0.1)} text="Keep that pencil moving!" />`.
