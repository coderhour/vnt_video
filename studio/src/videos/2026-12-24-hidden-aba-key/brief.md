# Builder brief: 2026-12-24-hidden-aba-key

Question `amc_practice_amc10_counting_template:c5-078` (AMC 10, level 4): strings of 7 letters from A, B, C that contain ABA.
Answer **370, choice C** (index 2). Variant: 6 coin flips containing HTH → **27**.
`verify.py` asserts every number below by brute force. 60 narration lines.
Hook pattern: **real-world setup** (a door that opens on A, B, A). Sign-off: `<SignOff text="See you at the next one!" />`.
Line numbers below start at 0 within each scene.

## Packaging
Five title + thumb-hook pairs considered:
1. **"7 Letters, Hidden ABA: Not 405!" + "Counted Twice?"** (chosen)
2. "Think It's 405? Look for ABA Again" + "Counted Twice?"
3. "7 Presses Open This Door: How Many Ways?" + "Find the Key"
4. "When Two ABAs Share a Letter" + "One or Two?"
5. "How Many 7-Letter Strings Hide ABA?" + "Think It's 405?"

Pair 1 beats pair 2 because it names the actual problem (7 letters, ABA) and still names the trap; the thumb then says why 405 fails.
Full title: "7 Letters, Hidden ABA: Not 405! | AMC 10 Counting". 405 is a wrong choice, so it does not give the answer away.

## Shared visuals
- **Strip:** seven rounded tiles in a row, 120 px wide, 16 px gaps (total 936 px), centred at x = 960, tile letters ≥ 72 px.
  Spot numbers 1–7 in grey under the tiles (≥ 48 px). Tile i has its centre at x = 552 + 136·(i − 1).
- **Key:** a frame exactly 3 tiles wide (392 px) with letters A B A. Start spot k puts its left edge at x = 492 + 136·(k − 1), k = 1…5.
  Draw a key on a finished strip as a bracket: first key ABOVE the tiles, second key BELOW, so shared tiles stay readable.
- Free tiles: dashed grey outline with "×3" (never a letter, or it looks fixed).
- Colours: first key green `#0cc281`, second key purple `#7b61ff`, third key orange, shared tile split green/purple, traps red
  `#ef4343`, correct answer `#21c45d`.
- Show patterns on screen as ABA / HTH, without commas.

## Global rules
- 370 may appear only as an unmarked choice (question, try1) until sol1-triple line 4. Then the badge, and the chime at the END of the line.
- Never show a letter pattern where two keys start one step apart as if it were valid: show the clash with a red "B or A?" tile only.
- The key moves from start to start in steps (1→2→3→4→5). Rest on tiles, never between two tiles.
- 405 appears first in the choice row, then on sol1-starts line 4. 36 and 369 as a running total only on sol1-pairs line 8.
- 27 as the variant answer appears only on variant-a line 5. (The 27 in sol1-pairs and in sol2 "27 openings" is a different number.)
- Every spoken number is on screen at that moment, ≥ 48 px. Stage stays above y ≈ 860.

## Scenes
1. **intro** (2 lines, ≤ 8 s). A door with a three-button keypad A, B, C and a seven-slot display, on screen from frame 0.
   Line 0: buttons A, B, A light in turn on the words and the lock glows green. Line 1: the seven slots show "?", pill "7 presses".
2. **question** (5 lines). Line 0: name line, the full question card is already coming in (up by ~8–10 s). Card text: "How many strings of 7
   letters, each A, B or C, contain ABA as three consecutive letters somewhere?" Line 1: highlight "7 letters" and "A, B or C", empty
   strip below. Line 2: highlight "ABA … somewhere", key frame rests on the strip. Lines 3–4: choices A 343, B 369, C 370 on
   line 3, D 405, E 1817 on line 4.
3. **asked** (2 lines). Line 0: chip "key = ABA", three neighbouring tiles light up. Line 1: chip "2 keys in a string → still 1 string"; do not show
   ABABA yet (the overlap is the aha of Solution 1).
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-starts** (5 lines). Line 0: strip and key. Line 1: key steps through starts 1–5 on the spoken numbers, counter 1…5. Line 2: key rests at
   start 2, the four other tiles (1, 5, 6, 7) dashed with "×3". Line 3: row `3·3·3·3 = 81`. Line 4: row `5 × 81 = 405`, then a red "wait!" pill.
