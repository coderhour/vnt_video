# Review: 2026-11-29-zoe-red-blue-tiles (independent, SKILL §8)

**Verdict: FIXES, 2 MUST + 8 NICE (MUST 1 since resolved by the new words.json). No math error.**

Checked: re-solved blind (brute force: 34 for 4R+4B, 16 for 5R+3B), `verify.py` passes (34 = C, variant 16). Every step in
sol1, sol2 (8×3 + 5 + 5), the traps (70 = C(8,4); 22 = equal counts; 32 = 34 − 2 zigzags; 36 = 70 − 34 rule-breakers) and the
variant (6 + 6 + 4) is true as spoken. Rendered all 48 line stills + the thumb from the **current** source, so the last sol1-cuts
column tweak is covered: the 3 columns fit (the "1 + 1 + 1 + 1" row ends at x ≈ 1824, no overlap). No answer leak (34 / ✓ C only at
sol1-unequal L5, 16 only at variant-answer L5, no choices on the variant). Question card + choices are up at 7.1 s, intro 7.1 s,
duration 5:45, chapters all ≥ 10 s and match meta, title 52 chars, description has "(Level 5 of 5)" + chapters, pinned_comment present.

Timing check method: `words.json` places words by letter count, but `words.json` `:segs` (real speech segments from silencedetect,
confirmed with ffmpeg on the WAVs) show the TTS pausing after every comma in the number lists, so the estimates drift **15–35 frames
early** in exactly those lines. Times below are frames relative to the line start; "seg k" = `segs[k][0]` of that line.

## MUST

1. **RESOLVED at the source (orchestrator, after this review): cue timing.** `words.py` now uses whisper word timestamps and
   `words.json` was regenerated. Re-checked against the speech segments: sol1-cuts L5, sol1-unequal L3, sol2 L5/L8 and
   variant-answer L2 now land on their words, and since every cue goes through `wf()` no code change is needed. Remaining
   nit → NICE 11. (The original finding: letter-count estimates ran 15–35 f early in comma-separated number lists.)

2. **sol2 L4: the red "ghost" tiles miss the board slots.** `SLOT_X = [545, 855, 1075, 1295]` is from an older board layout. The
   board `'e BB i B i B e'` (80 px tiles, gap 10, bgap 40, 890 wide, centered at 960) puts its slots at x = 515, 845, 1085, 1325, so
   the ghosts sit 10–30 px off and half-cover the slot outlines (visible in the L4 still). Fix: `const SLOT_X = [515, 845, 1085, 1325];`
   (delete the stale `BX`).

3. **Thumb hook shares a key word with the title.** Title "Red & Blue Tiles: Never 3 in a **Row**? | AMC 8 Counting", thumb "How
   Many **Rows**?". Fix: `lines={['Count', <span key="u" style={{ color: RED }}>Them All?</span>]}` ("Count Them All?": no shared word,
   3 words, no answer). The figure stays as it is (it reads well at 320 px).

## NICE

4. **Captions mix "one" and "1"** (tts.py keeps a lone "one" as a word): "3 blocks: one, 1, 2. 1, 2, 1. Or 2, 1, one. 3 ways." and
   "4 blocks: one, one, one, one. One way." Add `"captions"` overrides in `narration.json` (no re-voice), at least:
   - "Three blocks: one, one, two. …" → `3 blocks: 1, 1, 2. 1, 2, 1. Or 2, 1, 1. 3 ways.`
   - "Four blocks: one, one, one, one. …" → `4 blocks: 1, 1, 1, 1. 1 way. 1 block of 4 isn't allowed.`
   - "Either color can go first, …" → `Either color can go first, so double it. 1 plus 9 plus 1 is 11, times 2, 22.`
   - "So there's no doubling. …" → `So there's no doubling. Red 2, blue 3: 1 times 3, 3. Red 3, blue 2: 3 more.`
   - "One plus six plus one is eight, …" → `1 plus 6 plus 1 is 8, for each of the 3 blue cuts. 8 times 3, 24.`
   - "Red three, blue two: three times two, six. …" → `Red 3, blue 2: 3 times 2, 6. Red 3, blue 3: 3 times 1, doubled, 6.`
   - "Equal counts first. …" → `Equal counts first. 2 red blocks and 2 blue blocks: 1 way times 1 way, 1.`
5. **KaTeX unary-plus spacing**: separate parts like ``T`+ 1` `` render as "1 +1 +2" and "24 +5 +5", but ``T`2`, T`+`, T`2` `` gives
   "2 + 2". Write each such part as ``T`{}+ 1` `` (binary spacing) in sol1-cuts (lab rows), sol1-equal L4, sol2 L5/L8,
   variant-answer L4.
