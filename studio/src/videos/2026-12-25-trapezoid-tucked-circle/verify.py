"""Checks for trapezoid-tucked-circle (amc_practice_amc10_geometry_template:c3-009)."""
import json
from math import sqrt, isclose, hypot
from pathlib import Path

HERE = Path(__file__).resolve().parent


def shoelace(p):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2


def build(ab, cd, r):
    """Coordinates (D at the origin, C to the right) found WITHOUT the script's formulas:
    bisect the angle at D until the right triangle CDE has inradius r."""
    from math import sin, cos, pi

    def inr(t):
        x, y = cd * cos(t), cd * sin(t)          # DE, CE
        return x * y / (x + y + cd)              # 2 * area / perimeter
    lo, hi = pi / 4, pi / 2                      # inradius falls from its maximum to 0
    assert inr(lo) > r
    for _ in range(200):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if inr(m) > r else (lo, m)
    de = cd * cos(lo)
    E = (de * cos(lo), de * sin(lo))
    D, C = (0, 0), (cd, 0)
    k = 1 + ab / cd                              # AB parallel to CD, so E divides both diagonals ab : cd
    A = tuple(c + k * (e - c) for c, e in zip(C, E))
    B = tuple(k * e for e in E)
    return A, B, C, D, E


def check(ab, cd, r, pieces, total):
    A, B, C, D, E = build(ab, cd, r)
    assert isclose(A[1], B[1]) and isclose(B[0] - A[0], ab)                       # AB parallel to CD, right length
    assert abs((C[0] - A[0]) * (B[0] - D[0]) + (C[1] - A[1]) * (B[1] - D[1])) < 1e-9  # diagonals perpendicular
    bottom, left, right, top = (shoelace(t) for t in ([C, D, E], [A, D, E], [B, C, E], [A, B, E]))
    for got, want in zip((bottom, left, right, top), pieces):
        assert isclose(got, want), (got, want)
    assert isclose(shoelace([A, B, C, D]), total) and sum(pieces) == total
    de, ce = hypot(*E), hypot(E[0] - C[0], E[1])
    assert isclose(de + ce, cd + 2 * r)
    assert isclose(shoelace([C, D, E]), r * (de + ce + cd) / 2)
    F = (C[0] + ab, 0)                                                            # AC slid right by AB
    assert isclose(shoelace([D, B, F]), total)
    assert isclose(total, pieces[0] * ((ab + cd) / cd) ** 2)
    # the incircle, by distances to the three lines
    blue, orange = de - r, ce - r
    I = (blue, r)
    assert isclose(blue + orange, cd)
    for P in (D, C):
        L = hypot(E[0] - P[0], E[1] - P[1])
        assert isclose(abs((E[0] - P[0]) * (I[1] - P[1]) - (E[1] - P[1]) * (I[0] - P[0])) / L, r)
    td = tuple(blue / de * e for e in E)
    tc = tuple(c + orange / ce * (e - c) for c, e in zip(C, E))
    return dict(A=A, B=B, C=C, D=D, E=E, F=F, I=I, T_DE=td, T_CE=tc, DE=de, CE=ce, blue=blue, orange=orange)


main = check(12, 18, 3, (63, 42, 42, 28), 175)
assert isclose(main["DE"], 12 - 3 * sqrt(2)) and isclose(main["CE"], 12 + 3 * sqrt(2))
variant = check(5, 15, 3, (54, 18, 18, 6), 96)
assert isclose(variant["DE"], 9) and isclose(variant["CE"], 12)

# sums said aloud
assert 18 + 6 == 24 and 18 + 24 == 42 and 42 * 3 / 2 == 63
assert 24 ** 2 == 576 and 18 ** 2 == 324 and 576 - 324 == 252 and 252 / 4 == 63
assert 63 / 9 == 7 and 25 * 7 == 175 and isclose((30 / 18) ** 2, 25 / 9)
# trap cards
assert 63 + 28 == 91 and 63 + 42 == 105 and 63 + 28 + 42 == 133
small = 36 * 3 / 2                                    # choice D: short sides add to 18, perimeter 36
assert small == 54 and (small, small * 2 / 3, small * 4 / 9) == (54, 36, 24) and 54 + 36 + 36 + 24 == 150

bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c3-009" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert [int(c.strip("\\()")) for c in q["choices"]] == [91, 105, 133, 150, 175]
    assert q["correct_index"] == 4

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
for l in lines:
    assert len(n["captions"].get(l, l)) <= 100, l

if __name__ == "__main__":
    for name, d in (("main", main), ("variant", variant)):
        print(name, {k: tuple(round(x, 3) for x in v) if isinstance(v, tuple) else round(v, 3) for k, v in d.items()})
    print(len(lines), "lines, all checks pass")