6. **sol1-pairs** (9 lines).
   - Line 0: strip `A B A B A C C`; green bracket above tiles 1–3 on "spot one", purple bracket below tiles 3–5 on "spot three".
   - Line 1: tile 3 pulses split green/purple; tag "counted ×2".
   - Line 2: tag `2 − 1 = 1`. Strip moves up; a small table opens with the columns "steps apart", "pairs", "strings each", "total".
   - Line 3: keys at starts 1 and 2; tile 2 needs B (first key) and A (second key) → red clash "B or A?". Table row: 1 step, impossible, 0.
   - Line 4: pairs (1,3), (2,4), (3,5) shown one after another as `ABABA` blocks at tiles 1–5, 2–6, 3–7.
   - Line 5: 5 locked, 2 dashed; `3·3 = 9`, `3 × 9 = 27`. Table row: 2 steps, 3 pairs, 9 each, 27.
   - Line 6: pairs (1,4) `ABAABA_`, (2,5) `_ABAABA` = 3 steps; (1,5) `ABA_ABA` = 4 steps.
   - Line 7: 6 locked, 1 dashed; `3 × 3 = 9`. Table row: 3 or 4 steps, 3 pairs, 3 each, 9.
   - Line 8: `27 + 9 = 36`, `405 − 36 = 369`.
7. **sol1-triple** (5 lines). Line 0: strip `A B A B A B A` with three brackets (1–3 green, 3–5 purple, 5–7 orange; middle one below). Line 1: tally
   `+3` (starts 1, 3, 5), then `−3` with the pairs (1,3), (3,5), (1,5) written out. Line 2: `3 − 3 = 0`, then `+1`. Line 3: `369 + 1 = ?`.
   Line 4: Answer badge **370, C**, confetti, chime at the end.
8. **sol2** (14 lines). Left: strip with the key at the current spot; right: five group boxes "first key at 1 … 5" filling up.
   - Line 0: the door from the intro returns, opening on the first key. Line 1: five empty boxes.
   - Line 2: key at 1, four dashed after; `81`. Line 3: key at 2; start 1 is one step away (small red "no fit"); `3 · 27 = 81`.
   - Line 4: key at 3; openings `3·3 = 9`; opening A B turns red and joins the A at tile 3 into an earlier key. Line 5: `8 × 9 = 72`.
   - Line 6: key at 4; `3·3·3 = 27` openings; the four bad ones listed: `ABA, AAB, BAB, CAB` (the last three end in AB, which joins the A
     at tile 4). Line 7: `27 − 4 = 23`, `23 × 3 = 69`.
   - Line 8: key at 5; `3·3·3·3 = 81` openings, no letters after. Line 9: three lists: `_ _ A B` 9, `A B A _` 3, `_ A B A` 3.
   - Line 10: ABAB flashes in the first two lists; `9 + 3 + 3 − 1 = 14`. Line 11: `81 − 14 = 67`.
   - Line 12: `81 + 81 + 72 + 69 + 67 = 370` ✓ green. Line 13: chip "Sort by what happens first".
9. **traps** (5 lines), one red card each:
   - D 405: `5 × 81 = 405`, with a mini ABABACC tagged "counted ×2".
   - B 369: `405 − 36 = 369`, with ABABABA tagged "counted 0 times".
   - A 343: `405 − 27 − 27 − 9 + 1 = 343`, second 27 in red; side note "lose 1 count, not 2". (Our reading; the bank has no note for it, so keep
     "what you'd get if".)
   - E 1817 (lines 3–4): line 3 card "no ABA anywhere"; line 4 `3^7 = 2187`, `2187 − 370 = 1817`.
10. **variant-q** (2 lines). Six coin slots (flips 1–6). Line 0: coins flip in to "?". Line 1: chip "contains HTH", "64 lists" with `2^6 = 64`.
11. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant visible.
12. **variant-a** (6 lines). Line 0: HTH frame steps through starts 1–4. Line 1: `2·2·2 = 8`, `4 × 8 = 32`. Line 2: starts (1,3) `HTHTH_`,
    (2,4) `_HTHTH`; `2 + 2 = 4`. Line 3: starts (1,4) `HTHHTH`; `1`. Line 4: `4 + 1 = 5`, `32 − 5 = ?`. Line 5: **27**, chime at the end.
13. **recap** (3 lines). Line 0: ABABA with two brackets sharing the middle A. Line 1: `405 − 36 + 1 = 370`, with labels "pairs" and "triple".
    Line 2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook **"Counted Twice?"** at 96 px ("Twice?" in red). Figure: five big tiles A B A B A, green bracket above tiles 1–3, purple
bracket below tiles 3–5, middle A split green/purple. No 370, no 405, no choices, no captions.
