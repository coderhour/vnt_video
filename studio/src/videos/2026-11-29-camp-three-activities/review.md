# Review: 2026-11-29-camp-three-activities

Verdict: **FIXES 1 MUST + 5 NICE**. No math error.

## Checks passed
- **Math**: solved blind. 22 + 18 + 20 = 60, 60 − 40 = 20 extras = e2 + 2·3, so e2 = 14 and e1 = 40 − 14 − 3 = 23 (E).
  Solution 2: 2·40 − 60 = 20 = e1 − e3, so e1 = 23. Variant: 100 − 65 = 35 = e1 − 4, so e1 = 39; check 65 − 50 = 15 = e2 + 8, e2 = 7,
  39 + 14 + 12 = 65. `verify.py` passes (120 valid fillings, all give 23; variant 36 fillings, all 39). All four trap stories are true
  as spoken. 14 and 20 are told as "what you'd get if…" and 3 and 17 are stated facts.
- **Venn rule**: no number is drawn in any Venn region except the centre 3 (and the centre 4 in the variant). Set sizes sit outside
  the circles. The thumbnail has "?" marks only.
- **Leaks**: nothing before the pause shows 60, extra, 14, 20 as a result or 23. The asked-scene list bars are the same length, with
  "…", so they don't hint at anything. The variant cards show no choices, 100, 65, 35 or 39. Both reveals are lines of their own with
  the green fill at the line.
- **Spoken = shown**: checked at the end of every line. The check rows' final "= 60" and "= 65" land on their words (frames 291 and 306),
  just after the 0.9 still.
- **TTS**: words.json keeps "three three times", "seven twice … four three times" and "all-three".
- **Packaging**: intro 7.9 s, with the question card and choices up at 7.9 s. Real-world-setup hook, no leak, distinct from hooks.txt.
  Title is 57 chars, hook first, ends "| AMC 8 Venn Diagram". Thumb "Exactly One Activity?" shares no key word with the title. Chapters
  are all ≥ 10 s, "(Level 5 of 5)" is present, pinned_comment is present, and the duration is 5:23.
- **No wording copied** from `2026-10-31-pizza-pasta-soup` (different hook, method, traps, variant and sign-off).

## Fixes
1. **MUST** (text under 48 px). Composition.tsx traps scene, D card: `extra sign-ups, not campers` (line ~518) and
   `20 overlap campers?` (line ~521) are `size={44}`, and the second holds the number 20. Sol2 labels `one activity: one short`,
   `all three: one over`, `exactly two: on target` (lines ~461–467) are `size={46}`. Fix: set all five to `size={48}`. The D card labels
   wrap to 2 lines at w = 380. Move `20 overlap campers?` from y 550 to y 545 and check that it ends above the card bottom (y 680).
2. **NICE** (proportion just before the reveal). sol1-split L4–L5: once the 14 + 3 slots lift off the 40-slot bar, exactly 23 grey slots
   stay in the row for about 8 s before "Twenty-three!". The tally isn't to scale with anything else, but a kid could count it. Fix: on
   L4, fade the remaining grey slots to 0.35 opacity, or collapse them into one grey block with no slot gaps, until `L6`. Then restore
   them, or let them turn green on the reveal.
3. **NICE** (misleading label). sol1-split L4: the "40 campers" label (`SplitBar`, line ~430) sits under only the grey slots left behind
   after the lift, so it reads as "these 23-ish are the 40 campers". Fix: keep a thin bracket spanning all 40 slot positions (x 120 → 120 + 40·28) under the row with "40 campers"
   centred on it.
4. **NICE** (caption hyphen wrap). traps L6 caption wraps as "each all- / 3 camper". Fix: add a `captions` override in narration.json:
   `"Both slips forget that each all-three camper makes two extras, not one."` → `"Both slips forget that each all-three camper makes 2 extras, not 1."`.
5. **NICE** (thumbnail). The "20" label sits in the bottom-right corner (about x 1105–1195, y 600–660 at 1280×720), exactly where
   YouTube's duration badge covers it. The "18" also nearly touches the right edge. Fix: move "20" to the lower left of the crafts
   circle (about x 700, y 560, right of the Vantee.ai wordmark's column), and move "18" in about 30 px.
6. **NICE** (description). Line 3 lacks a full stop before the level tag: "…pretend-everyone-picked-two shortcut (Level 5 of 5)" →
   "…pretend-everyone-picked-two shortcut. (Level 5 of 5)" (the SKILL §7 form).

## Fixed
1. done: five labels now size 48; D card re-spaced (extra sign-ups y 358, second equation y 492, "20 overlap campers?" y 556, strike y 527) so nothing collides and it ends inside the card.
2. done: the 23 grey slots fade to 0.3 opacity from L4 until the reveal line, then return to full.
3. done: thin bracket spans all 40 slot positions with "40 campers" centred under it.
4. done: caption override added, reworded to "each camper in all 3 makes 2 extras, not 1." (the first wording still wrapped at the hyphen); spoken line unchanged.
5. done: thumbnail "20" moved to lower left (x 90, y 540), "18" in 30 px; checked on the thumb still.
6. done: full stop added before "(Level 5 of 5)" in meta.json description.
