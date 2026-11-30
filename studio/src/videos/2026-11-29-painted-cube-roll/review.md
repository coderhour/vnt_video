# Review: 2026-11-29-painted-cube-roll (5:29, 47 lines)

Verdict: **FIXES 2 MUST + 5 NICE**. The math is correct.

## Checked and clean
- **Math**: I solved it blind. Core 27 + 54/6 = 9 gives P(no paint) = 36/125, so P(paint) = **89/125** (index 3, matches
  the bank). Solution 2: 44 + 5/6·54 = 89. Variant 4×4×4: 8 + 24/6 = 12, 12/64 = 3/16, so **13/16**. `verify.py` re-run
  prints OK (brute force over every cube and every landing face). All four trap stories are true as spoken: 98 = 125 − 27,
  36 = the no-paint chance, 27 = the core only (misses the 9), 44 = corners + edges only. 44 is worded "what you'd get if".
- **Leaks**: none. Before the pause the chips only pulse in a neutral violet as each numerator is said (98, the last one
  said, keeps its outline; no ✓). sol1-flip L7 shows an empty box; L8 fills it and the chime comes at the end of the line.
  The variant card and the try2 card have no choices. There is no length scale, so nothing can be off-scale.
- **Packaging**: intro 5.9 s; question card + choices up at 5.9 s (question L1). Title is 59 chars, hook first, ends
  "| AMC 8 Probability", no answer. Thumb "Hidden Face Down?" shares no key word with the title and reads at phone size.
  The description follows §7, with "(Level 5 of 5)". All 7 chapters match timeline.json and each is ≥ 10 s (recap 21 s).
  pinned_comment is present. Duration 5:29.
- **Hook / name clashes** (hooks.txt + the four painted-cube videos): "Hugo" is used nowhere else. The hook (real-world
  setup) differs from staircase ("Noah dips a cube staircase…"), painted-cubes ("Paint this cube, then cut…"),
  painted-box-36 and painted-pyramid. Titles and chapters are distinct.
- **Builder note 1 (rewordings)**: all three lines keep their meaning, and their captions match what is said.
- **Builder note 3 (six face tiles)**: reads fine. The "which face lands down?" header, the one blue tile ringed in red
  and the "1 out of 6" chip make it clear. In sol2 the five ✓ on the wood tiles mirror it.
- **Builder note 4 (`asked` has no question card)**: OK. §3 step 3 asks `asked` to highlight the facts and the goal,
  and the die with "top / 4 sides / bottom: hidden" does that well. The pause card (try1) shows the full question card
  (48 px), all five `\dfrac` chips (≈ 60 px digits) and the cube. try2 likewise shows the variant card at 48 px and the
  4×4×4 cube. No fix needed.
- Captions all ≤ 2 lines (longest 93 chars), the stage stays above y ≈ 860, the KaTeX rows fit the frame.

## Fixes

1. **MUST: sol1-sort L2–L4, hidden corner/edges/faces (builder note 2).** The counters run to 8 corners, ×12 edges and
   ×6 faces, but only 7 corners, 9 edges and 3 faces can glow. `EDGE_ORDER` puts the 3 hidden edges last, and
   `cornerIdx` puts `000` last. So for the last ~3 steps the ×n chip keeps ticking (10, 11, 12 / 4, 5, 6) while nothing
   new lights up. A kid counting the teal strips gets 9 and hears "twelve". Add an x-ray of the back:
   - In `Sort`, with `P = proj(5, 56, 520, 500)`, draw in an `<Svg>` over the cube three dashed lines (strokeDasharray
     "14 10", width 6) from `P(0,0,0)` to `P(5,0,0)`, `P(0,5,0)` and `P(0,0,5)`. Each line appears in TEAL at its own
     `eStart(9|10|11)` (the frames where the counter goes 10→12). Put a purple dot (r = 14, PUR) at `P(0,0,0)` at the
     hidden corner's start, `c0 + 7*3`.
   - Add a small soft chip under the ×n chip (x = 800, y = 390, size 48): "1 at the back" (PUR) from the hidden corner's
     start to L3; "3 at the back" (TEAL) from `eStart(9)` to L4; "3 faces at the back" (AMB) from the frame the ×6
     counter reaches 4 to L5. Leave the dashed lines up (at 50%) until L5, when the shell fades.

