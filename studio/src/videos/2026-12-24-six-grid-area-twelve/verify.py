"""Verify 2026-12-24-six-grid-area-twelve: 34 rectangles of area 12 in a 6 by 6 grid (D). Variant (7 by 7, area 4): 92."""
import json, subprocess, os, re
from collections import Counter
from itertools import combinations
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    return json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                     capture_output=True, text=True, cwd=ROOT, check=True).stdout)
q = bank("amc_practice_amc8_number_theory_template:c1-1000")
CH = [int(re.sub(r"\D", "", c)) for c in q["choices"]]
assert CH == [10, 17, 24, 34, 36] and q["correct_index"] == 3
def rects(n, area):
    """All rectangles on the grid lines, as (left, right, bottom, top)."""
    L = list(combinations(range(n + 1), 2))
    return [(a, b, c, d) for a, b in L for c, d in L if (b - a) * (d - c) == area]
R = rects(6, 12)
assert len(R) == 34 == CH[3]
kinds = Counter((b - a, d - c) for a, b, c, d in R)
assert kinds == {(6, 2): 5, (2, 6): 5, (4, 3): 12, (3, 4): 12}
pairs = lambda n: [(a, n // a) for a in range(1, n + 1) if n % a == 0 and a <= n // a]
assert pairs(12) == [(1, 12), (2, 6), (3, 4)] and 12 > 6
left = lambda w, h, R: sorted({r[0] for r in R if (r[1] - r[0], r[3] - r[2]) == (w, h)})
low = lambda w, h, R: sorted({r[2] for r in R if (r[1] - r[0], r[3] - r[2]) == (w, h)})
assert left(6, 2, R) == [0] and low(6, 2, R) == [0, 1, 2, 3, 4]
assert left(4, 3, R) == [0, 1, 2] and low(4, 3, R) == [0, 1, 2, 3]
assert low(2, 6, R) == [0] and len(left(2, 6, R)) == 5 and (len(left(3, 4, R)), len(low(3, 4, R))) == (4, 3)
assert 5 + 12 + 5 + 12 == 34
# solution 2: the diagonal flip pairs wide with tall, no squares
wide = {r for r in R if r[1] - r[0] > r[3] - r[2]}; tall = set(R) - wide
assert {(c, d, a, b) for a, b, c, d in wide} == tall and len(wide) == 5 + 12 == 17 and 2 * 17 == 34
assert all(k * k != 12 for k in range(13))
# traps
assert CH[1] == len(wide) and CH[0] == kinds[6, 2] + kinds[2, 6] and CH[2] == kinds[4, 3] + kinds[3, 4] and CH[4] == 34 + 2
# variant
V = rects(7, 4); k = Counter((b - a, d - c) for a, b, c, d in V)
assert pairs(4) == [(1, 4), (2, 2)] and len(V) == 92 == 28 + 28 + 36 and k == {(4, 1): 28, (1, 4): 28, (2, 2): 36}
assert (len(left(4, 1, V)), len(low(4, 1, V))) == (4, 7) and len(left(2, 2, V)) == len(low(2, 2, V)) == 6
print("ok: 34 (D); variant 92")
# why the lists stop: past 3 x 4 only turned pairs; a 2-tall strip at height 4 reaches the top line
assert [(a, 12 // a) for a in range(4, 13) if 12 % a == 0] == [(b, a) for a, b in reversed(pairs(12))]
assert max(r[3] for r in R if (r[1] - r[0], r[2]) == (6, 4)) == 6
assert {(c, d, a, b) for a, b, c, d in tall} == wide
