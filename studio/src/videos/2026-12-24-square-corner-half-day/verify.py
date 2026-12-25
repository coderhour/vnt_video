"""Checks for 2026-12-24-square-corner-half-day (amc_practice_amc8_arithmetic_template:c2-149).
Right angles of hour + minute hand strictly between noon and midnight."""
import json
from fractions import Fraction as F
q = None
def walk(o):
    global q
    if isinstance(o, dict):
        if o.get("id") == "c2-149": q = o
        for v in o.values(): walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
walk(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json")))
CH = [11, 21, 22, 24, 44]
assert [f"\\({c}\\)" for c in CH] == q["choices"]

def right_times(fast, slow, end):
    """exact times 0<t<end (turns per unit time) when the hands are 90 deg apart: gain is a quarter or three quarters mod 1"""
    out, k = [], 0
    while True:
        t = F(2 * k + 1, 4) / (fast - slow)
        if t >= end: return out
        out.append(t); k += 1
def apart(t, fast, slow):
    g = (fast * t - slow * t) % 1
    return min(g, 1 - g) * 360

H = right_times(F(1), F(1, 12), 12)               # time in hours
assert len(H) == 22 and all(apart(t, 1, F(1, 12)) == 90 for t in H)
assert CH.index(len(H)) == 2 == q["correct_index"]
# independent: sign changes of (angle - 90) on a fine grid that avoids exact hits
def scan(fast, slow, end, n):
    s = [apart(F(end) * (2 * i + 1) / (2 * n + 1) , fast, slow) > 90 for i in range(n)]
    return sum(a != b for a, b in zip(s, s[1:]))
assert scan(F(1), F(1, 12), 12, 5003) == 22
assert apart(F(0), 1, F(1, 12)) == apart(F(12), 1, F(1, 12)) == 0

# solution 1
assert 12 - 1 == 11 and 11 * 2 == 22
for k in range(11):                               # exactly two in every turn gained, a quarter and three quarters in
    g = [(t * F(11, 12)) - k for t in H if k <= t * F(11, 12) < k + 1]
    assert g == [F(1, 4), F(3, 4)]
# solution 2
assert 360 - 30 == 330 and 12 * 330 == 3960 and F(3960, 180) == 22
assert [t * 330 for t in H] == [90 + 180 * k for k in range(22)]     # middle of each 180-degree piece
# trap 24: per clock hour
per = [sum(h <= t < h + 1 for t in H) for h in range(12)]
assert per == [2, 2, 1, 2, 2, 2, 2, 2, 1, 2, 2, 2] and per.count(2) == 10 and sum(per) == 24 - 2
two = [t for t in H if 2 <= t <= 3]
assert round((two[0] - 2) * 60) == 27 and two[1] == 3 and 9 in H
eight = [t for t in H if 8 <= t <= 9]
assert len(eight) == 2 and round((eight[0] - 8) * 60) == 27 and eight[1] == 9
# 44: a whole day; 21: one taken off for midnight; 11: turns gained
assert len(right_times(F(1), F(1, 12), 24)) == 44 and 22 - 1 == 21
# variant: second hand (60 turns an hour) and minute hand, one hour
V = right_times(F(60), F(1), 1)
assert len(V) == 118 == 59 * 2 and all(apart(t, 60, 1) == 90 for t in V)
assert apart(F(0), 60, 1) == apart(F(1), 60, 1) == 0 and scan(F(60), F(1), 1, 20011) == 118
lines = [l for s in json.load(open(__file__.replace("verify.py", "narration.json")))["scenes"] for l in s["lines"]]
r = lines.index("Twenty-two right angles, choice C!")
assert [l for l in lines[:r] if "twenty-two" in l.lower()] == ["Is it eleven, twenty-one, twenty-two, twenty-four, or forty-four?"]
assert not any("hundred eighteen" in l for l in lines[:lines.index("One hundred eighteen right angles!")])
print("OK: 22 (choice C); variant 118")
