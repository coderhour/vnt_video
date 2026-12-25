"""Checks for 2026-12-24-cube-slanted-cut-tip
(amc_practice_amc10_mock_test_template:c1-934).  Run: python3 verify.py
Cube edge 6, M, N on EF, EH with EM = EN = 3; plane B D N M; volume of A's piece -> 63 (choice C)."""
import json, re
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
A, B, C, D = (0, 0, 0), (6, 0, 0), (6, 6, 0), (0, 6, 0)
E, Fv, G, H = (0, 0, 6), (6, 0, 6), (6, 6, 6), (0, 6, 6)

def tet(p, q, r, s):
    a, b, c = ([F(x) - F(y) for x, y in zip(v, p)] for v in (q, r, s))
    return abs(a[0]*(b[1]*c[2]-b[2]*c[1]) - a[1]*(b[0]*c[2]-b[2]*c[0]) + a[2]*(b[0]*c[1]-b[1]*c[0])) / 6

def grid(k, n=60):
    """Volume of A's side by midpoint sampling. Plane: x + y + ((6-k)/6) z = 6, exact in integers."""
    hit = 0                                    # x = 6(2i+1)/(2n) etc.
    for i in range(n):
        for j in range(n):
            for h in range(n):
                hit += 6*(2*i+1) + 6*(2*j+1) + (6-k)*(2*h+1) < 12*n
    return 216 * hit / n**3

def solve(k):
    M, N, P = (k, 0, 6), (0, k, 6), (0, 0, F(36, 6-k))
    for X in (B, D, M, N, P):                  # one flat cut, and both side lines reach P
        assert X[0] + X[1] + F(6-k, 6)*X[2] == 6
    big, tip = tet(A, B, D, P), tet(E, M, N, P)
    parts = tet(A, B, D, E), tet(E, M, N, B), tet(E, N, D, B)
    assert sum(parts) == big - tip
    # layer check: legs run 6 -> k, area 1/2 leg^2 is quadratic in height, so Simpson is exact
    assert (F(36, 2) + 4*F(6+k, 2)**2/2 + F(k*k, 2)) == big - tip
    assert abs(grid(k) - (big - tip)) < 0.6, (grid(k), big - tip)
    return P[2], big, tip, parts, big - tip

assert solve(3) == (12, 72, 9, (36, 9, 18), 63)
assert F(9) == F(1, 8) * 72
assert F(216, 4) == 54 < 63                    # hook: more than a quarter
assert (72 - 9 - 9, 72 + 9, 6*6) == (54, 81, 36)   # traps B, E, A
assert solve(2)[:3] == (9, 54, 2) and solve(2)[4] == 52   # variant

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def walk(x):
        if isinstance(x, dict):
            if x.get("id") == "c1-934" and "choices" in x: yield x
            x = list(x.values())
        if isinstance(x, list):
            for v in x: yield from walk(v)
    q = next(walk(json.loads(bank.read_text())))
    ch = [int(re.sub(r"\D", "", c)) for c in q["choices"]]
    assert ch == [36, 54, 63, 72, 81] and ch[q["correct_index"]] == 63
print("all checks pass;", len(lines), "lines")
