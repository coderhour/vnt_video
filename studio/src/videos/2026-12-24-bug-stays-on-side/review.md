# Review: 2026-12-24-bug-stays-on-side
Checked: verify.py (42, variant 48), both still passes (line end and mid-line), the thumb, extra frames of both answer reveals, sol2-count and recap. No parent leftovers, no leaks.

1. MUST, asked: the answer choices are missing (the checklist wants question, choices and figure there). Fix: move the panel rows up, add the choice row below.
2. NICE, try1: the question card touches the chapter pill (pill ends at y ≈ 114, card starts at 116). Fix: card at y = 124.
3. NICE, sol2-all L4: the voice says "Two hundred fifty-two!", the caption says "That's 252 in all." Same meaning; "1. 252!" would read as a factorial. Leave.

## Fixed
1. asked: rows moved up, `ChoiceRow` at y = 722; the card and the choices don't overlap.
2. try1: card at y = 124, clear of the pill and of "Pause & try it!".
3. Left on purpose.
