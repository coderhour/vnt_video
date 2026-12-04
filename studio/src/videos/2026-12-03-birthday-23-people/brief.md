# Brief: 2026-12-03-birthday-23-people (Fun Math short #1, short-only)

Question `math_fun_facts:m-001` (bank `banks/math_fun_facts.json`). Answer **23 people**. Skill: `.claude/skills/math-fun-short/SKILL.md`.

## Numbers (all recomputed; P(n) = 1 − 365·364·…·(365−n+1)/365^n, 365 equally likely days, no Feb 29)
- pairs = n(n−1)/2: 2 → 1, 5 → 10, 22 → 231, 23 → 253, 57 → 1596.
- P(5) = 2.7%, P(22) = 47.6%, P(23) = 50.7% ("just over fifty percent"), P(57) = 99.0% ("about ninety-nine percent").
- 183 = half of 365 (the trap: it counts days, not pairs). Bank: `banks/math_fun_facts_verify.py`; the n = 5 / 22 values
  are the same `shared()` formula the Short.tsx meter uses.
- Condition on screen from the reveal on: "365 equally likely birthdays, ignoring Feb 29".

## Visual
People sit on a circle one at a time; each newcomer draws a line to everyone already there; readouts "N people · M pairs";
a meter "chance two share a birthday" with a 50% mark. The aha stops at 22 people (47.6%, just under the mark); person 23
joins on "Twenty-three" in the reveal and the meter goes green. Bonus grows the room to 57 (99.0%). Loop end = the hook grid.
No CtaPill: it would break the loop frame (the BrandMark is in the frame).
