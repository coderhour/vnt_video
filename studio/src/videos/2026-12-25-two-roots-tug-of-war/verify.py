"""Checks for amc_practice_amc10_algebra_template:c6-064 (answer 5, choice D) and the variant (7)."""
import json
from math import ceil, floor, hypot, isclose, sqrt
from pathlib import Path

import sympy as sp

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")


def hit(a, p, b, q):
    """Integers N with a*sqrt(x-p) + b*sqrt(q-x) = N for some real x in [p, q].
    Exact: for a given N >= 0, squaring twice gives a quadratic in x; keep its roots that satisfy the original equation."""
    x = sp.symbols("x", real=True)
    out = []
    for n in range(0, a * (q - p) + b * (q - p) + 1):
        A = a * a * (x - p) + b * b * (q - x)
        poly = sp.Poly(sp.expand((n * n - A) ** 2 - 4 * a * a * b * b * (x - p) * (q - x)), x)
        if any(r.is_real and p <= r <= q and abs(sp.N(a * sp.sqrt(r - p) + b * sp.sqrt(q - r) - n, 40)) < 1e-30
               for r in sp.roots(poly)):
            out.append(n)
    return out


def scan(a, p, b, q, n=200000):
    ys = [a * sqrt(i / n * (q - p)) + b * sqrt((1 - i / n) * (q - p)) for i in range(n + 1)]
    return min(ys), max(ys)


assert hit(2, 1, 3, 9) == [6, 7, 8, 9, 10]
assert hit(1, 2, 3, 12) == [4, 5, 6, 7, 8, 9, 10]
lo, hi = scan(2, 1, 3, 9)
assert isclose(lo, sqrt(32)) and isclose(hi, sqrt(104), rel_tol=1e-8) and floor(hi) - ceil(lo) + 1 == 5
lo2, hi2 = scan(1, 2, 3, 12)
assert isclose(lo2, sqrt(10)) and isclose(hi2, 10)

if BANK.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c6-064":
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(BANK.read_text()))
    assert q["correct_index"] == 3 and "5" in q["choices"][3]

# solution 1
f = lambda x: 2 * sqrt(x - 1) + 3 * sqrt(9 - x)
g = lambda x: sqrt(x - 2) + 3 * sqrt(12 - x)
assert isclose(f(1) ** 2, 72) and 64 < 72 < 81 and isclose(f(9) ** 2, 32) and 25 < 32 < 36 and f(5) == 10
ys = [f(5 + i / 1000) for i in range(4001)]
assert all(s > t for s, t in zip(ys, ys[1:]))  # glides down from 5 to 9
u, v, c = sp.symbols("u v c", positive=True)
Z = lambda e: sp.expand(e) == 0
assert Z((2*u + 3*v)**2 - (4*u**2 + 12*u*v + 9*v**2)) and Z((3*u - 2*v)**2 - (9*u**2 - 12*u*v + 4*v**2))
assert Z((2*u + 3*v)**2 - (4*(u**2 + v**2) + 5*v**2 + 12*u*v))
assert Z((2*u + 3*v)**2 + (3*u - 2*v)**2 - 13*(u**2 + v**2)) and 100 < 13 * 8 == 104 < 121

# solution 2
long = sp.sqrt((c/2)**2 + (c/3)**2)
assert sp.simplify(long - c*sp.sqrt(13)/6) == 0 and sp.simplify((c/2)*(c/3)/long - c/sp.sqrt(13)) == 0
touch = (4 * sqrt(2 / 13), 6 * sqrt(2 / 13))
assert isclose(hypot(*touch), sqrt(8)) and isclose(2*touch[0] + 3*touch[1], sqrt(104))

# traps: value ranges behind A, B, C, E
assert (len(range(9, 11)), len(range(6, 9)), len(range(6, 10)), len(range(5, 11))) == (2, 3, 4, 6)

# variant
assert Z((u + 3*v)**2 - ((u**2 + v**2) + 8*v**2 + 6*u*v)) and Z((u + 3*v)**2 + (3*u - v)**2 - 10*(u**2 + v**2))
assert isclose(g(12) ** 2, 10) and g(3) == 10 and isclose(g(2) ** 2, 90)

# brief.md figure coordinates
P = lambda a, b: (round(160 + 170 * a), round(790 - 170 * b))
G = lambda x: (round(140 + 90 * (x - 1)), round(790 - 55 * f(x)))
assert [P(0, sqrt(8)), P(2, 2), P(*touch), P(sqrt(8), 0)] == [(160, 309), (500, 450), (427, 390), (641, 790)]
assert [P(sqrt(104)/2, 0), P(0, sqrt(104)/3), P(sqrt(8), 0), P(0, sqrt(32)/3)] == [(1027, 790), (160, 212), (641, 790), (160, 469)]
assert [G(1), G(5), G(9)] == [(140, 323), (500, 240), (860, 479)]

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("all checks pass;", len(lines), "lines")
