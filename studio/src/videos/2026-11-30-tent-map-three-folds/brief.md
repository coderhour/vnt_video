# Build brief: 2026-11-30-tent-map-three-folds

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c1-664` (difficulty 5). Answer **8** (choice D, index 3).
Variant: same f, how many x in [0,1] with f(f(x)) = 1 − x → **4** (x = 1/5, 1/3, 3/5, 1).
`narration.json` (53 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on; the `captions` map gives the on-screen text for lines with f(f(f(x))), fractions, etc.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Stage above y ≈ 860.

Bank prompt (verbatim on the question card, KaTeX): "Let \(f(x) = 1 - |2x - 1|\) for \(0 \le x \le 1\); its graph is shown. How many
numbers \(x\) with \(0 \le x \le 1\) satisfy \(f(f(f(x))) = \dfrac{x}{2}\)?" Choices A–E: 4, 6, 7, 8, 9 (lettered chips are fine:
the figure has no point letters).

Hook pattern: **real-world setup** (taffy stretched to double length and folded in half = the tent map). Sign-off: "Happy solving!".

## The plane (use everywhere, one helper driven by the same f as verify.py)
Maths coordinates, y up. Origin O at px (260, 780). x: 1 unit = 640 px (x = 1 at px 900). y: 1 unit = 560 px (y = 1 at py 220).
So px = 260 + 640x, py = 780 − 560y. Axis ticks + labels (≥ 48 px): x: 0, 1/2, 1 (later 1/8 … 8/8 ticks, labels only where narrated);
y: 0, 1/2, 1. Right panel x 980–1880 for equation rows / pills.
- f (bank figure): polyline (260,780) → (580,220) → (900,780). Dashed guides to (580,220) like the bank SVG.
- f(f(x)): 4 pieces, corners at x = 0, 1/4, 1/2, 3/4, 1 → px 260, 420, 580, 740, 900; heights 0,1,0,1,0.
- f(f(f(x))): 8 pieces, corners at px 260 + 80k (k = 0..8), heights 0 for even k, 1 for odd k (peaks at py 220).
- Line y = x/2: from (260,780) to (900,500). Purple `#7b61ff`. Zigzag: green `#0cc281`.
- Crossings (x → px, py): 0 → (260,780); 4/17 → (410.6,714.1); 4/15 → (430.7,705.3); 8/17 → (561.2,648.2); 8/15 → (601.3,630.7);
  12/17 → (711.8,582.4); 4/5 → (772,556); 16/17 → (862.4,516.5).
  NOTE: crossings 2 and 3 sit on either side of the corner at x = 1/4 (px 420, height 0) only ~20 px apart; use dots r ≤ 7 and
  (in sol1-cross L7 / sol2 L5) a small zoom inset (×3) around px 400–445 so they read as two separate points. Same for
  8/17 & 8/15 around px 580 and 12/17 & 4/5 around px 740.
- Figure check: no two segments look parallel to the line (slopes ±8 vs 1/2); the line never touches a peak (max 1/2 vs 1).

