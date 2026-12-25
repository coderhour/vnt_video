# Script review: 2026-12-24-edge-tiles-floor-sum
Blind answer: 108, choice D (agrees with the bank, script and verify.py). Variant re-coded: 24 (agrees).

1. MUST traps:2, traps:3: "counted six by eight twice" as spoken gives 48 + 48 + 60 = 156, not 96; the other floor must be missed too (same for 120).
2. NICE brief traps: show the missed floor on cards C and E.

## Fixed
1. Both lines say which floor is missed (two parent recordings are not reused); assert added in verify.py.
2. Brief scene row and trap list updated.
