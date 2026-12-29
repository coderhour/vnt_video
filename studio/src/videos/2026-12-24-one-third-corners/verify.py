"""Verify amc_practice_amc8_geometry_template:c1-043. Run: python3 studio/src/videos/2026-12-24-one-third-corners/verify.py
Screen coordinates (y grows DOWN), top line first. A direction of `d` degrees is measured counter-clockwise from the right."""
import json, math, random, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json")


def find(o, i):
    if isinstance(o, dict):
        if o.get("id") == i and "prompt" in o:
            return o
        o = list(o.values())
    for v in o if isinstance(o, list) else []:
        r = find(v, i)
        if r:
            return r


Q = find(json.loads(BANK.read_text()), "c1-043")
CHOICES = [int(re.sub(r"\D", "", c)) for c in Q["choices"]]
ANSWER = CHOICES[Q["correct_index"]]


def ray(p, d, y):
    """Point where the ray from p in direction d (degrees) reaches height y."""
    t = (p[1] - y) / math.sin(math.radians(d))
    assert t > 0
    return (p[0] + t * math.cos(math.radians(d)), y)


def meet(p, d, q, e):
    """Meeting point of the ray from p (direction d) and the ray from q (direction e)."""
    a, b = math.radians(d), math.radians(e)
    det = -math.cos(a) * math.sin(b) + math.sin(a) * math.cos(b)
    dx, dy = q[0] - p[0], p[1] - q[1]
    t = (-dx * math.sin(b) + dy * math.cos(b)) / det
    s = (-dx * math.sin(a) + dy * math.cos(a)) / det
    assert t > 0 and s > 0
    return (p[0] + t * math.cos(a), p[1] - t * math.sin(a))


def ang(x, v, y):
    a = math.atan2(x[1] - v[1], x[0] - v[0]) - math.atan2(y[1] - v[1], y[0] - v[0])
    a = abs(math.degrees(a)) % 360
    return min(a, 360 - a)


def side(p, dx):
    return (p[0] + dx, p[1])


def dist(p, q):
    return math.hypot(p[0] - q[0], p[1] - q[1])


def near(a, b):
    return abs(a - b) < 1e-6


def spoken_ok(derived):
    """Every number in the captions must be one that this file derived (small counting words 1-4 are free)."""
    sys.path.insert(0, str(ROOT / ".claude/skills/math-explainer/scripts"))
    import tts
    n = json.loads((HERE / "narration.json").read_text())
    said = set()
    for s in n["scenes"]:
        for t in s["lines"]:
            said |= {int(v) for v in re.findall(r"\d+", n["captions"].get(t) or tts.caption(t, True))}
    extra = said - {round(v) for v in derived} - {1, 2, 3, 4}
    assert not extra, f"numbers said but never derived: {extra}"
    q = [t for s in n["scenes"] if s["id"] == "question" for t in s["lines"]][-1]
    assert [int(v) for v in re.findall(r"\d+", tts.caption(q, True))] == CHOICES, "choices read in order"


def off_scale(drawn, true, choices=None):
    if choices:
        assert min(choices, key=lambda c: abs(c - drawn)) != true, "drawn x must not look like the answer"
    assert abs(drawn - true) >= 9


def figure(cab, cap, dbp, A=(0.0, 0.0), h=1.0):
    B = ray(A, -cab, A[1] + h)
    return dict(A=A, B=B, P=meet(A, -cap, B, dbp))


def solve(above, k):
    """`above` = angle above m, between m's left side and line AB; AP and BP keep 1/k of each big angle."""
    B0 = ray((0.0, 0.0), -above, 1.0)
    up = (-B0[0], -B0[1])                                    # line AB carried on above A
    assert near(ang(side((0, 0), -1), (0, 0), up), above)
    cab = ang(side((0, 0), 1), (0, 0), B0)
    dba = ang(side(B0, 1), B0, (0, 0))
    assert near(cab, above) and near(cab + dba, 180)         # opposite angles; same-side angles
    A, B, P = figure(cab, cab / k, dba / k).values()
    assert 0 < P[1] < 1 and P[0] > max(A[0], B[0])
    x = ang(A, P, B)
    upper, lower = ang(A, P, side(P, -1)), ang(B, P, side(P, -1))
    assert near(upper, cab / k) and near(lower, dba / k) and near(upper + lower, x) and near(x, 180 / k)
    assert near(ang(P, A, B), cab - cab / k) and near(ang(P, B, A), dba - dba / k)
    return cab, dba, cab / k, dba / k, x


