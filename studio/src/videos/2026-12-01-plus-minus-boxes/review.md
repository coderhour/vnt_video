# Review: 2026-12-01-plus-minus-boxes

Math: re-solved blind. Result = 28 − 2S, S = a subset sum of {2..7}; S takes 0..27 except 1 and 26, so 26 results (B).
Variant: 15 − 2S, S from {2,3,4,5} takes 0..14 except 1 and 13, so 13. verify.py passes. Every trap story is true as spoken
(64 = 2⁶ patterns; 28 − 2(2+5) = 28 − 2(3+4) = 14; 14 = results ≥ 0 after dropping 26).

Leak check (26 / 13): clean. The 26-slot on the sums line is an unlabelled red ✗ until after sol1-count L4; only `27 − 1`
(no "=") shows; no "28 − 2"; B chip stays plain until the reveal. Variant: the 13-slot is an empty unlabelled ✗ and only
`14 − 1` shows until L6. Chimes sit at line end (`lineEnd`). Number lines are evenly spaced tick rows, so nothing acts as an
off-scale ruler.
Packaging: intro 7.3 s, card + choices at 7.3 s, title 57 chars ending "| AMC 8 Counting", thumb "Pick Your Signs!" shares no
key word with the title, chapters 0:44 / 2:40 / 3:34 / 4:10 / 4:32 / 5:07 match timeline.json (each ≥ 10 s), "(Level 5 of 5)"
is present, pinned_comment is present, duration 5:25.

## Fixes

1. **MUST: traps L5, the "14" card mini results line shows −24 as possible.** `s14` lights every negative tick
   (`for (let i = 0; i < 13; i++) s14[i] = { dotAt: lit0 + 30, litAt: neg + i * 2 }`), including i = 1 (= −24). sol2 just
   crossed out −24, so at "Negative results count too!" the card shows 27 lit results. Fix: after that loop add
   `s14[1] = { crossAt: neg + 2, redAt: neg + 2 };` (red struck "−24" under a ✗, as in sol2), so the card ends with exactly
   two ✗ (−24 and 26).

2. **MUST: traps L2, the two "drop 14" chips run out of the 64 card and into the 28 card.** The chips (card-relative x 712,
   ~238 px wide) end at absolute x ≈ 994, but the 64 card ends at 960 and the 28 card starts at 980 (visible at the frame
   around 243 s, where the dimmed chips cross the 28 card's border). Fix: keep the sign rows at `scale={0.45}` (0.40 would put the
   digits at 43 px, under 48), and change both chips' text from `drop 14` to `−14` (≈ 146 px wide at x = 712, right edge
   ≈ 858 < 914, the card's inner edge). The voice says "drop it by fourteen" and the red −14 shows the drop.

3. NICE: sol1-mirror L4, "Impossible!" (`start={wd(scene, 3, 'impossible')}`) appears on the last word and gets ~0.6 s
   before the scene cuts. Raise the `sol1-mirror` `hold` from 0.6 to 1.2 (timeline only, no new voice).

4. NICE: sol1-mirror L3–L4 and variant-answer L3–L6: the red struck "1" label under the ✗ at 1 is crossed by the mirror
   arcs, which are drawn under the line. Move it above the line, where slot 1 has no label: in `Sums`/`Mirror`
   (`s[1]`, `spec[1]`) and the variant spec (line 656), use `labAt: <same frame>, labCol: RED` in place of `redAt`, and add
   an optional `labStrike` flag to `Tick` that applies the same `textDecoration: 'line-through'` (thickness 5) to the
   label above the line, so the "1" stays struck like "26" / "−24".

5. NICE: variant-answer L3: the mirror fill is still running when the line ends (at ~293 s the dot at 10 and the 4↔10 arc
   are not complete yet). Start the mirror arcs at `wd(scene, 2, 'mirrors') - 6` and halve their stagger so all four
   (0↔14, 2↔12, 3↔11, 4↔10) finish before L4.

6. NICE: sol1-start L2–L3: the row `1 + 2 + 3 + 4 + 5 + 6 + 7 = 28` stays on while the sign row shows "− 5", so the row
   no longer matches the signs. At L2 dim it to 0.4 and add a small grey "all plus" label to its left (x ≈ 330, same y).

7. NICE: variant-answer L1 says "twice the switched number" but shows `drop = 2 × (switched sum)`. Change the label to
   `drop = 2 × (switched number)` (the same as the recap card).

8. NICE: thumb: the sign row wraps after "4", so line 2 starts with a sign box. Indent the second line by one box
   width (so its "−" box sits under the gap after "4") so the two lines read as one row. Keep "Pick Your Signs!".

9. NICE: hook name "Mina" is close to "Amina" (2026-12-01-root-barely-misses, same batch, both hooks start with the name).
   If renaming, pick a name not in hooks.txt and change narration intro L1, the caption and the hooks.txt row (re-voice intro only).

## Fixed
1. done: s14[1] now a struck red -24 (two X on the 14 card).
2. done: both chips now "−14".
3. done: sol1-mirror hold 0.6 -> 1.2 (chapters 2:41 / 3:35 / 4:11 re-copied to meta.json; duration 325.8 s).
4. done: struck "1" label above the line (labStrike) in sumsBase, Sums, VarAnswer.
5. done: variant mirrors start at 'mirrors' - 6 with stagger 5.
6. done: all-plus row dims to 0.4 at the minus word, grey "all plus" label added.
7. done: label now "drop = 2 × (switched number)".
8. done: thumb row 2 indented one box; pill shrunk and column shifted left 50 px to keep it in frame.
9. skipped: rename Mina needs a re-voice and hooks.txt edit; left as is.
