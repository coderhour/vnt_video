"""Verify 2026-12-24-ben-shadow-four-to-six (amc_practice_amc8_geometry_template:c1-603)."""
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


from fractions import Fraction as F


def shadow(lamp, person, dist):
    """Ray (0, lamp) -> (dist, person) meets the ground at dist + shadow."""
    return F(person) * dist / (F(lamp) - person)


def walks(dist, s1, s2):
    """Walk length for every person / lamp pair that gives the first shadow (quarter-foot search for the walk)."""
    out = set()
    for person in (3, F(9, 2), 5, 6):
        lamp = person + F(person * dist, s1)
        assert shadow(lamp, person, dist) == s1
        out |= {F(q, 4) for q in range(1, 400) if shadow(lamp, person, dist + F(q, 4)) == s2}
    return out


C, ci = bank("amc_practice_amc8_geometry_template", "c1-603")
d1, s1, s2 = 10, 4, 6
W = walks(d1, s1, s2)
assert W == {5} and C == [2, 5, 6, 10, 15] and C[ci] == 5 and ci == 1
w = int(W.pop())
us, ud = s1 // 2, d1 // 2                       # half of each: 2 ft of shadow with 5 ft of distance
groups = s2 // us
d2 = groups * ud
assert groups * us == s2 and d2 == d1 + w == 15
grew = s2 - s1
assert grew == us and w == ud and w > grew
assert C[0] == grew and C[2] == s2 and C[3] == d1 and C[4] == d2
v1, vs1, vs2 = 12, 3, 7
V = walks(v1, vs1, vs2)
assert V == {16}
v = int(V.pop())
vu, vg = v1 // vs1, vs2 - vs1
assert vu * vs1 == v1 and vu * vg == v and vu * vs2 == v1 + v and v not in C


def drawn(H, p, a, b):
    """(first distance, shadow 1, walk, shadow 2) in px of an off-scale drawing with straight rays"""
    sa, sb = shadow(H, p, a), shadow(H, p, b)
    assert sa.denominator == sb.denominator == 1
    return a, int(sa), b - a, int(sb)


a, p1, wk, p2 = drawn(550, 110, 400, 760)
assert (p1, p2) == (100, 190)
for est in (F(wk * d1, a), F(wk * s1, p1), F(wk * s2, p2)):
    assert min(C, key=lambda c: abs(c - est)) != w, est
a, p1, wk, p2 = drawn(480, 120, 360, 600)
assert (p1, p2) == (120, 200)
for est in (F(wk * v1, a), F(wk * vs1, p1), F(wk * vs2, p2)):
    assert abs(est - v) > 5, est
check_spoken({
    "question": [[], [d1], [s1], [s2], C],
    "sol1-shape": [[], [2], [], [], []],
    "sol1-ratio": [[], [], [s1, d1], [us, ud]],
    "sol1-find": [[s2, groups, us], [groups, ud, d2], [d1, d2, d1], [w]],
    "sol2": [[], [s1, s2, grew], [us, ud], [w], []],
    "traps": [[grew], [s2], [d1], [d2]],
    "variant": [[v1, vs1], [vs2]],
    "variant-answer": [[vs1, v1, vu], [vs1, vs2, vg], [vg, vu], [v], [vs2, v1 + v, v1 + v, v1, v]],
})
print("ok: answer", w, "variant", v)
