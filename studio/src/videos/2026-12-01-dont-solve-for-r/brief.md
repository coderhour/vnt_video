# Builder brief: 2026-12-01-dont-solve-for-r
Question amc_practice_amc10_geometry_template:c2-061. Answer 1/20 (choice C). Variant answer 1/42. 60 lines.
Hook pattern: trap-first (assigned; trap = 1/12, the midpoint trap). Sign-off: `<SignOff text="You have got this!" />` on recap line 1.
Title: "Don't Solve for r! Triangle Area Trick | AMC 10 Geometry" (56 chars). Thumb hook: "Think It's 1/12?" (1/12 in red).
Pairs considered: (1) "One Quarter Given: Find Triangle DPE" / "Think It's 1/12?"; (2) "Think It's 1/12? Same-Ratio Cevians" / "Not Midpoints!";
(3) WINNER "Don't Solve for r! Triangle Area Trick" / "Think It's 1/12?"; (4) "BD/DC = CE/EA: The Tiny Triangle" / "How Small?";
(5) "Two Cevians, One Ratio, a Quarter" / "Find the Sliver". (3) beat (1): it names the key idea (the r + 1/r shortcut) as a
promise, carries "triangle area" search words, and leaves the trap number for the thumb with no shared word.
Choices on screen (KaTeX, \dfrac, >= 48 px): A 1/30, B 1/24, C 1/20, D 1/12, E 1/5.

