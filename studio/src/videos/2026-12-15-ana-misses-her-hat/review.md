# Review: 2026-12-15-ana-misses-her-hat (Opus, independent)

Math: re-solved blind. P(j matched AND Ana missed) = 1/10 − 1/90 = 8/90, ÷ 9/10 = 8/81, × 9 = 8/9 (B). Variant n=8:
(1/8 − 1/56) ÷ 7/8 × 7 = 6/7. In general both equal (n−2)/(n−1). `verify.py` passes. Every trap story is true as spoken
(A and E are worded "what you'd get if…"). Packaging OK: intro 5.9 s, question card + choices at 5.9 s, title 55 chars,
thumb "Who Got Theirs?" shares no key word with the title, chapters match the timeline (all ≥ 10 s), "(Level 5 of 5)",
pinned_comment present, duration 5:26.

Verdict: FIXES, 4 MUST + 5 NICE.

## Fix list

1. **MUST: rename Hugo → Magnus everywhere.** Hugo is already used in this batch (2026-12-15-two-circles-most-area).
   - narration.json: sol1-ulric L2 ("Call him Magnus."), L3–L5, traps L2 ("maybe Magnus's"), traps L4 ("Magnus's real chance…").
     Do the same in every `captions` key and value.
   - Composition.tsx: labels "Hugo", "Hugo's own hat:", "Hugo ✓ AND Ana ✗", the `\text{Hugo: }` pill, "Hugo's?" in trap C,
     "Hugo:" in trap E, the word cues `w(…, 'hugo')` and `"hugo's"`, and any comments.
   - brief.md (12 hits), script.md (6 hits). meta.json has no hits, but re-check its description after the edit.
   - Re-voice the changed lines with tts.py (name_check / --check), then confirm that timeline.json and words.json no longer
     contain "Hugo". Magnus is not used in hooks.txt.

2. **MUST: answer leak in sol1-ulric L4–L5.** The value 8/9 is spoken ("chance eight over nine"), captioned and shown as the
   row `Ana misses: 8/9` about 60 s before the reveal at sol1-add L3. It is exactly choice B, so a viewer who matches it to
   chip B gets the answer early (in general P(Ana misses | Magnus matched) = (n−2)/(n−1) equals the answer, so this is
   not a coincidence a sharp kid would dismiss). It also breaks the brief's own rule ("never show 8/9 before sol1-add L1").
   Fix: reach 8/90 through the complement, so that 8/9 never appears. Replace L4–L5 with three lines (49 lines in total;
   about 5:31):
   - L4: "Say Magnus has his own hat. Then Ana gets hers with chance one over nine."
     Caption: "Say Magnus has his own hat. Then Ana gets hers with chance 1/9."
     Row `Ana matches too: \dfrac{1}{9}`. Pile: 9 hats left, Ana's violet hat ringed, labels "9 hats left" / "1 is hers"
     (replace "8 not hers").
   - L5: "So both match: one over ten, times one over nine, is one over ninety."
     Caption: "So both match: 1/10, times 1/9, is 1/90."
     Row `\dfrac{1}{10}\times\dfrac{1}{9}=\dfrac{1}{90}` with the tag "both ✓".
   - L6: "Magnus yes, Ana no: one over ten, minus one over ninety, is eight over ninety."
     Caption: "Magnus yes, Ana no: 1/10, minus 1/90, is 8/90."
     Row `\dfrac{1}{10}-\dfrac{1}{90}=\dfrac{8}{90}` with the tag "Magnus ✓ AND Ana ✗".
     If the row doesn't fit, also show the small step `\dfrac{1}{10}=\dfrac{9}{90}` and add "that's nine over ninety" to the voice.
   - Update verify.py (`both = F(1,10) - F(1,10)*F(1,9)`), brief.md and script.md to match. sol1-zoom, sol1-add and traps
     stay as they are (they use 8/90 and 8/81 only).

