# Script review: 2026-12-24-reverse-less-3087

Blind answer 54 (B), variant 32: both agree.
1. MUST traps L6: the caption ended "10!" (reads as a factorial). Reword the end of the line.
2. MUST sol2: stopped after "four are too many", never named the gaps or reached the count. Add a closing line.
3. NICE captions sol1-count L3, variant-answer L3 and L4: "8. 9 pairs" reads as 8.9. Spell the last count as a word.
4. NICE recap L2: "each pair has a fixed gap" is true for the difference only (a sum fixes totals). Say "when you subtract".

## Fixed
1. Line now ends "...would have to be ten, and ten is not a digit."
2. New sol2 L7 with 6 x 9 = 54 (the script is now 51 lines); brief.md and verify.py updated.
3. Three caption overrides changed.
4. Recap L2 and its brief card changed.
