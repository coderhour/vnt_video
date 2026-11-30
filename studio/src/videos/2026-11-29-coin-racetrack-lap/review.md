# Review: 2026-11-29-coin-racetrack-lap (independent, SKILL §8)

Verdict: **FIXES 1 MUST + 8 NICE**. The math is right: I re-solved it blind and got 8. verify.py passes. The variant is 6
(24π ÷ 4π, and the edge check 20π → 5, then + 1). Every trap story is true as spoken: B = 8π + 6π = 14π → 7;
D = 3 + 2 = 5 → 8π + 10π = 18π → 9; A = 3 − 1 = 2 → 12π → 6, which is exactly a coin rolling inside; E = 8 + 1 + 1.
The intro lasts 6.8 s and the question card + choices are up at 6.8 s. Chapters are 57 / 76 / 45 / 65 / 22 / 40 / 18 s.
The video runs 5:23. The title is 58 chars. pinned_comment is present. Every caption fits in ≤ 2 lines.
Text-size grep: nothing is under 48 px. QCard (48), the choice letters (48) and the trap `+1` chips (48) are at the floor.
Note: `EqSplit` draws non-KaTeX parts (`W('…')`, the ✓) at `size × 0.78`. The only uses are at size 72 / 64, which
gives 56 / 50 px. Never add a `W()` part to a default-size (60) row: that comes out at 46.8 px.

## Fixes

1. **MUST: the off-scale figure still points to 8 when a labelled length is used as a ruler** (G1 in Composition.tsx,
   the drawn-figure block of verify.py, and the thumb, which also uses G1).
   verify.py only checks "drawn path ÷ drawn coin" (5.42). A kid who reads the coin's label "1" divides by 2π instead:
   - edge measured with the **4π label** as the ruler (400 px = 4π): 8π + 2π·3.77 = 15.5π → ÷ 2π = **7.77 → nearest 8**.
     This edge is drawn before the pause.
   - center path measured with the **"3" label** as the ruler (40 px/unit): 20 + 2π·4.4 → ÷ 2π = **7.58 → nearest 8**.

   Fix: shorten the drawn straights from 400 px to **320 px**: `G1 = { cx: 960, cy: 470, half: 160, R: 120, rc: 56 }`.
   Every reading then avoids 8:

   | Reading | Result |
   |---|---|
   | edge, 4π ruler | 8.71 |
   | center, 4π ruler | 10.9 |
   | center, 3 ruler | 6.95 |
   | edge, 3 ruler | 5.55 |
   | drawn path ÷ drawn coin | 4.96 |
   | drawn edge ÷ drawn coin | 3.96 |

   Width ratio: 320/240 = 1.33 drawn against 2.09 true, so it is still off-scale.
   Everything is placed from `g.half`, so the figure follows the new value: the ½-turn chips, the trap minis' `+1`
   chips, Halves and the coin's s0/s1.
   - Re-check sol2 L5: the "½ turn" chips now sit closer together.
   - The thumb's viewBox `610 190 700 480` still fits; re-render it.
   - Update brief.md's coordinates: straights x 800–1120.
   - In verify.py, set `Ld = 8`. Add asserts that the four labelled-ruler readings (edge/center × 4π-ruler/3-ruler,
     each ÷ 2π·1) are not nearest 8, so this can't come back. The variant is already clean: 4.92 and 9.02, not near 6.

2. NICE: **asked L2 lap arrow** (`stadFrom(g, 90)`, Composition.tsx:450). This is a faint stadium drawn at a constant
   gap outside the track, before the pause, and it reads like a preview of the center path. Draw it inside the track
   instead (`stadFrom(g, -30)`), or as a single curved arrow along the top straight.

3. NICE: **sol2 L6 caption** "7 plus one: 8 again!" mixes digits and words. Add a caption override:
   `"Seven plus one: eight again!": "7 + 1: 8 again!"`. Likewise for sol2 L5 → "Each bend swings it half a turn. 2
   bends add 1 whole bonus turn."

