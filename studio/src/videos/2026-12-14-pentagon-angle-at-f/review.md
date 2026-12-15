# Review: 2026-12-14-pentagon-angle-at-f (Opus, independent)

Verdict: **FIXES 2 MUST + 7 NICE**. No math error.

Checked: re-solved blind (corner 108, FBC 48, BF = BC so BFC = BCF = 66, AFE = 66 by the mirror, 360 − 192 = 168, ÷ 2 = 84;
sol2 42 + 54 = 96, 180 − 96 = 84). verify.py passes (ALL OK 84; variant 150). Every trap story holds as spoken (72: F is higher
than O, 0.866 vs 0.688 above AB; 96: FD 0.673 < FC 0.813, so the angle at D, opposite FC, is the larger). Off-scale: drawn CFD
measures 78 (a trap value), no labelled lengths. No leaks: 84 first at sol1-turn L6, the L5 box is empty, 150 first at
variant-answer L5, the pre-pause scenes show only "?". Late-looking values (108 in sol1-corner L3, 30 in variant-answer L1) are
on the line's last word and appear on it (checked frame 2250). Packaging: title 55 chars, chapters ≥ 10 s and match timeline,
duration 5:06, pinned_comment present, meta.json valid, Quill unique in hooks.txt, pause cards show the figure.

## Fixes

1. **MUST — sol1-turn L2–L4 (and the F at L3+ wedges): F label buried.** At L2 the green AFE arc and its "66°" run through the
   "F" glyph; at L3–L4 the left "66°" touches it ("66°F"). Fix: in sol1-turn, draw the F label last, at (468, 508), with a
   white halo (`paintOrder: 'stroke'`, stroke `#f6f7fb`, strokeWidth 10); push the wedge value labels out to radius ≥ 125 from F:
   AFE "66°" to about (395, 590), BFC "66°" to about (645, 590), "60°" to (520, 655) so it clears the BF/FA tick marks.
   Keep all labels 48 px.
2. **MUST — intro is 8.93 s (scene 268 frames, line 7.8 s + gap/hold); rule ≤ 8 s.** Fix: re-voice the line as
   "Quill calls angle C F D a square corner. Bigger or smaller?" (11 words, ~6.5 s) and keep the "Guess first!" pill as a
   silent pop on "smaller" + 15 frames. Re-check the question card + choices are still fully up by ~8 s.
3. NICE — Thumb hook "Square Corner?" is nearly the same as 2026-11-29-clock-right-angles' thumb "Square Corners?". Change the
   ThumbFrame hook to "Quill's Right Angle?" (shares no word with the title; keep the dashed 90° marker).
4. NICE — question L3, end: the 96° chip gets a **green** ring as the last value spoken. Green = correct in this video. Make the
   "being said" ring violet `#7b61ff` (or neutral grey) for every chip.
5. NICE — traps L6–L7: the red "96°" label sits between F and C and collides with the red "42°" at C. Move "96°" to the left of
   FD at about (450, 450) (DFE side, empty in traps). At L7, on "fifty-four", swap the figure's red "42°" at D for a green
   "54°" (now only the card says it).
6. NICE — near-twin wording (2026-11-18-pentagon-equilateral):
   - traps L1 echoes the twin's "It's a real angle in the picture, at the wrong corner." New text:
     "Sixty-six is angle B F C. It's the angle right next door to ours."
   - variant-answer L1 is almost the twin's line. New text: "At B, the square gives ninety and the triangle takes sixty.
     That leaves thirty for angle E B C." (keep the 90 − 60 = 30 row + 30° wedge on the new word timings).
7. NICE — sol2 (all lines, zoomed): the faint pentagon outline runs under the caption box and the logo (below y ≈ 860).
   Clip the faint outline with a `<clipPath>` rect y < 860 in sol2, or fade it out under 860.
8. NICE — sol1-turn L4 row renders "60° +66° +66°" (unary-plus spacing, parts start with "+"); same "42°+ 54°" in sol2 L4.
   End each part with the operator instead (`60^\circ +`, `66^\circ +`, `66^\circ =`), as a binary `+`.
9. NICE — variant-answer L3 fold: a stray mirrored tick floats left of the square at about (1190, 860) mid-fold. Clip the
   folding half to the square's box (x 1100–1460) or hide the AE tick while `folding`.

## Fixed
1. MUST sol1-turn F label: done (F drawn last at (520,566) with #f6f7fb halo; wedge labels pushed out to r>=125; F moved below the vertex because the AFE arc covered the left spot).
2. MUST intro length: done (line re-voiced "Quill calls angle C F D a square corner. Bigger or smaller?", scene 204 frames = 6.8 s; Guess pill silent at "smaller"+15; question card at 100, choices at 150).
3. Thumb hook: done ("Quill's Right Angle?").
4. Choice ring: done (violet).
5. Traps 96 label moved to (450,450); red 42 at D swapped for green 54 on "fifty-four": done.
6. Near-twin wording: done (traps L1, variant-answer L1; voice check all match, name_check ok, words.json rebuilt).
7. Sol2 outline clip at y<860: done (Fig clipY).
8. Operator spacing: done (trailing "\;+" / "\;=" in sol1-turn L4 and sol2 L4).
9. Variant fold stray tick: done (ticks hidden while folding).
Duration now 5:04 (304.3 s); chapters re-copied into meta.json description. Text sizes under 48: none.
