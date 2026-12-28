# Review
Re-solved first: corners (0, 0), (6, 18), (18, 6), area 144, 24 edge dots, 144 - 12 + 1 = 133 (C); variant 19. `verify.py` ok. All numbers, letters and figures on screen are right; no parent leftovers.

1. MUST question: the choice row only appeared when read out (15 s after the card). Show it from the scene start, light each choice as it is said.
2. MUST try1 / try2: pause card without choices and figure, countdown ring cut by the caption, card touching the chapter pill.
3. MUST sol1-left L1: tag "21" hid the top dot of column 1 (20 dots claimed, 19 visible); results 20 and 16 shown before they were said.
4. MUST sol2-pick L1: 133 left the screen about 1 s after it was said.
5. NICE fractions touched the edges of the lilac equation boxes.
6. NICE asked: tag y = (1/3)x covered part of its fence.
7. NICE "friendly dots", "edge dots" and the pick check mark stood far from their numbers; trap rows off centre; answer badge 19 close to the caption.
8. NICE sol1-answer L0: right half empty, y > x not explained. Rows y >= 3x > x and x >= 3y > y.
9. NICE variant: triangle came 9 s after the card.
10. NICE captions broke inside "y = (1/3)x".
11. NICE thumb: dots ran into the thick fences.

## Fixed
1. Choices up from the scene start, lit by `words.json`; equations and underlines also keyed to words.
2. Choices and figure added, countdown smaller and clear of the caption, card lower.
3. Tags 21 and 6 moved; both results keyed to their words and kept through the next line.
4. The rows stay about 2 s, then the two cards come in.
5-9. Done as written.
10. Non-breaking spaces in four captions (voice unchanged, timeline identical).
11. Thinner fences, smaller dots.
