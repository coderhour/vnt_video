"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
near = lambda a, b, t=1e-9: math.isclose(a, b, abs_tol=t)
dist = math.dist


def cyclic(sides):
    """Radius and corners A, B, C, D from the sides alone (no trapezoid, no Ptolemy): bisect on R."""
    lo, hi = max(sides) / 2 + 1e-12, 100.0
    # center inside the polygon: the four central angles add to 360 degrees
    ang = lambda r: [2 * math.asin(s / (2 * r)) for s in sides]
    assert sum(ang(lo)) > 2 * math.pi > sum(ang(hi))
    for _ in range(200):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if sum(ang(m)) > 2 * math.pi else (lo, m)
    t, pts = 0.0, []
    for a in ang(lo):
        pts.append((lo * math.cos(t), lo * math.sin(t)))
        t += a
    return lo, pts


def angle(p, v, q):
    a, b = [(z[0] - v[0], z[1] - v[1]) for z in (p, q)]
    return math.degrees(math.acos((a[0] * b[0] + a[1] * b[1]) / math.hypot(*a) / math.hypot(*b)))


# main and variant: blind numeric solve from the sides
for (ab, bc, cd, da), sq in (((3, 3, 3, 5), 24), ((5, 4, 5, 6), 49)):
    R, (A, B, C, D) = cyclic((ab, bc, cd, da))
    for s, p, q in ((ab, A, B), (bc, B, C), (cd, C, D), (da, D, A)):
        assert near(dist(p, q), s, 1e-8)
    assert near(dist(A, C) ** 2, sq, 1e-7) and near(dist(B, D), dist(A, C), 1e-8)
    assert near(angle(B, C, A), angle(C, A, D), 1e-6)            # zigzag angles
    assert ab * cd + bc * da == sq                               # Ptolemy
    # flat view (y up): D origin, A on the x-axis, C above G, B above F
    e = (da - bc) / 2
    h = math.sqrt(cd ** 2 - e ** 2)
    assert e == 1 and near(h ** 2, {24: 8, 49: 24}[sq])
    D, A, C, B = (0, 0), (da, 0), (e, h), (e + bc, h)
    F, G = (e + bc, 0), (e, 0)
    assert near(dist(A, B), ab) and near(dist(C, D), cd) and near(dist(B, C), bc)
    assert dist(A, G) == e + bc == {24: 4, 49: 5}[sq] and dist(F, G) == bc and dist(A, F) == 1
    assert near(dist(A, G) ** 2 + h ** 2, sq) and near(dist(A, C) ** 2, sq)
    k = ((e - da / 2) ** 2 + h ** 2 - (da / 2) ** 2) / (2 * h)
    O = (da / 2, k)
    assert all(near(dist(O, p), R, 1e-7) for p in (A, B, C, D))
    px = {24: 105, 49: 76}[sq]
    pix = {n: (round(450 + px * (p[0] - O[0]), 1), round(450 - px * (p[1] - O[1]), 1))
           for n, p in dict(A=A, B=B, C=C, D=D, F=F, G=G).items()}
    print(f"sides {ab},{bc},{cd},{da}: AC^2={sq} R={R:.4f} O=({O[0]},{k:.4f}) Rpx={R*px:.1f} px={pix}",
          "angles D,B", round(angle(C, D, A), 1), round(angle(A, B, C), 1))
    assert angle(C, D, A) < 80 and angle(A, B, C) > 100
    if sq == 24:
        # the flat view turned clockwise by TURN about the centre = the bank's figure (centre 115,115, radius 115)
        bank = dict(A=(6.9, 154.3), B=(116.1, 230), C=(223.8, 152.3), D=(186.5, 24.9))
        ua, ba = (pix["A"][0] - 450, pix["A"][1] - 450), (bank["A"][0] - 115, bank["A"][1] - 115)
        turn = (math.atan2(ba[1], ba[0]) - math.atan2(ua[1], ua[0])) % (2 * math.pi)
        s = R * px / 115
        for n, (x, y) in bank.items():
            u, v = pix[n][0] - 450, pix[n][1] - 450
            X, Y = u * math.cos(turn) - v * math.sin(turn), u * math.sin(turn) + v * math.cos(turn)
            assert near(X, (x - 115) * s, 1) and near(Y, (y - 115) * s, 1), n
            print("  start view", n, round(450 + X, 1), round(450 + Y, 1))
        print("  TURN", round(math.degrees(turn), 1))

# answer and wrong choices
val = [math.sqrt(15), 3 * math.sqrt(2), 2 * math.sqrt(6), math.sqrt(34), 2 * math.sqrt(10)]
assert [i for i, v in enumerate(val) if near(v * v, 24)] == [2]
assert [round(v * v) for v in val] == [3 * 5, 3**2 + 3**2, 24, 3**2 + 5**2, 5 * 5 + 3 * 5]
assert val[4] > 3 + 3 and 4 * 6 == 24
assert 4**2 + 3**2 - 1**2 == 24 and 4**2 - 1**2 == (4 - 1) * (4 + 1) == 3 * 5
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    d = json.loads(bank.read_text())
    q = next(q for q in (d if isinstance(d, list) else d["questions"]) if q["id"] == "c1-599")
    assert q["correct_index"] == 2 and "sqrt{6}" in q["choices"][2]

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 100
print(len(lines), "lines; all checks passed")
