"""Fewest picks from 1..20 to force a number and its double: 15 (D). Variant 1..24: 17."""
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
q = next(x for x in (b["questions"] if isinstance(b, dict) else b) if x["id"] == "c1-874")
choices = [int(re.search(r"\d+", c)[0]) for c in q["choices"]]
safe = lambda S: not any(2 * x in S for x in S)
def brute(n):
    """Largest double-free subset by plain search over all of 1..n (no chain idea used)."""
    best = 0
    def go(k, S):
        nonlocal best
        if k > n: best = max(best, len(S)); return
        if len(S) + n - k + 1 <= best: return
        if not (k % 2 == 0 and k // 2 in S): go(k + 1, S | {k})
        go(k + 1, S)
    go(1, frozenset()); return best
def chains(n):
    out = []
    for o in range(1, n + 1, 2):
        c = [o]
        while c[-1] * 2 <= n: c.append(c[-1] * 2)
        out.append(c)
    return out
most = lambda L: max(len(s) for r in range(L + 1) for s in combinations(range(L), r) if all(b - a > 1 for a, b in zip(s, s[1:])))
M = brute(20)
assert choices == [11, 13, 14, 15, 16] and q["correct_index"] == 3 and choices[3] == M + 1 == 15
assert SAID["intro"] and 12 == 2 * 6 and 12 == 4 * 3
# solution 1
C = chains(20)
assert C[:5] == [[1, 2, 4, 8, 16], [3, 6, 12], [5, 10, 20], [7, 14], [9, 18]] and [c for c in C if len(c) == 1] == [[11], [13], [15], [17], [19]]
assert sorted(sum(C, [])) == list(range(1, 21)) and 32 > 20
assert [most(L) for L in (5, 3, 2, 1)] == [3, 2, 1, 1]
assert sorted([most(len(c)) for c in C[:5]] + [5], reverse=True) == [5, 3, 2, 2, 1, 1] and 3 + 2 + 2 + 1 + 1 + 5 == 14 == M
dodge = {1, 4, 16, 3, 12, 5, 20, 7, 9, 11, 13, 15, 17, 19}
assert len(dodge) == 14 and safe(dodge)
# solution 2: the spoken pairs
P = [(1, 2), (3, 6), (4, 8), (5, 10), (7, 14), (9, 18)]
said = " ".join(SAID["sol2"][1:3]); W = "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen".split()
assert [(W.index(a) + 1, W.index(b) + 1) for a, b in re.findall(r"(\w+) and (\w+)", said)] == P
assert all(b == 2 * a for a, b in P) and len(set(sum(P, ()))) == 12
left = [x for x in range(1, 21) if x not in sum(P, ())]
assert left == [11, 12, 13, 15, 16, 17, 19, 20] and len(left) == 8 and 6 + 8 == 14
# traps
up = set(range(11, 21)); assert len(up) == 10 and safe(up) and len(up) + 1 == choices[0]          # 11
odd = {x for x in range(1, 21) if x % 2}; t = odd | {4, 12, 20}
assert len(odd) == 10 and safe(t) and len(t) == choices[1] == 13 and safe(t | {16}) and 8 not in t  # 13
assert choices[2] == M and choices[4] > M + 1                                                      # 14, 16
# variant 1..24
D = chains(24)
assert D[:6] == [[1, 2, 4, 8, 16], [3, 6, 12, 24], [5, 10, 20], [7, 14], [9, 18], [11, 22]] and most(4) == 2
assert [c[0] for c in D if len(c) == 1] == [13, 15, 17, 19, 21, 23]
assert 3 + 2 + 2 + 3 + 6 == 16 == sum(most(len(c)) for c in D) == brute(24) and 16 + 1 == 17
# spoken lines against the computed values (as captioned; overrides spell some numbers as words)
import sys
sys.path.insert(0, str(HERE.parents[3] / ".claude/skills/math-explainer/scripts")); import tts
DIGIT = {"thirty-two": "32", "seven": "7", "two": "2"}
said = lambda i, k: nums(re.sub(r"\b(thirty-two|seven|two)\b", lambda m: DIGIT[m[0].lower()], N["captions"].get(SAID[i][k]) or tts.caption(SAID[i][k], True), flags=re.I))
assert said("question", 3) == choices and said("sol1-chains", 2) == [1] + C[0] + [2 * C[0][-1]]
assert said("sol1-chains", 3) == [3] + C[1] + [5] + C[2] and said("sol1-chains", 4) == C[3] + C[4]
assert said("sol1-count", 0)[1:4] == [1, 4, 16] and said("sol1-count", 1)[-4:] == [3, 12, 5, 20] and said("sol1-count", 3) == [3, 2, 2, 1, 1, 5, M]
assert said("sol1-count", 6) == [M + 1] and said("sol2", 3) == [len(left)] and said("sol2", 4)[:4] == [len(P), len(left), len(P) + len(left), M + 1]
assert said("traps", 4) == [choices[1], len(odd), 4, 12, 20]
assert said("variant-answer", 1)[1:5] == D[1] and said("variant-answer", 2) == D[2] + [2] + D[3] + D[4] + D[5]
assert said("variant-answer", 4) == [3, 2, 2, 3, 6, brute(24), 16, 1] and said("variant-answer", 5) == [brute(24) + 1]
print("answer 15 (D); variant 17: all checks pass")
