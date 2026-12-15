# Review: 2026-12-15-pyramid-midpoint-plane (Opus, fresh context)

Math: re-solved blind (D at origin, DX = DY = 3, DQ = 3/4 DV, tetra 27/32, corners 1/16 each → 23 : 9 → **9/23**, choice D).
verify.py passes. Variant (third point 1/4 up VA): Q at the midpoint of VD, 18 − 1 − 1 = 16 → **1** ✓. Sol 2 (8 + 1 = 9) ✓.
All four trap stories true as spoken. No pre-pause leak (no lengths, no Q, no cut section before try1; nothing to measure).
Packaging OK: intro 7.0 s, card + choices at 7.0 s, title 60 chars ends "| AMC 10 Geometry", thumb "5/27? Look Again" shares
no word with the title and reads at phone size, chapters all ≥ 10 s and match timeline (0:00 / 1:04 / 3:23 / 4:33 / 5:03 /
5:25 / 6:02), "(Level 5 of 5)", pinned_comment present, 6:14. Name Jonah and "It's a trap!" are unique in hooks.txt.

Verdict: FIXES 5 MUST + 7 NICE

## MUST

1. **sol2 L4, L6, L7 – "front"/"back" are reversed.** D is the front corner (B is the hidden back corner, dashed), so VABC is
   the BACK half and VACD the FRONT half. Re-voice:
   - L4: "Back half VABC: tip piece VBKT keeps half of two edges. 16 × 1/4 = 4 blocks."
   - L6: "The back piece is 8."
   - L7: "Front half VACD: the plane clips only its tip, VKTQ, with edges 1/2, 1/2 and 1/4."
   (Or name them "the B half" / "the D half" to match the green/purple "D piece"/"B piece" tags from `asked`.)

2. **sol2 L5 – false rule + no "where from".** "two copies of tetrahedron TBMN" is not true: diagonal MT splits pyramid
   BMNTK into TBMN and KBMT, which have equal volume (same apex B, each half of parallelogram MNTK) but are not copies;
   and "2 blocks" is never derived. Replace L5 by two lines:
   - "The rest is pyramid BMNTK. Diagonal MT splits it into two halves of equal volume."
   - "TBMN has base 1/4 of ABC and half the height: 16 × 1/4 × 1/2 = 2."
   On screen: row `16 \times \dfrac{1}{4} \times \dfrac{1}{2} = 2` (keyed to the words) replaces the bare `TBMN = 2`; draw MT
   when "Diagonal MT" is said, tint the two halves in two shades.

3. **Spoken results vanish after < 1 s** (brief: every result on screen ≥ 2 s). These rows end at the next line's start
   while their last value lands at the end of the line:
   - sol1-vol L7 `32 − 23 = 9`: "= 9" on screen only 0.63 s (gone in L8; the L7 end still shows just `32 − 23`). Keep both
     L7 rows to `l(8)` (through L8 "The ratio… is…"; they are already said aloud, so no leak) — set `end={l(8)}` on lines 618–619.
   - sol1-vol L4 `= 27`: 1.2 s → `end={l(4) + 45}` on the three L4 rows (or keep the `= 27` row through L5 at y = 700).
   - variant-answer L1 `3/2 = 1/2 XD`: 0.53 s; L2 `= 18`: 0.9 s; L3 `= 16`: 0.57 s → extend each to the next line + 45
     frames (rows sit at different y, so they don't collide), or keep L2's 18 row through L3.

4. **variant-answer L3 – said ≠ shown.** Voice/caption "Piece D is 18 − 2 = 16", screen `18 − 1 − 1 = 16`. Change the
   screen row to `18 - 2 = 16` keyed to "eighteen / minus / two / sixteen" (the `corner = 1` row above already says 1 each),
   or re-voice as "Piece D is 18 − 1 − 1 = 16." Either way, one form.

5. **sol2 (all lines) – labels B and T collide.** T (mid VC) projects ~68 px from B, so the figure reads "B•T" with T's
   green dot touching the B label (see sol2 L2–L5 stills). Move the B label up-left of B (`dx = −52, dy = −34` from B) and
   the T label right of T (`dx = +56, dy = 0`); check the "16" chip at the top-left of B doesn't then overlap B's label
   (move that chip to the VAD face, e.g. 60 px left).

## NICE

6. **traps L4 – animates through invalid states.** The green "true" line pivots from X through the midpoint up to Q, so for
   most of the slide it does NOT pass through K (frames 9020–9060). Draw the green line as X → K → Q growing from X along
   the fixed direction XK (it lands on VD at the true Q by itself), then pop the green Q; keep the red "Q?" at the midpoint.
   Also add the X label at the right end of the dashed base extension.

7. **sol1-vol L4 – shown ≠ said / kid jump.** `9/2 ÷ 4 = 9/8` is on screen but never said, and why base-ratio × height-ratio
   gives the volume is skipped. Split L4 into: "Both are 1/3 × base × height, so compare bases and heights." /
   "The base is 9/2 ÷ 4 = 9/8 of the square. 32 × 9/8 × 3/4 = 27." Same idea for L6 (where 1/8 comes from): "Its base is
   1/2 ÷ 4 = 1/8 of the square. 32 × 1/8 × 1/2 = 2." (add a row `\dfrac{1}{2} \div 4 = \dfrac{1}{8}` at y = 570, push the
   product row to y = 700).

