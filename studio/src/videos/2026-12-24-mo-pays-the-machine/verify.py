"""amc_practice_amc8_counting_template:c1-660: orders of nickels, dimes, quarters making 40 cents."""
import json, subprocess, sys
from fractions import Fraction as F
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
N = json.loads((HERE / "narration.json").read_text())
SC = {s["id"]: s["lines"] for s in N["scenes"]}
def bank(q):
    o = subprocess.run([sys.executable, str(ROOT / ".claude/skills/math-explainer/scripts/pick_question.py"), "--show", q],
                       capture_output=True, text=True, cwd=ROOT).stdout
    q = json.loads(o); return [F(c.strip("\\() ")) for c in q["choices"]], q["correct_index"]
def words(n):
    ones = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
    tens = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
    if n < 20: return ones[n]
    if n < 100: return tens[n // 10] + ("-" + ones[n % 10] if n % 10 else "")
    return ones[n // 100] + " hundred" + (" " + words(n % 100) if n % 100 else "")
def said(scene, line, *nums):
    """the derived numbers are really the ones spoken on that line (0-based)"""
    t = SC[scene][line].lower()
    for x in nums: assert words(int(x)) in t, (scene, line, x, t)

from collections import Counter
ch, ci = bank("amc_practice_amc8_counting_template:c1-660")
assert ch == [7, 34, 41, 44, 55] and ci == 3
def seqs(n):
    if n == 0: return [()]
    return [s + (c,) for c in (5, 10, 25) if c <= n for s in seqs(n - c)]
S = seqs(40); assert len(S) == len(set(S)) == 44 == ch[ci]
nq = [s for s in S if 25 not in s]; wq = [s for s in S if 25 in s]
assert max(s.count(25) for s in S) == 1 and 2 * 5 == 10 > 8 == 40 // 5
by = Counter(s.count(10) for s in nq)
assert by == {0: 1, 1: 7, 2: 15, 3: 10, 4: 1} and len(nq) == 34
assert {s.count(10): (s.count(5), len(s)) for s in nq} == {0: (8, 8), 1: (6, 7), 2: (4, 6), 3: (2, 5), 4: (0, 4)}
assert 6 * 5 // 2 == 15 and 5 * 4 // 2 == 10
wd = Counter(tuple(sorted(s)) for s in wq); assert wd == {(5, 5, 5, 25): 4, (5, 10, 25): 6} and len(wq) == 10
for i, d in enumerate((0, 1, 2)): said("sol1-noq", i, d)
said("sol1-noq", 1, by[1]); said("sol1-noq", 3, by[2]); said("sol1-noq", 5, by[3]); said("sol1-noq", 6, *by.values(), len(nq))
said("sol1-q", 3, 4, 6, len(wq), len(nq)); said("sol1-q", 4, len(S))
# Solution 2: table by last coin, each row from real lists
W = {n: len(seqs(n)) for n in range(0, 50, 5)}
for n in range(5, 50, 5):
    last = Counter(s[-1] for s in seqs(n))
    assert all(last.get(c, 0) == (W[n - c] if n >= c else 0) for c in (5, 10, 25))
assert [W[n] for n in range(0, 50, 5)] == [1, 1, 2, 3, 5, 9, 15, 26, 44, 75]
assert [s for s in seqs(25) if s[-1] == 25] == [(25,)] and [s for s in seqs(30) if s[-1] == 25] == [(5, 25)]
assert sum(s[-1] == 25 for s in seqs(35)) == 2
said("sol2", 4, 10, W[5], W[10], 15, W[15]); said("sol2", 5, 20, W[20], 25, W[25]); said("sol2", 6, 30, W[30])
said("sol2", 7, 35, W[30], W[25], W[10], W[35]); said("sol2", 8, 40, W[35], W[30], W[15]); said("sol2", 9, W[40])
# Traps
piles = Counter(tuple(sorted(s)) for s in S)
assert len(piles) == 7 == ch[0] and sum(25 not in p for p in piles) == 5 and sum(25 in p for p in piles) == 2
assert sum(v > 1 for v in piles.values()) == 5 > 7 / 2   # "most" piles have more than one order
assert len(nq) == ch[1] and len(nq) + 4 + 3 == ch[2]     # 34; 41 = 34 + 4 + 3 (six orders counted as three)
assert ch[4] == 55 > len(nq) + len(wq)
said("intro", 0, 40); said("question", 3, *ch); said("sol1-split", 1, 8, 10)
said("traps", 0, 7, 5, 2); said("traps", 2, len(nq)); said("traps", 3, 41, 3); said("traps", 4, 3, 6); said("traps", 5, 55, len(S))
# Variant
assert W[45] == W[40] + W[35] + W[20] == 44 + 26 + 5 == 75
said("variant-answer", 2, 44, 26, 5); said("variant-answer", 3, W[45])
print("44 orders, choice D (index 3); variant 75")
