# Review: 2026-11-29-mean-meets-median

Reviewer: independent (Opus). I looked at 50 line stills (one near the end of each line), the thumb, and 16 extra
mid-line frames (sol2 L1/L4/L5/L7, traps L2, variant-answer L2, sol1-x L3, sol1-eleven L3, question L1).
Duration 5:48, 50 lines.

## Verdict: FIXES 1 MUST + 9 NICE. The math is correct, nothing leaks and the packaging passes.

### What checks out
- **Math**: I solved it blind and got the same answer. Middle 5: 28 + x = 25, so x = −3, which is rejected. Middle x:
  28 + x = 5x, so x = 7, and 5 ≤ 7 ≤ 11. Middle 11: 28 + x = 55, so x = 27 ≥ 11. Sum 34 (D). Variant 1, 7, 12, 12, x
  (total 32): 3 (≤ 7), 8 (7..12), 28 (≥ 12), sum 39. `verify.py` passes. All four trap stories are true as spoken.
  B 27 = the middle of the unsorted list (11) → 27. C 31 = 7 + 27 − 3. E 41 = 7 + 27 + 7. A and B each keep one case.
- **Builder ask: the split sol2 lines.** L5 + L6 = brief L5 and L7 + L8 = brief L6. Nothing was dropped. "So x needs
  eight below: negative three" is right: 12 above − 4 below = 8 more below, and 5 − 8 = −3. (Item 4 has one small
  wording improvement.)
- **Builder ask: the seesaw tilt.** Torque is Σ(v − pivot), negative means the left end goes down, and it's clamped at
  ±9°. The direction is right in every trial: pivot 11 before x drops tips left-down (16 below, 0 above). Pivot 5 tips
  right-down (12 above, 4 below). It levels when x lands at 27 or −3. In L5 the x weight (27→7) and the pivot (11→7)
  move linearly over the same 40 frames. Torque = 28 − 4p + x − p stays 0 the whole way (checked at the start, the
  middle and the end), so the beam stays level as it should. The one transient bug is item 2.
- **Pre-pause**: no 28, total, −3 or x on the line. The x? tile floats above the line. On the 0–12 ruler only the given
  1, 5, 11 are drawn, and nothing near 27 or 34 is drawn or labelled.
- **Reveals**: "= 34", the D ✓ and the badge arrive on L2 ("Thirty-four!"). "= 39" arrives on "thirty-nine". The chime
  plays at the line end.
- **Packaging**: the question card is up at 5.9 s with the choice chips (dimmed). The list text fills in on L2, at
  8.4 s. The intro is 4.8 s. The hook is a question opener and differs from every entry in hooks.txt. It doesn't name
  the method, claim a size or rule out a choice. The title is 55 chars, starts with the hook and ends
  "| AMC 8 Mean and Median". The thumb "Average = Middle?" shares no key word with the title, reads at phone size and
  shows no answer. The description has line 1 = the question, the skill-check line, "(Level 5 of 5)" and 7 chapters,
  each ≥ 10 s and matching scene starts (0:57, 2:47, 3:46, 4:19, 4:45, 5:25). `pinned_comment` is present.
  `"mp4": "pending"` is correct.
