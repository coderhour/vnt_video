# Build brief: 2026-12-21-seven-digit-code

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c4-100` (difficulty 5, counting).
Answer **2160** (choice C, index 2). Variant (5-digit code, keys 1–4, all four used, no equal neighbours) answer **144**.
App-first: `meta.json` has `"mp4": "pending"` (no full render). `narration.json` (51 lines, caption_digits + caption overrides)
and `verify.py` are the contract: don't change maths or meaning; reword only for TTS mishears and list each reword.
Hook pattern: real-world setup (Maya's lock code). Sign-off: "Happy solving!" (`SignOff text="Happy solving!"`).
Title: "7-Digit Code, All 4 Keys: How Many? | AMC 10 Counting". **Thumb hook: "Think It's 2148?"** (2148 in red).
Fill `CHAPTERS` in meta.json description with the tts.py chapter lines.

## Visual language for this video
- Digit colours (keep fixed all video): 1 = `#0cc281` green, 2 = `#7b61ff` purple, 3 = `#f59e0b` orange, 4 = `#3b82f6` blue.
  Digits drawn white, bold, ≥ 72 px, inside rounded tiles of their colour.
- **Code row** = 7 rounded slots, 140×140, gap 22 → width 7·140 + 6·22 = 1112, x from 404 to 1516, centre y ≈ 330 (adjust per scene,
  always above y 860). Slots evenly spaced; nothing implies grouping.
- **Keypad** = 2×2 keys (1 2 / 3 4), 120×120 each, used at left in intro/question/variant. A "left out" key is greyed (30 % opacity).
- **Equal-neighbour mark**: a red bracket under two adjacent equal tiles + red ✗. **Take-turns string** = alternating two colours.
- Example strings (all checked in verify.py): GOOD `1213414`, MISSING-4 `1232132`, TAKE-TURNS `1212121`, RING_FAIL `1234231`.
- Counting tallies sit in a right-side panel or a row under the code row, one idea per KaTeX row, ≥ 48 px, ending before x 1880.

## Global "never show before" rules
- 2160 (and any highlight of choice C) never before line 23 (sol1-end, line 2). Chime at the END of line 23.
- 744 not before line 21; 768 not before line 26; 1680 explained only from line 39; no ring drawing before line 40.
- Variant answer 144 never before line 48. Choices row on the question / pause card is fine (it is the question).
- No animation may pass through a string with equal neighbours unless it is the marked bad example.

## Scenes (global line numbers in brackets)
**intro** (chapter "The question", ≤ 8 s): figure from frame 0: keypad (left, x≈200–460, y≈300–560) + empty code row (7 slots) to its right
 (shift code row to x 560–1672). [1] slots pulse once; label "7 digits" under the row. [2] keypad keys light 1→2→3→4 in turn.

**question**: [3] name line, keep keypad + row. [4]–[5] full question card (prompt text in KaTeX/Text ≥ 44 px) above choices row
 A 1680 · B 2148 · C 2160 · D 2184 · E 2916 (`Choices`). Card fully up by ~8 s.

**asked**: two rule pills. [6] "Rule 1: use all four digits" pill, four key tiles each with a small ✓. [7] "Rule 2: no equal neighbours" pill,
 mini row `1 1` with red bracket + ✗. [8] code row shows `1213414` with green ✓ (then) row below `1232132` with red ✗ and a ghost
 blue "4" tile with "missing" label. Both rows fit (two code rows at y≈420 and y≈600).

**try1** (pause, 5 s): `PauseCard` with the question + choices row, `<Countdown seconds={5}>`.

**sol1-all** (chapter "Solution 1: Count, then remove"): code row of 7 empty slots. [10] Rule 1 pill dims/strikes ("set aside"), Rule 2 pill stays.
 [11] slot 1 shows "4" (all four mini keys under it). [12] demo: slot 1 = 2 (purple); slot 2 shows mini keys 1,3,4 and a greyed 2 with ✗ → "3";
 then slots 2–7 each get "3" under them (one by one). [13] row `4 × 3 × 3 × 3 × 3 × 3 × 3 = 4 × 3^6 = 2916`; 2916 boxed (it stays as a
 header chip "rule 2 only: 2916" for later scenes).

**sol1-sort**: four bucket cards left→right: "1 digit", "2 digits", "3 digits", "all 4 ✓" (the last outlined green, "what we want").
 [14] the first three buckets outlined red ("break rule 1"). [15] bucket "1 digit": `1111111` with red neighbour brackets → count **0**.

