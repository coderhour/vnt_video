"""Verify 2026-12-24-ladder-equal-slide (amc_practice_amc8_geometry_template:c1-494)."""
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


def slides(L, foot):
    """All positive slides d (exact, quarter-foot grid) with (foot+d)^2 + (top-d)^2 = L^2, 0 <= top-d."""
    top = math.isqrt(L * L - foot * foot)
    assert top * top + foot * foot == L * L
    # in quarter feet; the equation is quadratic with d=0 as one root, so there is at most one more
    return top, [q / 4 for q in range(1, 4 * top + 1) if (4 * foot + q) ** 2 + (4 * top - q) ** 2 == (4 * L) ** 2]


C, ci = bank("amc_practice_amc8_geometry_template", "c1-494")
L, f = 25, 7
t, ds = slides(L, f)
assert ds == [17] and C[ci] == 17 and C == [4, 7, 8, 17, 24] and ci == 3
d = C[ci]
assert (f + d, t - d) == (t, f)                              # the swap
# expansions, for many d
for x in range(-20, 21):
    assert (f + x) ** 2 == f * f + 2 * f * x + x * x and (t - x) ** 2 == t * t - 2 * t * x + x * x
    assert (f + x) ** 2 + (t - x) ** 2 == L * L + 2 * x * x - (2 * t - 2 * f) * x
# same sum, wider gap -> bigger sum of squares; only one gap gives 625
S = f + t
sq = [a * a + (S - a) ** 2 for a in range(S // 2 + 1)]
assert sq == sorted(sq, reverse=True) and len(set(sq)) == len(sq) and sq.index(L * L) == f
# traps (and the brief's sum-31 table)
assert [a * a + (S - a) ** 2 for a in (15, 11, 7)] == [481, 521, 625]
A, B, CC, _, E = C
foot4 = math.isqrt(L * L - (t - A) ** 2)
assert foot4 ** 2 + (t - A) ** 2 == L * L and foot4 - f == CC == 8
assert B == f and E == t and f + E > L
for c in C:
    assert ((f + c) ** 2 + (t - c) ** 2 == L * L) == (c == d)
# variant
VL, vf = 37, 12
vt, vd = slides(VL, vf)
assert vd == [23] and 23 not in C
v = int(vd[0])
# off-scale pre-pause figure (px): foot 300 out, top 540 up, slide arrows 90 long
lad = math.hypot(300, 540)
for ruler in (L / lad, f / 300):
    assert min(C, key=lambda c: abs(c - 90 * ruler)) != d
    assert abs(540 * ruler - 300 * ruler - d) > 4             # top-minus-foot measured is not 17 either
# variant figure: foot 330 out, top 520 up, arrows 80
for ruler in (VL / math.hypot(330, 520), vf / 330):
    assert abs(80 * ruler - v) > 5 and abs(190 * ruler - v) > 5
check_spoken({
    "question": [[], [L], [f], [], C],
    "asked": [[L], []],
    "sol1-start": [[], [L, f], [L * L, f * f, t * t], [t, t, t * t, t]],
    "sol1-eq": [[f, t], [L, 2, L * L], [f, f * f, 2 * f], [t, t * t, 2 * t]],
    "sol1-solve": [[f * f, t * t, L * L], [2, 2 * t - 2 * f], [2, 2 * t - 2 * f], [2, 2 * t - 2 * f], [d]],
    "sol2": [[2, f, t], [S], [L * L], [], [L * L, f, t], [t, f], [t, f, t - f], []],
    "traps": [[A, CC, A, t - A], [foot4, t - A, L * L, foot4, foot4 - f, A], [B], [E, f + E], []],
    "variant": [[VL, vf], []],
    "variant-answer": [[VL, VL * VL, vf, vf * vf], [vt * vt, vt], [vt, 2], [vf, vt, vf], [v]],
    "recap": [[], [2], []],
})
print("ok: answer", d, "variant", v)
