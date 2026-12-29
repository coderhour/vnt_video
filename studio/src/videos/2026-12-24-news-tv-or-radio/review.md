# Review: news-tv-or-radio
Re-solved blind: only one 25 + 20 + 15 = 60 (D); exactly two 15 + 10 + 5; all three 10; total 100, nobody outside. Variant 18 + 15 + 13 = 46. verify.py passes.
1. MUST sol1-rest L2 (radio step): the radio circle is greyed out while the voice works on it (all three circles grey). Fix: dim it only in the TV step.
2. MUST sol2 L3: "exactly two" lies on top of "= 30", and 30 leaves after ~1 s. Fix: label and sum go under the bars and stay; pair rows stay until "thirty" of L4.
3. MUST variant L2: the word timing is wrong, 12 / 10 / 5 all come within ~22 frames near the end (12 is 109 frames late). Fix: key them to the line's speech segments.
4. MUST question / asked / variant: a pair count's leader dot sits in the pair-only region, so 25 reads as that region (it is 15). Its label also erases the circle outlines. Fix: leader ends at the tip of the whole lens, labels moved clear of the circles.
5. MUST sol1-news / recap: grey "TV 50" is right beside the first row ("TV 60 - 25 - 20", "TV Just one circle"). Fix: right column starts at x 1010.
6. MUST traps: rows at 50-52 px (minimum 56), card A's sum almost on its border. Fix: wider card A, 56 / 60 px rows, "= 90" on its own row.
7. MUST sol2 L1: coloured bar stubs before the lists or numbers are named (padding of an empty bar). Fix: hidden until the bar grows.
8. MUST try1: "TV" touches the badge, the scale note almost touches the caption (also variant, try2, and the last sol2 label). Fix: moved clear.
9. NICE sol1-rest L6: chip D vanishes for some frames when it turns green. Fix: pop from 0.9.
10. NICE question card: phrases to be marked are thinner than the rest beforehand. Fix: same weight until marked.
11. NICE variant / try2: "pair counts include the 5" is only spoken. Fix: on-screen line.
12. NICE traps B / C: "25 do more too" is unclear. Fix: "25 do others too".
13. NICE verify.py: assert that the seven regions add up to 100.
Checked, fine: chapter times in meta.json match timeline.json after the 2.2 s traps hold; no answer leaks; thumb; captions.

## Fixed
1. Radio circle keeps its colour in its own step.
2. "exactly two" and 15 + 10 + 5 = 30 sit under the bars and stay; pair rows stay until "thirty".
3. Variant pair counts and the 5 come with their words (speech segments; throws if the segment count changes).
4. Leaders end at the tip of the whole lens; labels clear of the circles (question, asked, variant, try2, answer).
5. sol1 and recap text column moved to x 1010.
6. Trap cards resized, rows 56-64 px, "= 90" on its own row.
7. Bar stubs gone; the three empty list outlines open the scene instead.
8. Pause cards, scale notes and last sol2 label moved clear of pill, badge and caption.
9. Chip D pops from 0.9.
10. Question card has one weight until a phrase is marked.
11. "Pair counts include the 5" on screen in variant and try2.
12. Now "25 do others too" / "30 do others too".
13. verify.py asserts the seven regions and their total of 100.