## Figure (left half, screen px, y down; verify.py prints and checks these; true r = (3+sqrt5)/2 = 2.618)
A (420,140)  B (180,760)  C (960,760)  D (744.4,760)  E (569.3,311.4)  P (532.1,354.2)
Angles of ABC 62.2 / 68.8 / 48.9 (no right angle), angle APB 111.4 (no fake perpendicular), D far from the midpoint of BC.
Areas with ABC = 1: ABP 0.25, BPD 0.474, APE 0.026, DPE 0.05, CDE 0.2 (exact geometry, not a sketch).
NOTE: P and E are only 57 px apart. Labels: A above (420,95), B lower-left, C lower-right, D below (744,810),
E to the RIGHT of E (~(610,300)), P to the LEFT of P (~(480,360)). DPE is a long thin sliver from D up to P/E: give it a
strong fill (secondary #7b61ff at ~0.45) and a 3 px outline so it reads; optional 2x zoom inset around P-E is fine
(must be a real scaled copy). Equation panel on the right, x 1010-1880; stage above y 860.
Colours: ABP primary #0cc281 tint; CDPE (quadrilateral C-D-P-E) amber tint; DPE secondary #7b61ff; CDE light blue/grey;
BPD grey; traps #ef4343; answer success #21c45d.
Never show 1/20 before sol1-solve line 7. Never show a decimal value of r on screen (use (3+sqrt5)/2).

## Scenes
- intro (1 line, <= 8 s): full figure from frame 0 (ABC, AD, BE, P, DPE shaded purple, ABP tinted green with chip "1/4").
  Red card "1/12?" with a strike on "It's wrong." Small ghost tick marks suggesting "midpoints?" on BC and CA, crossed out red.
- question (6 lines): question card on the right by ~8 s (prompt + choices row). L0 highlight D on BC and E on CA;
  L1 show "BD/DC = CE/EA" with BD+CE in one colour and DC+EA in another; L2 draw AD then BE, pop P; L3 ABP tint + "1/4 of ABC";
  L4 DPE pulses; L5 name line (no visual change needed).
- asked (2 lines): L0 pills "[ABC] = 1" and "[ABP] = 1/4"; L1 pill "same ratio r on both sides" and "Find [DPE]" with DPE glowing.
- try1 (pause): Countdown seconds=5, figure + question still visible.
- sol1-ratio (chapter "Solution 1: Find r"): L0 label BD "r" and DC "1" (brace under BC), same for CE "r" and EA "1" along CA;
  L1 row "BD = r/(r+1) · BC"; L2 shade triangle ABD, dashed height from A to line BC; L3 row "[ABD] = r/(r+1)";
  L4 shade triangle BCE (other tint), dashed height from B to line CA (foot lands on CA between C and A: check), row "[BCE] = r/(r+1)".
- sol1-trick: L0 both shaded, overlap BPD flashes and fades out of both; row "[ABD] − [BPD] = [BCE] − [BPD]";
  L1 what stays: ABP (green) and quadrilateral C-D-P-E (amber); row "[ABP] = [CDPE]"; L2 amber gets chip "1/4" (sparkle beat);
  L3 split CDPE along DE into DPE (purple) + CDE (blue); row "[DPE] = 1/4 − [CDE]".
- sol1-corner: L0 isolate corner triangle CDE (dim rest); L1 labels on CD "1/(r+1) of CB" and on CE "r/(r+1) of CA";
  L2 animate: whole triangle scales along CB to 1/(r+1) (area x 1/(r+1)) then along CA to r/(r+1) (area x r/(r+1));
  L3 row "[CDE] = r/(r+1)^2" (\dfrac{r}{(r+1)^2}).
- sol1-mass: L0 title chip "Mass points"; L1 seesaw icon (a beam with a heavier ball closer to the pivot);
  L2 weight bubbles B "1", C "r" (C ball bigger), on BC with D as the pivot; L3 bubble A "r²" (A ball biggest), E as pivot on CA.
  Keep bubbles beside the vertices, not over labels.
- sol1-abp: L0 bubble D "1 + r", seesaw on AD with pivot P; L1 row "AP/AD = (r+1)/(r²+r+1)" (with "AP : PD = (r+1) : r²" above it);
  L2 row "[ABP] = (r+1)/(r²+r+1) · r/(r+1)"; L3 cancel the two (r+1) with \cancel on BOTH, result "[ABP] = r/(r²+r+1)".
- sol1-solve (8 lines, rows on the right; clear the panel at L2 and L5 to keep rows <= 5): L0 "r/(r²+r+1) = 1/4" then "r² + r + 1 = 4r";
  L1 "r² − 3r + 1 = 0"; L2 "r = (3+√5)/2"; L3 "r + 1 = (5+√5)/2"; L4 "(r+1)² = (15+5√5)/2";
  L5 "[CDE] = ((3+√5)/2) / ((15+5√5)/2) = (3+√5)/(15+5√5)" (show the /2 cancelling); L6 underline: "15+5√5 = 5(3+√5)" → "[CDE] = 1/5";
  L7 "[DPE] = 1/4 − 1/5 = 1/20", Answer badge "C  1/20" with chime at END of line, choice C turns green, DPE purple pulses.
- sol2 (chapter "Solution 2: Don't solve it"): L0 row "r² − 3r + 1 = 0"; L1 each term divided by r (morph): "r − 3 + 1/r = 0";
  L2 "r + 1/r = 3" boxed; a "√5" chip crossed out; L3 "1/[CDE] = (r+1)²/r"; L4 "(r² + 2r + 1)/r = r + 2 + 1/r";
  L5 "= 3 + 2 = 5" (the boxed 3 travels in) → "[CDE] = 1/5"; L6 tip card "Only need r + 1/r? Don't solve for r."
- traps (chapter "Common traps"): L0 red trap card "D  1/12: midpoints"; L1 redraw figure with D, E at midpoints (B-C midpoint (570,760),
  C-A midpoint (690,450)), ABP chip "1/3" (NOT 1/4), red; L2 card sum "1/3 − 1/4 = 1/12"; L3 card "E  1/5 = [CDE]" with CDE
  highlighted vs DPE; L4 cards "A 1/30", "B 1/24"; L5 sums "1/4 − 1/30 = 13/60", "1/4 − 1/24 = 5/24", each ≠ "[CDE] = 1/5".
  Return to the true figure after the trap scene.
- variant (chapter "Your turn"): L0 card "Same setup, [ABP] = 1/6"; L1 "[DPE] = ?". Same figure shape is fine (label it "not to scale"
  or keep ABP's chip only, no new coordinates needed).
- try2 (pause): Countdown seconds=5.
- variant-answer: L0 "[CDPE] = 1/6", "r² + r + 1 = 6r"; L1 "r + 1 + 1/r = 6" → "r + 1/r = 5" → "r + 2 + 1/r = 7";
  L2 "[CDE] = 1/7", "[DPE] = 1/6 − 1/7 = 1/42" (success green, chime at line end).
- recap (chapter "Recap"): L0 key card "Messy r? Use r + 1/r whole." with the figure small; L1 `<SignOff start={at(scene, 1, 0.1)} text="You have got this!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "Think It's 1/12?" with "1/12" in #ef4343. Figure big on the right: the triangle with AD, BE,
P, ABP tinted green with chip "1/4", sliver DPE purple with a "?" next to it. No 1/20, no choices row.
