"""6x6 grid, random rectangle is a square: 13/63 (C). Variant 5x4 grid: 4/15."""
import json,re
from fractions import Fraction as F
from itertools import combinations, permutations, product
from pathlib import Path
HERE = Path(__file__).resolve().parent
N = json.loads((HERE / "narration.json").read_text())
SAID = {s["id"]: s["lines"] for s in N["scenes"]}
CAP = lambda i, k: N["captions"].get(SAID[i][k], SAID[i][k])
nums = lambda t: [int(x) for x in re.findall(r"\d+", t)]   # numbers as captioned
b = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json").read_text())
q = next(x for x in (b["questions"] if isinstance(b, dict) else b) if x["id"] == "c2-584")
choices = [F(*map(int, re.findall(r"\d+", c))) for c in q["choices"]]
def rects(w, h):
    return [(x2 - x1, y2 - y1) for x1, x2 in combinations(range(w + 1), 2) for y1, y2 in combinations(range(h + 1), 2)]
def sizes(w, h):
    R = rects(w, h); return [sum(r == (k, k) for r in R) for k in range(1, max(w, h) + 1)]
R = rects(6, 6); sq = sizes(6, 6); ans = F(sum(sq), len(R))
assert choices == [F(4, 49), F(1, 6), F(13, 63), F(11, 45), F(91, 225)] and q["correct_index"] == 2
assert choices[2] == ans == F(13, 63) and choices.count(ans) == 1
# solution 1
widths = [b - a for a, b in combinations(range(7), 2)]
places = [widths.count(k) for k in range(1, 7)]
assert places == [6, 5, 4, 3, 2, 1] and nums(CAP("sol1-widths", 3)) == places[::-1] + [len(widths)] and len(widths) == 21
assert len(R) == 21 * 21 == 441 and sq == [36, 25, 16, 9, 4, 1] and sum(sq) == 91
assert nums(CAP("sol1-squares", 2)) == sq[2:]
assert 91 % 7 == 441 % 7 == 0 and (91 // 7, 441 // 7) == (13, 63)
# solution 2
assert 7 * 6 == 42 and 42 // 2 == 21
assert [F(p, 21) ** 2 for p in places] == [F(s, 441) for s in sq]
assert nums(CAP("sol2", 6)) == [6] + sq + [91]
# traps
assert F(sq[0], 441) == choices[0]                                   # A only 1x1
assert F(sum(a == b for a in range(6) for b in range(6)), 36) == choices[1]  # B equally likely sizes
assert (places[0], places[5]) == (6, 1)
s5, r5 = sum(sizes(5, 5)), len(rects(5, 5))                          # six lines each way
assert (s5, r5) == (55, 225) and F(s5, r5) == choices[3]             # D
assert F(sum(sq), r5) == choices[4]                                  # E
# variant 5 across, 4 down
V = rects(5, 4); vs = sizes(5, 4)
assert vs == [20, 12, 6, 2, 0] and sum(vs) == 40 and len(V) == 150 == 15 * 10
assert (1 + 2 + 3 + 4 + 5, 1 + 2 + 3 + 4) == (15, 10) and F(40, 150) == F(4, 15) and F(4, 15) not in choices
assert [(5 - k + 1, 4 - k + 1) for k in range(1, 5)] == [(5, 4), (4, 3), (3, 2), (2, 1)]
# spoken lines against the computed values (as captioned; checker's additions)
import sys
sys.path.insert(0, str(HERE.parents[3] / ".claude/skills/math-explainer/scripts")); import tts
said = lambda i, k: nums(N["captions"].get(SAID[i][k]) or tts.caption(SAID[i][k], True))
fr = lambda x: [x.numerator, x.denominator]
assert said("sol1-widths", 5) == [len(widths)] * 2 + [len(R)] and said("sol1-squares", 0)[-1] == sq[0] and said("sol1-squares", 1)[-1] == sq[1]
assert said("sol1-squares", 3) == [len(sq), sum(sq)] and said("sol1-answer", 0) == [sum(sq), len(R)] and said("sol1-answer", 2) == fr(ans)
assert said("sol2", 3)[0] == places[0] and said("sol2", 4)[-2:] == [sq[0], 441] and said("sol2", 5)[0] == places[1] and said("sol2", 5)[-2:] == [sq[1], 441]
assert [said("traps", k)[:2] for k in (0, 2, 4, 6)] == [fr(choices[i]) for i in (0, 1, 3, 4)]
assert said("traps", 1) == [sq[0], len(R)] and said("traps", 5) == [5, 5, s5, r5]
fit = [[k, k, 5 - k + 1, 4 - k + 1, vs[k - 1]] for k in range(1, 5)]
assert said("variant-answer", 2) == fit[0] + fit[1] and said("variant-answer", 3) == fit[2] + fit[3]
assert said("variant-answer", 1) == [15, 10, len(V)] and said("variant-answer", 4)[-1] == sum(vs) and said("variant-answer", 6) == fr(F(sum(vs), len(V)))
print("answer 13/63 (C); variant 4/15: all checks pass")
