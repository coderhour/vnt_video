"""72 as sums of 2+ consecutive positive integers: largest number used 25 (C). Variant 80: 18."""
import json, os, re, subprocess
from fractions import Fraction as F
from math import pi, hypot
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    return json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                     capture_output=True, text=True, cwd=ROOT, check=True).stdout)
def val(c):
    return eval(re.sub(r"(\d)\*?pi", r"\1*pi", c.replace(r"\(", "").replace(r"\)", "").replace(r"\pi", "pi")))
eq = lambda a, b, t=1e-9: abs(a - b) < t
near = lambda CH, v: min(range(5), key=lambda i: abs(CH[i] - v))

q = bank("amc_practice_amc8_number_theory_template:c1-913"); CH = [val(c) for c in q["choices"]]
assert q["correct_index"] == 2
def runs(n): return [list(range(a, b + 1)) for a in range(1, n) for b in range(a + 1, n) if (a + b) * (b - a + 1) == 2 * n]
R = runs(72); print(R)
assert sorted(R) == [list(range(4, 13)), [23, 24, 25]] and max(map(max, R)) == CH[2] == 25
# solution 1: no run of 2; 72/3 = 24; any run of 4+ ending at 25 or higher is too big
assert not [r for r in R if len(r) == 2] and 72 // 3 == 24 and 72 % 3 == 0 and 72 % 2 == 0
assert 25 - 3 == 22 and all(sum(range(b - k + 1, b + 1)) > 72 for b in range(25, 72) for k in range(4, b + 1))
# solution 2: odd divisors, pairs
odd = [d for d in range(1, 73, 2) if 72 % d == 0]; assert odd == [1, 3, 9]
assert 72 // 9 == 8 and [8 - 4, 8 + 4] == [4, 12]
for s in odd:                       # even count: pair sum s, 72/s pairs, at least that many numbers -> last one > s
    count = 2 * (72 // s); assert count > s
    if s == 9: assert 72 // s == 8 and count == 16
assert len(R) == 2 and sorted(map(max, R)) == [12, 25]
# traps
assert CH[0] == max(range(4, 13)) and len(range(4, 13)) == 9 and CH[1] == [23, 24, 25][1]
assert CH[3] == 72 // 2 and 36 + 36 == 72 and CH[4] == 36 + 1 and 36 + 37 == 73
# variant
R = runs(80); print(R); assert R == [[14, 15, 16, 17, 18]]
assert 80 % 2 == 0 and 80 % 3 and 80 // 2 == 40 and 40 % 2 == 0 and 80 // 5 == 16 and 14 - 1 == 13
assert all(sum(range(b - k + 1, b + 1)) > 80 for b in range(18, 80) for k in range(6, b + 1))
print("OK: C 25, variant 18")
