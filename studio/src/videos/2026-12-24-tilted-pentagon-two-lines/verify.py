"""Verify amc_practice_amc8_geometry_template:c1-036 (answer 10, variant 38). Every spoken number is computed here and then looked up in narration.json."""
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


Q = find(json.load(open(BANK)), "c1-036")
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


def poly(n, tilt, r, c):
    """regular n-gon, corners clockwise on screen, side AB pointing `tilt` below east"""
    t = 360 / n; a0 = tilt + t / 2 - 90 - t             # direction centre -> A
    p = [go(c, a0 + i * t, r) for i in range(n)]
    assert near(ang((p[1][0] - p[0][0], p[1][1] - p[0][1]), ray(tilt)), 0)
    return p


def facts(n, tilt):
    p = poly(n, tilt, 260, (600, 470)); A, B, C, D, E = p[:5]
    east = lambda q: (q[0] + 9, q[1]); west = lambda q: (q[0] - 9, q[1])
    prev = p[-1]
    return p, dict(AB=at(A, east(A), B), inner=at(B, A, C), leftA=at(A, west(A), prev), x=at(D, east(D), C), leftD=at(D, west(D), E))


p, f = facts(5, 26)
x = round(f["x"])
assert near(f["x"], x) and x == KEY == 10 and near(f["AB"], 26)
E = p[4]; upper = at(E, (E[0] + 9, E[1]), p[0]); lower = at(E, (E[0] + 9, E[1]), p[3])
assert near(f["inner"], 108) and near(f["leftA"], 46) and near(upper, 46) and near(lower, 62) and near(f["leftD"], 62)
assert min(q[1] for q in p) == p[0][1] and max(q[1] for q in p) == p[3][1]   # A on top, D at the bottom: E is between the lines
said("What is x? " + ", ".join(W(c) for c in CHOICES[:-1]) + f", or {W(CHOICES[-1])}?")
said(f"Three times one hundred eighty is {W(3 * 180)}"); said(f"is {W(3 * 180 / 5)} degrees")
said(f"The angle on the left is {W(180 - 108 - 26)}"); said(f"{W(108)} minus {W(46)}: {W(lower)}")
said(f"{W(62)} plus {W(108)} is {W(62 + 108)}. So x is… {W(180 - 62 - 108)} degrees!")
# solution 2: directions of AB, BC, CD
d = [26 + 72 * i for i in range(3)]
for i in range(3):
    assert near(ang((p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), ray(d[i])), 0)
said(f"{W(180)} minus {W(108)}: {W(72)} degrees"); said(f"Turn at B, and it's {W(d[1])}. Turn at C, and it's {W(d[2])}.")
assert 180 - d[2] == x
said(f"At {W(180)}, you'd point straight back, parallel to n. You're {W(180 - d[2])} degrees short.")
assert near(at(p[3], (p[3][0] - 9, p[3][1]), p[4]) + at(p[3], p[4], p[2]) + x, 180)   # x lies outside the pentagon, below DC

# traps as spoken
assert CHOICES[2] == 26 and CHOICES[4] == round(f["leftA"]) and CHOICES[3] == 180 - 2 * 72 and CHOICES[1] == 108 - 90
picture = [26, 108, 46, 62, 108, x, 46, 62]             # angles at A, D and E in the picture
assert 90 not in picture and all((k - 0) % 90 for k in [26 + 72 * i for i in range(5)])

# variant: hexagon, 22
q, g = facts(6, 22)
v = round(g["x"])
assert near(g["x"], v) and v == 38 and near(g["AB"], 22) and near(g["inner"], 120)
assert min(k[1] for k in q) == q[0][1] and max(k[1] for k in q) == q[3][1]
said(f"four triangles. That's {W(4 * 180)} degrees, so each angle is {W(4 * 180 / 6)}"); said(f"{W(180)} minus {W(120)}: {W(60)} degrees")
said(f"Start at {W(22)}. Turn at B: {W(82)}. Turn at C: {W(22 + 120)}.")
said(f"{W(180)} minus {W(142)} is… {W(v)} degrees!")

# figures, OFF scale: pentagon drawn with tilt 16 (x drawn 20), hexagon with tilt 34 (x drawn 26)
p, f = facts(5, 16); show("MAIN", **dict(zip("ABCDE", p)))
assert nearest(f["x"]) != x
q, g = facts(6, 34); show("VAR", **dict(zip("ABCDEF", q)))
assert abs(g["x"] - v) >= 10

print("OK: answer 10, variant 38")
