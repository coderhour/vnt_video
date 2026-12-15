# Builder brief: 2026-12-15-swap-pairs-functions

Question `amc_practice_amc10_counting_template:c3-002` (AMC 10, level 5). Answer **975 (choice E)**.
Choices on screen: A 15, B 495, C 735, D 960, E 975. Variant ({1..5}) answer **140**.
`verify.py` asserts every number below (brute force over all 6^6 functions). 58 narration lines.
APP-FIRST: `"mp4": "pending"`, do NOT render video.mp4.

Hook pattern: trap-first (assigned): "The tempting answer is fifteen" = what you get by crossing out one f
(f(f(x)) = x for all x, only the 15 all-paired functions).
Sign-off: "You have got this!" (`<SignOff text="You have got this!" />` on recap line 3).

Related video: `2026-12-01-arrows-to-homes` (f(f(x)) = f(x), "homes") uses the same arrows picture. Not a duplicate
(there outputs are fixed points; here they are swap pairs with f(x) ≠ x), but reuse its arrow/dot helpers from
`studio/src/videos/2026-12-01-arrows-to-homes/Composition.tsx` if handy. Use a different colour story (see below).

## Title / thumb (one unit)
- Title: `Don't Cross Out That f! | AMC 10 Counting Functions` (51 chars)
- **Thumb hook: "Think It's 15?"** ("15" in red #ef4343). Chip "AMC 10 Practice".
  Figure: the 6-dot ring with the EXAMPLE function's arrows (below), big, plus `f(f(f(x))) = f(x)` in KaTeX above or
  beside it (≥ 72 px). No 975, no choice row, no captions.
- Pairs considered:
  (1) "Don't Cross Out That f! | AMC 10 Counting Functions" / "Think It's 15?" (chosen);
  (2) "f(f(f(x))) = f(x): How Many Functions? | AMC 10 Counting" / "Not Just 15!";
  (3) "Three Steps = One Step? | AMC 10 Counting Functions" / "Think It's 15?";
  (4) "Swap Pairs and Loners: 6 Numbers | AMC 10 Counting" / "f(f(f(x))) = f(x)";
  (5) "Cancel One f? Wrong Move! | AMC 10 Counting Functions" / "Think It's 15?".
  (1) beat (5): "cross out" is the exact trap the hook names, reads as a warning in ~25 chars, and the thumb's
  "15?" gives the number the title withholds. Query test: "AMC 10 counting functions", "f(f(f(x))) = f(x) how many
  functions": title has "AMC 10 Counting Functions", description line 1 has the equation.

## Figure: the 6-dot ring (used almost everywhere)
Six dots labelled 1..6 (labels inside dots, ≥ 48 px), on a circle centre (520, 440), radius 250, clockwise from top:
1 (520,190), 2 (737,315), 3 (737,565), 4 (520,690), 5 (303,565), 6 (303,315). Dot radius ~44. Right panel x ≥ 900
for KaTeX rows. Stage stays above y ≈ 860.

Arrows: straight arrow x→f(x), arrowhead stopping at the target dot's edge. A **swap pair** = two arrows curved
apart (like ⇄) between the two dots, drawn in purple #7b61ff. Loner arrows grey #333 (or slate). Never draw a self-loop
except the crossed-out one in `asked` line 3.

**EXAMPLE function** (valid, 4 targets): 1↔4, 2↔5 (swap pairs), 3→1, 6→5. Note 1–4 and 2–5 are diameters of the ring
(they cross at the centre); curve each pair's two arrows so the four curves don't meet at one point confusingly — bow
them clearly (or move pair 2–5 bows outward). Loners 3, 6.
**TRAP example** (traps scene): 1↔2 swap, 3,4,5,6 → 1 (all four loners to 1).

Colour story: targets get a green #0cc281 ring once named (sol1-arrows line 2); partners = purple pairs; loners = grey
fill; red #ef4343 only for traps / broken rules.

## Scenes

### intro (chapter "The question", ≤ 8 s) — figure from frame 0
Frame 0: the ring with the EXAMPLE arrows + `f(f(f(x))) = f(x)` and `f(x) \ne x` at the right.
- L1 "tempting answer is fifteen": a big red "15?" chip pops; on "It's wrong" a red X / strike over it.
- L2 "Cross out one f": in `f(f(f(x))) = f(x)` the outer f gets a red hand-drawn strike, then shakes; small red
  "→ f(f(x)) = x ?" beneath. (Don't resolve it here.)

### question (full card by ~8 s)
Prompt card in KaTeX: "How many functions f from {1,2,3,4,5,6} to {1,2,3,4,5,6} satisfy f(f(f(x))) = f(x) and
f(x) ≠ x for every x?" Highlight "Rule one" / "Rule two" rows on L3/L4. Choice row A–E (15, 495, 735, 960, 975)
appears with L5–L7, each chip lighting as read. L8 = name line, keep the card up. Do NOT highlight E.

### asked
- L1: ring, the six EXAMPLE arrows draw in one by one (1→4, 2→5, 3→1, 4→1, 5→2, 6→5).
- L2 "three steps…one step": start at dot 3. One step: 3→1 (mark "1 step" landing on 1). Three steps: walk a
  token 3→1→4→1, step counter 1,2,3; lands on 1 = same → green check. Row `f(f(f(x))) = f(x)`.
- L3: a self-loop drawn on dot 6 in red, then crossed out; row `f(x) \ne x`.

### try1: pause card, Countdown seconds={5}, question card + ring visible.

### sol1-arrows (chapter "Solution 1: Partners and loners")
- L1: ring with EXAMPLE arrows.
- L2 "target": dots 1, 4, 2, 5 get green rings one by one as each is shown having an incoming arrow; 3 and 6 stay plain.
  Label "target" tag.

### sol1-key (right panel KaTeX rows, one per line)
- L1: highlight arrow 3→1; label x = 3, y = 1. Row `f(x) = y`.
- L2: row `f(f(y)) = f(f(f(x))) = f(x) = y`; underbrace "rule one" under the middle equals. Animate token 1→4→1.
- L3: row "2 steps: y → back to y"; row `f(y) \ne y` (rule two) — so f(y) is a different dot (4).
- L4: arrows 1→4 and 4→1 turn purple as a ⇄ pair, tag "partners". Then 2⇄5 turns purple too.
- L5: row "targets come in pairs: 2, 4 or 6".
- L6: dots 3 and 6 fill grey, tag "loners"; their arrows (3→1, 6→5) pulse; a ghost arrow from 3 toward 6 (a loner) is
  drawn red and crossed out (no arrow lands on a loner).
- L7: check from a loner: token 3→1 (reaches a partner), then 1→4→1 (swap back) → green check. Row
  "1 step → partner, 2 more steps → swap back".

### sol1-list — three case columns built as counted (x ≈ 900–1880, or replace the ring with three mini rings)
Never show 975 before L12. Never show a case total before its line.
- L1: three column headers "2 targets", "4 targets", "6 targets".
- L2: col 1: `\binom{6}{2} = \dfrac{6\cdot5}{2} = 15`, mini ring with one purple pair (e.g. 1⇄2), "swap: 1 way".
- L3: four grey loners each with 2 arrow options (ghost arrows to 1 and 2); `2^4 = 16`.
- L4: `15 \times 16 = 240` (col 1 total).
- L5: col 2: `\binom{6}{4} = 15` ("= pick the 2 loners").
- L6: three mini pictures of pairing targets {1,2,3,4}: {1⇄2, 3⇄4}, {1⇄3, 2⇄4}, {1⇄4, 2⇄3}; "smallest picks partner: 3".
- L7: `4 \times 4 = 16`.
- L8: `15 \times 3 \times 16 = 720`.
- L9: col 3: all six purple; 1 picks a partner (5 ghost choices), then the smallest left picks (3), then 1.
- L10: `5 \times 3 \times 1 = 15`.
- L11: sum row `240 + 720 + 15`.
- L12: `= 975`, Answer badge "E: 975", chime at end of line.

### sol2-handshakes (chapter "Solution 2: Count the handshakes")
Ring with plain undirected chords as "handshakes" (purple lines, no arrowheads). Table rows build per line:
| handshakes | ways | loners | total |
- L1: the ring, one chord pops as a handshake.
- L2: row `1 | 15 | 2^4 = 16 | 240`.
- L3: first handshake chord (e.g. 1–2) "15 choices", second among the other four (e.g. 3–4) "6 choices": `15 \times 6 = 90`.
- L4: show the same two handshakes in both orders (1–2 then 3–4; 3–4 then 1–2) → `90 \div 2 = 45`.
- L5: `45 = 15 \times 3` (link back to col 2's ×3 in purple), row `2 | 45 | 4^2 = 16 | 720`.
- L6: row `3 | 15 | 1 | 15`; total `975` again (allowed now).
- L7: summary chip "double-check the pairing step".

### traps (chapter "Common traps") — one red trap card per wrong choice, with its sum
- L1–L3: card A 15: `f(f(\cancel{f}(x))) = f(x)` → `f(f(x)) = x` → "everyone in pairs" → "only the 6-target case: 15".
  (Make the cancel strike the one removed f only.)
- L4: TRAP example on the ring: 1⇄2, arrows 3,4,5,6 → 1.
- L5: token from 3: 3→1→2: row `f(f(3)) = 2 \ne 3` (red); third step 2→1: `f(f(f(3))) = 1 = f(3)` (green check).
- L6: card B 495: `240 + 15 \cdot \mathbf{1} \cdot 16 + 15 = 240 + 240 + 15 = 495` (the 1 in red, "should be 3").
- L7: card C 735: `720 + 15 = 735` (missing 240, shown as a faded red ghost).
- L8: card D 960: `240 + 720 = 960` (missing 15 ghost).

### variant (chapter "Your turn: a variant") + try2 (Countdown 5)
Card: same two rules, f from {1,2,3,4,5} to itself. 5-dot ring (pentagon), no arrows. Do not show 140, 80 or 60
before variant-ans.

### variant-ans
- L1: "5 is odd → always a loner"; `\binom{5}{2} \cdot 1 \cdot 2^3 = 10 \times 8 = 80`.
- L2: `\binom{5}{4} \cdot 3 \cdot 4 = 5 \times 3 \times 4 = 60`.
- L3: `80 + 60 = 140`, success badge, chime at line end.

### recap (chapter "Recap")
- L1: ring with EXAMPLE arrows, purple pairs glow: "3 steps = 1 step → every target swaps with a partner".
- L2: "pair the targets, then loners point at any target".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Global rules
- Never show or highlight 975 / choice E as correct before sol1-list L12.
- Never show the variant numbers (80, 60, 140) before variant-ans.
- Every number spoken is on screen at that moment (15, 16, 240, 3, 720, 5·3·1, 90, 45…).
- No self-loops anywhere except the crossed-out one (asked L3).
