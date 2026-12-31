# Review: 2026-11-24-find-the-pattern (fresh check, 2026-12-31)

Maths: `verify.py` and `challenge_verify.py` pass; every number, wheel, tile and chip letter on screen agrees with the narration. No answer shows before it is spoken.
Timing: words.json matches the narration word for word; the re-recorded line ex1:0 was compared with the loudness of its audio and the light beats line up.

1. MUST ex2-solve line 4: the 3-line caption covers the choice chips and the 42 spot. Fix: strip, wheel and chips up, all above y = 765.
2. MUST ex2-solve line 0: the "signal" tag overlaps the 2025 tile. Fix: tag under the strip.
3. MUST ex2-solve line 4: the "why?" pill covers the tops of the strip tiles before they fold. Fix: pill under the strip, on the left.
4. MUST ex3-jump line 0: the 3-line caption touches the wheel. Fix: wheel, pill and equations up.
5. MUST traps line 9: the two Core Formula chips touch each other and the caption. Fix: trap 4 laid out again, one row higher.
6. MUST captions: digits turned "the two before" into "the 2 before" ("Keep adding the 2 before"), which reads as the number 2; also "Example one", "of 8, 2 remainders". Fix: caption overrides, voice unchanged.
7. MUST summary: rows appear at fractions of a line and the last sentence is gone before it is spoken. Fix: keyed to words.json.
8. MUST ex3-jump: "1 more" shows nothing when spoken, the 1 pops up only with the next line. Fix: +1 on its words.
9. NICE equations built in parts lose the space before = and after × ("16×3= 48"). Fix: once, in kit.tsx.
10. NICE ex2-solve and trap 2: the arrow head lies on the 16 spot; the "× 11" chip touches the 4. Fix: arrow higher, chip to the right of the wheel.
11. NICE ex1: the four leftover lights touch the equation above. Fix: rows moved up.
12. NICE ex3-remainders: "far too big" lies on its tile, the ÷ 3 frame cuts tile 1. Fix: moved and resized.
13. NICE demo, signals, steps: wheel, cards touch the pill or the caption. Fix: slightly smaller.
14. NICE ex3-check: row E wraps with one word left. Fix: shorter reason.
15. NICE try3: the countdown touches the "…" tile. Fix: moved up a little.
16. NICE trap 3: points float before the circle is there; ex2 opens on an empty card; trap 4 is empty for a line. Fix: circle, card text and list appear earlier.
17. NICE tip 2: 3 × 16 + 3 has no "where from". Fix: "like the light in Example 1".
18. NICE thumb: the green ring covers two of the numbers, the wheel touches the strip. Fix: ring removed, wheel smaller.
19. NICE intro: the two hook lines take 16 s (goal 8 s), the same as the casework pilot. Needs a new recording: left.

## Fixed

- 1–4: ex2-solve and ex3-jump laid out again; nothing under a 3-line caption.
- 5: chips apart and clear of the caption.
- 6: 9 caption overrides in narration.json, the same text in timeline.json; no audio changed.
- 7–8: keyed to the spoken words.
- 9: `Parts` / `divParts` in kit.tsx.
- 10–18: as listed.
- 19: not changed (narration).
- last-answer: fixed by the orchestrator, its stills look right.
- Checks after the last change: 81 stills at the line ends and 81 at 0.5 render, own folder type-checks, both verify scripts pass, chapters unchanged.
