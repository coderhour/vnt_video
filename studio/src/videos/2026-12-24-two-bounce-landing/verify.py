"""Verify amc_practice_amc8_geometry_template:c1-026. Run: python3 studio/src/videos/2026-12-24-two-bounce-landing/verify.py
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


Q = find(json.loads(BANK.read_text()), "c1-026")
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


def path(a, b, c, A=(0.0, 0.0), h=1.0):
    """AB leaves m at `a` below the right side; corner b at B, corner c at C; the path moves right."""
    n = A[1] + h
    B = ray(A, -a, n)
    C = ray(B, 180 - a - b, A[1])            # BA points 180-a; turn clockwise by b
    D = ray(C, 180 + (180 - a - b) + c, n)   # CB points 180 + (180-a-b); turn counter-clockwise by c
    return dict(A=A, B=B, C=C, D=D)


def solve(a, b, c):
    p = path(a, b, c)
    A, B, C, D = p.values()
    assert A[0] < C[0] and B[0] < D[0]
    assert near(ang(side(A, 1), A, B), a) and near(ang(A, B, C), b) and near(ang(B, C, D), c)
    left_b, right_b = ang(side(B, -1), B, A), ang(side(B, 1), B, C)
    left_c, right_c = ang(side(C, -1), C, B), ang(side(C, 1), C, D)
    x, outside = ang(side(D, -1), D, C), ang(side(D, 1), D, C)
    assert near(left_b, a) and near(left_b + b + right_b, 180)      # Z, then the straight line at B
    assert near(left_c, right_b) and near(left_c + c + right_c, 180)  # Z, then the straight line at C
    assert near(x, right_c) and near(outside, 180 - x)
    assert near(ang(A, C, B), left_c) and near(ang(C, B, D), right_b)  # the two triangles of solution 2
    assert near(ang(C, A, B) + b + ang(A, C, B), 180) and near(ang(C, B, D) + c + x, 180)
    return left_b, right_b, x, outside


GIVEN = (72, 41, 58)
assert all(f"{v}°" in Q["figure"] for v in GIVEN)
_, BC, x, outside = solve(*GIVEN)
assert near(x, ANSWER)
# traps: copy B, copy C, stop at BC, angle on the other side of CD
traps = [GIVEN[1], GIVEN[2], BC, outside]
assert sorted(round(t) for t in traps) == sorted(c for c in CHOICES if c != ANSWER)

VGIVEN = (64, 50, 71)
_, VBC, VAR, _ = solve(*VGIVEN)
VAR = round(VAR)
assert VAR == 43
spoken_ok([*GIVEN, BC, x, outside, 180, *VGIVEN, VBC, VAR])

MAIN = path(60, 50, 66, (180, 240), 460)     # drawn x = 44, labels 72 / 41 / 58
off_scale(ang(side(MAIN["D"], -1), MAIN["D"], MAIN["C"]), ANSWER, CHOICES)
VARIANT = path(55, 45, 45, (180, 240), 460)  # drawn x = 55, labels 64 / 50 / 71
off_scale(ang(side(VARIANT["D"], -1), VARIANT["D"], VARIANT["C"]), VAR)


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


assert scene_numbers("variant") == list(VGIVEN), "the variant is asked with the numbers solved here"
brief_matches("Main", MAIN)
brief_matches("Variant", VARIANT)


if __name__ == "__main__":
    print("OK answer", ANSWER, "variant", VAR)
    for name, pts in (("MAIN", MAIN), ("VARIANT", VARIANT)):
        print(name, {k: (round(x, 1), round(y, 1)) for k, (x, y) in pts.items()})
