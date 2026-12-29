# Review: 2026-12-24-palindromes-by-forty-four
Brute force: 20 four-digit palindromes divisible by 44 (B), five each for a = 2, 4, 6, 8; six-digit variant 200. verify.py passes. All endings, 2112 and 2222 on screen are right.

1. MUST, question L3: the two-line caption covers the bottom of the "AMC 8-style" chip. Fix: end the chip when L3 starts.
2. MUST, sol1-eleven L2: "both must pass" runs to x 1900 and shows for 1 s. Fix: centre it under the gates, hold it through L3.
3. MUST, sol1-eleven L3: "−" and "+" don't land on "subtract" / "add", and the last sign shows for under 1 s, then all are gone before L5 uses them. Fix: re-cue, keep them to the end.
4. MUST, sol1-four L4: "22" shows 1.5 s before it is spoken; "2 left over" lasts 1 s. Fix: cue on the word, hold until 04 appears.
5. MUST, sol2 L2/L3: "96 = 4 × 24" (1 s) and "25 endings" (under 2 s) leave too soon. Fix: hold both into the next line.
6. MUST, traps L2: "× 10 = 40" shows before "ten" is spoken, and card D is still up while the 2222 tiles come in on top of it. Fix: cue on "ten"; D on top, 2222 below it.
7. MUST, traps L5: the columns pop in over card E for about 1 s. Fix: card E leaves first.
8. MUST, variant-answer: the outer arc touches the chapter pill. Fix: tiles 30 px lower.
9. NICE, question card: the text re-wraps when the highlight comes on. Fix: 52 px and a fixed line break.
10. NICE, sol1-four: "five endings" per column is only spoken. Fix: a "5" beside each finished column, so 4 × 5 is visible.
11. NICE, sol1-eleven: "no shared factor" 1.6 s, and 11, 22, 33 show before "multiple". Fix: hold / split the cue.
12. NICE, sol1-four L1: the "last two digits" bars show before the words. Fix: cue on "last".
13. NICE, sol2 L6: the "when to use it" pill touches the text below. Fix: more space.
14. NICE, variant + try2: the "Your turn!" pill almost touches the question card. Fix: card 20 px lower, same left edge.
15. NICE, variant-answer L4: c runs through 0–9 in 0.8 s, too fast to read. Fix: spread it up to "ten choices".
16. NICE, thumb: the italic "?" sit off-centre in the tiles. Fix: upright.
Thumb hook "Mirror, Mirror… ÷ ?" differs from the sibling's "Same Both Ways?", no answer shown.

## Fixed
1. The chip ends when L3 starts.
2. Centred under the gates (right edge x 1840), held through L3.
3. "−" lands on "subtract", "+" on "add"; the four signs stay to the end of the scene.
4. "22" cued on its word; it and "2 left over" stay until just before 04.
5. "96 = 4 × 24" stays until "twenty-five", "25 endings" until "in front".
6. "× 10" on "ten", "= 40" 8 frames later; card D moved up and kept, 2222 below it with no overlap.
7. Card E is gone before the columns start.
8. Tiles at y 200, clear of the pill.
9. 52 px and a fixed break: no re-wrap.
10. A "5" circle per column, on the spoken "five"; 4 × 5 moved right to x 1490 to stay clear of it.
11. Chip held through L2; "11, 22, 33, …" on "multiple".
12. Bars cued on "last".
13. Text 25 px lower.
14. Cards at y 290, x 60.
15. c counts 0–9 over about 2.4 s, ending on "ten".
16. Upright "?", centred; checked at 240 px wide.
No narration change, so voice, timeline and chapters are as built.
