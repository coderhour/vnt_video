# Review: 2026-12-01-hub-town-routes

Verdict: **FIXES: 3 MUST + 5 NICE.** The math is correct.

What I checked:
- **Math.** I re-solved it blind on the wheel graph W6 with A and B opposite. 2 routes skip the hub. Turning in at A gives 5 ways on, at P or S gives 4 each, at Q or R gives 3 each. 2 + 5 + 8 + 6 = 21, which matches correct_index 3. `verify.py` passes.
- **Solution 2.** The 25 − 6 + 2 table is right, and the six clashing cells are the right ones.
- **Variant.** 8 towns on the ring gives 2 + 7 + 2 × (6 + 5 + 4) = 39. Correct.
- **Traps.** All four stories are true as spoken: 19 = 21 − 2, 15 = 2 + 5 + 8, 17 = 2 + 5 + 8 + 2, 23 = 2 + 5 + 8 + 8.
- **No answer leaks.** Nothing shows 21 before sol1-total L3, and nothing shows 39 before variant-answer L6. This is a counting figure with no lengths, so there is no off-scale issue.
- **Packaging.** The intro is 6.7 s, and the question card and choices are up by about 7 s. The title is 52 characters. All chapters are at least 10 s long. The pinned comment is present. The run time is 5:47.

## Fixes

1. **MUST: rename the character to Hollis (batch name clash).** Maya is already used by mirror-decimal-sum and by 2026-11-29-wedge-equal-sticks. The batch list says Hollis.
   - TTS check: I ran 2 fresh Achird takes of the new line, each transcribed twice. All 4 transcriptions came back clean ("Hollis drives from A to B…"), so Hollis is safe.
   - `narration.json`, intro L1: change it to `"Hollis drives from A to B and never visits a town twice. How many routes?"`. Then re-run `tts.py <slug> --check`, which regenerates the intro clip, `timeline.json`, `script.md` and `words.json`.
   - `Composition.tsx`: the Intro uses the words `never` / `a` / `b` / `how`, which do not change. Re-check the intro still after the re-run.
   - hooks.txt, row 140: it still says "Wren drives…". Change it to "Hollis drives…".
   - `meta.json` and the thumb do not contain the name, so they need no change.

2. **MUST: variant-answer L3–L5, the tag numbers on the octagon are hidden behind the route lines.** Tagged and marked town circles use a semi-transparent fill (`${color}2e`). The purple or amber route stroke shows through it and crosses the "6" on t1 (barely readable at L3), and later the "5" and "6".
   - Fix in `Wheel`, inside the per-town `<g>`: add an opaque underlay before the town circle, `<circle cx={x} cy={y} r={TR} fill="#fff" />`.
   - Routes are drawn before the towns, so this hides every route segment inside a town circle everywhere in the video.

3. **MUST: traps "17" card (L3–L4), the last chip collides with the card border.** The dashed `O → S → R → B` chip sits at y = 715 and is about 85 px tall, so its bottom edge lands on the card's bottom border (160 + 640 = 800). It also touches the `O → R → B` chip above it.
   - Fix: move the `EqSplit` from y = 520 to y = 505, the `ORB` RC from y = 630 to y = 600, the `OSRB` RC from y = 715 to y = 690, and the "lost" label from y = 670 to y = 645. The bottom edge then ends at about 775.

4. **NICE: thumb hook is too close to an earlier thumb.** "No Repeats?" nearly repeats 2026-11-29-distinct-digits-by-3's thumb "No Repeats Allowed!", which is in the same "AMC 8 Counting" niche.
   - Change `Thumb` `lines` to `['Never', <span style={{color: RED}}>Twice?</span>]`. It shares no key word with the title and gives nothing away.
   - Update the hooks.txt thumb field to match.

5. **NICE: sol1-fromA L3 caption mixes words and digits.** It reads "That's one plus 2 plus 2: 5 ways on." The `digits()` rule skips a lone "one".
   - Add a caption override to `narration.json`: `"captions": {"That's one plus two plus two: five ways on.": "That's 1 plus 2 plus 2: 5 ways on."}`.

6. **NICE: traps L5, the P and S chips are on screen for too short a time.** The "P: 4 ways on" and "S: 4 ways on" chips pop at the words `p` and `s`, the last words of the line. "S" is still mid-pop at the line's end and is gone about 0.5 s later.
   - Start both at `w(4, 'like')`, with S at `w(4, 'like') + 8`.

7. **NICE: variant-answer L2, a kid jump.** "out to any of the other six towns. Seven ways on." does not say why each of those towns gives exactly one way on.
   - Reword the line to: "Turn in at A. From the hub: straight to B, or out to any of the other six towns, then around to B. Seven ways on." It keeps "six", so the existing `w(1, 'six')` marks still work.
   - Check that the caption stays at 2 lines or fewer.

8. **NICE: sol1-fromQ L3, the scene looks cluttered.** When "R matches Q" draws A → S → R → O, the Q route A → P → Q → O stays drawn and P and Q stay greyed as "used". The two cases look like one route.
   - Give the Q route `end: wd(scene, 2, 'r')`, and give the `used` entries the same end time (or let them fade). FromP L3 has the same issue with A → P → O, but it is milder there.

I checked everything else on the list and it is fine.

## Fixed
1. done: Maya -> Hollis (intro L1, tts check passes, hooks.txt row updated).
2. done: opaque white underlay circle in Wheel town `<g>`.
3. done: traps 17 card moved (EqSplit 505, ORB 600, OSRB 690, lost 645).
4. done: Thumb lines now "Never / Twice?", hooks.txt thumb field updated.
5. done: captions override in narration.json for sol1-fromA L3.
6. done: P/S chips now start at w(4,'like') and +8.
7. done: variant-answer L2 reworded ("...then around to B. That is seven ways on."; plain "Seven ways on." was misheard "all" by the TTS check). Caption is 3 lines, not 2 (it renders cleanly above the avatar row).
8. done: FromQ/FromP first route and used marks end when the second case starts.
