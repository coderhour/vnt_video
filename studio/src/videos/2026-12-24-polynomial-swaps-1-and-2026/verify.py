"""Checks every number in 2026-12-24-polynomial-swaps-1-and-2026 (amc_practice_amc10_mixed_template:c4-075)."""
import json
import random
from itertools import product
from pathlib import Path


def ev(c, x):  # c = coefficients, constant first
    return sum(k * x**i for i, k in enumerate(c))


def possible(a, A, b, B, r):
    """Does an integer polynomial with P(a)=A, P(b)=B, P(r)=0 exist? Exact test, any degree.
    P = A + (x-a)*u + (x-a)(x-b)*w + (x-a)(x-b)(x-r)*(anything), with u, w integers (Newton form)."""
    if r in (a, b):
        return (A if r == a else B) == 0
    if (B - A) % (b - a):
        return False
    u = (B - A) // (b - a)
    return (A + (r - a) * u) % ((r - a) * (r - b)) == 0


def roots(a, A, b, B, lim):
    return [r for r in range(-lim, lim + 1) if possible(a, A, b, B, r)]


# Main question: |r - 2026| <= 1 is forced, so this window is more than enough
assert roots(1, 2026, 2026, 1, 20000) == [2027]
sus = [r for r in range(-20000, 20001) if r != 2026 and 1 % (r - 2026) == 0]
assert sus == [2025, 2027]
assert [r for r in sus if 2026 % (r - 1) == 0] == [2027] and divmod(2026, 2024) == (1, 2)
P = [2027, -1]
assert (ev(P, 1), ev(P, 2026), ev(P, 2027)) == (2026, 1, 0)
# infinitely many such polynomials: 2027 - x + k(x-1)(x-2026)
for k in range(-50, 51):
    c = [2027 + 2026 * k, -1 - 2027 * k, k]
    assert ev(c, 1) == 2026 and ev(c, 2026) == 1

# Demo: x^2 + 3x
D = [0, 3, 1]
assert ev(D, 2) == 10 and ev(D, 5) == 40 and 30 % 3 == 0
assert 5**2 - 2**2 == 3 * 7 == 21 and 3 * 5 - 3 * 2 == 3 * 3 == 9 and 21 + 9 == 3 * 10
random.seed(1)
for _ in range(20000):  # the rule itself
    c = [random.randint(-9, 9) for _ in range(random.randint(1, 7))]
    a, b = random.sample(range(-12, 13), 2)
    assert (ev(c, a) - ev(c, b)) % (a - b) == 0

# Solution 2: (2026 - r)Q(2026) = 1 and (1 - r)Q(1) = 2026
assert 1 - 2025 == -2024 and 2026 % 2024 != 0
assert 1 - 2027 == -2026 and -2026 * -1 == 2026 and (2026 - 2027) * -1 == 1

# Traps
assert [d for d in range(1, 2027) if 2026 % d == 0] == [1, 2, 1013, 2026]

# Variant: P(0) = 6, P(4) = 2
assert roots(0, 6, 4, 2, 5000) == [2, 3, 6]
vs = [r for r in range(-50, 51) if r != 4 and 2 % (r - 4) == 0]
assert vs == [2, 3, 5, 6] and [r for r in vs if 6 % r == 0] == [2, 3, 6]
L, Qd = [6, -1], [6, -5, 1]
assert (ev(L, 0), ev(L, 4), ev(L, 6)) == (6, 2, 0)
assert (ev(Qd, 0), ev(Qd, 4), ev(Qd, 2), ev(Qd, 3)) == (6, 2, 0, 0)
# brute force agrees: every small integer cubic through the two points
found = {r for c in product(range(-15, 16), repeat=3) if ev([6, *c], 4) == 2
         for r in range(-60, 61) if ev([6, *c], r) == 0}
assert found == {2, 3, 6}

# Bank answer + script limits
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")


def find(x):
    if isinstance(x, dict):
        if x.get("id") == "c4-075":
            return x
        x = list(x.values())
    if isinstance(x, list):
        for y in x:
            if (h := find(y)):
                return h


if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(1\)"
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(t, t)) <= 100 for t in lines), [t for t in lines if len(n["captions"].get(t, t)) > 100]
print("ok", len(lines), "lines")