## Global rules
- Before sol1-cross L9 ("Eight solutions!"): no crossing counter past 7, no "8" chip highlight, no list of solutions. The 8 pieces
  ARE shown in sol1-build L7–L8 (that's fine: pieces ≠ solutions), but crossing dots appear only from sol1-cross L2 on, one piece at a time.
- Pre-pause scenes (intro, question, asked, try1): only the bank tent f (+ the line y = x/2 dashed in `asked`), the prompt card and
  choice chips. No zigzag of f(f(f(x))), no crossings.
- Variant: never show 4 solutions / dots on the 4th piece / the list before variant-answer L3–L6. variant + try2 show only the tent,
  the prompt "f(f(x)) = 1 − x" and the falling line (dashed) — NOT the 4-piece zigzag.

## Scenes
**intro** (chapter "The question"): bank tent f on the plane from frame 0. L1: a horizontal taffy strip (rounded pink-ish bar, along
the x-axis 0→1/2) stretches to double length then its right half folds back down — morph the bar into the tent's two sides
(left side rises to the peak, right side folds down). L2: tent graph highlighted (green), "×3" badge pops near (980, 300).
**question**: L1 name line. L2–L5: prompt card on the right panel (KaTeX), choices row of 5 chips (A 4, B 6, C 7, D 8, E 9) at bottom
of the panel (above y 860). L3: trace a dot along the tent up from (0,0) to (1/2,1) and down to (1,0). L4: highlight
f(f(f(x))) = x/2 in the card.
**asked**: L1: a machine strip "x → f → f → f → output" (three green f boxes, row at y ≈ 300 on the panel). L2: dashed purple line
y = x/2 drawn on the plane; label "y = x/2" near (900,470); goal pill "count crossings".
**try1** (pause): Countdown seconds={5}, prompt card + chips visible.
**sol1-build** (chapter "Solution 1: grow the zigzag"):
L2: tent with labels "2x" on left side (near px 360, 480) and "2 − 2x" on right side (near px 800, 480).
L3: show on the x-axis the left half [0,1/2] highlighted; a small side gauge (vertical bar 0→1 at px 960) whose marker climbs
0→1 as an x-marker slides 0→1/2 (this is f(x) sweeping). L4: draw f(f(x)) over [0,1/2] as a full tent (corners px 260→420→580).
L5: x-marker slides 1/2→1, gauge goes 1→0; draw the second tent (580→740→900). L6: pill "each f doubles the pieces" with reason
"every piece runs 0 → 1". L7: row "f: 2 → f∘f: 4 → f∘f∘f: 8" (morph 4-piece zigzag into the 8-piece zigzag; each step steps,
no smooth tween through non-zigzag shapes). L8: tick marks at every 1/8 on the x-axis, bracket "1/8" over one piece, peaks at 1.
**sol1-cross**: L1: draw solid purple line y = x/2, label its end value "1/2" at (900,500). L2: highlight piece 3 [2/8,3/8]
(px 420–500): end dot at (420,780) zigzag at 0 marked "below" (red-ish arrow showing line above it). L3: other end (500,220) at 1,
"above"; crossing dot pops at (430.7,705.3). L4: two straight lines X-mark "meet at most once". L5: zoom on piece 1 (px 260–340):
dot at origin, label "x = 0 ✓". L6: show piece 1 rising to 1 at px 340 while the line is only 1/16 there — gap shaded. L7: crossing
dots pop one piece at a time on pieces 2–8 (counter 1…7 for "the other seven"; plus the origin dot already there), corners circled
showing heights 0/1 vs the line; zoom insets for the close pairs. L8: row "1 + 7 =". L9: "8" reveal, chip D turns success green,
chime at END of line.
**sol2** (chapter "Solution 2: solve each piece"): right panel equation rows (one per line, ≥ 48 px, \dfrac):
L2: "piece 1: 8x = x/2 → x = 0". L3: "piece 2: 2 − 8x = x/2 → x = 4/17" (show in-between row "2 = 17x/2"). L4: number line
"1/8 < 4/17 < 2/8" (0.125 < 0.235 < 0.25 on a small strip, decimals on screen only, not spoken). L5: two columns: up pieces
"0, 4/15, 8/15, 12/15" and down pieces "4/17, 8/17, 12/17, 16/17", with dots on the graph in matching colors. L6: "8 different
numbers ✓". L7: pill "exact values / double-check".
**traps** (chapter "Common traps"): one red trap card per pair of lines, the chip value big:
- A 4 (L1–L2): mini 4-piece zigzag with line, "f∘f: 4 pieces" — then "×2 → 8" fix.
- B 6 (L3–L4): card "2 + 2 + 2 = 6" crossed out vs "2 × 2 × 2 = 8".
- C 7 (L5–L6): the 8-crossing graph with the origin dot greyed, then restored; show "0 ≤ x" from the prompt highlighted and
  "f(f(f(0))) = 0 = 0/2".
- E 9 (L7–L8): origin dot with two tally marks, one struck: "x = 0 counts once" → "1 + 7 = 8".
**variant** (chapter "Your turn: a falling line"): tent f, prompt "How many x in [0,1] with f(f(x)) = 1 − x?", dashed falling line
(260,220) → (900,780). **try2** pause Countdown seconds={5}.
**variant-answer** (chapter "Falling line: the answer"): L1: draw 4-piece zigzag f(f(x)) (corners px 260,420,580,740,900; heights
0,1,0,1,0) and solid line 1 − x. L2: ends of pieces 1–3 marked above/below; crossing dots at (388,332), (473.3,406.7),
(644,556). L3: piece 4: end at x = 3/4 (740,220) zigzag 1 vs line 1/4; end at x = 1 (900,780) both 0 → dot there, label "edge".
L4: list "1/5, 1/3, 3/5, 1" on the panel. L5: "3 + 1 =". L6: "4" reveal, chime at end.
**recap** (chapter "Recap"): L1: 8-piece zigzag with one piece's two end dots highlighted. L2: rule card "one end above, one end
below → exactly one crossing (straight piece)". L3: "check the edges" with the origin dot; SignOff start={at(recap, 2, 0.1)}
text="Happy solving!".

## Trap-card sums (all verified in verify.py)
4 = pieces of f(f(x)); 6 = 2 × 3 (wrong: adding 2 per f); 7 = 8 − 1 (dropping x = 0); 9 = 8 + 1 (x = 0 twice). Correct 8 = 1 + 7.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Fold It 3 Times"** (shares no key word with the title). Figure: the big bank tent f
(green) with the purple line y = x/2 and a "×3" fold badge with a curved fold arrow over the peak. Do NOT draw the 8-piece zigzag
or crossing dots (they'd show the answer by counting). No captions, no choices.
