# Review: 2026-12-14-closer-to-center (Opus, independent)

Verdict: **FIXES 1 MUST + 7 NICE**. No math error.

Math: I re-solved it without the brief's working. Corner halfway lines leave the tilted square (area 8). The O|M line is y = 3, which
cuts off a tip of area 1, so the answer is 7/16. Solution 2: strip 12 − 2 − 2 − ½ − ½ = 7. Variant: inner square [1,3]², 4/16 = 1/4.
`verify.py` passes. Each trap story is true as spoken (8/16, 8+1, 8−1−1 with "what you'd get if", and 10/16 > 8/16).
Packaging is OK: intro 6.1 s, then the card and choices together at 6.1 s. Title 55 chars, no answer. Thumb hook shares no word
with the title. Chapters run 0:00 / 1:01 / 2:31 / 3:12 / 3:44 / 4:31 and all are ≥ 10 s. Total 4:45. "(Level 5 of 5)" is present,
the pinned comment is present and meta.json is valid. Before the pause the figure shows no lines, shading or lengths except
side 4, so there is no ruler for the answer. The pause cards show the figure.

1. **MUST**: sol1-answer L1, `Composition.tsx` line 568. The `- 1` part starts at `wf(scene, 0, 'minus')`, which matches the
   FIRST "minus" ("tilted square **minus** the tip", frame 53). So "− 1" appears about 1.8 s before "eight" (frame 106) and
   before "one" is spoken, next to an empty slot where the 8 will go. Fix: `[T\`- 1\`, wf(scene, 0, 'eight minus one', 2)]`
   (word "one", frame 131), or `wf(scene, 0, 'minus one', 1)`.
2. NICE: sol1-diamond L1 (line 511) and sol1-m L4 (line 549). `= 2` / `= 1` appear at "which is", about 0.5 s before the number is
   said. Fix: start at `wf(scene, 0, 'which is two', 2)` / `wf(scene, 3, 'which is one', 2)`.
3. NICE: sol2 L4. The two `1/2` labels sit at (3.5, 3.5) and (0.5, 3.5), up in the white band that belongs to M, above the level
   line. The nicks they label are below that line. Fix: place them just outside the square, level with the nicks, at
   `p={[4.4, 2.6]}` for C's nick and `p={[-0.4, 2.6]}` for D's (x ≈ 840 / 120, y ≈ 385, clear of the C/D corner labels). Keep size 56.
4. NICE: sol2 L2. The width span runs at y = 0.5 inside the strip, all the way across, and reads as an extra cut line. Fix: span
   `a={[0, -0.3]} b={[4, -0.3]}` (screen y ≈ 820, below AB), label "4" at `p={[2, -0.3]} dy={0}`. Keep it ending at L2.
5. NICE: sol2 L6. The note "Pick this route when one rival cuts off a simple strip." (Label y=520) touches the bottom of the big
   `7/16` (Eq y=250, size 110, whose "16" ends at about y 520). Fix: Label `y={590}`.
6. NICE: sol1-diamond L4 (and variant-answer L1). The big green "8" at `[2, 1.4]`, size 80, touches the O label just above it.
   Fix: `p={[2, 1.0]}` in both scenes.
7. NICE: sol1-diamond L1. Both leg labels "2" sit inside triangle A, near its hypotenuse, so it's unclear which leg each one
   labels. Fix: put one below AB at `p={[1, -0.3]}` and one left of AD at `p={[-0.3, 1]}`.
8. NICE: packaging. The hook "Orla **drops** a random dot…" has the same opening shape as `drop-any-number` ("Lucan drops any
   one…") in this batch. The thumb "Where Does O Win?" uses the same template as `three-parallel-paths` ("Where Does G
   Land?"). Optional fixes: hook "Orla tosses a dart at this square. Can you find the odds the center is closest?" (re-TTS the
   intro, ≤ 8 s); thumb "Can O Beat Them All?" (shares no word with the title). In the Thumb, the dashed
   Orla→O line also runs through the "O" label. Move the O label up-left of its dot.

## Fixed
1. MUST sol1-answer "- 1" now keyed to 'eight minus one': done.
2. "= 2" / "= 1" keyed to 'which is two/one': done.
3. sol2 L4 1/2 labels moved beside the nicks: done.
4. sol2 width span moved below AB (y=-0.3): done (the "4" label sits on the span line, minor).
5. sol2 note Label y=590: done.
6. Big green 8 moved to [2, 1.0] in sol1-diamond and variant-answer: done.
7. sol1-diamond leg labels moved outside the triangle: done.
8. Packaging (hook re-TTS, thumb retitle): skipped, optional and needs re-voicing.
Text sizes under 48: none found. No narration change, duration unchanged.
