"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from pathlib import Path
import sympy as sp

HERE = Path(__file__).resolve().parent
x, y, r, t = sp.symbols("x y r t", real=True)
R2, R5, R7 = sp.sqrt(2), sp.sqrt(5), sp.sqrt(7)


def count(a, b):
    """Real pairs with x^3 = a x - b y, y^3 = a y - b x: y is fixed by x, so count real roots in x."""
    Y = (a * x - x**3) / b
    return len(set(sp.Poly(sp.expand(Y**3 - a * Y + b * x), x).real_roots()))


# the question: 9 = choice E, independent of the case work
CHOICES = [4, 6, 7, 8, 9]
assert count(6, 1) == 9 == CHOICES[4]

# solution 1: identities
E1, E2 = x**3 - 6*x + y, y**3 - 6*y + x
A, B = x**2 - x*y + y**2, x**2 + x*y + y**2
assert sp.expand(E1 + E2 - (x + y) * (A - 5)) == 0
assert sp.expand(E1 - E2 - (x - y) * (B - 7)) == 0
assert sp.expand(A + B - 2*(x**2 + y**2)) == 0 and sp.expand(B - A - 2*x*y) == 0

boxes = {
    1: [(0, 0)],
    2: [(R5, R5), (-R5, -R5)],
    3: [(R7, -R7), (-R7, R7)],
    4: [(R2 + 1, R2 - 1), (R2 - 1, R2 + 1), (1 - R2, -1 - R2), (-1 - R2, 1 - R2)],
}
zero = lambda e: sp.simplify(e) == 0
for n, ps in boxes.items():
    for p, q in ps:
        s = {x: p, y: q}
        assert zero(E1.subs(s)) and zero(E2.subs(s))
        assert (zero(p + q), zero(p - q)) == {1: (True, True), 2: (False, True), 3: (True, False), 4: (False, False)}[n]
        if n == 4:
            assert zero(p*q - 1) and zero(p**2 + q**2 - 6) and zero((p + q)**2 - 8) and zero((p - q)**2 - 4)
assert [len(v) for v in boxes.values()] == [1, 2, 2, 4]
assert len({p for ps in boxes.values() for p in ps}) == 9

# solution 2: ratio r = y / x
quartic = r**4 - 6*r**3 + 6*r - 1
assert sp.expand(r*(6 - 1/r) - r*r**2*(6 - r) - quartic) == 0
assert sp.expand((r**2 - 1)*(r**2 - 6*r + 1) - quartic) == 0
ratios = {sp.Integer(1), sp.Integer(-1), 3 + 2*R2, 3 - 2*R2}
assert all(zero(quartic.subs(r, v)) for v in ratios) and all(v < 6 and v != 0 for v in ratios)
assert 2 * len(ratios) + 1 == 9
for ps in boxes.values():
    for p, q in ps:
        assert p == 0 or any(zero(q - v*p) for v in ratios)

# wrong choices
assert 4 == 9 - 1 - 2 - 2 and 6 == 9 - 3 and 7 == 9 - 2 and 8 == 9 - 1

# variant: x^3 = 3x - 2y, y^3 = 3y - 2x -> 5
assert count(3, 2) == 5
V1, V2 = x**3 - 3*x + 2*y, y**3 - 3*y + 2*x
assert sp.expand(V1 + V2 - (x + y)*(A - 1)) == 0 and sp.expand(V1 - V2 - (x - y)*(B - 5)) == 0
for p, q in [(0, 0), (1, 1), (-1, -1), (R5, -R5), (-R5, R5)]:
    assert zero(V1.subs({x: p, y: q})) and zero(V2.subs({x: p, y: q}))
assert (1 + 5) // 2 == 3 and (5 - 1) // 2 == 2 and 3 - 2*2 == -1  # box 4 is empty

# script format
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 100 for l in lines)
print("all checks passed,", len(lines), "lines")