2. **MUST: sol1-flip L4 is almost word for word a line in the near-twin `2026-11-19-painted-cubes`** (Example 3 there
   is this same bank question). Difflib ratio 0.89 against "A one-face cube hides its paint only if that face lands down.
   That's one roll in six." Reword (meaning unchanged, no new numbers):
   `"A one-face cube looks bare only when its painted side lands on the table: one roll in six."`
   Caption: `"A one-face cube looks bare only when its painted side lands on the table: 1 roll in 6."` Re-run
   `tts.py --check` and `name_check.py`, then re-copy the chapter times into meta.json.

3. **NICE: question L5 also tracks the same video's choice line (ratio 0.81),** and sol2 L3 tracks it at 0.73. For a
   different feel:
   - question L5 → `"Out of one hundred twenty-five, is it twenty-seven, thirty-six, forty-four, eighty-nine, or ninety-eight?"`
     (caption `"Out of 125: is it 27, 36, 44, 89, or 98?"`). The chips keep the same word cues ('twenty seven' …), but
     the "all over 125" chip's cue `wf(scene, 4, 'over one hundred')` becomes `wf(scene, 4, 'out of')`, and its text
     becomes "out of 125".
   - sol2 L3 → `"A one-face cube shows its paint on every roll but one: five rolls out of six."`
   Also tell the user that `2026-11-19-painted-cubes` (unpublished) already works c1-787 in full, with the same choices,
   the same complement method and the same four trap stories. They should space the two videos well apart when
   publishing, or swap the formula video's Example 3 for another roll question.

4. **NICE: variant-answer L2, the amber 2×2 face middles are invisible.** The shell has faded to 15% at 'core' (word 3),
   so the amber cells lit at 'middle' (~frame 209) barely show. In `VarAnswer`, bring the shell back to opacity 1 at
   `wf(scene, 1, 'each face')` (the core is said by then) and fade the grey core out over 10 frames at the same moment.
   The amber 2×2 middles then read on solid faces while "six faces with four cubes each" is said.

5. **NICE: sol1-flip L5 caption says "54 ÷ 6"**, but the voice says "fifty-four over six" and the screen shows
   `\dfrac{54}{6}`. Change the caption override to `"54 cubes, each hiding its paint 1 time in 6. That counts like 54 over 6, 9 whole cubes."`

6. **NICE: sol2 L3, the five ✓ finish after "six"** (`cStart = wf(scene, 2, 'five', 0, 20)`, so the checks land at
   ~173–193 while "six" is at 183). Use `cStart={wf(scene, 2, 'five')}` with a 3-frame step (`cStart + i * 3`), so all
   five are up as "five rolls out of six" is said.

7. **NICE: recap L2, "Which cubes can hide all their paint?" wraps with "paint?" alone on line 2.** Break it into two
   balanced lines: `Which cubes can hide<br/>all their paint?` (or set `w={1100}` with x moved 60 px left, as long as it
   still clears the cube at x ≈ 1480).

## Fixed
1. MUST sol1-sort hidden back edges/corner: done (dashed teal lines at eStart(9..11), purple dot at c0+21, "1 at the back" / "3 at the back" / "3 faces at the back" chips; chips placed at x=640, y=745 under the cube instead of x=800, y=390, which collided with the edges row; lines held at 50% until L5).
2. MUST sol1-flip L4 reworded per the review, caption updated: done (tts check, name_check, words.json OK).
3. NICE question L5 and sol2 L3 rewording + "out of 125" chip: done. The note about 2026-11-19-painted-cubes (same bank question, space the publishing apart) is left for the user.
4. NICE variant-answer shell back to opaque at 'each face', core fades out: done.
5. NICE flip L5 caption "54 over 6": done.
6. NICE sol2 L3 checks start at 'five', 3-frame step: done.
7. NICE recap L2 wrapped with a <br/>: done.
