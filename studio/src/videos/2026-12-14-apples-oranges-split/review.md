# Review: 2026-12-14-apples-oranges-split (Opus, independent)

Verdict: FIXES 1 MUST + 3 NICE. Math is correct: blind re-solve 19 (apple splits a+b+c=6, each 0..4: C(8,2) − 3·3 = 19),
variant 18 (C(7,2) − 3). verify.py passes. Every trap story is true as spoken (7 = unordered no-limit splits of 6,
49 = 7×7, 784 = 28², 28 = no limit). Duration 4:58, intro 6.5 s, question card and choices up at 6.5 s. All chapters are ≥ 19 s and the
description timestamps match timeline.json. Title is 60 chars, has no answer and passes the query test. Captions stay at ≤ 2 lines. Every late-landing element (sol1-limit
"= 6 apples", sol2 row "5 0 1", "= 9", variant-answer "= 5", recap lock arrow) is on screen by its line's end (checked at
end−1 frame), and no number shows before it is spoken. The new intro is neutral: the bowl, empty trays, no 28, no comparison.

1. **MUST: Thumb hook leaks the answer's size** (`Composition.tsx` `Thumb`, line ~835). "More Fruit, More Ways?" (with "More Ways?" in
   trap red) is a which-is-bigger question whose payoff is sol2 L8 ("took ways AWAY, from 28 down to 19"). A kid who counts
   6 apples alone (28, choice C, the bank's tempting trap) reads it as "fewer than 28". That rules out C, D and E and leaves
   7 or 19. It is the same leak the orchestrator removed from the intro. Fix: the hook lines become
   `Fill Every` / `Tray?` (second span still red, same 78 px). "Fill Every Tray?" shares no word with the title (Share,
   Apples, Oranges, Pieces, Each), isn't in hooks.txt and matches the figure (three empty 4-slot trays with "?").
   Avoid "Who Gets …?": two batch videos already use it. Update meta/brief title pairs and the hooks.txt row to match.
2. NICE: sol2 L2 (8 spots row). The brief asked for Ann/Ben/Cy labels under the three apple groups. Without them a kid
   doesn't see why the bars make a share. Add 48 px grey labels "Ann", "Ben", "Cy" centred under each group (y ≈ row + 70),
   moving with the bars when they hop. Keep "8 spots" and "pick 2 spots" where they are, and put no group counts.
3. NICE: recap sign-off "Enjoy your snack!" is the same closer as 2026-11-29-fruit-fans-all-three (hooks.txt). Change
   the spoken L3 and the `SignOff` text to "Packing lunch boxes tomorrow? Count the apples first. Have fun packing!" (re-voice L3 only; "Happy sharing!" is taken by candy-empty-pile).
4. NICE: verify.py still comments the old hook ("Which shares more ways: six apples alone…", `assert 28 > 19` labelled
   "Hook"). Relabel it as the sol2 L8 drop so the file doesn't document the removed leak as the hook.

## Fixed
1. MUST thumb hook: done ("Fill Every / Tray?", hooks.txt corrected row appended; thumb checked).
2. NICE Ann/Ben/Cy labels under spots: already in code; fixed their collision with "8 spots" (moved to y=500, ends at L3). Checked on stills.
3. NICE sign-off: done ("Packing lunch boxes tomorrow? Count the apples first. Have fun packing!", L3 re-voiced, SignOff text, voice check and name_check pass, words.json rewritten).
4. NICE verify.py hook comment: done, verify passes.
Duration 297.9 s (chapters unchanged, meta description still matches). Text sizes < 48: only a Lock icon.