8. **variant-answer L1→L2 – jump.** "the parallel line … is 3/2, half of XD" → "That puts Q at the midpoint" skips why.
   Add between them: "So QW is half of QD. W is 1/4 up VD, so QD is 1/2 of VD." (rows already exist). Also widen the row
   gap: `QW = ½ QD` and `QD = ½ VD` touch (TH_ROW[0]/[1] ≥ 150 px apart).

9. **variant-answer (flat panel + 3D) – the new point is labelled "K".** K was the midpoint in the main problem; in the
   variant scenes the same letter now sits at 1/4. Label it "P" (and say "new point P" nowhere else needed) or keep the
   "new point" tag from the `variant` scene.

10. **sol1-q L2/L4 – said but not shown.** L2 says "the line from X through K" before K is labelled on the flat face;
    show the K label from L2 start. L4 says "half of AD" but the "2" under DA appears only in L5; show it at L4's "A D".

11. **sol1-extend L1–L2 – crowded labels.** "45°" sits flush against "M" ("45° M"); move the 45° label 40 px down-left of M.
    The AB "2" floats inside the cut triangle between K and B; place it outside the face, just above the dashed AB at
    ~(760, 545) in figure coords.

12. **meta.json description** says "where the plane crosses the back edge" — VD is the FRONT edge (D in front). Change to
    "where the plane crosses edge VD".

## Fixed
1. sol2 front/back: done (L3 "Back half VABC", L7 "Front half VACD", "back piece is eight"); verify.py asserts the 16/4/2/8/1/9/23 chain and the 8/8 and 1/32 splits.
2. sol2 L5: done (two lines: diagonal MT halves with equal volume asserted in verify.py; 16 x 1/4 x 1/2 = 2 row; MT drawn, two tinted halves; "2+2=4", "4+4=8" rows keyed to the new line).
3. result rows < 1 s: done (sol1-vol 27 / 9 rows held to next line + 45 f, variant-answer 18 / 16 rows held).
4. variant L3 said vs shown: done (re-voiced "eighteen minus one minus one", screen 18 - 1 - 1 = 16).
5. sol2 B / T label collision: done (B up-left, T right, left chip moved).
6. traps L4 animation: done (green line X to true Q along XK, X label added).
7. sol1-vol L4 / L6 reasoning: done (new lines "compare bases and heights", "9/2 / 4 = 9/8", "1/2 / 4 = 1/8", rows added).
8. variant L1 to L2 jump: done (new line QW = QD/2, WD = QD/2, WD = VD/4 -> QD = VD/2; four rows, one column).
9. variant label K -> P: done.
10. sol1-q K label from L2 start and "2" under DA at "A D": done.
11. sol1-extend 45 label and AB "2": done (45 below MN near M, "2" above AB).
12. meta description "back edge" -> "edge VD": done; chapter times re-copied (6:58 total, was 6:14).
Also: ratio row moved so it no longer overlaps the 27-2-2 rows; chip moved up.
