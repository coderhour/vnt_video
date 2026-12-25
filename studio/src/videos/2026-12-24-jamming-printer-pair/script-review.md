# Script review: 2026-12-24-jamming-printer-pair

Blind solve (own code) agrees with the bank and the script; variant coded from its spoken wording also agrees.
All totals (170, 680, 730, 780, 830, 850), lost minutes 4/8/12/16 and all four trap stories checked.

1. **MUST** brief.md sol1-count:1 draws the last round as empty cells and the figure is a 20-cell strip: it shows 20 before the reveal and contradicts the brief's own rule.
2. **NICE** variant:2 never says the printers work at the same time.
3. **NICE** verify.py does not derive the 50 per minute, 3 + 1 minutes or the variant round.

## Fixed
1. brief: the strip grows cell by cell; sol1-count:1 uses the page bar only.
2. "Working together, how many minutes..."
3. asserts added.
