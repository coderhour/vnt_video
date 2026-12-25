# Script review: 2026-12-24-square-circle-triangle-nest
Blind answer 50 (B): agrees with the bank and the script. Variant recomputed: 32.

1. NICE intro L1: "How big is it?" could mean any of the three shapes. Name the square.
2. NICE sol1-corner L6: the caption read "35. 35 minus 25", like a decimal. Reword.
3. NICE verify.py: the folded box corners were only counted by area. Check that the tips meet at the centre.

## Fixed
1. intro L1 now asks "How big is the square?"
2. sol1-corner L6 reworded: "Fifteen plus twenty is thirty-five. Take away the long side..."
3. verify.py reflects all four box corners onto the centre.
