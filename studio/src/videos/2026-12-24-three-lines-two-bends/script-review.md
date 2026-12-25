# Script review: 2026-12-24-three-lines-two-bends

Blind answer 80 = bank answer; variant 83 recomputed from the spoken wording. Every number, Z pair, trap and off-scale coordinate checked.

1. MUST · intro, title, description, Thumb, question L3 · "two bends" is untrue: the path also turns at B (a 100 degree corner), and the recap says "at every bend". Fix: "one zigzag path", "last corner", "turns again at B".
2. MUST · recap L3 · "draw a path with three bends": this path already has three. Fix: "draw your own zigzag".
3. NICE · meta.json pinned_comment · the sides of P, Q and of the angles at A and C are not given. Fix: add them.
4. NICE · verify.py · the spoken variant's numbers and the brief's coordinates were not checked against the solved ones. Fix: assert both.

## Fixed
1. All five places reworded (the slug keeps "two-bends").
2. recap L3 reworded.
3. pinned_comment completed.
4. Asserts added.
