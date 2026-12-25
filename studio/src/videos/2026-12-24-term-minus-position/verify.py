"""Checks for 2026-12-24-term-minus-position
Question amc_practice_amc10_algebra_template:c2-057:
x_1 = 2, x_{n+1} = n + 1/(n - x_n). Find x_1 + ... + x_30.  Choices 435, 445, 450, 460, 465; correct_index 2.
"""
from fractions import Fraction as F
from pathlib import Path
import json, subprocess

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
H = F(1, 2)

def seq(x1, N):
    x = {1: F(x1)}
    for n in range(1, N):
        assert n != x[n]                       # never divides by zero
        x[n + 1] = n + 1 / (n - x[n])
    return x

# answer, by running the rule
x = seq(2, 60)
S = sum(x[n] for n in range(1, 31))
assert S == 450
# solution 1: terms, rows of three
assert [x[n] for n in range(1, 10)] == [2, 0, 2 + H, 5, 3, 5 + H, 8, 6, 8 + H]
assert [n - x[n] for n in range(1, 7)] == [-1, 2, H, -1, 2, H]
assert all(x[n + 3] == x[n] + 3 for n in range(1, 57))
rows = [sum(x[3 * k + j] for j in (1, 2, 3)) for k in range(10)]
assert rows[0] == 4 + H and all(rows[k] == rows[0] + 9 * k for k in range(10))
assert 10 * rows[0] == 45 and sum(range(10)) == 45 and 45 * 9 == 405 and 45 + 405 == 450
# solution 2: gaps
g = {n: x[n] - n for n in x}
assert [g[n] for n in range(1, 7)] == [1, -2, -H, 1, -2, -H]
assert all(g[n + 1] == -1 - 1 / g[n] and x[n + 1] == n - 1 / g[n] for n in range(1, 59))
assert 1 - 2 - H == -(1 + H) and 10 * (1 - 2 - H) == -15
assert sum(range(1, 31)) == 15 * 31 == 465 and 465 - 15 == 450
# traps
assert sum(range(1, 31)) == 465                # E: positions only
assert 465 + 10 * (1 - 2 + H) == 460           # D: -1/2 became +1/2
assert 465 + 10 * -2 == 445                    # B: only the -2 of each loop
assert sum(range(1, 30)) == 435                # A: only the plain n of the 29 steps
# variant: x_1 = -1, first 19 terms
v = seq(-1, 40)
assert [v[n] for n in range(1, 5)] == [-1, 1 + H, 4, 2]
assert [v[n] - n for n in range(1, 5)] == [-2, -H, 1, -2]
assert 6 * (-2 - H + 1) == -9 and -9 - 2 == -11 and sum(range(1, 20)) == 190
assert sum(v[n] for n in range(1, 20)) == 190 - 11 == 179
# the bank question itself
q = json.loads(subprocess.run(["python3", str(ROOT / ".claude/skills/math-explainer/scripts/pick_question.py"), "--show",
                               "amc_practice_amc10_algebra_template:c2-057"], capture_output=True, text=True, cwd=ROOT).stdout)
assert q["correct_index"] == 2 and q["choices"] == [rf"\({c}\)" for c in (435, 445, 450, 460, 465)]
# script: length, every caption override matches a line
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(nar["captions"]) <= set(lines)
print(f"all checks pass: sum = 450 (C); variant = 179; {len(lines)} lines")
