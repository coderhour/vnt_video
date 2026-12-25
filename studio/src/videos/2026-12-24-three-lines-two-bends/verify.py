"""Verify amc_practice_amc8_geometry_template:c1-038. Run: python3 studio/src/videos/2026-12-24-three-lines-two-bends/verify.py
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


Q = find(json.loads(BANK.read_text()), "c1-038")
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


def path(a, bp, bq, c, A=(0.0, 0.0), B=(0.0, 1.0), C=(0.0, 2.0)):
    """AP at a below k, BP at bp above m, BQ at bq below m, CQ at c above n; P and Q on the right."""
    return dict(A=A, B=B, C=C, P=meet(A, -a, B, bp), Q=meet(B, -bq, C, c))


def solve(a, p, b, c):
    bp = p - a
    bq = b - bp
    A, B, C, P, X = path(a, bp, bq, c).values()
    assert near(ang(side(A, 1), A, P), a) and near(ang(A, P, B), p) and near(ang(P, B, X), b)
    assert near(ang(side(C, 1), C, X), c)
    assert 0 < P[1] < 1 < X[1] < 2
    x = ang(B, X, C)
    L = lambda v: side(v, -1)
    assert near(ang(A, P, L(P)), a) and near(ang(B, P, L(P)), bp) and near(ang(side(B, 1), B, P), bp)
    assert near(ang(B, X, L(X)), bq) and near(ang(C, X, L(X)), c) and near(ang(side(B, 1), B, X), bq)
    assert near(x, bq + c) and near(p + x, a + b + c)       # left total = right total
    return bp, bq, x


G = (30, 75, 100, 25)
assert all(f"{v}°" in Q["figure"] for v in (30, 75, 25)) and "100^" in Q["prompt"]
bp, bq, x = solve(*G)
assert near(x, ANSWER)
total = G[0] + G[2] + G[3]
# traps: stop at BQ, use B's upper piece instead of the lower one, copy P, copy B
assert sorted([bq, bp + G[3], G[1], G[2]]) == sorted(c for c in CHOICES if c != ANSWER)

V = (20, 62, 90, 35)
vbp, vbq, VAR = solve(*V)
VAR = round(VAR)
assert VAR == 83 and V[1] + VAR == V[0] + V[2] + V[3]
spoken_ok([*G, bp, bq, x, total, bp + G[3], *V, vbp, vbq, VAR])

PTS = dict(A=(180, 150), B=(260, 440), C=(200, 730))
MAIN = path(35, 50, 40, 20, **PTS)      # drawn P 85, B 90, x 60; labels 30 / 75 / 100 / 25 / x
off_scale(ang(MAIN["B"], MAIN["Q"], MAIN["C"]), ANSWER, CHOICES)
VARIANT = path(30, 38, 40, 28, **PTS)   # drawn P 68, B 78, x 68; labels 20 / 62 / 90 / 35 / x
off_scale(ang(VARIANT["B"], VARIANT["Q"], VARIANT["C"]), VAR)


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


assert scene_numbers("variant") == list(V), "the variant is asked with the numbers solved here"
brief_matches("Main", MAIN)
brief_matches("Variant", VARIANT)


if __name__ == "__main__":
    print("OK answer", ANSWER, "variant", VAR)
    for name, pts in (("MAIN", MAIN), ("VARIANT", VARIANT)):
        print(name, {k: (round(x, 1), round(y, 1)) for k, (x, y) in pts.items()})
