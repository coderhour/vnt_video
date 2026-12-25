# Build brief: 2026-12-24-whole-degree-isosceles

Question `amc_practice_amc8_geometry_template:c1-087` (Level 4). Answer **89** (choice C, index 2). Variant (multiples of 5 degrees): **17**.
Nearest video `2026-11-19-angles-five-times` is only the same topic: borrow its layout helpers, not its content.
Prompt (verbatim): "An isosceles triangle has every angle a whole number of degrees. Two triangles with the same three angles count as
the same. How many different sets of angles are possible?" Choices: A 44, B 88, C 89, D 90, E 179.
`narration.json` and `verify.py` are the contract. Line numbers are 1-based inside a scene. Badge "AMC 8-style · Level 4".
The bank prompt doesn't say whether equilateral counts; we use the usual meaning (at least two equal sides), said in asked L1–L2.

## Centrepiece
**Squash triangle**: isosceles, base fixed, apex on the vertical axis, driven by x (base angles x, x; top angle 180 − 2x).
Base angles green, both labelled `x`; top angle violet. Under it a **slider for x** from 0 to 90 with open rings at 0 and 90.
For x near 90 the apex would leave the screen: shrink the base so the height stays ≤ 520 px, or cut the legs with a break mark.

## Must not be on screen early
- Before the pause: no degree number on any triangle, no slider ticks, only the choices, and no worked angle set.
- `89` (besides the choice chip) first on sol1-repeats L5, with the green chip C and chime. The slider's right end is labelled "90" with an
  open ring, never "89", until then. No running counter.
- Variant and try2: only the variant question. `17` on variant-answer L5 only; on L4 show `85 ÷ 5 =` with nothing after it.

## Scenes
- **intro**: the triangle, unlabelled, breathes from tall to very flat and back; equal-angle arcs on the two base corners.
- **question** (5): full prompt card + chips from L1. L2 highlight "isosceles", "whole number of degrees"; L3 "same three angles";
  L4 "sets of angles"; L5 chips pulse.
- **asked** (3): L1 two equal legs get ticks, then the two opposite angles light green. L2 tags "repeated, repeated, third"; a small
  equilateral icon "OK too". L3 a big and a tiny copy, "=" and "1 set".
- **try1**: PauseCard, Countdown 5.
- **sol1-name** (4): L1 `sum = 180°`. L2 `x + x = 2x`. L3 `180 − 2x` flies to the top angle. L4 x = 50: labels 50, 50, 80, check mark.
- **sol1-edges** (3): L1 slider to 1: labels 1, 1, 178, nearly flat. L2 slider to 90: legs parallel, `180 − 180 = 0`, red cross.
  L3 `x < 90` and "third ≥ 2".
- **sol1-repeats** (5): L1 two cards `x = ?` with "same set?". L2 card {50, 50, 80} with arrow "x = 50". L3 {60, 60, 60}, "x = 60, once".
  L4 the slider bar fills from 1 up to the open ring at 90. L5 big `89`, chip C.
- **sol2** (7): L1 focus moves to the violet angle. L2 `180 − even = even`. L3 ends 2 and 178 (triangles 89, 89, 2 must NOT be labelled with 89
  here; show only the third angle and, for 178, the two 1s). L4 a third angle t, and `(180 − t) ÷ 2` in each base corner. L5 number strip
  2, 4, 6, … 178, `178 ÷ 2`. L6 `= 89`. L7 "when to use it" pill.
- **traps** (7), one red card per choice: L1 B `89, 89, 2` marked "real triangle". L2 B `60, 60, 60` "counts". L3 D x = 0 flat line, cross.
  L4 A "every angle under 90" on the slider; L5 lit part 46 to 89, tag "right and obtuse count too". L6 E strip 1 to 179.
  L7 `180 − 31 = 149`, `149 ÷ 2` "not whole".
- **variant** (2), **try2**: card "Isosceles, every angle a multiple of 5°. How many sets?".
- **variant-answer** (5): L1 slider ticks 5, 10, 15, … ring at 90. L2 a stack of 36 fives loses 2 equal groups, "fives are left".
  L3 labels 85, 85, 10. L4 `85 ÷ 5 =`. L5 `17`, chime.
- **recap** (2): L1 `x, x, 180 − 2x` and a "counted once?" check; L2 `<SignOff text="Keep those folds crisp!" />`.

## Traps in one line each
A 44: only acute ones (x = 46…89). B 88: x = 89 dropped, or 60-60-60 dropped. D 90: x = 0 let in. E 179: any whole third angle, odd ones too.

## Thumb
Hook **"How Flat Can It Go?"** with one wide flat isosceles triangle, two green arcs, no numbers.

## Title + thumb pair
"Whole-Degree Isosceles Triangles: How Many? | AMC 8 Geometry": the title is the search, the thumb is the picture.