assert "81°" in Q["figure"]
cab, dba, top, bottom, x = solve(81, 3)
assert near(x, ANSWER)
random.seed(1)
for _ in range(500):                                         # the 81 is never needed
    assert near(solve(random.uniform(20, 160), 3)[4], ANSWER)
restA, restB = cab - top, dba - bottom
assert near(restA + restB + x, 180)
assert sorted(round(v) for v in (top, bottom, restA, restB)) == sorted(c for c in CHOICES if c != ANSWER)

v = solve(76, 4)
VAR = round(v[4])
assert VAR == 45
spoken_ok([81, cab, dba, top, bottom, x, restA, restB, 180, 76, v[1], v[2], v[3], VAR])

MAIN = figure(75, 22, 28, (300, 240), 460)     # drawn x = 50, label 81
off_scale(ang(MAIN["A"], MAIN["P"], MAIN["B"]), ANSWER, CHOICES)
VARIANT = figure(80, 26, 31, (300, 240), 460)  # drawn x = 57, label 76
off_scale(ang(VARIANT["A"], VARIANT["P"], VARIANT["B"]), VAR)


def scene_numbers(*ids):
    """Numbers above 4 in the captions of these scenes, in spoken order."""
    import tts
    n = json.loads((HERE / "narration.json").read_text())
    ts = [n["captions"].get(t) or tts.caption(t, True) for s in n["scenes"] if s["id"] in ids for t in s["lines"]]
    return [int(v) for t in ts for v in re.findall(r"\d+", t) if int(v) > 4]


def brief_matches(name, pts):
    """The brief's coordinates are the ones built here."""
    row = next(l for l in (HERE / "brief.md").read_text().split("\n") if l.startswith(f"- {name}"))
    found = {k: (int(a), int(b)) for k, a, b in re.findall(r"\b([A-Z]) \((\d+), (\d+)\)", row)}
    assert set(found) >= set("ABP"), row
    for k, (a, b) in found.items():
        assert abs(pts[k][0] - a) <= 1 and abs(pts[k][1] - b) <= 1, (name, k, pts[k], (a, b))


assert scene_numbers("variant") == [76], "the variant is asked with the numbers solved here"
brief_matches("Main", MAIN)
brief_matches("Variant", VARIANT)


# After the pause the figures are to scale: read the coordinates and label directions the scenes really use.
TRUE_MAIN, TRUE_VAR = figure(81, 27, 33, (300, 240), 460), figure(76, 19, 26, (300, 240), 460)
TSX = (HERE / "Composition.tsx").read_text()
for name, true, k in (("TMAIN", TRUE_MAIN, 3), ("TVAR", TRUE_VAR, 4)):
    nums = re.search(rf"const {name}: Fg = {{ B: \[(.+?), (.+?)\], P: \[(.+?), (.+?)\] }}", TSX).groups()
    b, p = tuple(map(float, nums[:2])), tuple(map(float, nums[2:]))
    assert dist(b, true["B"]) < 0.1 and dist(p, true["P"]) < 0.1
    a = (300.0, 240.0)
    big_a, big_b = ang(side(a, 1), a, b), ang(side(b, 1), b, a)
    small_a, small_b = ang(side(a, 1), a, p), ang(side(b, 1), b, p)
    assert abs(small_a * k - big_a) < 0.1 and abs(small_b * k - big_b) < 0.1 and abs(ang(a, p, b) - 180 / k) < 0.1
assert "b={[1250, g.P[1]]}" in TSX and "a={[130, g.P[1]]}" in TSX, "helper line is level, like m and n"
labels = {(v, t): float(d) for v, d, t in re.findall(r"<Lab p=\{([\w.]+)\} deg=\{(-?[\d.]+)\}.*>(\d+)°</Lab>", TSX)}
INSIDE = {("A", "81"): (0, 81), ("A", "27"): (0, 27), ("B", "99"): (-99, 0), ("B", "33"): (-33, 0), ("P", "27"): (180, 207), ("P", "33"): (147, 180),
          ("A", "54"): (27, 81), ("B", "66"): (-99, -33), ("A", "76"): (0, 76), ("TVAR.B", "104"): (-104, 0), ("A", "19"): (0, 19), ("TVAR.B", "26"): (-26, 0)}
assert set(labels) == set(INSIDE) and all(lo < labels[k] < hi for k, (lo, hi) in INSIDE.items()), labels


if __name__ == "__main__":
    print("OK answer", ANSWER, "variant", VAR)
    for name, pts in (("MAIN", MAIN), ("VARIANT", VARIANT)):
        print(name, {k: (round(x, 1), round(y, 1)) for k, (x, y) in pts.items()})
