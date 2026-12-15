# Review: 2026-12-14-self-powers-end-six (Opus, fresh)

Verdict: **FIXES 3 MUST + 5 NICE**. Math is correct: I re-solved it blind and got 15 (D); the variant gives 6
(2, 18, 22, 38, 42, 58); verify.py passes; all four trap stories are true as spoken. No answer leaks: before the pause the
board is neutral, 15 and the D ✓ first appear on sol1-add L2, and the variant answer first appears on variant-answer L5.
No figure, so nothing can be off scale. Intro is 7.2 s; the card and choices are up by ~7 s; runtime is 5:26; chapters
match the timeline (all ≥ 10 s); title is 53 chars; the thumb reads at phone size and shares no word with the title.

1. **MUST, name (intro L1, the "Mara's challenge" chip in Composition.tsx, script.md, hooks.txt row).** "Mara" is one
   letter from "Mira" (2026-12-14-coin-over-box-edge, same batch). Rename to **Hazel**: it is in no hooks.txt row and no
   narration.json, and its two clear syllables are TTS-safe. Re-voice intro L1 and run name_check.
2. **MUST, hook wording (intro L1).** "Can you catch every…" repeats 2026-12-14-jumps-average-thirty ("Can you catch every
   jump?") and is close to square-tip-line ("Can you catch her slip?"). New line (12 words, no method, no size claim, no
   choice ruled out): **"Hazel's challenge: fifty giant powers. How many of them end in six?"** Update the hooks.txt row.
3. **MUST, rule not exactly true (sol2 L5–L6).** "Every other even number is two more than a multiple of four. Its power is
   n squared, times a stack ending in six." Bin 2 then holds 10, 30 and 50, and their stack ends in 0, not 6. (L4 drops 20
   and 40 from bin 1 the same way, but bin 2 never does.) New L5: **"The other even numbers are two more than a multiple
   of four. Set aside ten, thirty and fifty: they end in zero."** Visual: chips 10, 30, 50 drop into bin 2 on their words,
   then fade red and leave, like 20/40 in L4. L6 stays as it is.
4. **NICE, traps L5 sync.** `blinkB` fires on 'eights', the last word (frame 131 of 141), so 8, 28 and 48 blink off only
   during the hold. The card also writes "8, 28, 48", which this line never says. Trigger the blinks at
   `wd(scene, 4, 'skipped')` +0/+6/+12, and drop the "8, 28, 48" row (the board blink already shows them).
5. **NICE, near-twin wording (2026-11-17-units-digit-self-powers).** sol1-four L1 "Powers of four end in four, six, four,
   six" is word for word the twin's sol1-terms line, and recap L1 "…so find where each power lands" is the twin's recap
   line. New sol1-four L1: "Keep multiplying by four: the last digit swings four, six, four, six." New recap L1: "The big
   idea: last digits of powers go round a short loop, so ride the loop." Change the recap label from "find where the power
   lands" to "ride the loop".
6. **NICE, answer readability (sol1-add L2, variant-answer L5).** For the first ~8 frames the confetti burst covers the
   15 and the 6 inside the Answer circle (see the line-end stills). Render the confetti behind the Answer (lower zIndex),
   or start it 6 frames after the digit lands.
7. **NICE, asked L2 layout.** The bottom of the goal pill "count the n with nⁿ ending in 6" (centre y ≈ 805) touches the
   top of the caption box (y ≈ 850). Move the pill centre to y ≈ 760 and the "?" box above it to y ≈ 690.
8. **NICE, trap chips.** The red strike line runs through the chip text ("E · 20", "C · 13", "B · 12"), and the letter
   and number are hard to read at phone size. Draw the strike 20 frames after the chip appears, or at 60% opacity, so the
   choice reads first.

## Fixed
1. Name: Mara -> Hazel (narration, chip, script.md, hooks.txt row appended): done.
2. Hook line: "Hazel's challenge: fifty giant powers. How many of them end in six?": done.
3. sol2 rule: "The other even numbers are two more than a multiple of four." + new line "Set aside ten, thirty and fifty: they end in zero." (sol2 now 10 lines; cues re-indexed); chips 10/30/50 drop into bin 2, go red, leave; verify.py asserts added: done.
4. Traps L5 blinks keyed to 'skipped' +0/6/12, "8, 28, 48" row dropped: done.
5. Near-twin wording (sol1-four L1, recap L1 + label "ride the loop"): done.
6. Confetti starts 8 frames after the answer lands (both scenes): done.
7. Asked L2 layout: goal pill y 760 -> 715, "?" box 640 -> 590: done.
8. Trap strike delayed to >= chip + 20 frames: done.