**sol1-two**: [16] `1212121` built tile by tile, alternating green/purple, arrow "must take turns". [17] grid of the 6 pairs
 {1,2} {1,3} {1,4} {2,3} {2,4} {3,4}, each showing its two strings (e.g. 1212121 / 2121212) small; row `6 × 2 = 12` → bucket "2 digits" gets **12**.

**sol1-three**: [18] four small cards "no 1" "no 2" "no 3" "no 4" → "4 ways". [19] "no 4" card highlighted; keypad with key 4 greyed;
 code row with "3" under slot 1 and "2" under slots 2–7; row `3 × 2^6`. [20] `= 192`; then the six take-turns strings over {1,2,3}
 (1212121, 2121212, 1313131, 3131313, 2323232, 3232323) listed and struck through. [21] rows `192 − 6 = 186` and `186 × 4 = 744`
 → bucket "3 digits" gets **744**.

**sol1-end**: [22] row `2916 − 744 − 12` (744 and 12 fly from their buckets). [23] `= 2160`, bucket "all 4" gets 2160, answer badge
 "C · 2160" (Answer component, chime at end of the line). Hold 1.2 s.

**sol2** (chapter "Solution 2: Inclusion-exclusion"): four "missing-digit" cards in a row: "no 1" "no 2" "no 3" "no 4", header chip 2916.
 [24] "no 4" card gets 192. [25] the other three get 192. [26] row `− 4 × 192 = − 768`. [27] string `1212121` appears; lines draw to
 "no 3" and "no 4" cards (both highlight). [28] red "×2" badge on the string ("subtracted twice"); the other 11 take-turns strings appear
 faintly behind it. [29] row `+ 6 × 2 = + 12`. [30] small "missing 3 digits" card: `1111111` with ✗ → 0. [31] full row
 `2916 − 768 + 12 = 2160` and under it the formula `4·3^6 − 4·(3·2^6) + 6·(2·1^6)` (≤ 1880 px wide). Green check. [32] two pills:
 "Inclusion-exclusion: longer codes, more keys" / "Buckets: see what's removed".

**traps** (chapter "Common traps"): four red trap cards, built in spoken order E, B, D, A, each with its sum:
 [33] E 2916 = `4 × 3^6` "nothing removed". [34] B 2148 = `2916 − 768`; [35] a ghost green "+ 12" slot in the gap, "forgot to add back".
 [36] D 2184 = `2916 − 744 + 12`; [37] "+ 12" circled red; [38] corrected beside it: `2916 − 744 − 12 = 2160` (green, small).
 [39] A 1680 card. [40] the 7 slots bend into a ring (centre (960,430), radius 240, slots 110×110), arrow from slot 7 back to slot 1 with
 "≠" ("ring rule": not in our question). [41] back to a straight code row `1234231`, first and last tiles both green "1" highlighted,
 green ✓ "still counts". (verify.py: 480 such codes = 2160 − 1680; do not show 480.)

**variant** (chapter "Your turn"): keypad + 5-slot code row (5·140 + 4·22 = 788 wide). [42] the row. [43] the two rule pills.
**try2** (pause 5 s): variant question + `<Countdown seconds={5}>`.
**variant-answer**: rows one by one: [45] `4 × 3^4 = 324`. [46] `3 × 2^4 = 48`, then `4 × 48 = 192`. [47] `+ 6 × 2 = 12`.
 [48] `324 − 192 + 12 = 144` boxed, green badge "144", chime at line end.

**recap** (chapter "Recap"): [49] card "Use every digit? Count without that rule first." [50] second row "Remove the misses, add back the doubles."
 [51] `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Thumb (`Thumb`, lib/Thumb.tsx ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "Think It's **2148**?" at 96 px, 2148 in red `#ef4343`. Figure: the 2×2 keypad (left) and a big
7-slot code row filled with `1213414` in the digit colours, plus one small red-bracketed `1 1` ✗ chip below it. No answer, no captions,
no choices. Hook shares no word with the title. Check at 0.25 scale.

## Title + thumb pairs considered
1. "7-Digit Code, All 4 Keys: How Many? \| AMC 10 Counting" + "Think It's 2148?" **(chosen)**
2. "Use All 4 Digits, No Twins Side by Side \| AMC 10 Counting" + "Code Count?"
3. "Think It's 2148? The Add-Back Trap \| AMC 10 Counting" + "Every Key Used?"
4. "Seven-Digit Codes With All Four Keys \| AMC 10 Counting" + "1, 1 Not Allowed"
5. "Count 7-Digit Codes: No Equal Neighbors \| AMC 10 Counting" + "Use All Four?"
Pair 1 beat 3: the title carries the concrete story (7 digits, 4 keys) and the thumb carries the trap, so the two don't repeat each other.