3. **MUST: trap cards sit against the captions, and every chip label overlaps its first row.** Cards end at y = 482 + 366 = 848,
   and captions start at about 850. The "C 9/10" / "D 1" / "A 4/5" / "E 10/9" chips (at TC.y + 2) collide with the first
   row's numerator (at yo + 74). Fix in `Traps`:
   - `TH` 366 → 330; `TC` bottom row y 482 → 458 (so the bottom cards end at y 788).
   - In `hdr`, move the chip to the right of row 1: `x = TC[k].x + 460`, `y = TC[k].y + 50`. Strike `x = TC[k].x + 536`,
     `y = TC[k].y + 88`.
   - Move every first EqSplit from `yo + 74` to `yo + 40` (trap E's red row from `yo + 100` to `yo + 40`), and every second
     EqSplit and Label from `+219` / `+255` / `+268` to `+185` / `+221` / `+234` (the D Strike from `+289` to `+255`).
   - Trap A's 8/90 chips: `top = yo(2) + 150 + row * 90` (below the chip label).
   - Trap E: move "it can't rise" from `(TC.x+330, TC.y+12)` to `(TC.x+500, TC.y+215)`, to the right of the Magnus row.
   - Re-check the C hat (HeadView y yo + 130) and the D pile (yo + 95) against the new chip: both sit at x ≥ 600, and the chip
     ends at about x + 670 (C). If they touch, move the HeadView to `x = TC[0].x + 800`.

4. **MUST: sol1-zoom L3 "Hugo: 8/81" pill is clipped.** The 56 px `\dfrac` overflows the size-48 Chip, so "81" crosses the
   pill border. Replace it with a bordered box (4 px `OK` border, radius 24, padding 16 px 28 px, height auto) at x 1480,
   y 560, holding the Nunito label "Magnus:" (48 px, weight 900) and `<Tex \dfrac{8}{81} size 56>`. The rows at y 305 / 460 / 615
   also nearly touch: move them to y 290 / 455 / 620.

5. NICE: sol1-ulric L5 (today) / new L6: the tag "Hugo ✓ AND Ana ✗" (Chip at y 765, bottom ≈ 845) touches the caption. Put it
   to the right of its row: x 1400, y 650 (the pile labels end at L5).

6. NICE: variant-answer L6: the 6/7 badge (BigCircle 470, 738, d 210, top ≈ 633) touches the World 1 box (bottom ≈ 624).
   Move it to x 1720, y 470 (the empty right side; the right-column rows end at x ≈ 1520).

7. NICE: variant-answer L4: the row `1/8 × 2 = 1/4` is shown but never spoken. New L4: "One over eight times two is one over
   four. Take it from one: seven over eight times x is three over four." Caption: "1/8 times 2 is 1/4. Take it from 1:
   7/8 times x is 3/4." (it mirrors sol2 L6).

8. NICE: variant-answer L2: "other 7 add 1 more → 2" is KaTeX `\text`, so it renders in serif. Use a Nunito Label (48 px,
   weight 800) with only the "2" as green KaTeX. The same applies to "chance₁ + ⋯ + chance₁₀" in asked L2 (optional).

9. NICE: traps L4: the D card's `Strike` over 1/9 is horizontal at the height of the fraction bar, so it reads as a red
   fraction bar, not a strike. Use a diagonal strike (rotate −25°, w 110) across the whole fraction, or a red ✗ just right of it.

Batch note (orchestrator): the hook name "Ana" also opens 2026-12-15-one-reroll-twenty ("Ana wants two dice…"). Here it
comes from the bank prompt (the question card says Ana) and can't change. If that video's name isn't bank-fixed, rename it there.
Thumb: the ✗ tag slightly covers the brim of the second token's hat. This is cosmetic; you could move the tag 20 px up and left.

## Fixed
1. done: Hugo -> Magnus in narration, captions, Composition, brief, script (timeline/words/meta clean).
2. done: 8/9 leak removed; sol1-ulric now 6 lines via 1/10 - 1/10*1/9 = 8/90; verify.py updated and passing; Composition rows re-laid at size 48.
3. done: trap cards TH 330, chips moved right, rows/labels re-spaced, A chips, E label (A row 2 and C head label nudged further after stills).
4. done: sol1-zoom Magnus pill is a bordered box with Nunito label + dfrac; rows 290/455/620.
5. done: tag placed left under the hat room (x 60, y 720), clear of caption.
6. done: 6/7 badge moved to x 1720, y 470.
7. done: variant-answer L4 re-voiced (1/8 x 2 = 1/4, take it from 1).
8. done: "other 7 add 1 more" is now a Nunito Label with green "2".
9. done: D strike replaced by a red ✗ beside 1/9.