4. NICE: **traps L7, left "+1" chip** (Composition.tsx:696). It starts on `w(6, 'bend')`, the last word, and ends at
   L8. It is on screen for only a few frames and was still mid-pop in the still. Start it at `w(6, 'per')`, and end
   both `+1` chips at `w(7, 'already')` instead of `L[7]`.

5. NICE: **traps, bottom cards** (TY 495 + TH 350 = 845). Their bottom edge touches the caption box, which starts
   at y ≈ 850. Change to `TH = 330`. The rows end at 495 + 88 + 2·82 + ~65 ≈ 812, so they still fit.

6. NICE: **sol2 L2, radius-3 circle at (1700, 330)**. The "3" label (`cen[1] − 72`) sits on the circle's stroke.
   Move it inside the circle, next to the radius: `x = cen[0] + 45, y = cen[1] − 60`. Or move it above the circle:
   `y = cen[1] − 150`.

7. NICE: **sol1-path L1, quick lap**. The marker spins the drawn 5.4 turns and stops about 150° off its start.
   Right after this, the voice says the lap is a whole number of turns (8). Hide the marker during this lap: pass
   `CoinSvg` a no-marker flag while `lap < 1`. The rotation is honest for the off-scale drawing, but a sharp kid will
   notice it doesn't return to the bottom.

8. NICE: **variant-answer, KaTeX spacing**. The rows read "6π +6π", "4 +2 = 6" and "2π ×6": the split parts lose
   the binary-operator spacing. Write the operator parts as `T\`{}+{}\``, or merge them into one part
   (`[T\`6\pi + 6\pi\`, …]`, then `[T\`= 12\pi\`, …]`), as sol1 does.

9. NICE: **near-twin wording** with `2026-10-30-rolling-ring`.
   - Its title "How Many Turns Does the Rolling Ring Make?" shares "How Many Turns" with ours.
   - Its hook "How many times does it turn?" mirrors ours: "How many times does a coin spin…".
   - Its recap says "follow the center"; ours says "follow its center". This one comes with the idea and is fine.
   - `2026-11-18-coin-rolls-around` is distinct.

   Hook option (no method, no size claim): "One coin, one lap around this racetrack. Guess now: how many spins?"
   If you change the title instead, keep the search words coin / racetrack / turns. Pair 5 ("Coin vs. Racetrack:
   Count the Turns") would then collide with the thumb's "Count the Spins?", so change the thumb hook with it
   (e.g. "Round and Round?").

Everything else checks out:
- Nothing leaks before the reveals: no path, 16π or ✓ before sol1-total L3; no variant numbers before variant-answer.
- Shown and said match line by line.
- The thumb reads at phone size and shows no answer; its hook shares no word with the title.
- The description follows §7 and its chapters match the timeline.

## Fixed

1. MUST off-scale figure: done. `G1.half` 200 -> 160 (straights 320 px); verify.py `Ld = 8` plus asserts on the six drawn readings (edge/center x 4π-ruler/3-ruler, path and edge ÷ drawn coin): 8.71 / 10.91 / 6.95 / 5.55 / 4.96 / 3.96, none nearest 8. Passes.
2. asked L2 lap arrow: done (`stadFrom(g, -30)`, inside the track; `plen` matched).
3. sol2 L5 / L6 caption overrides: done (narration.json `captions`).
4. traps L7 `+1` chips: done (start `w(6,'per')`, both end at `w(7,'already')`).
5. traps bottom cards: done (bottom row TH 330; top row kept at 350 so the 3-row D card is not cramped).
6. sol2 L2 radius-3 label: done (moved inside the circle, `cen + (30, -52)`).
7. sol1-path quick lap marker: done (`CoinSvg marker={lap >= 1}`).
8. variant-answer KaTeX spacing: done (`{}+`, `{}\times` parts).
9. near-twin hook: done (reworded "One coin, one lap around this racetrack. Guess now: how many spins?"; title unchanged; intro cues re-keyed to 'lap' / 'spins'); chapter times re-copied (2:14).
Note: tts.py --check reports only "centimeter -> centimeters" (whisper hears "1 cm") on the unchanged question line; not an audio fault.
