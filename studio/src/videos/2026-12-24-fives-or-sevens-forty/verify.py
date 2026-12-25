"""Verify number_theory c1-830: how many N have exactly 40 multiples of 5 or 7 among 1..N."""
import json
from fractions import Fraction as F
def find(o, i):
    if isinstance(o, dict):
        if o.get("id") == i and "prompt" in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            r = find(x, i)
            if r: return r
q = find(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json")), "c1-830")
CH = [int(c.strip("\\()")) for c in q["choices"]]
assert CH == [1, 2, 3, 4, 5] and q["correct_index"] == 3

hit = lambda k, a=5, b=7: k % a == 0 or k % b == 0
cnt = lambda n, a=5, b=7: sum(hit(k, a, b) for k in range(1, n + 1))
ok = [n for n in range(1, 1000) if cnt(n) == 40]
assert ok == [126, 127, 128, 129] and len(ok) == 4 == CH[3]

# Solution 1: blocks of 35
assert [k for k in range(1, 36) if k % 5 == 0 and k % 7 == 0] == [35]
assert 35 // 5 == 7 and 35 // 7 == 5 and 7 + 5 - 1 == 11 == cnt(35)
assert all(hit(k) == hit(k + 35) for k in range(1, 1000))
assert all(cnt(35 * b) == 11 * b for b in range(1, 6)) and cnt(105) == 33 and cnt(140) == 44 > 40 and 40 - 33 == 7
nxt = [k for k in range(106, 200) if hit(k)]
assert nxt[:8] == [110, 112, 115, 119, 120, 125, 126, 130]
assert cnt(126) == 40 and not any(hit(k) for k in (127, 128, 129)) and 130 % 5 == 0 and cnt(130) == 41

# Solution 2: estimate, then slide
assert round(F(40) / F(11, 35)) == 127
assert (127 // 5, 127 // 7, 127 // 35) == (25, 18, 3) and 25 + 18 == 43 and 43 - 3 == 40 == cnt(127)
assert 126 == 7 * 18 and cnt(125) == 39

# Traps
assert len(ok[:1]) == CH[0] and len([n for n in range(1, 1000) if cnt(n) in (40,)] + [130]) == CH[4]
assert 129 - 126 == CH[2] and len(ok[1:-1]) == CH[1]

# Variant: 3 or 8, exactly 35
v = [n for n in range(1, 1000) if cnt(n, 3, 8) == 35]
assert v == [84, 85, 86] and len(v) == 3
assert all(hit(k, 3, 8) == hit(k + 24, 3, 8) for k in range(1, 500))
assert [k for k in range(1, 25) if k % 3 == 0 and k % 8 == 0] == [24]
assert (24 // 3, 24 // 8) == (8, 3) and 8 + 3 - 1 == 10 == cnt(24, 3, 8)
assert cnt(72, 3, 8) == 30 and [k for k in range(73, 88) if hit(k, 3, 8)] == [75, 78, 80, 81, 84, 87]
print("all checks pass: answer 4 (D), variant 3")
