"""Verify 2026-12-24-sprinkler-three-distances (amc_practice_amc8_mixed_template:c1-771)."""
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


def spots(s, step=4):
    """All points of a 1/step grid inside the square with equal distances to A(0,0), B(s,0) and the line y = s."""
    n = s * step
    return [(x / step, y / step, (n - y) / step) for x in range(1, n) for y in range(1, n)
            if x * x + y * y == (n - x) ** 2 + y * y == (n - y) ** 2]


C, ci = bank("amc_practice_amc8_mixed_template", "c1-771")
s = 16
P = spots(s)
assert len(P) == 1                      # unique: x is forced to s/2, then the equation in h is linear
x, h, r = map(int, P[0])
assert P[0] == (8, 6, 10) and C == [6, 8, 10, 12, 16] and C[ci] == r and ci == 2
for t in range(-10, 30):
    assert (s - t) ** 2 == s * s - 2 * s * t + t * t
assert 2 * s * h == s * s - x * x
test = {c: (s - c, x * x + (s - c) ** 2, c * c) for c in C}      # height, corner distance squared, choice squared
assert [c for c in C if test[c][1] == test[c][2]] == [r]
assert C[0] == h and C[1] == s // 2 and C[4] == s and test[s][0] == 0
assert test[s // 2][1] > test[s // 2][2]
v = 24
V = spots(v)
assert len(V) == 1
vx, vh, vr = map(int, V[0])
assert V[0] == (12, 9, 15) and vr not in C
# off-scale drawing: sprinkler on the middle line, 3.5/16 of the side above AB
for side, want, pool in ((s, r, C), (v, vr, None)):
    y = side * 3.5 / 16
    corner, top = math.hypot(side / 2, y), side - y
    if pool:
        assert all(min(pool, key=lambda c: abs(c - e)) != want for e in (corner, top))
    assert all(abs(e - want) > 1.2 for e in (corner, top))
assert test[6][1] == 164 > 4 * 36
T6, T8, T10, T12 = (test[c] for c in C[:4])
check_spoken({
    "intro": [[3]],
    "question": [[], [s], [], [], C],
    "asked": [[3, 2], []],
    "sol1-setup": [[], [], [s, x, x], [], [s, s]],
    "sol1-solve": [[x], [s, x, s], [s, s * s, 2 * s], [x * x, s * s, 2 * s], [2 * s, 2 * s * h, h], [s, h], [r]],
    "sol2": [[3], [6, 6, s, 6, T6[0]], [x * x, T6[0] ** 2, 6, T6[2]], [8, T8[0], x * x, T8[0] ** 2, T8[1], 8, T8[2]],
             [10, T10[0], x * x, T10[0] ** 2, T10[1], 10, T10[2]], []],
    "traps": [[h], [x, x], [12, T12[0], x * x, T12[0] ** 2, T12[1], 12, T12[2]], [s, x]],
    "variant": [[v], []],
    "variant-answer": [[vx, vx, v], [vx * vx, v * v, 2 * v], [2 * v, 2 * v * vh, vh, v, vh], [vr]],
    "recap": [[2], [2], []],
})
print("ok: answer", r, "variant", vr)
