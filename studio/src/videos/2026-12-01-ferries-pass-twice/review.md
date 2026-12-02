# Review: 2026-12-01-ferries-pass-twice

Verdict: **FIXES 1 MUST + 4 NICE**. The math is correct.

Checked: I solved it blind (3 widths together, so the north ferry goes 3 × 400 = 1200 = W + 300, W = 900, choice C). I also checked
the south ferry: 3 × 500 = 1500 = 900 + 600. verify.py passes (rulers 1143 / 1200 / 1167, unique W = 900, variant unique 1300).
Every trap story is true as spoken (700 gives a pass 500 from the south dock, 600 gives a pass at the north dock, and 1200 / 1500
are worded as distance / "what you'd get if"). The sol2 ratio test is valid for 900 and fails for 1200. The pre-pause river
figure is off-scale, and every ruler points to 1200, not 900. No answer leaks before the sol1-triple L5 chime, and no ✓ shows
before then. The intro is 7.6 s and the full card and choice row are up at 7.6 s. Captions are at most 2 lines and text is
at least 48 px. Total length is 5:12. Chapters: 0:00 / 1:01 / 2:19 / 3:16 / 3:58 / 4:27 / 4:50 match the timeline, and each
is at least 10 s. The title is 58 chars and ends "| AMC 8 Rates". The thumb hook "Dock to Dock?" shares no word with the
title, reads well at phone size and shows no answer. The description says "(Level 5 of 5)". pinned_comment is present.
"Rumi" does not clash with any name in hooks.txt.

## Fixes

1. **MUST: the variant figure measures out to about the answer before try2.** This is in `Lake` in Composition.tsx
   (`xs1 = xOf(0.7)`, `xs2 = xOf(0.22)`), on screen in the variant L2–L3 and in try2. The 500 m bracket is 30 % of the drawn
   width and the 200 m bracket is 22 %. The pair 500 + 200 = 700 covers 52 %, so the ruler gives 700 / 0.52 ≈ 1346, about
   1300 (the answer). The brief's 30 % / 22 % caused this. Fix:
   - `const xs1 = xOf(0.75), xs2 = xOf(0.12)`: 25 % from the east and 12 % from the west. The rulers become 500 → 2000,
     200 → 1667 and 700 → 1892, all far from 1300.
   - Move the kayak keys to match:
     `GKEY = [[0, 1], [1, 0.75], [2.6, 0], [3, 0.12]]`,
     `PKEY = [[0, 0], [1, 0.75], [1.5, 1], [3, 0.12]]`.
   - Add this check to verify.py, next to the main-figure one:
     `for r in (500/0.25, 200/0.12, 700/0.37): assert abs(r - 1300) / 1300 > 0.2, r`.

2. **NICE: in the recap, "3 widths together" is on screen for about 1 s.** In recap L1 the label appears on "three", the last
   word of the line (word frame 185 of 214). The two mini rivers then fade as L2 starts. Keep the rivers block up until about
   `at(scene, 1, 0.8)` (or push the "Triple the first share" card's start to `w(1, 'triple', 0) + 20`) so the 1 → 3 contrast
   can be read.

3. **NICE: in sol2 L6, the "✗ fails" chip shows for about 0.3 s.** It starts on `w(5, 'fails')`, the last word, and the whole
   table fades out right after for the L7 tip card. Start it at `w(5, 'not')` (the "not half" moment), or start the table's
   fade-out 15 frames later.

4. **NICE: KaTeX spacing around split operators.** Each EqSplit part that starts with "+" or "−" renders the sign as a unary
   operator, so the rows read unevenly: "400+ 300", "700+ 500", "width +300 = 1200", "1200 −300 =", "width +200",
   "1200 +300". This happens in sol1-triple, traps L1/L2/L4/L7 and variant-answer. Prefix the part with an empty group so the
   sign spaces as binary, e.g. T`{} + 300 =` and T`{} - 300 =`. Or end the previous part with the sign: T`400 +`, then
   T`300 = `.

5. **NICE: the sign-off copies another video's opening.** The recap L3 sign-off, "Next time you ride a ferry, watch where the
   boats pass. Happy sailing!", opens with the same words as the sign-off of `2026-11-29-two-ferries-river` ("Next time you
   ride a ferry, wave at every boat you pass."), and the two will sit side by side in the same playlist. New line: "Next time
   two boats cross a river, guess where they'll pass again. Happy sailing!" This means re-voicing that one line with tts.py.
   Also update the hooks.txt row.

Near-twin note (no fix needed): the sol1 narration follows `2026-10-30-meet-twice` closely ("count … together, in road
lengths", "line up the pieces", "speeds never change"), and that video's variant (7 km from A, then 5 km from B) has this
exact structure. The visuals differ (a vertical river, width bars, a ratio table), Solution 2 (testing a choice by the speed
ratio) is new, and no scene is copied. That is acceptable.

## Fixed
1. MUST lake figure 25%/12% + kayak keys + verify.py check: done
2. recap rivers held to L2+85: done
3. fails chip starts on "not": done
4. KaTeX split-operator spacing ({} prefix / {} suffix): done
5. new sign-off line re-voiced, hooks.txt updated: done
