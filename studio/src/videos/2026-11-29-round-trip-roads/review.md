# Review: 2026-11-29-round-trip-roads

Independent review (SKILL §8). Verdict: **FIXES 5 MUST + 4 NICE**. No math errors.

## Checks run
- **Math**: solved it blind. One trip = 1 + 3·2 = 7. Cases: straight/straight 0, straight/B 6, B/straight 6,
  B/B 6·(1·2) = 12 → **24** ✓. Variant: 2·1 + 2·6 + 6·2 + 6·(2·1) = **38** ✓. `verify.py` passes. All four trap stories
  (49 = 7·7 with repeats; 42 = 7·6 when only the exact same way home is ruled out; 36 = 6·6; 18 = 12 + 6) are true as
  spoken and worded "what you'd get if…". Solution 2 (6 triangles × 2 directions + 3·2·2·1) is valid.
- **Type check**: `npx tsc --noEmit -p .` over the whole studio was killed twice before it finished (exit 144, then
  timeout 124 after 590 s), with no `round-trip-roads` lines printed. I then ran a scoped check, a scratch tsconfig
  extending `studio/tsconfig.json` with `files: [Composition.tsx]` (it follows its imports): **0 errors**.
- **Text-size grep** (`fontSize` / `size=` < 48 in Composition.tsx): no literal under 48. But the map's town letters
  are `fs = 48` in map units, scaled by `s`, so they come out smaller on screen. See item 2.
- **Leaks**: none. The pre-pause scenes show only 3, 2 and 1. No 6 or 7 shows before sol1, 24 shows only on sol1-total
  L2, and 38 only from variant-answer L6. The ✓ chip appears at the reveal. The variant and try2 show no choices.
  Off-scale doesn't apply (no lengths).
- **Packaging**: intro 6.6 s; question card, map and choices up at 6.6 s (by 8 s ✓). The hook "Zoe's round trip can't
  reuse a single road…" is a real-world setup, doesn't leak and is distinct in hooks.txt. Title 60 chars, hook first,
  ends "| AMC 8 Counting Paths", no answer. The thumb "How Many Journeys?" shares no key word with the title, reads at
  phone size and has no answer. The description has the "(Level 5 of 5)" line. Chapters match timeline.json (1:08,
  2:47, 3:36, 4:31, 4:58, 5:41) and each is ≥ 10 s. `pinned_comment` is present. Duration 6:00. The query test passes
  ("AMC 8 counting paths").
- Captions all fit in 2 lines. Nothing sits below y ≈ 860 except the planned layouts.

## Fix list

1. **MUST — try1 (`Pause`, used by Try1): the map is gone, but the prompt on screen says "along the roads shown".**
   The kid pausing to solve sees no roads, only the grey summary line. Put the map back. The 5-line card only fits
   if it is narrowed so it clears the countdown (x 1400–1860, heading from y ≈ 330):
   - `<QCard w={1300} sz={48} y={130} />` (5 lines, ends y ≈ 497; right edge 1360, clear of the countdown).
   - Add `<RoadMap x={-34} y={352} s={0.6} fs={80} r={60} tw={10} />`. It puts A (86, 784), B (326, 556),
     C (566, 784), spans x 50–602 and y 520–820, and the letters render at 48 px.
   - `<Chips x={660} y={560} size={52} />`.
   - The grey summary `Label`: `x={660} y={670} w={700}` (wraps to 2 lines, ends y ≈ 800). Keep its text.
   - The `PauseCount` stays as it is (1630, 590).
   Re-render the try1 still and check the chips end before x ≈ 1380.

2. **MUST — every `RoadMap` except the thumb: the town letters A/B/C render below 48 px.** `fs = 48` is in map units
   inside `scale(s)`, so they come out at 36 px (question, s 0.75), 38 px (traps, s 0.8), 41 px (asked, s 0.85) and
   43 px (all solution and variant scenes, `FS` s 0.9). The fix is in `RoadMap`'s destructuring: change `fs = 48`
   to `fs = Math.ceil(48 / s)`. `s` comes earlier in the same pattern, so the default can use it. Keep `r = 44`:
   a 64-unit letter still fits inside an 88-unit circle. The thumb passes its own `fs`, so it doesn't change.

3. **MUST — sol1-both-b L4: the "ways there" label reads as "6 × 2 = 12  ways there", which says 12 ways there**
   (12 is the case-4 journeys). It is `<Label x={RX + 560} y={690} … color={MET}>ways there</Label>`, sitting after
   the `= 12`. Put it under the 6 instead: `<Label x={RX} y={775} start={wf(scene, 3, 'ways', 0, 0, 1)}
   center={false} size={48} color={MET}>↑ ways there</Label>`. It ends at about y 833 < 860, and the scene has no
   caption collision because the caption box starts around y 850. Re-check the still at frame ~4688.