6. **sol1-equal L3**: the row reads "4 & 4 : = 1". Use ``[T`4 \,\&\, 4:`, …], [T`1 \times 1`, w(2,'one')], [T`= 1`, w(2,'one')]``,
   or drop the "=": ``[T`1`, w(2,'one')]``.
7. **Confetti covers the answer.** variant-answer L5: `<Confetti x={800} y={640}>` bursts over the "16" box (still shows "1̶6").
   Move it to `x={1250} y={600}` (around the "16 rows" chip). Same for sol1-unequal: `x={960} y={420}` → `x={1400} y={500}`.
8. **Kid test, "where from" on a few counts** (voice, needs a re-voice of these lines only):
   - sol2 L6: "Blue in two blocks: red in two blocks, one inside, plus either end, two ways. Or in three blocks, three ways. That's five."
   - sol2 L7: "Blue in four blocks: red in three blocks, three ways. Or in four, one end left to pick, two ways. Five again."
   - variant-answer L1: "… Or four blocks, with the two in any of four spots, four ways."
   (Keep each caption ≤ 2 lines; split a line if needed.)
9. **Hook pattern is very close to grandma-candy-table's** ("Grandma's round-table rule: …" vs "Zoe's tile rule: …"), and Zoe has no
   rule in the problem. E.g. "Four red tiles, four blue, and never three alike in a row. Guess how many rows!" (no size claim,
   no method).
10. **traps L3**: the label "4 blocks each: 2 rows" pops on "four", before "two zigzag rows". Split it: "4 blocks each" at
    `w(2,'four')`, ": 2 rows" at `w(2,'zigzag')`.
11. **sol1-cuts L6 (new words.json)**: whisper merged the first spoken "one" (seg at 37) away, so the four "one"s map to 59/82/104/135
    and the 4th `+ 1` pops on "One way" (≈ 22 f late each). Cue the `1 + 1 + 1 + 1` parts by segment instead: `1` at line from + 37,
    `+ 1` at + 59, + 82, + 104 (`segs[1..4][0]` of `sol1-cuts:5`).

## Fixed

1. MUST 1 (early cues): done. The regenerated whisper `words.json` lands every listed cue on its word (checked each `wf` call against the new frames: sol1-cuts L5 / L2, sol1-equal L4, sol1-unequal L3, sol2 L3-L8, variant-answer L1-L4, question L4 within ~0.5 s). One word-timing bug remains in `words.py`: sol1-cuts L6 drops the first "one" (segs 37/59/82/104, words.json 59/82/104/135/135), so those four cues use `ones4` (first = second - 22 f). sol2 L6 `= 5` now keyed to "five". No segment helper added.
2. MUST 2 (ghost slots): done, `SLOT_X = [515, 845, 1085, 1325]`, stale `BX` deleted; the ghosts sit on the slots in the stills.
3. MUST 3 (thumb hook): done, "Count / Them All?" (hooks.txt line updated).
4. Captions "1" vs "one": done, 7 `captions` overrides in narration.json (no re-voice).
5. KaTeX unary plus: done. `{}+ n` in sol1-equal L4, sol2 L5, sol2 L8, variant-answer L4; in sol1-cuts the rows are tight, so they use `+\,n` (full binary spacing made the 3-block column touch the 4-block column).
6. sol1-equal L3 row: done, now "4 & 4 : 1".
7. Confetti: done (sol1-unequal x=1400 y=500; variant-answer x=1250 y=600); the answer boxes are clear.
8. "Where from" lines: done, sol2 L6, sol2 L7, variant-answer L1 reworded and re-voiced. Caption of variant-answer L1 is 3 lines (stage is clear there: rows end at y 290); not split, to keep the line indexes.
9. Hook: done, "Four red tiles, four blue, and never three alike in a row. Guess how many rows!"; intro cross now on "alike".
10. traps L3 label: done, "4 blocks each" on "four", ": 2 rows" on "zigzag".
Also: traps L2 "It misses" mis-heard as "and misses" by the voice check, reworded to "That misses". Duration now 5:54 (354.2 s); chapters in meta.json description updated. tts check: all lines match; name_check ok; verify.py passes.
11. variant-answer L0 caption (3 lines): done, split into two lines at "three ways." (L0 "Five reds need at least three blocks: …three ways." / L1 "Or use four blocks, with the two in any of four spots, four ways."; "Or four" was heard as "for four", so "use" was added). All VarAnswer cue indexes for old lines >= 1 shifted +1, the 4-blocks row now keys to new L1. "Three blues…" (L2) still fits 2 lines. tts check all lines match, name_check ok, words.py rerun (49 lines), stills OK (no FAILED), duration 356.1 s, Recap chapter now 5:35 in meta.json.
