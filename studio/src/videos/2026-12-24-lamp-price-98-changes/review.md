# Review: 2026-12-24-lamp-price-98-changes
Blind solve: 99 → 49 1/2, then 48 raise-and-cut pairs that undo each other, then + 1/99 of 49 1/2 = 50 (C). Variant 41. `verify.py` passes; every price and factor on screen agrees.

1. MUST | asked, try1: short question card | "up by 1/3 of the new price, down by 1/4 of that, up by 1/5 of that" reads two ways ("that" can be the price after the first cut), and the last change says no "of what" | Fix: list the changes, then "Each fraction is taken from the newest price."
2. MUST | sol1-why L3-L4 | "back to 5 parts: undone" is up for only 23 frames (0.8 s) before the scene switches | Fix: switch 62 frames after the words; the pairs then get their stamps on "soon", 6 frames apart, so the last stays 2 s
3. NICE | sol2 L3-L4 | "every middle pair makes 1" fades after 1.8 s | Fix: keep it until "ninety-nine"
4. NICE | variant, try2 | "up 1/4, down 1/5" doesn't say of what | Fix: a line "Each fraction is of the newest price"
5. NICE | variant L2-L3 | "down 1/5" shows 1.4 s and "Last: up by 1/40" 1 s before the words (a leftover no-op opacity) | Fix: cue both on their words
6. NICE | variant-answer L3 | nothing on screen says why $40 is split into 40 parts | Fix: "1/40 of $40:" in front of 40 ÷ 40 = 1 (no re-voicing)
7. NICE | sol1-end L2 caption | "48 pairs, plus one extra" mixes digits and words | Fix: caption "plus 1 extra"
8. NICE | sol1-end L3 | 49 1/2 appears 1.4 s after it is said | Fix: cue on "forty-nine"
9. NICE | intro | the arrow flips every 8 frames (flicker) | Fix: 18 frames
10. NICE | traps E, D | the pill sits 4 px from the card's border | Fix: 48 px text, 2 px higher
11. MUST | sol1-why, sol1-end L3, recap L3 | the stage fades to nothing at the switch (blink) | Fix: `Win` starts 8 frames early, so the two pictures cross-fade

## Fixed
1. Card lists the changes, then "Each fraction is taken from the newest price."
2. Switch 62 frames after "five"; stamps start on "soon", 6 frames apart
3. The three `=1` items stay until "ninety-nine"
4. Line "Each fraction is of the newest price" on variant and pause card
5. "down 1/5" and "Last:" come on their words
6. "1/40 of $40:" added in front of 40 ÷ 40 = 1
7. Caption override "plus 1 extra"; `batch.py voice` run again, all lines match, no clip changed
8. 49 1/2 comes on "forty-nine"
9. Arrow flips every 18 frames
10. Pills at 48 px, clear of the border
11. `Win` cross-fades
