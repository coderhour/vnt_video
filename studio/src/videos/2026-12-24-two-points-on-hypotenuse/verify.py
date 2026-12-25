"""Verify amc_practice_amc8_mixed_template:c1-627 (answer 45, variant 35). Every spoken number is computed here and then looked up in narration.json."""
import json, math, os
BANK = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json"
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


Q = find(json.load(open(BANK)), "c1-627")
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


def build(A_, C_):
    """triangle with angles A_, C_; D, E on AB with AD = AC, BE = BC; returns points"""
    B_ = 180 - A_ - C_; s = lambda t: math.sin(math.radians(t))
    A, B = (0.0, 0.0), (-s(C_), 0.0); C = (-s(B_) * math.cos(math.radians(A_)), s(B_) * s(A_))
    D, E = (-math.dist(A, C), 0.0), (B[0] + math.dist(B, C), 0.0)
    assert near(at(C, A, B), C_) and near(at(A, B, C), A_) and near(at(B, A, C), B_)
    assert B[0] < D[0] < E[0] < A[0]                    # order on AB: B, D, E, A
    return A, B, C, D, E


A, B, C, D, E = build(40, 90)
x = round(at(C, D, E))
assert near(at(C, D, E), x) and x == KEY == 45
acd, bce, bcd, ace, b = at(C, A, D), at(C, B, E), at(C, B, D), at(C, A, E), at(B, A, C)
assert near(b, 50) and near(acd, 70) and near(bce, 65) and near(at(D, C, E), 70) and near(at(E, C, D), 65)
said("What is x, the angle D C E? " + ", ".join(W(c) for c in CHOICES[:-1]) + f", or {W(CHOICES[-1])}?")
said(f"{W(180 - 40)} is left for those two"); said(f"angle A C D is {W(acd)} degrees"); said(f"minus ninety, minus forty, is {W(b)} degrees")
said(f"minus fifty is {W(180 - b)}. Half of that is {W(bce)}")
said(f"{W(acd)} plus {W(bce)} is {W(acd + bce)}"); said(f"{W(acd + bce)} minus {W(90)}. That's… {W(x)} degrees!")
# the surprise: every right triangle gives half of 90
for a in range(1, 90):
    t = build(a, 90)
    assert near(at(t[2], t[3], t[4]), 45) and near(at(t[3], t[2], t[4]), 90 - a / 2) and near(at(t[4], t[2], t[3]), 90 - (90 - a) / 2)
    assert near(at(t[3], t[2], t[4]), (180 - a) / 2)    # "take angle A away from 180, then halve it"
# traps
assert [CHOICES[2], CHOICES[4]] == [40, round(b)] and CHOICES[0] == round(bcd) == 90 - 70 and CHOICES[1] == round(ace) == 90 - 65
said(f"{W(bcd)}, plus {W(x)}, plus {W(ace)} makes {W(90)}")

# variant: C = 110, A = 30
A, B, C, D, E = build(30, 110)
v = round(at(C, D, E)); acd, bce, b = at(C, A, D), at(C, B, E), at(B, A, C)
assert near(at(C, D, E), v) and v == 35
said(f"minus {W(110)}, minus thirty: {W(b)} degrees"); said(f"A C D is half of {W(150)}: {W(acd)}"); said(f"B C E is half of {W(140)}: {W(bce)}")
said(f"that's {W(acd + bce)}. Take away the corner, {W(110)}, and x is… {W(v)} degrees!")

# figures, OFF scale. A right triangle would always show a true 45, so D and E are placed by eye on AB.
A, B, C = (980, 700), (300, 275), (300, 700)
on = lambda t: (A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1]))
D, E = on(.74), on(.42)
dx = at(C, D, E); print("main drawn x %.1f, ACE %.1f, BCD %.1f" % (dx, at(C, A, E), at(C, B, D)))
assert nearest(dx) not in (x, 50)
show("MAIN", A=A, B=B, C=C, D=D, E=E)
A, B, C, D, E = build(22, 125); k = 800
m = {n: (1080 + k * p[0] / math.sin(math.radians(125)), 380 + k * p[1] / math.sin(math.radians(125))) for n, p in zip("ABCDE", (A, B, C, D, E))}
show("VAR", **m); assert near(at(C, D, E), 27.5)

print("OK: answer 45, variant 35")
