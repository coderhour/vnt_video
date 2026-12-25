"""Verify 2026-12-24-garden-bed-diagonal (amc_practice_amc8_mixed_template:c1-765)."""
import json, math, pathlib, re, sys
from itertools import product
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[3]
sys.path.insert(0, str(ROOT / ".claude/skills/math-explainer/scripts"))
import tts


def bank(name, qid):
    d = json.loads(pathlib.Path(f"/home/brad/code/vnt/priv/quiz_banks/{name}.json").read_text())
    q = next(q for q in d["questions"] if q["id"] == qid)
    return [int(c.strip("\\()")) for c in q["choices"]], q["correct_index"]


def check_spoken(said):
    """Every number in every caption must equal the derived list in `said` (scene -> one list per line)."""
    n = json.loads((HERE / "narration.json").read_text())
    for s in n["scenes"]:
        want = said.get(s["id"], [[]] * len(s["lines"]))
        assert len(want) == len(s["lines"]), s["id"]
        for line, w in zip(s["lines"], want):
            c = n.get("captions", {}).get(line) or tts.caption(line, True)
            got = [int(x) for x in re.findall(r"\d+", c.replace("AMC 8", ""))]
            assert got == list(w), (s["id"], c, got, w)


def trap(a, b, leg):
    """Isosceles trapezoid from its sides -> overhang, height, across, diagonal (all must be whole)."""
    x = (b - a) // 2
    assert 2 * x == b - a
    h = math.isqrt(leg * leg - x * x)
    # coordinates: D(0,0) C(b,0) top A(x,h) B(x+a,h)
    pts = [(0, 0), (b, 0), (x + a, h), (x, h)]
    dist = lambda p, q: math.hypot(p[0] - q[0], p[1] - q[1])
    assert [dist(pts[i], pts[(i + 1) % 4]) for i in range(4)] == [b, leg, a, leg]
    g = dist(pts[0], pts[2])
    assert g == dist(pts[1], pts[3]) == int(g)
    return x, h, x + a, int(g)


C, ci = bank("amc_practice_amc8_mixed_template", "c1-765")
a, b, l = 7, 25, 15
# the shape is forced: any trapezoid with these sides has end widths x and (b-a)-x with equal heights
assert [x for x in range(-60, 100) if l * l - x * x == l * l - (b - a - x) ** 2] == [(b - a) // 2]
x, h, w, g = trap(a, b, l)
assert C == [12, 16, 20, 24, 25] and C[ci] == g == 20 and ci == 2
grow = w * w - x * x
assert l * l + grow == g * g
assert C[0] == h and C[1] == w and C[4] == b and C[3] ** 2 > g * g
va, vb, vl = 9, 21, 10
vx, vh, vw, vg = trap(va, vb, vl)
assert vg == 17 and vg not in C


def measured(base, top, height, labels):
    """diagonal read off the off-scale drawing with each labelled side as the ruler"""
    ov = (base - top) / 2
    dg = math.hypot(ov + top, height)
    return [dg * lab / px for lab, px in zip(labels, (base, top, math.hypot(ov, height)))]


m = measured(25, 13, 14, (b, a, l))
assert all(min(C, key=lambda c: abs(c - e)) != g for e in m), m
assert all(abs(e - vg) > 1.5 for e in measured(21, 13, 14, (vb, va, vl)))
check_spoken({
    "question": [[], [], [a, b, 2, l], C],
    "asked": [[], [4]],
    "sol1-ends": [[], [a], [b, a, b - a, 2], [2, x]],
    "sol1-height": [[l, x], [l, l * l, x, x * x], [h * h, h]],
    "sol1-diagonal": [[], [x, a, w], [h], [w, w * w, h * h, g * g], [g * g], [g]],
    "sol2": [[2], [x, w], [], [w, x], [w * w, x * x, grow], [l, l * l, grow, g * g], [g], []],
    "traps": [[h, h], [w], [b], [C[3], C[3], C[3] ** 2, g * g]],
    "variant": [[va, vb], [2, vl]],
    "variant-answer": [[vb, va, vb - va, vx], [vl, vx, vl * vl - vx * vx, vh], [vx, va, vw, vh], [vw * vw, vh * vh, vg * vg], [vg]],
    "recap": [[2], [2], []],
})
print("ok: answer", g, "variant", vg)
