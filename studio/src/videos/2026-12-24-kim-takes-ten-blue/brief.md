# Build brief: 2026-12-24-kim-takes-ten-blue

AMC 8-style explainer, badge "AMC 8-style · Level 4". Question `amc_practice_amc8_mock_test_template:c2-033`.
Answer **15** (choice B, index 1). Variant (1/4 red, 4 blue out, then 2/7 red, blue = green) answer **10**. NEAR `2026-11-18-marbles-ratio-swap` (a two-color ratio trade; nothing reused). Helpers in `parts.tsx` come from `2026-12-24-nina-bead-bags`; the bag, bars and table (`figs.tsx`) are new.

Prompt (verbatim): "A bag has red, blue and green marbles, and \(\frac{1}{3}\) of them are red. Kim takes out 10 blue marbles. Now \(\frac{2}{5}\) of the marbles in the bag are red, and there are as many blue marbles as green ones. How many green marbles are in the bag?"
Choices A to E: 10, 15, 20, 25, 30.

## Figure
No bank figure. Before the pause: a cloth bag with a few loose marbles peeking out, never a countable set. Fractions on a "before" and an "after" tag.
Main visual from sol1: two horizontal bars, one above the other, same block width (about 200 px). Before = 6 blocks (2 red, 4 "blue + green"), after = 5 blocks (2 red, 3 "blue + green"), left edges aligned so the reds line up.
Marble colors: red `#ef4343`, blue `#3b82f6`, green `#21c45d`. Label colors in words too.

## Scenes
- intro: blue marbles leave the bag; a red-share pie ticks up from 1/3 to 2/5 (true to scale, both are given), no numbers on it.
- question: L2 the bag; L3 tag 1/3; L4 ten blue marbles out, tag 2/5; L5 "blue = green"; L6 choices.
- question, asked, try1, variant, try2 share one figure: "before" bag, the blue marbles taken out, "after" bag. On the pause cards the countdown ring replaces the marbles taken out. "10 blue out" (variant: "4 blue out") stays beside the ring.
- asked: L1 before / after figure with 1/3 and 2/5. L2 "blue = green" pinned on the after side.
- sol1: L1 lock on red. L2 1/3 and 2/5. L3 1/3 = 2/6. L4 six-block bar. L5 five-block bar below. L6 dashed lines join the red blocks.
- sol1-answer: L1 the sixth block drops out below its row (dashed slot stays), "10 blue". L2 10 in each block, red 20. L3 three blocks = 30. L4 the 30 is cut in the middle, empty box. L5 15, chip B. L6 before table 20, 25, 15, total 60. L7 after table 20, 15, 15, total 50, 20/50 = 2/5.
- sol2: rows: T; (1/3)T and (2/5)(T − 10); equal sign; side notes 15 × 1/3 = 5, 15 × 2/5 = 6, 6 × 10 = 60; 5T = 6T − 60, then 5T = 5T + T − 60 with the extra T in violet; T = 60, 50 left, 20 red; 30 ÷ 2 = 15.
- traps: the before / after table with the picked cell ringed red: A the lifted block (10), C red (20), D blue before (25), E blue + green (30).
- variant: new bag, 1/4, 4 blue out, 2/7, blue = green. variant-answer: bars of 8 and 7 blocks, block = 4, five blocks = 20, 10 on L4.

## Cues
The five spoken choices and the "25", "15" of the check use the audio segments (`seg`), because the word times in words.json bunch up there.

## Not before
2/6: sol1 L3. Block size 10: sol1-answer L2. 15 as a result: sol1-answer L5. 60: sol1-answer L6. Variant block bars: variant-answer L1; 10: L4.

## Thumb
Hook "1/3 to 2/5?" with a bag and blue marbles flying out. No block bars, no counts except "10".

## Global rules
- Caption line numbers are 1-based in each scene. Shown == said: a number appears when it is spoken, not before.
- Numbers at least 48 px, one step per row, no chained equations. Trap cards red `#ef4343`, correct green `#21c45d`.
- Full prompt + choice row on screen by about 8 s and kept through `try1` (countdown 5 s). `try2`: only the variant question, countdown 5 s.
- Reveal chimes land at the END of the reveal line. `recap` last line = `<SignOff>` with that line's last sentence.
