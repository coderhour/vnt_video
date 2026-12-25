"""Verify amc_practice_amc8_geometry_template:c1-039 (answer 19, variant 25). Every spoken number is computed here and then looked up in narration.json."""
import json, math, os
BANK = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json"
HERE = os.path.dirname(os.path.abspath(__file__))
TXT = " ".join(l for s in json.load(open(HERE + "/narration.json"))["scenes"] for l in s["lines"])
LOW = TXT.lower()


def find(o, i):
    if isinstance(o, dict):
        if o.get("id") == i:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v, i)
            if r:
                return r


Q = find(json.load(open(BANK)), "c1-039")
CHOICES = [int(c.strip("\\()")) for c in Q["choices"]]
KEY = CHOICES[Q["correct_index"]]


def W(n):
    """whole number -> spoken words"""
    n = round(n)
    a = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
    t = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
    if n < 20:
        return a[n]
    if n < 100:
        return t[n // 10] + ("-" + a[n % 10] if n % 10 else "")
    return a[n // 100] + " hundred" + (" " + W(n % 100) if n % 100 else "")


def said(s):
    assert s.lower() in LOW, "not in the narration: " + s


def ang(v, w):
    return math.degrees(math.acos(max(-1, min(1, (v[0] * w[0] + v[1] * w[1]) / math.hypot(*v) / math.hypot(*w)))))


def at(v, a, b):
    return ang((a[0] - v[0], a[1] - v[1]), (b[0] - v[0], b[1] - v[1]))


def ray(deg):
    """screen direction (y down): deg clockwise from east"""
    return math.cos(math.radians(deg)), math.sin(math.radians(deg))


def go(p, deg, r):
    return p[0] + r * ray(deg)[0], p[1] + r * ray(deg)[1]


def near(a, b):
    return abs(a - b) < 1e-6


def nearest(v):
    return min(CHOICES, key=lambda c: abs(c - v))


def show(name, **pts):
    print(name, " ".join(f"{k}=({v[0]:.0f},{v[1]:.0f})" for k, v in pts.items()))


def build(a, b, h=480.0, ym=220.0, P=None, hp=None):
    """PA makes a with m (to the right), PB makes b with n (to the right); PQ halves APB; returns A, B, P, Q"""
    P = P or (1000.0, ym + h / 2); lo = ym + h - P[1]
    A = go(P, 180 + a, (P[1] - ym) / ray(a)[1]); B = go(P, 180 - b, lo / ray(b)[1])
    d = (180 + a + 180 - b) / 2                        # direction half-way between PA and PB
    Q = go(P, d, lo / ray(d)[1])
    assert near(A[1], ym) and near(B[1], ym + h) and near(Q[1], ym + h) and Q[0] < B[0]
    assert near(at(A, (A[0] + 9, A[1]), P), a) and near(at(B, (B[0] + 9, B[1]), P), b)
    assert near(at(P, A, Q), at(P, Q, B))
    return A, B, P, Q


def x_of(t):
    A, B, P, Q = t
    return at(Q, P, (Q[0] + 9, Q[1]))


T = [build(24, 62, P=(1000.0, 220 + s)) for s in (90, 200, 333, 410)]
x = round(x_of(T[0]))
assert all(near(x_of(t), x) for t in T) and x == KEY == 19
A, B, P, Q = T[1]
whole = at(P, A, B); half = at(P, Q, B); inB = at(B, P, Q)
assert near(whole, 86) and near(half, 43) and near(inB, 118)
hl = (P[0] - 9, P[1])                                   # helper line through P, to the left
assert near(at(P, A, hl), 24) and near(at(P, hl, B), 62) and near(at(P, hl, Q), x)
said("What is x, the angle at Q? " + ", ".join(W(c) for c in CHOICES[:-1]) + f", or {W(CHOICES[-1])}?")
said(f"angle A P B is twenty-four plus sixty-two: {W(whole)} degrees"); said(f"angle Q P B is {W(half)} degrees")
said(f"That's {W(inB)} degrees"); said(f"minus {W(inB)}, minus {W(half)}. That's… {W(180 - inB - half)} degrees!")
said(f"there's {W(half)} minus {W(24)}: {W(half - 24)}")

# traps as spoken
assert CHOICES[1] == 24 and CHOICES[3] == round(half) and CHOICES[4] == 62 and CHOICES[2] == 62 - 24
said(f"{W(62 - 24)} is what you'd get if you took {W(24)} away from {W(62)}")
assert 62 > x                                           # PB is steeper than PQ

# variant
t = build(30, 80); v = round(x_of(t))
assert near(x_of(t), v) and v == 25
said(f"thirty plus eighty: {W(at(t[2], t[0], t[1]))} degrees. Half of that is {W(at(t[2], t[3], t[1]))}")
said(f"{W(55)} minus {W(30)}, which is… {W(v)} degrees!")

# figures, OFF scale: main drawn 30 / 80 (x drawn 25), variant drawn 36 / 66 (x drawn 15)
t = build(30, 80, P=(1000.0, 390.0)); show("MAIN", **dict(zip("ABPQ", t)))
assert nearest(x_of(t)) != x and t[3][0] > 150
t = build(36, 66, P=(1130.0, 450.0)); show("VAR", **dict(zip("ABPQ", t)))
assert abs(x_of(t) - v) >= 9 and t[3][0] > 150

print("OK: answer 19, variant 25")
