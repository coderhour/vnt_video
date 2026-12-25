"""Verify amc_practice_amc8_geometry_template:c1-040 (answer 50, variant 65). Every spoken number is computed here and then looked up in narration.json."""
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


Q = find(json.load(open(BANK)), "c1-040")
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


def down(top, bends):
    """walk down the path: the (upper, lower) piece of every bend; the last lower piece is the angle at n"""
    out, up = [], top
    for b in bends:
        out.append((up, b - up)); up = b - up
    return out


def solve(top, bends, bottom):
    ok = []
    for y in range(1, 180):
        p = down(top, [y if b == "y" else b for b in bends])
        if p[-1][1] == bottom and all(0 < u < 90 and 0 < l < 90 for u, l in p):
            ok.append(y)
    assert len(ok) == 1
    return ok[0]


def path(top, bends, lens, A):
    """points of the zigzag; segments go down-right, down-left, ... ; every bend angle is checked"""
    ps = down(top, bends); slopes = [top] + [l for _, l in ps]
    pts = [A]
    for i, (s, r) in enumerate(zip(slopes, lens)):
        pts.append(go(pts[-1], s if i % 2 == 0 else 180 - s, r))
    for i, b in enumerate(bends):
        assert near(at(pts[i + 1], pts[i], pts[i + 2]), b)
    return pts


BENDS = ["y", 45, "y", 45, "y"]
y = solve(25, BENDS, 35)
assert y == KEY == 50
left = [y] * 3; right = [25, 45, 45, 35]
assert sum(left) == sum(right) == 150 and len(BENDS) + 1 == 6
said("In order, the bends are " + ", ".join("angle y" if b == "y" else W(b) for b in BENDS[:-1]) + ", and angle y")
said("What is y? " + ", ".join(W(c) for c in CHOICES[:-1]) + f", or {W(CHOICES[-1])}?")
said(f"has {W(6)} segments"); said("Opening right: " + ", plus ".join(W(r) for r in right))
said(f"three times y is {W(sum(right))}, and y is… {W(y)} degrees!")
# geometry: B lands on n at 35 degrees, bends y open left, 45s open right
P = path(25, [y, 45, y, 45, y], [100] * 6, (0, 0))
assert near(at(P[6], P[5], (P[6][0] + 9, P[6][1])), 35) and near(at(P[0], P[1], (9, 0)), 25)
for i in range(1, 6):
    side = P[i - 1][0] < P[i][0] and P[i + 1][0] < P[i][0]
    assert side == (i % 2 == 1)

# in every matching pair one piece opens left (odd bends), its partner opens right (even bends, A and B); totals agree
q = down(25, [y, 45, y, 45, y]); ends = [("R", 25)] + [(("L", "R")[i % 2], u) for i, (u, _) in enumerate(q)]
outs = [("R", 25)] + [(("L", "R")[i % 2], l) for i, (_, l) in enumerate(q)]
pairs = [(outs[i], ends[i + 1]) for i in range(5)] + [(outs[5], ("R", 35))]
assert len(pairs) == 6 and all(a[1] == b[1] and {a[0], b[0]} == {"L", "R"} for a, b in pairs)
SC = {s["id"]: " ".join(s["lines"]) for s in json.load(open(HERE + "/narration.json"))["scenes"]}
assert "open" not in SC["asked"]                        # left/right is the method: not before the pause

# solution 2: the pieces, in order
p = down(25, [y, 45, y, 45, y])
assert p == [(25, 25), (25, 20), (20, 30), (30, 15), (15, 35)]
said(f"The first angle y starts with {W(p[0][0])} on top. That leaves {W(p[0][1])} below.")
said(f"{W(p[1][0])} is on top, so below it is {W(45)} minus {W(p[1][0])}: {W(p[1][1])}.")
said(f"The next y is {W(p[2][0])} and {W(p[2][1])}. The next forty-five is {W(p[3][0])} and {W(p[3][1])}.")
said(f"The last angle y is {W(p[4][0])}, then {W(p[4][1])}.")

# traps
said(f"three times forty-five is {W(3 * 45)}, and we need {W(150)}")
assert 25 + 35 == CHOICES[4] and CHOICES[1] == 45
end = {c: down(25, [c, 45, c, 45, c])[-1][1] for c in CHOICES}
assert [c for c in CHOICES if end[c] == 35] == [y]
said(f"with forty, and the angle at B comes out as {W(end[40])}.")
said(f"With fifty-five, the angle at B comes out as {W(end[55])}, not thirty-five")

# variant
v = solve(30, ["y", 60, "y"], 40)
assert v == 65 and 2 * v == 30 + 60 + 40
said("only three bends: y, sixty, and y"); said("thirty degrees with m, and forty degrees with n")
said(f"half of {W(2 * v)}, which is… {W(v)} degrees!")

# figures, OFF scale. Main: drawn y 60 (three equal), drawn ends 35 and 45, drawn "45" bends 50.
def fit(top, bends, dx, A):
    slopes = [top] + [l for _, l in down(top, bends)]
    r = [d / math.cos(math.radians(s)) for d, s in zip(dx, slopes)]
    return path(top, bends, r, A)


assert down(35, [60, 50, 60, 50, 60])[-1][1] == 45
P = fit(35, [60, 50, 60, 50, 60], [200, 150, 150, 150, 150, 110], (300, 200))
show("MAIN", **{n: q for n, q in zip(["A", "P1", "P2", "P3", "P4", "P5", "B"], P)})
assert nearest(60) != y and P[-1][1] < 860
P = fit(20, [50, 50, 50], [330, 260, 260, 260], (300, 200))
assert down(20, [50, 50, 50])[-1][1] == 30
show("VAR", **{n: q for n, q in zip(["A", "P1", "P2", "P3", "B"], P)})
assert abs(50 - v) >= 15 and P[-1][1] < 860

print("OK: answer 50, variant 65")
