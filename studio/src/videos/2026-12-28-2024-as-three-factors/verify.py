"""Checks for 2026-12-28-2024-as-three-factors (amc_practice_amc10_number_theory_template:c4-068):
ways to write 2024 = a*b*c with a <= b <= c. Answer 16 (choice C, index 2)."""
import json
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def analyse(n):
    divs = [d for d in range(1, n + 1) if n % d == 0]
    ordered = [(a, b, n // (a * b)) for a in divs for b in divs if n // a % b == 0]
    orders = Counter(tuple(sorted(t)) for t in ordered)
    kinds = {k: sorted(t for t in orders if len(set(t)) == k) for k in (1, 2, 3)}
    assert all(orders[t] == {1: 1, 2: 3, 3: 6}[k] for k in kinds for t in kinds[k])
    return ordered, sorted(orders), kinds


def shares(k):
    """Ordered ways to share k equal primes among 3 factors, listed by what the first factor takes."""
    return [sum(1 for b in range(k + 1) for c in range(k + 1) if a + b + c == k) for a in range(k + 1)]


# ---- main question ----
N = 2024
assert N == 2 * 2 * 2 * 11 * 23
ordered, sets, kinds = analyse(N)
assert len(sets) == 16 == sum(1 for a in range(1, N + 1) if N % a == 0
                              for b in range(a, N // a + 1) if N // a % b == 0 and N // a // b >= b)
assert shares(3) == [4, 3, 2, 1] and sum(shares(3)) == 10 and sum(shares(1)) == 3
assert len(ordered) == 90 == 10 * 3 * 3
assert kinds[1] == [] and round(N ** (1 / 3)) ** 3 != N
assert kinds[2] == [(1, 1, 2024), (2, 2, 506)]
assert [x for x in range(1, N + 1) if N % (x * x) == 0] == [1, 2]
assert len(kinds[3]) == 14
assert 2 * 3 == 6 and 90 - 6 == 84 and 84 / 6 == 14 and 14 + 2 == 16       # solution 1
assert 90 + 2 * 3 == 96 and 96 / 6 == 16                                   # solution 2
assert (2, 4, 253) in sets and (1, 1, 2024) in sets                        # examples in "asked"
by_smallest = {}
for t in sets:
    by_smallest.setdefault(t[0], []).append(t[1:])
assert by_smallest == {                                                    # the list in "check" and brief.md
    1: [(1, 2024), (2, 1012), (4, 506), (8, 253), (11, 184), (22, 92), (23, 88), (44, 46)],
    2: [(2, 506), (4, 253), (11, 92), (22, 46), (23, 44)],
    4: [(11, 46), (22, 23)],
    8: [(11, 23)]}
assert 8 + 5 + 2 + 1 == 16

# ---- choices ----
choices = [14, 15, 16, 18, 90]
assert choices.index(len(sets)) == 2
assert choices[0] == len(kinds[3])                       # A: only all-different
assert choices[1] == 90 / 6                              # B: every product treated as six orders
assert choices[3] == 14 + 2 * 2                          # D: each two-equal product counted twice
assert choices[4] == len(ordered)                        # E: every order counted

# ---- variant: 2025 ----
V = 2025
assert V == 3**4 * 5**2
o, s, k = analyse(V)
assert shares(4) == [5, 4, 3, 2, 1] and sum(shares(4)) == 15
assert shares(2) == [3, 2, 1] and sum(shares(2)) == 6
assert len(o) == 90 == 15 * 6
assert k[1] == [] and round(V ** (1 / 3)) ** 3 != V
assert sorted(x for x in range(1, V + 1) if V % (x * x) == 0) == [1, 3, 5, 9, 15, 45]
assert len(k[2]) == 6 == 3 * 2 and len(k[3]) == 12
assert 6 * 3 == 18 and 90 + 18 == 108 and 108 / 6 == 18 == len(s)

# ---- script limits ----
n = json.loads((HERE / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 58 and len(set(lines)) == len(lines)
assert set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
sys.path.insert(0, str(ROOT / ".claude/skills/math-explainer/scripts"))
import tts  # noqa: E402
caps = [n["captions"].get(l) or tts.caption(l, True) for l in lines]
assert max(map(len, caps)) <= 95, [c for c in caps if len(c) > 95]
if "-v" in sys.argv:
    print("\n".join(caps))

print(f"all checks pass: answer 16 (C); variant 2025 -> 18; {len(lines)} lines")
