"""Checks for 2026-12-25-squares-in-some-order: sum of all possible a = -1 - sqrt 2 (A); variant = -5 - sqrt 2."""
import json
from itertools import permutations
from pathlib import Path

from sympy import Rational, expand, im, roots, simplify, sqrt, symbols

d = symbols("d")
r2 = sqrt(2)


def solve(total, sign=1):
    """{d: (middle letters, trio)} over all 6 orders; exact roots; sign=1 needs d>0 (a<b<c), sign=0 any d != 0."""
    b = Rational(total, 3)
    t = (b - d, b, b + d)
    out = {}
    for i, m, j in permutations(range(3)):
        for r in roots(expand(t[m] ** 4 - t[i] ** 2 * t[j] ** 2), d):
            if simplify(im(r)) != 0 or r == 0 or (sign and not r > 0):
                continue
            trio = tuple(simplify(x.subs(d, r)) if hasattr(x, "subs") else x for x in t)
            assert all(x != 0 for x in trio)  # nonzero terms, so middle^2 = ends product really is geometric
            p, q, s = (trio[k] ** 2 for k in (i, m, j))
            assert simplify(q / p - s / q) == 0 and simplify(sum(trio) - total) == 0
            out[r] = ("abc"[m], trio)
    return out


main = solve(3)
assert main == {r2: ("b", (1 - r2, 1, 1 + r2)), Rational(3): ("a", (-2, 1, 4))}
ans = simplify(sum(v[1][0] for v in main.values()))
assert ans == -1 - r2

# independent numeric scan (no algebra): sign changes of middle^2 - product for d in (0, 50]
def scan(total):
    b, found = total / 3, set()
    for m in range(3):
        def f(x):
            t = [b - x, b, b + x]
            e = [t[k] ** 2 for k in range(3) if k != m]
            return t[m] ** 4 - e[0] * e[1]
        x, h = 0.00137, 0.001
        while x < 50:
            if f(x) * f(x + h) < 0:
                lo, hi = x, x + h
                for _ in range(60):
                    mid = (lo + hi) / 2
                    lo, hi = (mid, hi) if f(lo) * f(mid) > 0 else (lo, mid)
                found.add(("abc"[m], round(lo, 9)))
            x += h
    return found


assert scan(3) == {("b", round(2 ** 0.5, 9)), ("a", 3.0)}
assert scan(-3) == {("b", round(2 ** 0.5, 9)), ("c", 3.0)}

# bank key
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json").read_text())
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c4-104":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((x for x in map(find, o) if x), None)
q = find(bank)
choices = [-1 - r2, -2, 1 - r2, 4, 5 + r2]
assert q["correct_index"] == 0 and "-1-\\sqrt{2}" in q["choices"][0] and choices[0] == ans

# solution 1 steps
a, c = 1 - d, 1 + d
assert expand(a * c) == 1 - d**2
assert expand(a**2 - c) == d**2 - 3 * d
assert expand(c**2 - a**2) == 4 * d and expand(c**2 - 1) == d**2 + 2 * d  # c^2 biggest for d > 0
# solution 2 steps: a = -n, c = n + 2
n = symbols("n")
assert expand((n - 2) * (n + 1)) == expand(n**2 - (n + 2))
assert expand((n + 1) ** 2 - 2) == expand(n * (n + 2) - 1)
assert expand((r2 - 1) * (r2 - 1 + 2)) == 1

# traps
anyd = [v[1][0] for v in solve(3, 0).values()]
assert set(anyd) == {-2, 4, 1 - r2, 1 + r2} and simplify(sum(anyd)) == choices[3]          # D: negative d allowed
assert simplify(sum(v[1][2] for v in main.values())) == choices[4]                          # E: values of c
assert main[Rational(3)][1][0] == choices[1] and main[r2][1][0] == choices[2]               # B, C: one case only

# variant: a+b+c = -3
var = solve(-3)
assert var == {r2: ("b", (-1 - r2, -1, -1 + r2)), Rational(3): ("c", (-4, -1, 2))}
assert simplify(sum(v[1][0] for v in var.values())) == -5 - r2

here = Path(__file__).resolve().parent
lines = [l for s in json.loads((here / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60
assert not [l for l in lines if len(l) > 112], [l for l in lines if len(l) > 112]
meta = json.loads((here.parents[3] / "videos" / here.name / "meta.json").read_text())
assert len(meta["title"]) <= 60
print("ok", ans, "lines", len(lines), "title", len(meta["title"]))
