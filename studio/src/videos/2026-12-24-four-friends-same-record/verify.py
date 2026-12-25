"""Four friends round robin, everyone wins and loses at least once: 3/8 (C). Variant 3 friends, double round robin: 23/32."""
import json,re
from fractions import Fraction as F
from itertools import combinations, permutations, product
from pathlib import Path
HERE = Path(__file__).resolve().parent
N = json.loads((HERE / "narration.json").read_text())
SAID = {s["id"]: s["lines"] for s in N["scenes"]}
CAP = lambda i, k: N["captions"].get(SAID[i][k], SAID[i][k])
nums = lambda t: [int(x) for x in re.findall(r"\d+", t)]   # numbers as captioned
b = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json").read_text())
q = next(x for x in (b["questions"] if isinstance(b, dict) else b) if x["id"] == "c1-356")
choices = [F(*map(int, re.findall(r"\d+", c))) for c in q["choices"]]
from collections import Counter
def outcomes(n, times=1):
    G = [g for g in combinations(range(n), 2) for _ in range(times)]
    for r in product((0, 1), repeat=len(G)):
        yield tuple(sum(g[x] == p for g, x in zip(G, r)) for p in range(n)), dict(zip(G, r)) if times == 1 else r
O = list(outcomes(4)); T = [w for w, _ in O]
good = [w for w in T if all(1 <= x <= 2 for x in w)]
ans = F(len(good), len(T))
assert choices == [F(1, 8), F(1, 4), F(3, 8), F(1, 2), F(3, 4)] and q["correct_index"] == 2
assert choices[2] == ans == F(3, 8) and choices.count(ans) == 1
# solution 1
assert 4 * 3 == 12 and 12 // 2 == 6 == len(O[0][1]) and len(T) == 64 == 2 ** 6
assert all(sum(w) == 6 for w in T) and {tuple(sorted(w, reverse=True)) for w in good} == {(2, 2, 1, 1)}
assert {tuple(sorted(t)) for t in product((1, 2), repeat=4) if sum(t) == 6} == {(1, 1, 2, 2)}
pairs = Counter(tuple(i for i in range(4) if w[i] == 2) for w in good)
spoken = [tuple("ABCD".index(c) for c in p) for p in re.findall(r"([A-D]) and ([A-D])", SAID["sol1-count"][0])]
assert spoken == list(combinations(range(4), 2)) == sorted(pairs) and set(pairs.values()) == {4}
beat = lambda g, i, j: g[(min(i, j), max(i, j))] == (0 if i < j else 1)
AB = [g for w, g in O if w == (2, 2, 1, 1)]
Awon = [g for g in AB if beat(g, 0, 1)]
assert len(Awon) == 2 and all(beat(g, 1, 2) and beat(g, 1, 3) for g in Awon)
AC = [g for g in Awon if beat(g, 0, 2)]
assert len(AC) == 1 and beat(AC[0], 3, 0) and beat(AC[0], 2, 3)       # C beats D
AD = [g for g in Awon if beat(g, 0, 3)]
assert len(AD) == 1 and beat(AD[0], 2, 0) and beat(AD[0], 3, 2)
assert 6 * 4 == 24 == len(good) and (24 // 8, 64 // 8) == (3, 8)
# solution 2
allw = [w for w in T if 3 in w]; alll = [w for w in T if 0 in w]; both = [w for w in T if 3 in w and 0 in w]
assert sum(w[0] == 3 for w in T) == 8 and all(w.count(3) <= 1 and w.count(0) <= 1 for w in T)
assert len(allw) == len(alll) == 32 == 4 * 8 and len(both) == 24 == 12 * 2
assert {c for c in Counter((w.index(3), w.index(0)) for w in both).values()} == {2}
bad = [w for w in T if 3 in w or 0 in w]
assert len(bad) == 40 == 32 + 32 - 24 and 64 - 40 == 24
# traps
assert F(sum(w[0] == 3 for w in T), 64) == choices[0]                  # A
assert F(sum(w[0] in (0, 3) for w in T), 64) == choices[1]             # B
assert F(sum(3 not in w for w in T), 64) == choices[3]                 # D
assert F(sum(w[0] in (1, 2) for w in T), 64) == choices[4] > ans       # E, harder for all four
# variant: 3 friends, every two play twice
V = [w for w, _ in outcomes(3, 2)]
assert len(V) == 64 and all(sum(w) == 6 for w in V) and 2 * 2 == 4
w4 = [w for w in V if 4 in w]; l4 = [w for w in V if 0 in w]; bo = [w for w in V if 4 in w and 0 in w]
assert sum(w[0] == 4 for w in V) == 4 and len(w4) == len(l4) == 12 and len(bo) == 6 == 3 * 2
vb = len(set(range(64)) & {i for i, w in enumerate(V) if 4 in w or 0 in w})
vg = sum(all(1 <= x <= 3 for x in w) for w in V)
assert vb == 18 == 12 + 12 - 6 and vg == 46 and F(vg, 64) == F(23, 32) and F(23, 32) not in choices
# spoken lines against the computed values (as captioned; checker's additions)
import sys
sys.path.insert(0, str(HERE.parents[3] / ".claude/skills/math-explainer/scripts")); import tts
said = lambda i, k: nums(N["captions"].get(SAID[i][k]) or tts.caption(SAID[i][k], True))
fr = lambda x: [x.numerator, x.denominator]
assert said("sol1-total", 0) == [4, 3, 12, 6] and said("sol1-total", 1)[-1] == len(T) and said("sol1-totals", 3) == [2, 2, 1, 1]
assert said("sol1-count", 6) == [2, 2, 4, 6, 4, len(good)] and said("sol1-answer", 0)[:2] == [len(good), len(T)] and said("sol1-answer", 1) == fr(ans)
assert said("sol2", 2)[-3:] == [4, 8, len(allw)] and said("sol2", 3) == [len(alll)] and said("sol2", 4) == [4, 3, len({(w.index(3), w.index(0)) for w in both})]
assert said("sol2", 5) == [12, 2, len(both), len(allw), len(alll), len(both), len(bad)] and said("sol2", 6)[:3] == [len(T), len(bad), len(good)]
assert [said("traps", k)[:2] for k in (0, 1, 3, 4)] == [fr(choices[i]) for i in (0, 1, 3, 4)]
assert said("variant-answer", 1)[-1] == len(w4) and said("variant-answer", 2)[-1] == len(l4) and said("variant-answer", 3)[-1] == len(bo)
assert said("variant-answer", 4) == [len(w4), len(l4), len(bo), vb, vg] and said("variant-answer", 6) == fr(F(vg, len(V)))
print("answer 3/8 (C); variant 23/32: all checks pass")
