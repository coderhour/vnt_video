# Review: 2026-12-14-treehouse-lock-code (Opus, independent)

Verdict: FIXES 2 MUST + 4 NICE. Math is right: I re-solved it blind as the 4-cycle coloring count (k−1)^4 + (k−1): 81 + 3 = 84 and 256 + 4 = 260.
verify.py gives OK (36 + 48, 108 − 24; variant 80 + 180, 320 − 60). Every trap story is true as spoken (24 = 4·3·2·1, 108 = no
first/last rule, 72 = last letter always 2, 81 = 3^4). No answer leak: 84 first shows at sol1-total L2, 260 at variant-answer L5, and
the trap and variant cards show no answers. The question card and the five choice chips are up by 8 s (frame 240). The intro is 6.2 s.
The title is 60 chars. The thumb ("First ≠ Last Too!" + A B ? ? strip) only restates a rule of the problem. It doesn't name the method
or show 84, and it shares no word with the title. Chapters are each ≥ 10 s and match the timeline. Total length 5:06.
Near-twins (tiles-three-colors, grid-coloring) don't share any scenes or wording: they use a tile/state table and a grid, and this
video uses a lock strip and two cases. "Lily" is the bank's name. It also appears in land-on-step-three, which is fine to keep.

1. **MUST: "five letters" is wrong. The variant is still a 4-letter code, with letters A–E to pick from.**
   - narration.json `variant.chapter` "Your turn: five letters": change it to **"Your turn: letters A to E"**.
   - `variant-answer.chapter` "Five letters: the answer": change it to **"A to E: the answer"**.
   - The scene pill on screen reads the chapter, so it changes too. Chapter names aren't voiced, so no TTS rerun is needed.
   - meta.json description: change the chapter lines to match. Change "Then try a five-letter version yourself." to
     **"Then try it with five letters to pick from, A to E."**
   - A kid who reads "five letters" will count 5-slot codes.
2. **MUST: sol2 L4 jumps a step.** "In those, the first three letters are all different" never says why the 3rd can't equal the 1st.
   The reason: the 4th letter is a copy of the 1st, and the 3rd sits next to it.
   - Split L4 into two lines:
     - "In those, the last copies the first. The third sits next to it, so it can't match the first either."
     - "So the first three letters are all different. Four times three times two is twenty-four."
     - Caption override for the second line: "So the first 3 letters are all different. 4 × 3 × 2 = 24."
   - Retime: the copy arrow goes on "copies", and the "3 letters, all different" label goes on "all different" of the new line.
     The red `4 × 3 × 2 = 24` row goes on the new line.
   - The scene adds about 3 s.
3. NICE: question card (question L1–L2). The prompt text mixes weights: the parts not yet highlighted render bold
   ("Lily makes a code of", "How many codes can she make?"), and the parts about to be highlighted render regular. Render all the
   text at one regular weight, and let only the highlight bands (L2/L3) go bold.
4. NICE: sol1-setup L2–L4 / question L3 / variant L2. The small "≠" glyphs under the neighbor arrows and on the dashed arcs render
   at about 40 px. Raise them to 48 px. There's space under the arrows (y ≈ 300 → 310).
5. NICE: traps L8. The A B C D tray starts on "all four", the last words of the line, so the chips are still popping at line end
   (C half-size, D missing in the line-end still). Start the tray at `wf(scene, 7, 'first letter')`, with the 4-frame stagger.
6. NICE: the sign-off "Invent a lock code with a friend, and count your choices." is close to
   lowest-two-highest-seven's "Make up a code for your own lock…".
   - Suggested: "Make a secret code with a friend, and count the ways. Catch you at the next puzzle!"
   - Update `SignOff` text only if the end changes.

## Fixed
1. MUST done: chapters "Your turn: letters A to E" / "A to E: the answer"; meta description chapters and "five letters to pick from, A to E" updated.
2. MUST done: sol2 L4 split into two lines (copy/3rd-can't-match, then all different + 4x3x2=24); cues retimed (copy arrow, label, red row, later lines shifted); scene +~4 s.
3. NICE done: question card text at one regular weight, only highlight bands bold (MarkReg).
4. NICE done: "≠" glyphs raised 56 -> 72 px (arrows, arcs, neighbor marks).
5. NICE done: traps L8 tray starts on 'first letter'.
6. NICE done: sign-off line reworded ("Make a secret code with a friend, and count the ways."); SignOff text unchanged.
Duration 311.3 s. TTS check, name_check OK, words.json regenerated, all stills read.
