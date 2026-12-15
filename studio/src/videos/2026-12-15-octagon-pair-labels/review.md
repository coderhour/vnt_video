# Review: 2026-12-15-octagon-pair-labels

Verdict: **FIXES 1 MUST + 4 NICE**. Math is correct.

Checked:
- **Math**: re-solved blind. Allowed neighbor pairs 1–2, 1–3, 4–2, 4–3 form the two teams {1,4} / {2,3}; the even cycle alternates, so the total is 2·16·16 = 512 and the all-four count is 2·14·14 = **392 (B)**. Inclusion–exclusion gives 512 − 4·32 + 4·2 = 392. The hexagon variant is 2·6·6 = **72**. `verify.py` passes.
- **Traps** (each true as spoken): 512 = no all-four rule; 196 = 14·14 (no team swap); 450 = 2·15·15; 448 = 2·14·16. The C line "what you'd get if only one team had to use both its numbers" is exactly 2·14·16 = 448, so it is fine as worded.
- **Sync**: every result appears on its spoken word. 32, 8 and 6 looked missing on the end stills only because those stills are taken at the last word. Frames 5232, 6090 and 8735 show them.
- **No leak before the pause.** 392 appears at sol1-count L6 (4.3 s on screen) and 72 at variant-answer L4 (2.9 s).
- **Packaging**: card and choices are up by about 8.7 s, at the end of question L1 (the brief's rule allows up to L2). The intro is 6.3 s and the total is 5:14. The title is 60 chars. The thumb hook "Every Number Used?" shares no word with the title and leaks nothing. Chapters match the timeline (1:05 / 2:31 / 3:42 / 4:19 / 4:37 / 4:59, each ≥ 10 s). "(Level 5 of 5)" and `pinned_comment` are present.
- **Hook and near-twins**: "Kofi" and "Which rule did he forget?" are unique in hooks.txt. Nothing is copied from spinner-four-colors or cube-neighbor-colors.

## Fixes

1. **MUST: sol2 L3 octagon and sol2 L7 `MiniNum` octagons.** The disc fills are translucent (`rgba(123,97,255,0.16)`, `rgba(12,194,129,0.18)`), so the grey octagon edges run straight through the "2/3", "3" and "4" digits. This is easy to see in l027 and l031.
   - Fix: make these fills opaque. Use `#ece8ff` for violet and `#dcf6ec` for green, in the L3 `Poly` state and in `MiniNum`.
   - Also in `MiniNum`, raise `dr` from 30 to 36 so the 48 px digits clear the 5 px ring. With r 118 the discs still don't touch: the neighbor gap is 90 px against a 72 px diameter.
2. **NICE: sol1-map L5.** Faded pink self-loops and ✗ marks still show behind the new team hulls, at the hull corners near (690,140), (1250,140), (690,730) and (1250,730). Fade all ✗ self-loops and dashed ✗ lines to 0 by `wf(scene, 4, 'teams')`, so the aha frame shows only the hulls and the four green cross lines.
3. **NICE: sol2 L2 caption.** "all-four rule" is captioned "all-4 rule". Add this to the `captions` map: `"Without the all-four rule, we get two times sixteen times sixteen. That's five hundred twelve."` → `"Without the all-four rule, we get 2 times 16 times 16. That's 512."`
4. **NICE: sol2 L4, kid test.** The leading "two" in "two times one times sixteen" is never explained in Solution 2. Under the row `2 \times 1 \times 16 = 32`, add a small grey label (≥ 48 px) that reads "2 = which team takes the odd corners", from `wf(scene, 3, 'two times')`. Leave the narration unchanged.
5. **NICE: narration.json `title`.** It ("Number an Octagon's Corners, All Four Used | AMC 10-Style Level 5") differs from meta.json's title. Set it to the meta.json title so the exported explainer.json can't pick up the stale one.

## Fixed
1. MUST opaque disc fills (#ece8ff/#dcf6ec) in sol2 L3 + MiniNum, MiniNum dr 36: done
2. sol1-map L5 red loops/X/dashes fade to 0 at teams: done
3. sol2 L2 caption "all-four" -> 2 times 16 times 16 / 512 digits: done
4. sol2 L4 grey label "2 = which team takes the odd corners" (48px): done
5. narration.json title = meta.json title: done
No narration change; tts --check all match; no mp4.