- **Near-relative** `2026-11-15-lemonade-mean-median`: it is the same problem type. It has a different list (6 numbers,
  a bar graph, a half-cup case), a different second method (graph there, seesaw here), different chapters and a
  different title and hook. The only overlap is the recap idea (the lemonade recap says "check it really lands
  there"). That's acceptable: the two videos teach the same skill (see item 10).
- **Visual**: every caption is ≤ 2 lines. Nothing sits below y ≈ 860 except the captions. Math is ≥ 48 px. I saw no
  overlaps.

## Fix list

1. **MUST: `Trio` pills vanish on every state change** (sol1-five/x/eleven, variant-answer). `Trio` computes
   `p = pop(f, Math.max(starts[i], lastT))`, so each state change ('act' → 'ok' / 'bad') re-springs the pill's scale
   from 0. The pill blinks out and regrows. At the 0.9 still of variant-answer L2 the "7" pill is only a dash, right
   on "It counts!". This happens about 9 times. Fix in `Trio`: pop only on entry, and give state changes a small bump:
   ```ts
   const enter = pop(f, starts[i]);
   const bump = lastT > starts[i] ? 1 + 0.08 * Math.sin(Math.min(1, (f - lastT) / 8) * Math.PI) : 1;
   const s = Math.min(1.1, enter) * bump * (st === 'act' ? 1.08 : 1);
   // transform: `scale(${s})`
   ```

2. **NICE: sol2 L1, the beam tilts with no pivot.** Weights land at "weights" (+0…21 f), but the pivot only appears at
   "seesaw" − 4. In between (~frames 93–118 of the line, e.g. frame 5143) the beam swings to about 9° around an
   invisible point at 16. It reads as broken. Fix in `Seesaw`:
   `const angle = Math.max(-9, Math.min(9, torque * 0.35)) * (f < pivotAt ? 0 : ease(f, pivotAt, 10));`

3. **NICE: sol1-x L3, spoken and shown differ.** The voice says "Check: one, five, seven, eleven, eleven", but the
   strip's middle tile still reads ***x***. sol1-eleven L3 shows **27** in its tile. Change the x tile's text to `7`
   (purple, the x kind) in the sol1-x check strip, keeping the purple x-kind colour, so the two checks match.

4. **NICE: sol2 L8.** The "not positive" chip is shown but never said, and "eight below" doesn't say below what.
   Re-voice L8 as: "So x must sit eight below five: negative three. Not positive, so it's out!"
   Also add a row in the top slot at `w(7,'negative')`: `Eq x={960} y={190} center tex={T\`5 - 8 = -3\`}`, matching the
   `11 + 16 = 27` row of L4. −3 is spoken but never shown as a number in this scene (the beam ticks have no labels).

5. **NICE: sol2 rows show numbers before they're spoken.** `11 + 16 = 27` appears at "eleven" (frame 113). "Twenty-seven"
   is spoken at frame 144 and the x weight drops then too, so the 27 is shown about 1 s early (frame 5825 shows the row
   while the beam is still tilted). `x = 28/4 = 7` appears whole on "mean", before "28 over 4, 7". `10 + 6 = 16`
   appears whole on "that's". These are no leak (all known values), but use `EqSplit` timed per term:
   `[T\`11 + 16\`, w(3,'eleven')], [T\`= 27\`, w(3,'twenty-seven')]`;
   `[T\`${XV} = \\dfrac{28}{4}\`, w(5,'twenty-eight')], [T\`= 7\`, w(5,'seven')]`.

6. **NICE: sol2 L7/L8, the "12 above" bracket.** The green bracket spans 5→11 (6 units) but is labelled 12. Next to
   it, the "8 below" bracket spans 8 units, so a kid sees a shorter bar "balancing" a longer one. Fix: draw two
   stacked green brackets 5→11 (y = BY + 150 for the lower 11, y = BY + 240 offset for the upper) with no numbers,
   plus one label "12 above" between them. Or relabel the existing bracket "two 11s: 12 above".
   Also, "4 below" and "12 above" nearly touch at x ≈ bpx(5). Shift the "4 below" label 40 px left.

7. **NICE: sol2 pivot label.** The pivot is labelled "mean" in every trial, including while the beam is visibly tipped
   (L3 at 11, L7 at 5). That contradicts "the mean is where it balances". Label it "middle?" from L3 on, and "mean"
   only when it's level (L1 end, L4 after x lands, L5, L8 after x lands).

8. **NICE: sol1-setup L3, "the middle spot can only hold 5, x, or 11" is asserted, not shown.** A kid may ask "why not
   1?". Without a new line: as "five", "x" and "eleven" are said, slide the `?` tile to the 2nd slot, keep it in the
   3rd, then slide it to the 4th/5th. That shows that whatever x is, the 3rd tile is 5, x or 11. Or put a small grey
   tag under each pill (48 px): "x ≤ 5", "5 ≤ x ≤ 11", "x ≥ 11".

9. **NICE: variant-answer L4, "That works too."** It gives no reason, while the other two cases say why. Re-voice:
   "Middle twelve: the total must be sixty, so x is twenty-eight. That's above twelve, so it works too." Change the
   tag "works ✓" to "above 12 ✓".

10. **NICE (cosmetic)**:
    - asked L2 caption "those 2 match" reads oddly with digits. Add a `captions` override with "those two match".
    - sol1-eleven 0–30 line: the "0" and "1" labels crowd each other (sheet 6). Drop the 0 label when `hi = 30`.
    - In the question and variant scenes, the floating x? tile hovers over about 7.8 (0–12 line) and about 8.5 (0–13
      line, where 8 is a variant answer). It isn't placed on the line, but moving both tiles past the right end of the
      line (cx ≈ 1700) removes any hint.

## Fixed
1. MUST Trio pills: done (pop only on entry, small bump on state change; checked on mid-line stills of sol1-five/x/eleven and variant-answer, pills stay full size).
2. Seesaw tilt before the pivot: done (angle eased in from pivotAt).
3. sol1-x check tile reads 7: done.
4. sol2 L8 re-voiced ("eight below five: negative three. Not positive, so it's out!") + `5 - 8 = -3` row: done.
5. sol2 rows split per term (11 + 16 = 27, 10 + 6 = 16, x = 28/4 = 7): done.
6. "12 above" bracket relabelled "two 11s: 12 above", "4 below" label shifted 40 px left: done.
7. Pivot label "middle?" while tilted, "mean" when level: done.
8. sol1-setup L3: grey tags under the pills (x ≤ 5, 5 ≤ x ≤ 11, x ≥ 11): done.
9. variant-answer L4 re-voiced ("Twenty-eight is above twelve, so it works too."; first take laughed) + tag "above 12 ✓": done.
10. asked caption "those two match" (captions override), 0 label dropped on the 0-30 line, x? tiles moved right of the line (cx 1720, y 110): done.
Voice check clean, name_check ok, words.json re-run, chapters re-copied to meta.json (3:49, 4:23, 4:48, 5:31). Duration about 5:50.
