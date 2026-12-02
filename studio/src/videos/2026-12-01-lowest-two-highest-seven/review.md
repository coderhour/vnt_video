# Review: 2026-12-01-lowest-two-highest-seven

Verdict: **FIXES 2 MUST + 4 NICE**. Math is correct: I re-solved it blind and brute-forced it (302; the variant gives 24),
and `verify.py` passes. Every trap story holds as spoken: 46 = 1296 − 2·625; 256 = 4⁴ codes with no 2 and no 7;
671 still counts 2233; 1040 = 1296 − 256 still counts 2222. Nothing leaks before the reveals. The chapters are 0:00 / 1:04 /
2:43 / 3:34 / 4:25 / 4:47 / 5:16, all ≥ 10 s, and match timeline.json. Duration 5:38. The title is 59 chars. The thumb
hook shares no word with the title. The pinned comment is present. The hook is distinct in hooks.txt.

1. **MUST: intro too long, question card lands at 9.2 s.** intro L1 runs 242 frames (8.07 s) + hold 0.3, so `question`
   starts at 9.17 s. Replace the intro line (13 words, about 7 s at this voice's rate of about 0.54 s/word):
   `"Leah's code: smallest two, largest seven. More codes than days in a year?"`
   Caption: `Leah's code: smallest 2, largest 7. More codes than days in a year?`. Keep hold 0.3 and the pill "More codes
   than 365 days?" (the old line didn't voice 365 either). Update the hooks.txt row and script.md to match. Re-run tts for
   this line, then check that `question`
   starts at ≤ 7.6 s, so the card and choices (entering on "Hi, I'm Vantee.") are up by ~8 s. If the new take still
   runs over 7.3 s, drop "Leah's" (and the "Leah's code" tag on the strip):
   `"Smallest digit two, largest seven: more codes than days in a year?"` (12 words).
2. **MUST: sol2 L5, where does 4⁴ come from? (kid test).** The line says "five to the fourth minus four to the fourth",
   but the screen never shows what 4⁴ counts. The band also stays labelled "digits 2 to 7" while the 7 tile is dimmed.
   Visual-only fix (no re-voice):
   (a) make the `digits 2 to 7` Label (Composition.tsx Sol2, `x=470 y=320`) follow the band: "digits 3 to 7" from L3
   (index 2) + 20 until L4, "digits 2 to 6" from L5 (index 4) until L6;
   (b) on the word "four" (2nd "four" of line index 4), also dim the 2 tile, so the band briefly shows 3–6, until
   "sixty-nine";
   (c) add two muted 48 px labels under the `5^4 - 4^4 = 369` row at y ≈ 570, x = 980:
   "5⁴: digits 2–6" (start on "five") and "4⁴: digits 3–6, no 2" (start on the 2nd "four", x ≈ 1400).
   Check that they clear the `671 − 369 = 302` row at y = 620. If they don't, move that row to y = 660.
3. NICE: traps L1–L2 (A, 46). The brief asks to strike the `1296 − 625 − 625 = 46` row once `46 + 256 = 302` is up. The
   current Strike (x 140, y 212, w 250) strikes the "A 46" header chip on "three" instead. Either strike the row at y ≈ 330
   (w ≈ 620) or keep the chip strike, but it lands at the very end of L2. Move its start to `wd(scene,1,'add')`.
4. NICE: variant-answer L2. "three spots for the one, two for the five" is never shown, so the kid does not see that the
   other two spots must be one 1 and one 5. Add a small 3-tile strip `1 5 M` (scale 0.5, at y ≈ 260, centred above
   nothing else) on "One middle digit", the same way sol1-two uses `2 7 M M`.
5. NICE: thumb. The figure labels "lowest" / "highest" repeat two title words ("Lowest Digit 2, Highest 7"). Change them
   to "smallest" / "largest" (as in the intro), so the thumb adds words instead of echoing the title.
6. NICE: traps A row KaTeX spacing reads `1296 −625 −625= 46`. Each part is its own Tex span, so the binary minus loses
   its spacing. Write the parts as `1296`, `-\,625`, `-\,625`, `=\,46`, or use `{-}\;625`.

Checked and fine: no 302 / 192 + 96 + 14 / ✓ before sol1-total L2. Before the pause, only the choice chips show 256.
The variant card shows no 24 / 18 / 6. Every number appears on its spoken word (`wd()` timing). Captions are ≤ 2 lines.
Nothing is below y ≈ 860 (the case cards end at ≈ 815). The answer chimes sit at line end.

## Fixed
1. done: intro now "Smallest digit two, largest seven. More codes than days in a year?" (the Leah's version still ran 8.0 s, so the fallback was used; "Leah's code" chip removed); question starts at 7.27 s; hooks.txt row updated; script.md regenerated; chapters re-copied into meta.json.
2. done: band label follows the band (3 to 7 / 2 to 6 / 3 to 6), 2 tile dims on "four" until "sixty-nine", labels "5⁴: digits 2–6" and "4⁴: 3–6, no 2" added; final row moved to y=680.
3. done: row strike at y=332 on "add".
4. done: 1 5 M strip on "middle" in variant-answer L2.
5. done: thumb labels smallest / largest.
6. done: KaTeX spacing on the A row.
