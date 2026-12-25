"""Verify amc_practice_amc8_geometry_template:c1-033 (answer 30, variant 80). Every spoken number is computed here and then looked up in narration.json."""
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


Q = find(json.load(open(BANK)), "c1-033")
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


def last_turn(turns):
    """signed turns, right = +; the last LEFT turn (1..179) that brings her back to east, by trying them all"""
    ok = [x for x in range(1, 180) if (sum(turns) - x) % 360 == 0]
    assert len(ok) == 1
    return ok[0]


x = last_turn([70, -40])
assert x == KEY == 30
said(f"What is x? {W(CHOICES[0])}, {W(CHOICES[1])}, {W(CHOICES[2])}, {W(CHOICES[3])}, or {W(CHOICES[4])}?")
said(f"{W(40)} plus x equals {W(70)}"); said(f"x is {W(70)} minus {W(40)}, which is… {W(x)} degrees!")


def walk(t1, t2, l1, h, A=(300, 220)):
    """right t1 at A, then t2 (right +) at B; C on n, h below m"""
    B = go(A, t1, l1); d = t1 + t2
    C = go(B, d, (A[1] + h - B[1]) / ray(d)[1])
    assert A[1] < B[1] < C[1] and near(C[1], A[1] + h)
    return A, B, C


# solution 2, on true coordinates
A, B, C = walk(70, -40, 200, 480)
E = go(A, 70, 480 / ray(70)[1])
assert E[0] < C[0] and near(E[1], C[1])
assert near(at(B, E, C), 40) and near(at(C, B, E), x)
past = go(E, 70, 50)                                   # the stretched line goes on below n
assert near(at(E, past, (E[0] + 9, E[1])), 70)         # its angle with n = the outside angle of B-E-C at E
assert near(180 - at(E, B, C), 70)

# traps as spoken
assert CHOICES[1] == 40 and CHOICES[2] == 70 and CHOICES[3] == 70 + 40 and CHOICES[4] == 180 - x
said(f"undo {W(40 + 40)} degrees, and she only turned {W(70)}")
said(f"{W(70 + 40)} comes from adding {W(70)} and {W(40)}")
said(f"{W(180 - x)} comes from taking {W(x)} away from {W(180)}")
assert near(at(C, B, (C[0] + 9, C[1])), 180 - x)       # corner between CB and n ahead of her

# variant: right 50, right 30, left x
v = last_turn([50, 30])
assert v == 80
said("fifty degrees to her right"); said("turns right again, by thirty degrees"); said(f"So x is… {W(v)} degrees!")

# figures (stage px), OFF scale: drawn turns 75 / 25 / 50, variant 35 / 30 / 65
A, B, C = walk(75, -25, 240, 480); E = go(A, 75, 480 / ray(75)[1])
show("MAIN", A=A, B=B, C=C, E=E)
assert nearest(75 - 25) != x and E[0] < C[0] < 1100
A, B, C = walk(35, 30, 380, 480)
show("VAR", A=A, B=B, C=C)
assert abs(65 - v) >= 15 and C[0] < 1100

print("OK: answer 30, variant 80")
