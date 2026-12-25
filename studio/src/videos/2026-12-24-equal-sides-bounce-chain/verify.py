"""Verify amc_practice_amc8_geometry_template:c1-042. Run: python3 studio/src/videos/2026-12-24-equal-sides-bounce-chain/verify.py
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


Q = find(json.loads(BANK.read_text()), "c1-042")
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


def chain(a, h=1.0):
    """Built from the equal LENGTHS (AC := AB, BD := BC, CE := CD), angles are only measured."""
    A = (0.0, 0.0)
    B = ray(A, -a, h)
    C = side(A, dist(A, B))
    D = side(B, dist(B, C))
    E = side(C, dist(C, D))
    return dict(A=A, B=B, C=C, D=D, E=E)


def solve(a):
    A, B, C, D, E = chain(a).values()
    acb, bdc, x = ang(A, C, B), ang(B, D, C), ang(C, E, D)
    assert near(ang(A, B, C), acb) and near(ang(B, C, D), bdc) and near(ang(C, D, E), x)  # base angles
    assert near(ang(C, B, D), acb) and near(ang(D, C, E), bdc)                            # Z angles
    for tip, base in ((a, acb), (acb, bdc), (bdc, x)):
        assert near(base, (180 - tip) / 2) and near(base, 90 - tip / 2)
        assert near(abs(base - 60), abs(tip - 60) / 2)       # each step is twice as close to 60
    return acb, bdc, x, ang(D, E, side(E, 1))


assert "44°" in Q["figure"]
acb, bdc, x, outside = solve(44)
assert near(x, ANSWER)
assert sorted(round(v) for v in (44, acb, bdc, outside)) == sorted(c for c in CHOICES if c != ANSWER)

vacb, vbdc, VAR, _ = solve(28)
VAR = round(VAR)
assert VAR == 64
derived = [44, acb, bdc, x, outside, 180, 90, 60, 28, vacb, vbdc, VAR]
derived += [180 - 44, 180 - acb, 180 - bdc, 44 / 2, acb / 2, bdc / 2, 28 / 2, vacb / 2, vbdc / 2]
spoken_ok(derived)


def drawn(a, b, c, x, h, A):
    B = ray(A, -a, A[1] + h)
    C = ray(B, b, A[1])
    D = ray(C, -c, A[1] + h)
    return dict(A=A, B=B, C=C, D=D, E=ray(D, 180 - (180 - x), A[1]))


MAIN = drawn(50, 72, 50, 67, 460, (140, 240))     # drawn x = 67, label 44 at A
VARIANT = drawn(38, 70, 50, 74, 420, (140, 260))  # drawn x = 74, label 28 at A
for p, ans, ch in ((MAIN, ANSWER, CHOICES), (VARIANT, VAR, None)):
    d = ang(p["C"], p["E"], p["D"])
    if ch:
        assert min(ch, key=lambda c: abs(c - d)) != ans
    else:
        assert abs(d - ans) >= 9
    for s, t in (("AB", "AC"), ("BC", "BD"), ("CD", "CE")):  # "equal" sides still look about equal
        assert abs(dist(p[s[0]], p[s[1]]) / dist(p[t[0]], p[t[1]]) - 1) < 0.17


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


assert scene_numbers("variant") == [28], "the variant is asked with the numbers solved here"
brief_matches("Main", MAIN)
brief_matches("Variant", VARIANT)


if __name__ == "__main__":
    print("OK answer", ANSWER, "variant", VAR)
    for name, pts in (("MAIN", MAIN), ("VARIANT", VARIANT)):
        print(name, {k: (round(x, 1), round(y, 1)) for k, (x, y) in pts.items()})
