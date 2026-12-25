"""Three different numbers from 1..9, sum a multiple of 3: 5/14 (C). Variant 1..7: 13/35."""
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
q = next(x for x in (b["questions"] if isinstance(b, dict) else b) if x["id"] == "c2-664")
choices = [F(*map(int, re.findall(r"\d+", c))) for c in q["choices"]]
C9 = range(1, 10)
sets = list(combinations(C9, 3)); good = [s for s in sets if sum(s) % 3 == 0]; ans = F(len(good), len(sets))
assert choices == [F(2, 7), F(9, 28), F(5, 14), F(3, 7), F(1, 2)] and q["correct_index"] == 2
assert choices[2] == ans == F(5, 14) and choices.count(ans) == 1
assert 2 + 4 + 9 == 15 and 15 % 3 == 0 and 1 + 2 + 4 == 7 and 7 % 3
# solution 1
assert 9 * 8 * 7 == 504 == len(list(permutations(C9, 3))) and 504 // 6 == 84 == len(sets)
rem = lambda s: tuple(sorted(c % 3 for c in s))
grp = lambda S: [[c for c in S if c % 3 == r] for r in range(3)]
assert grp(C9) == [[3, 6, 9], [1, 4, 7], [2, 5, 8]]
assert all((sum(s) % 3 == 0) == (sum(rem(s)) % 3 == 0) for s in sets) and {sum(rem(s)) for s in sets} == set(range(7))
assert {rem(s) for s in good} == {(0, 0, 0), (1, 1, 1), (2, 2, 2), (0, 1, 2)}
same = [s for s in good if len(set(rem(s))) == 1]; each = [s for s in good if len(set(rem(s))) == 3]
assert (len(same), len(each), len(good)) == (3, 27, 30) and (30 // 6, 84 // 6) == (5, 14)
# solution 2: every first card behaves the same
for a in C9:
    o = [p for p in permutations(C9, 3) if p[0] == a]
    m = [p for p in o if p[1] % 3 == a % 3]; n = [p for p in o if p[1] % 3 != a % 3]
    assert (F(len(m), len(o)), F(len(n), len(o))) == (F(2, 8), F(6, 8))
    assert F(sum(sum(p) % 3 == 0 for p in m), len(m)) == F(1, 7) and F(sum(sum(p) % 3 == 0 for p in n), len(n)) == F(3, 7)
assert [c for c in C9 if c != 4 and c % 3 == 1] == [1, 7]
assert [c for c in C9 if c not in (4, 7) and (11 + c) % 3 == 0] == [1]
assert [c for c in C9 if c not in (4, 5) and (9 + c) % 3 == 0] == [3, 6, 9]
assert F(2, 8) * F(1, 7) == F(2, 56) and F(6, 8) * F(3, 7) == F(18, 56) and F(20, 56) == ans
# traps
assert choices[0] * 84 == 24 < len(each)                 # A too small
assert F(len(each), 84) == choices[1]                    # B
assert F(3, 7) == choices[3]                             # D last step of solution 2 (checked above)
assert 84 - 30 == 54 and choices[4] == F(1, 2)           # E
# variant 1..7
V = range(1, 8); vs = list(combinations(V, 3)); vg = [s for s in vs if sum(s) % 3 == 0]
assert 7 * 6 * 5 // 6 == 35 == len(vs) and grp(V) == [[3, 6], [1, 4, 7], [2, 5]]
assert sum(rem(s) == (0, 1, 2) for s in vg) == 12 == 2 * 3 * 2 and [s for s in vg if len(set(rem(s))) == 1] == [(1, 4, 7)]
assert F(len(vg), 35) == F(13, 35) and len(vg) == 13 and F(13, 35) not in choices
# spoken lines against the computed values (as captioned; checker's additions)
import sys
sys.path.insert(0, str(HERE.parents[3] / ".claude/skills/math-explainer/scripts")); import tts
said = lambda i, k: nums(N["captions"].get(SAID[i][k]) or tts.caption(SAID[i][k], True))
fr = lambda x: [x.numerator, x.denominator]
g9, g7 = grp(C9), grp(V)
assert said("sol1-groups", 1) == g9[0] + [0] + g9[1] + [1] + g9[2] + [2]
assert said("variant-answer", 1) == g7[0] + [0] + g7[1] + [1] + g7[2] + [2]
assert said("sol1-total", 1)[-1] == 504 and said("sol1-total", 2)[-1] == len(sets) and said("sol1-count", 1)[-1] == len(each)
assert said("sol1-count", 2) == [len(each), len(same), len(good), len(sets), 6] and said("sol1-count", 4) == fr(ans)
assert said("sol2", 3) == [2, 8, 1, 7, 2, 56] and said("sol2", 5)[-6:] == [6, 8, 3, 7, 18, 56] and said("sol2", 6) == [2, 18, 20, 20, 56] + fr(ans)
assert [said("traps", k)[:2] for k in (0, 2, 4, 6)] == [fr(choices[i]) for i in (0, 1, 3, 4)]
assert said("traps", 0)[2:] == [24, len(sets)] and said("traps", 7) == [len(good), len(sets) - len(good)]
assert said("variant-answer", 0)[-1] == len(vs) and said("variant-answer", 2)[-1] == 12 and said("variant-answer", 5) == fr(F(len(vg), len(vs)))
print("answer 5/14 (C); variant 13/35: all checks pass")
