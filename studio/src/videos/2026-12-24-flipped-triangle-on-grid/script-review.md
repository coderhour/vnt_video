# Script review: 2026-12-24-flipped-triangle-on-grid
Blind solve (own code): 16 = choice C, variant 18; both agree. Every spoken number, rule and trap story checked by hand or code.

## Findings
1. MUST | variant-answer:0-1 | the crossing (3, 3) had no "where from": where the second side starts and why they meet were missing | fix: "The other drops one, from six. After three steps, both are at height three."
2. NICE | intro:0 | "lay it over the first" names no first triangle | fix: "Put an upside-down copy on top of a triangle."
3. NICE | sol1-area:2 | the height of four had no "where from" | fix: "It's at height four, so it splits the shape..."
4. NICE | sol2:2 | "all four are equal" is about area; the shapes differ in position | fix: "all four areas are equal"

## Fixed
1. variant-answer:0-1: done.
2. intro:0: done.
3. sol1-area:2: done.
4. sol2:2: done.
