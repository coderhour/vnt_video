# Script review: 2026-12-24-three-inch-cubes-touch

Blind answer: 696 (B), agrees with the bank and the script. Recomputed variant: 134. No wrong number, rule or trap found.

1. NICE captions: "one foot wide, 2 feet long", "four-inch", "One foot is 12", "only one shorter" mix words and digits. Add overrides.
2. NICE verify.py: solution 2's pieces and trap C's "twice / three times" were not checked on real cubes.

## Fixed
1. 4 caption overrides added.
2. the shell is now built cube by cube: 192, 336, 168; edge cube 2 faces, corner cube 3.