4. **MUST — variant-answer L4: "1 left" is drawn just above the two straight A–C roads**, so it reads as "1 A–C road
   left". Screen position (472, 625): the A–C roads are at y ≈ 688, and the remaining A–B road is about 100 px
   up-left. The remaining roads also aren't highlighted. sol1-both-b turns them purple, so the two scenes don't
   match. Fix:
   - Change the `1 left` TagAt to `p={[560, 540]}`. That is right of the remaining inner A–B road (AB1, whose middle
     is around map (417, 548)), 180 units above the A–C roads and clear of the B–C roads (x ≥ 760).
   - From `wf(scene, 3, 'one')` to L5, add `P(1)` layers on `AB1`. From `wf(scene, 3, 'two')` to L5, add them on
     the two unused B–C roads (`BC1`, `BC2`), as sol1-both-b does.

5. **MUST — sol2 L7: the "When to use it" card (`<Card x={RX - 30} … w={880}>`, x = 980) overlaps the right edge of
   town C's circle** (C sits at x 940, radius ≈ 40 → 980, and the card's 6 px border and shadow sit on it). Use
   `<Card x={1000} y={250} w={860} h={470} … />` and move the card's Labels from `x={RX}` to `x={1030}`.
   Re-check that the longest row, "A trip there and back that can't reuse roads", still wraps inside the card.

6. **NICE — try2: no variant map.** The card's text is complete (2 / 3 / 2 roads), so a kid can still solve it, but
   the left half under the card is empty. Add `<RoadMap map={2} x={-34} y={300} s={0.6} fs={80} r={60} tw={10} />`
   below the card. It spans y 478–758 and x 50–602, under the card (which ends at y ≈ 430) and left of the countdown.

7. **NICE — intro: the green car dot (48 px, at A from frame 0 and back at A at the end) covers the letter "A" for
   the whole hook.** The kid's first look at the map has an unlabelled corner. Offset the parked dot: when the dot is
   at A (frame < t0, and `back`), draw it at `sc(m, [200, 720])` + (−70, +50), i.e. below-left of the A circle.
   Or start the dot at the moment of "can't".

8. **NICE — sol2 L5 kid jump: "Roads between A and B, in order: three times two".** "In order" doesn't say where
   the 3 and the 2 come from. Add muted 48 px tags under the KaTeX numbers: "there" under 3 and "back" under 2
   (and the same under the B–C row's 2 and 1). No narration change is needed.

9. **NICE — sol2 L2–L3: the pale triangle fill is a straight-edged polygon A–B–C.** Its right edge pokes outside the
   curved green B–C road (visible as a pale sliver right of BC0 in the L3 still). Clip it: `<clipPath>` with the A–C
   road, the highlighted A–B road and the highlighted B–C road as one closed path, or just drop the fill to 0.08
   opacity.

## Not issues (checked)
- The asked scene's shortened prompt ("How many journeys are possible?") is fine: the full question was read and shown
  in the question scene, and the asked scene lists every fact (3/2/1 roads, both rules).
- The bank prompt says "Hana"; the video uses "Zoe" by the orchestrator's override. The question is unchanged.
- The sol1-total reveal: "= 24", the green ✓ chip and the badge all land on the line "Twenty-four!". The case cells
  turn green only then.

## Fixed
1. done: try1 shows the map again (QCard w 1300, RoadMap s 0.6, chips x 660 size 52, summary label x 660 w 700).
2. done: `RoadMap` default `fs = Math.ceil(48 / s)`.
3. done: "↑ ways there" label now sits under the 6 (x RX, y 775).
4. done: "1 left" moved to (560, 540); AB1, BC1, BC2 now purple in variant-answer L4.
5. done: sol2 L7 card at x 1000 w 860, labels at x 1030.
6. done: try2 now has the variant map under the card.
7. done: the intro car dot parks below-left of A, then slides onto the road at "can't" and returns there at the end.
8. skipped: "there"/"back" sub-tags under the KaTeX numbers need EqSplit part positions; no narration or math change.
9. done: the triangle fill is now 0.08 opacity (a faint sliver remains in the L2 still).
Stills: all 49 rendered, no FAILED lines; no text size under 48 in Composition.tsx. No narration change, so no tts, words or duration change.
