"""Verify c1-969 and every spoken number."""
import json, os
from fractions import Fraction as F
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../.claude/skills/math-explainer/scripts"))
import tts
CAP = {s["id"]: [N.get("captions", {}).get(l) or tts.caption(l, True) for l in s["lines"]] for s in N["scenes"]}
def say(scene, *parts):
    """some line of the scene shows all parts (built from DERIVED numbers)"""
    assert any(all(str(p) in l for p in parts) for l in CAP[scene]), (scene, parts)
def hidden(ans, reveal):
    """`reveal` is a line of its own, and no line before it in its half (question or variant) shows the answer; choice list excluded"""
    import re
    flat = [(sc, l) for sc in CAP for l in CAP[sc]]
    end = [l for _, l in flat].index(reveal)
    start = 0 if CAP["variant"][0] not in [l for _, l in flat[:end]] else [l for _, l in flat].index(CAP["variant"][0])
    for sc, l in flat[start:end]:
        if sc == "question" and l.startswith("Is it "): continue
        assert not re.search(r"(?<![\d.,])" + ans + r"(?![\d])", l), (sc, l)

from itertools import combinations_with_replacement as cwr
def step(b): return tuple(sum(b) - x for x in b)
def run(b, n):
    out = [b]
    for _ in range(n): out.append(step(out[-1]))
    return out
def solve(end, n):
    """brute force over starting boards (integers, negatives allowed), confirmed by the exact inverse"""
    hits = [b for b in cwr(range(-30, 61), 3) if sorted(run(b, n)[-1]) == sorted(end)]
    assert len(hits) == 1
    b = tuple(map(F, end))
    for _ in range(n): b = tuple(sum(b) / 2 - x for x in b)
    assert sorted(b) == sorted(hits[0])            # the step is invertible: also unique among fractions
    return hits[0]
assert step((1, 2, 3)) == (5, 4, 3); say('asked', '1, 2, 3 turns into 5, 4, 3'); assert sum((5, 4, 3)) == 12 == 2 * 6
choices = [7, 9, 11, 14, 25]
s = solve((39, 43, 46), 3); h = run(s, 3); assert max(s) == choices[1] == 9
b2, b1 = [t[::1] for t in (h[2], h[1])]
assert sum(h[3]) == 128 and sum(h[2]) == 64 and sum(h[1]) == 32 and sum(h[0]) == 16
say('sol1-back', '39, 43 and 46', 'up to 128', 'Half is 64')
back2 = [64 - x for x in (39, 43, 46)]; say('sol1-back', 'from 64: %d, %d and %d' % tuple(back2)); assert sorted(back2) == sorted(b2)
back1 = [32 - x for x in back2]; say('sol1-back', 'from 32: %d, %d and %d' % tuple(back1)); assert sorted(back1) == sorted(b1)
assert sorted(16 - x for x in back1) == sorted(s) == [2, 5, 9]
say('sol1-answer', '16 minus 14 is 2, and 16 minus 11 is 5'); say('sol1-answer', "It's 9.")
say('sol1-answer', '2, 5, 9 turns into %d, %d, %d' % h[1]); say('sol1-answer', 'Then %d, %d, %d. Then %d, %d, %d' % (h[2] + h[3]))
# solution 2: order flips, gaps stay
for a, b in zip(h, h[1:]):
    assert a.index(max(a)) == b.index(min(b)) and all(b[i] - b[j] == a[j] - a[i] for i in range(3) for j in range(3))
assert h[3][s.index(9)] == 39 and 43 - 39 == 4 and 46 - 43 == 3 and 46 - 39 == 7 and F(128, 8) == 16 and 16 + 4 + 7 == 27 == 3 * 9
assert sorted(9 - x for x in s) == [0, 4, 7]
# traps
assert max(h[2]) == 25 and max(h[1]) == 14 and min(h[1]) == 7 and sorted(h[1])[1] == 11
# variant
v = solve((23, 27, 34), 2); hv = run(v, 2); assert sorted(v) == [2, 6, 13]
assert sum(hv[2]) == 84 and sum(hv[1]) == 42 and sum(v) == 21
o = [42 - x for x in (23, 27, 34)]; say('variant-answer', 'total is 84', 'half is 42', '%d, %d and %d' % tuple(o))
say('variant-answer', 'Half of 42 is 21', '%d, %d, and' % (21 - o[0], 21 - o[1])); say('variant-answer', "It's 13.")
assert hv[2][v.index(13)] == 34
# leaks
hidden("9", "It's 9.")
hidden("13", "It's 13.")
print('ok: 9 = B, variant', max(v))
