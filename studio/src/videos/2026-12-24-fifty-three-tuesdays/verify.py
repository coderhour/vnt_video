"""Recomputes every number the narration states; says(...) checks that the spoken words match the computed ones."""
import json, pathlib
from fractions import Fraction as F
from itertools import product
D = pathlib.Path(__file__).parent
TXT = " ".join(l for s in json.loads((D / "narration.json").read_text())["scenes"] for l in s["lines"])
SC = {s["id"]: " ".join(s["lines"]) for s in json.loads((D / "narration.json").read_text())["scenes"]}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
def says(scene, *phrases):
    for p in phrases: assert p.lower() in SC[scene].lower(), (scene, p)
def bank(q):
    b, i = q.split(":")
    d = json.loads(pathlib.Path(f"/home/brad/code/vnt/priv/quiz_banks/{b}.json").read_text())
    def find(x):
        if isinstance(x, dict):
            if x.get("id") == i and "prompt" in x: return x
            x = list(x.values())
        if isinstance(x, list):
            for y in x:
                r = find(y)
                if r: return r
    q = find(d); return [c.strip("\\()") for c in q["choices"]], q["correct_index"]
CH, CI = bank("amc_practice_amc8_arithmetic_template:c1-595")
from datetime import date, timedelta
D7 = "Monday Tuesday Wednesday Thursday Friday Saturday Sunday".split()
def years(a, b):
    out = []
    for y in range(2000, 2400):            # a full 400-year cycle of the calendar
        d, c = date(y, 1, 1), [0] * 7
        while d.year == y: c[d.weekday()] += 1; d += timedelta(1)
        if c[D7.index(a)] == 53 == c[D7.index(b)]: out.append(y)
    return out
Y = years("Tuesday", "Wednesday"); assert Y
wd = lambda y, m, d: D7[date(y, m, d).weekday()]
one = lambda s: s.pop() if len(s) == 1 else 1 / 0
ANSWER = one({wd(y, 7, 4) for y in Y})
assert ANSWER == "Friday" == CH[CI] and CH == D7[1:6]
leap = lambda y: (date(y, 12, 31) - date(y, 1, 1)).days == 365
assert all(leap(y) and wd(y, 1, 1) == "Tuesday" and wd(y, 12, 30) == "Tuesday" and wd(y, 12, 31) == "Wednesday" for y in Y)
assert all((date(y, 12, 30) - date(y, 1, 1)).days == 52 * 7 == 364 for y in Y)
M = [31, 29, 31, 30, 31, 30]
says("sol1-count", ", ".join(map(w, M)))
assert sum(M) == 182 == 26 * 7 and 182 + 3 == 185 == (date(Y[0], 7, 4) - date(Y[0], 1, 1)).days and 185 % 7 == 3
says("sol2", ", ".join(w(m - 28) for m in M)); assert sum(m - 28 for m in M) == 14
step = lambda a, n: D7[(D7.index(a) + n) % 7]
assert all(wd(y, 7, 1) == "Tuesday" and wd(y, 7, 2) == "Wednesday" for y in Y)
assert step("Tuesday", 184) == "Thursday" and step("Tuesday", 186) == "Saturday"   # C (no Feb 29), E (186 steps)
V = years("Saturday", "Sunday")
VARIANT = one({wd(y, 3, 1) for y in V})
assert VARIANT == "Wednesday" == step("Saturday", 3 + 1) and all(leap(y) and wd(y, 1, 1) == "Saturday" for y in V)
import calendar
for y in range(2000, 2400):               # how many weekdays reach 53: one in a normal year, two in a leap year
    n = 366 if calendar.isleap(y) else 365
    assert sum(sum((date(y, 1, 1).weekday() + i) % 7 == k for i in range(n)) == 53 for k in range(7)) == n - 364
assert wd(Y[0], 7, 2) == CH[1] and wd(Y[0], 1, 1) == CH[0] and step("Tuesday", 185 - 1) == CH[2] and step("Tuesday", 185 + 1) == CH[4]
assert (date(Y[0], 7, 4) - date(Y[0], 1, 1)).days + 1 == 186
print("OK", ANSWER, VARIANT)
