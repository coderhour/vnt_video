"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent


def area(*p):
    (a, b), (c, d), (e, f) = p
    return abs((c - a) * (f - b) - (e - a) * (d - b)) / F(2)


def line(P, b):
    """A = (t, t) on y = x where the line through B = (b, 0) and P meets it; None if parallel."""
    p, q = P
    den = p - b - q  # (b + s(p-b), s q): b + s(p-b) = s q
    if den == 0:
        return None
    t = F(-b * q) / den
    return (t, t)


def best(P):
    """Sweep B over the whole positive x-axis (fine near the start, coarse far out)."""
    out = []
    for k in list(range(1, 4000)) + list(range(4000, 400000, 997)):
        b = F(k, 100)
        A = line(P, b)
        if A and A[0] > 0:
            assert b > P[0] - P[1] and A[0] > P[1]  # P always lies between A and B
            out.append((area((0, 0), A, (b, F(0))), b, A))
    return min(out)


def inside(p, tri):
    a, b, c = tri
    return area(p, a, b) + area(p, b, c) + area(p, a, c) == area(a, b, c)


O, P = (F(0), F(0)), (F(3), F(1))
assert best(P) == (4, 4, (2, 2))  # the answer, choice A

# the two test lines tie at 4.5
assert line(P, F(3)) == (3, 3) and area(O, (3, 3), (3, 0)) == F(9, 2)
assert line(P, F(6)) == (F(3, 2), F(3, 2)) and area(O, (F(3, 2), F(3, 2)), (6, 0)) == F(9, 2)

# half-turn proof: the lost piece always fits inside the gained piece
A, B = (F(2), F(2)), (F(4), F(0))
turn = lambda q: (2 * P[0] - q[0], 2 * P[1] - q[1])
assert turn(A) == B and turn(B) == A
for k in range(201, 3000):
    b = F(k, 100)
    if b == 4:
        continue
    A2, B2 = line(P, b), (b, F(0))
    lost, gain = ((P, B, B2), (P, A, A2)) if b < 4 else ((P, A, A2), (P, B, B2))
    assert all(inside(turn(q), gain) for q in lost) and area(*gain) > area(*lost)
    assert area(O, A2, B2) == 4 + area(*gain) - area(*lost)
    # solution 2: h = height of A, m = half of OB
    h, m, Q = A2[1], b / 2, (F(1), F(1))
    T = area(O, A2, B2)
    assert T == h * m == h + m
    assert area(O, P, B2) == m and area(O, P, A2) == h == area(Q, P, O) + area(Q, P, A2)
    assert (h + m) ** 2 == 4 * h * m + (h - m) ** 2 and T >= 4
assert turn((3, 0)) == (3, 2) and turn((F(3, 2), F(3, 2))) == (F(9, 2), F(1, 2))  # figure points in brief

# traps
assert (4 + 2, 4 * 2, 3 * 3, 4 * 3) == (6, 8, 9, 12)

# variant P = (5, 2)
assert best((F(5), F(2))) == (12, 6, (4, 4))
assert line((F(5), F(2)), F(5)) == (5, 5) and area(O, (5, 5), (5, 0)) == F(25, 2)

bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-572" and "choices" in o:
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(4\)"

n = json.loads((HERE / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(t, t)) <= 105 for t in lines)
print("all checks pass;", len(lines), "lines")
