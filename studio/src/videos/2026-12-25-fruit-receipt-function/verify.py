"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from pathlib import Path
import sympy as sp

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
x, A, B = sp.symbols("x A B")


def solve(c):
    """f(x)+2f(c-x)=3x^2 -> f, then all real nonzero x with f(x)=f(1/x)."""
    s = sp.solve([A + 2*B - 3*x**2, B + 2*A - 3*(c - x)**2], [A, B], dict=True)[0]
    f = sp.expand(s[A])
    assert sp.expand(f + 2*f.subs(x, c - x) - 3*x**2) == 0        # f really works
    assert sp.expand(s[B] - f.subs(x, c - x)) == 0
    roots = sp.Poly(sp.expand(x**2*(f - f.subs(x, 1/x))), x).all_roots()
    roots = [r for r in roots if r.is_real and r != 0]
    assert len(set(roots)) == len(roots) == 4
    return f, set(roots), sp.simplify(sum(roots))


# Main
f, roots, total = solve(1)
r3 = sp.sqrt(3)
assert f == x**2 - 4*x + 2 and sp.expand((x - 2)**2 - 2 - f) == 0
assert sp.expand(2*(1 - x)**2 - x**2 - f) == 0
assert roots == {1, -1, 2 + r3, 2 - r3} and total == 4
assert sp.simplify(f - f.subs(x, 1/x) - (x - 1/x)*(x + 1/x - 4)) == 0
assert sp.expand((2 + r3)*(2 - r3)) == 1
assert [f.subs(x, v) for v in (1, -1, 3, -2, 2)] == [-1, 7, -1, 14, -2]
assert all(sp.expand(f.subs(x, 2 + e*r3)) == 1 for e in (1, -1))
# Independent numeric count: sign changes of f(x)-f(1/x) on a grid avoiding 0 and the roots
g = lambda t: (t*t - 4*t + 2) - (1/t**2 - 4/t + 2)
pts = [-50 + 0.00137 + k*0.01 for k in range(10001)]
hits = [(a + b)/2 for a, b in zip(pts, pts[1:]) if a*b > 0 and g(a)*g(b) < 0]
assert len(hits) == 4 and abs(sum(hits) - 4) < 0.05
# x = 3 warm-up: f(3)+2f(-2)=27, f(-2)+2f(3)=12, 24-27=-3
assert 3*3**2 == 27 and 3*(-2)**2 == 12 and 1 - 3 == -2 and 1 - (-2) == 3 and (2*12 - 27)/3 == -1
# Receipts: apple 1, banana 2
assert sp.solve([A + 2*B - 5, 2*A + B - 4], [A, B]) == {A: 1, B: 2} and 2*4 - 5 == 3

# Bank
q = None
bank = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json"))
stack = [bank]
while stack:
    o = stack.pop()
    if isinstance(o, dict):
        if o.get("id") == "c6-079": q = o
        stack += o.values()
    elif isinstance(o, list): stack += o
assert q["choices"][q["correct_index"]] == r"\(4\)" and q["correct_index"] == 2

# Trap sums: A = 1-1, B = mirror line, D = 1+1+4, E = 4+4
assert (1 - 1, sp.Rational(4, 2), 1 + 1 + 4, 4 + 4) == (0, 2, 6, 8)

# Variant: 1-x becomes 2-x
f2, roots2, total2 = solve(2)
assert f2 == x**2 - 8*x + 8 and sp.expand((x - 4)**2 - 8 - f2) == 0
assert sp.expand(2*(2 - x)**2 - x**2 - f2) == 0
assert roots2 == {1, -1, 4 + sp.sqrt(15), 4 - sp.sqrt(15)} and total2 == 8

# Script and meta rules
n = json.load(open(HERE / "narration.json"))
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert max(map(len, lines)) <= 105, max(lines, key=len)
assert sum("Vantee" in l for l in lines) == 1 and "Hi, I'm Vantee." in lines
m = json.load(open(ROOT / "videos" / HERE.name / "meta.json"))
assert len(m["title"]) <= 60 and "\n0:00 The question" in m["description"] and m["pinned_comment"]
print("ok", len(lines), "lines")
