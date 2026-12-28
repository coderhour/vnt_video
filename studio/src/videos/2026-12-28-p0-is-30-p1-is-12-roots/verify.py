"""Checks every number in 2026-12-28-p0-is-30-p1-is-12-roots (amc_practice_amc10_number_theory_template:c2-058)."""
import json
import random
from itertools import product
from pathlib import Path


def ev(c, x):  # c = coefficients, constant first
    return sum(k * x**i for i, k in enumerate(c))


def mul(*ps):
    out = [1]
    for p in ps:
        new = [0] * (len(out) + len(p) - 1)
        for i, a in enumerate(out):
            for j, b in enumerate(p):
                new[i + j] += a * b
        out = new
    return out


def divides(d, n):
    return n == 0 if d == 0 else n % d == 0


def divs(n):
    return [d for d in range(-n, n + 1) if d and n % d == 0]


def roots(A, B, lim=2000):
    """Integers r that are a root of some integer P with P(0)=A, P(1)=B, any degree.
    Newton form: P = A + (B-A)x + x(x-1)*w(x), so P(r) = 0 needs r(r-1) | A + (B-A)r; a constant w is enough."""
    return [r for r in range(-lim, lim + 1) if r not in (0, 1) and (A + (B - A) * r) % (r * (r - 1)) == 0]


# Main question
R = [-5, -3, -2, -1, 2, 3, 5]
assert roots(30, 12) == R and len(R) == 7
# brute force: small integer polynomials up to degree 3 (a0 = 30, a1 fixed by P(1) = 12)
found = {r for a2, a3 in product(range(-40, 41), repeat=2)
         for r in range(-60, 61) if ev([30, -18 - a2 - a3, a2, a3], r) == 0}
assert found == set(R)

# Demo: x^2 + 3x, and the rule itself
D = [0, 3, 1]
assert ev(D, 2) == 10 and ev(D, 5) == 40 and 30 % 3 == 0
assert 5**2 - 2**2 == (5 - 2) * (5 + 2) == 21 and 3 * 5 - 3 * 2 == 3 * (5 - 2) == 9 and 21 + 9 == 30
random.seed(1)
for _ in range(20000):
    c = [random.randint(-9, 9) for _ in range(random.randint(1, 7))]
    a, b = random.sample(range(-12, 13), 2)
    assert (ev(c, a) - ev(c, b)) % (a - b) == 0

# Solution 1: 16 suspects, then r - 1 divides 12
pos = [1, 2, 3, 5, 6, 10, 15, 30]
assert divs(30) == [-d for d in pos[::-1]] + pos and len(divs(30)) == 16
assert [r for r in divs(30) if divides(r - 1, 12)] == R
for rs, gaps, ok in [([1], [0], False), ([2, 3, 5], [1, 2, 4], True), ([6, 10, 15, 30], [5, 9, 14, 29], False),
                     ([-1, -2, -3, -5], [-2, -3, -4, -6], True), ([-6, -10, -15, -30], [-7, -11, -16, -31], False)]:
    assert [r - 1 for r in rs] == gaps and all(divides(g, 12) == ok for g in gaps)
machines = [(mul([3], [-2, 1], [-5, 1]), [2, 5]), (mul([-3, 1], [-10, 4]), [3]),
            (mul([1, 1], [5, 1], [6, -5]), [-5, -1]), (mul([2, 1], [3, 1], [5, -4]), [-3, -2])]
for c, rs in machines:
    assert ev(c, 0) == 30 and ev(c, 1) == 12 and [r for r in range(-60, 61) if ev(c, r) == 0] == rs
assert sorted(r for _, rs in machines for r in rs) == R
assert len([r for r in R if r > 0]) == 3 and len([r for r in R if r < 0]) == 4

# Solution 2: (1 - r)Q(1) = 12 and (-r)Q(0) = 30
sus = sorted(1 - d for d in divs(12))
assert sus == [-11, -5, -3, -2, -1, 0, 2, 3, 4, 5, 7, 13] and len(sus) == 12 < len(divs(30))
assert [r for r in sus if not divides(r, 30)] == [-11, 0, 4, 7, 13] and [r for r in sus if divides(r, 30)] == R


def line(r, A, B):  # Q through (0, A/-r) and (1, B/(1-r)), constant first
    q0, q1 = A // -r, B // (1 - r)
    assert -r * q0 == A and (1 - r) * q1 == B
    c = mul([-r, 1], [q0, q1 - q0])
    assert ev(c, 0) == A and ev(c, 1) == B and ev(c, r) == 0
    return [q0, q1 - q0]


assert line(3, 30, 12) == [-10, 4] and ev([-10, 4], 1) == -6
assert {r: line(r, 30, 12) for r in R} == {-5: [6, -4], -3: [10, -7], -2: [15, -11], -1: [30, -24],
                                           2: [-15, 3], 3: [-10, 4], 5: [-6, 3]}

# Traps: A 3 positive roots, B 4 negative roots (above), D 8 positive divisors, E 16 divisors
assert len(pos) == 8

# Variant: P(0) = 20, P(1) = 6
V = [-5, -2, -1, 2, 4]
assert roots(20, 6) == V and len(V) == 5
vs = sorted(1 + d for d in divs(6))
assert vs == [-5, -2, -1, 0, 2, 3, 4, 7] and [r for r in vs if not divides(r, 20)] == [0, 3, 7]
assert len(divs(6)) == 8 < len(divs(20)) == 12
assert {r: line(r, 20, 6) for r in V} == {-5: [4, -3], -2: [10, -8], -1: [20, -17], 2: [-10, 4], 4: [-5, 3]}

# Bank answer + script limits
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")


def find(x):
    if isinstance(x, dict):
        if x.get("id") == "c2-058":
            return x
        x = list(x.values())
    if isinstance(x, list):
        for y in x:
            if (h := find(y)):
                return h


if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert [c.strip("\\()") for c in q["choices"]] == ["3", "4", "7", "8", "16"] and q["correct_index"] == 2
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
# two lines reused word for word from the parent (to share its clips) are just over 95 characters
long = [t for t in lines if len(n["captions"].get(t, t)) > 99]
assert not long, long
assert "2026" not in json.dumps(n) and "two thousand" not in json.dumps(n)
assert len(n["title"]) <= 60
print("ok", len(lines), "lines")
