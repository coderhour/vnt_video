"""Verify 2026-12-24-two-picks-three-apart (amc_practice_amc8_counting_template:c1-867)."""
import json, re, sys
from itertools import *
from math import prod
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[3] / ".claude/skills/math-explainer/scripts")); import tts
N = json.loads((HERE / "narration.json").read_text())
CAP = {s["id"]: [N["captions"].get(l) or tts.caption(l, True) for l in s["lines"]] for s in N["scenes"]}
def said(scene, i, *parts):
    """every derived string is in that line's caption"""
    for p in parts: assert re.search(r"(?<!\w)" + re.escape(str(p)) + r"(?!\w)", CAP[scene][i]), (scene, i, p, CAP[scene][i])
def hidden(x, upto):
    """x is spoken nowhere before line 0 of `upto` (the choice row excepted)"""
    for s in CAP:
        if s == upto: return
        if s != "question": assert not any(re.search(rf"\b{x}\b", c) for c in CAP[s]), (x, s)
bank, qid = "amc_practice_amc8_counting_template:c1-867".split(":")
q = next(x for x in json.loads(Path(f"/home/brad/code/vnt/priv/quiz_banks/{bank}.json").read_text())["questions"] if x["id"] == qid)
CH = [int(c.strip("\\()")) for c in q["choices"]]; ANS = CH[q["correct_index"]]
L = "ABCDE"
def trap(line, value, letter):
    """that trap line names this choice's letter and value"""
    assert CH[L.index(letter)] == value != ANS; said("traps", line, value, letter)
def safe(S, d): return all(b - a != d for a, b in combinations(sorted(S), 2))
def most(n, d):
    """largest set from 1..n with no two exactly d apart, over all subsets"""
    return max(bin(m).count("1") for m in range(1 << n) if not m & (m >> d))
assert most(12, 3) == 6 and most(12, 3) + 1 == ANS == 7 and q["correct_index"] == 3
join = lambda s: ", ".join(map(str, s))
et = lambda s: join(s[:-1]) + " and " + str(s[-1])
chains = lambda n, d: [list(range(s, n + 1, d)) for s in range(1, d + 1)]
C = chains(12, 3); assert sorted(sum(C, [])) == list(range(1, 13)) and [len(c) for c in C] == [4] * 3
said("sol1-chains", 1, " · ".join(map(join, C))); said("sol1-chains", 4, "3 chains times 2 is 6"); said("sol1-chains", 5, 6); said("sol1-chains", 6, 7, "D")
assert all(max(len(s) for k in range(5) for s in combinations(c, k) if safe(s, 3)) == 2 for c in C)
# three apart <=> side by side in one chain
assert {(a, b) for a, b in combinations(range(1, 13), 2) if b - a == 3} == {p for c in C for p in zip(c, c[1:])}
# the greedy dodger as told
D, out = [], []
for x in range(1, 13): (out if x - 3 in D else D).append(x)
assert D == [1, 2, 3, 7, 8, 9] and safe(D, 3)
said("sol1-dodge", 1, et(D[:3]), et(out[:3])); said("sol1-dodge", 2, et(D[3:]), et(out[3:])); said("sol1-dodge", 3, len(D))
assert 8 - 5 == 3 and 9 - 5 == 4; said("asked", 0, "5 and 8", "5 and 9", 3, 4)
# solution 2: boxes
X = [(x, x + 3) for x in D]; assert sorted(sum(X, ())) == list(range(1, 13)); t = [f"{a} and {b}" for a, b in X]
said("sol2", 1, ", ".join(t[:3]), ", ".join(t[3:])); said("sol2", 2, len(X)); said("sol2", 3, 7); hidden("7 picks", "sol1-chains")
# traps
trap(0, most(12, 3), "C"); trap(1, len(C) + 1, "A"); said("traps", 2, 6, "1 and 7"); assert 7 in C[0] and 1 in C[0]
trap(3, len(C[0]) + 1, "B"); said("traps", 3, 4); said("traps", 4, 6, 5)
nine = sum(b - a == 3 for a, b in combinations(range(1, 13), 2)); trap(5, nine + 1, "E"); said("traps", 5, nine)
# variant: 1 to 15, gap 5
assert most(15, 5) == 10; V = chains(15, 5); assert [len(c) for c in V] == [3] * 5
said("variant-answer", 0, join(V[0]), join(V[1]), join(V[-1])); said("variant-answer", 1, 5, 3); said("variant-answer", 2, f"{V[0][0]} and {V[0][-1]}")
assert all(safe((c[0], c[-1]), 5) for c in V) and safe([x for c in V for x in (c[0], c[-1])], 5)
said("variant-answer", 3, "5 times 2 is 10"); said("variant-answer", 4, 11); hidden(11, "sol1-dodge"); hidden("11 picks", "variant-answer")
print("answer 7 (D); variant 11: all checks pass")
