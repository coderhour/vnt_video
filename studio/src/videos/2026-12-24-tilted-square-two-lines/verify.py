"""Verify amc_practice_amc8_geometry_template:c1-027. Run: python3 studio/src/videos/2026-12-24-tilted-square-two-lines/verify.py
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


Q = find(json.loads(BANK.read_text()), "c1-027")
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


def rhombus(a, corner, A=(0.0, 0.0), h=1.0):
    """Rhombus with AB at `a` below m (to the right) and corner B = `corner`; C on the line h below."""
    # BA points 180-a; turning counter-clockwise by the corner gives BC
    bc = 180 - a + corner
    u = lambda d: (math.cos(math.radians(d)), -math.sin(math.radians(d)))
    ab, bcv = u(-a), u(bc)
    s = h / (ab[1] + bcv[1])
    B = (A[0] + s * ab[0], A[1] + s * ab[1])
    C = (B[0] + s * bcv[0], B[1] + s * bcv[1])
    return dict(A=A, B=B, C=C, D=(A[0] + C[0] - B[0], A[1] + C[1] - B[1]))


def solve(a, corner):
    p = rhombus(a, corner)
    A, B, C, D = p.values()
    s = dist(A, B)
    assert all(near(dist(*e), s) for e in ((B, C), (C, D), (D, A)))
    assert near(C[1], 1) and 0 < B[1] < 1 and 0 < D[1] < 1 and D[0] < B[0]
    assert near(ang(side(A, 1), A, B), a) and near(ang(A, B, C), corner)
    x = ang(side(C, 1), C, B)
    upper, lower = ang(A, B, side(B, -1)), ang(C, B, side(B, -1))  # helper line inside the corner points left
    assert near(upper, a) and near(lower, x) and near(upper + lower, corner)
    E = ray(A, -a, 1.0)
    assert E[0] > C[0] and dist(A, E) > s                          # E is past B, right of C
    assert near(ang(A, E, C), a) and near(ang(E, C, B), x) and near(ang(C, B, E), 180 - corner)
    return x, ang(side(C, -1), C, B)


assert "28°" in Q["figure"]
x, outside = solve(28, 90)
assert near(x, ANSWER)
slip = 90 - 10 - 28                 # subtraction slipped by ten
assert 28 + slip == 80
assert sorted([28, 90 / 2, slip, round(outside)]) == sorted(c for c in CHOICES if c != ANSWER)

VAR, _ = solve(43, 110)
VAR = round(VAR)
assert VAR == 67
spoken_ok([28, 90, 45, slip, 80, 10, 180, x, outside, 110, 43, VAR])

MAIN = rhombus(40, 90, (460, 240), 460)       # still a true square; drawn 40 / 50, labels 28 / x
assert near(ang(MAIN["A"], MAIN["B"], MAIN["C"]), 90)
off_scale(ang(side(MAIN["C"], 1), MAIN["C"], MAIN["B"]), ANSWER, CHOICES)
MAIN["E"] = ray(MAIN["A"], -40, 700)
VARIANT = rhombus(55, 105, (460, 240), 460)   # drawn 55 / 105 / 50, labels 43 / 110 / x
off_scale(ang(side(VARIANT["C"], 1), VARIANT["C"], VARIANT["B"]), VAR)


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
    assert set(found) >= set("ABC"), row
    for k, (a, b) in found.items():
        assert abs(pts[k][0] - a) <= 1 and abs(pts[k][1] - b) <= 1, (name, k, pts[k], (a, b))


assert scene_numbers("variant") == [110, 43], "the variant is asked with the numbers solved here"
brief_matches("Main", MAIN)
brief_matches("Variant", VARIANT)


if __name__ == "__main__":
    print("OK answer", ANSWER, "variant", VAR)
    for name, pts in (("MAIN", MAIN), ("VARIANT", VARIANT)):
        print(name, {k: (round(x, 1), round(y, 1)) for k, (x, y) in pts.items()})
