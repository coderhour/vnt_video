"""Verify 2026-12-24-couples-taking-turns (amc_practice_amc8_mock_test_template:c2-325)."""
import json, os, re
from itertools import combinations, permutations, product
from math import lcm, prod
HERE = os.path.dirname(os.path.abspath(__file__))
BANK, QID = "amc_practice_amc8_mock_test_template:c2-325".split(":")
bank = json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{BANK}.json"))
q = next(x for x in bank["questions"] if x["id"] == QID)
CH = [int(re.sub(r"\D", "", c)) for c in q["choices"]]
OK = CH[q["correct_index"]]
LINES = [l for s in json.load(open(HERE + "/narration.json"))["scenes"] for l in s["lines"]]
W = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
def say(n):
    if n < 20: return W[n]
    if n < 100: return TENS[n // 10] + ("-" + W[n % 10] if n % 10 else "")
    if n < 1000: return W[n // 100] + " hundred" + (" " + say(n % 100) if n % 100 else "")
    return say(n // 1000) + " thousand" + (" " + say(n % 1000) if n % 1000 else "")
def seq(ns, last=" and "):
    ns = [say(n) for n in ns]
    return ", ".join(ns[:-1]) + last + ns[-1]
def said(t):
    """the derived text really is in the script"""
    assert any(t.lower() in l.lower() for l in LINES), "not in narration: " + t
said(seq(CH, ", or "))

def rows(n):
    """(order of couples, faces): face M = man first. The block structure is checked by raw brute force below."""
    return product(permutations(range(n)), product("MW", repeat=n))
def genders(faces): return "".join("MW" if f == "M" else "WM" for f in faces)
def count(n, good): return sum(good(genders(f)) for _, f in rows(n))
def raw(n, good):
    """seat 2n people one by one, no block assumption"""
    people = [(c, g) for c in range(n) for g in "MW"]
    def rec(row, left):
        if not left:
            ok = all(any(0 <= j < 2*n and row[j][0] == row[i][0] for j in (i-1, i+1)) for i in range(2*n))
            return int(ok and good("".join(g for _, g in row)))
        if len(row) >= 2 and row[-2][0] != row[-1][0] and not (len(row) >= 3 and row[-3][0] == row[-2][0]):
            return 0  # the person before last is already apart from the partner
        return sum(rec(row + [p], [x for x in left if x != p]) for p in left)
    return rec([], people)

alt = lambda g: "MM" not in g and "WW" not in g
assert raw(4, alt) == count(4, alt) == OK == 48
pats = [f for f in product("MW", repeat=4) if alt(genders(f))]
assert pats == [tuple("MMMM"), tuple("WWWW")]
orders = len(list(permutations(range(4)))); assert orders == 24 == 4*3*2*1
# solution 2, chair by chair: derive the number of options at every chair
people = [(c, g) for c in range(4) for g in "MW"]
row, opts = [], []
for i in range(8):
    can = [p for p in people if p not in row and (not row or p[1] != row[-1][1]) and (i % 2 == 0 or p[0] == row[-1][0])]
    opts.append(len(can)); row.append(can[0])
assert opts == [8, 1, 3, 1, 2, 1, 1, 1] and prod(opts) == OK
def branches(row, left):
    """option counts along EVERY way to fill the chairs, not just the first one"""
    if not left: return {()}
    i = len(row)
    can = [p for p in left if (not row or p[1] != row[-1][1]) and (i % 2 == 0 or p[0] == row[-1][0])]
    return {(len(can),) + b for p in can for b in branches(row + [p], [x for x in left if x != p])}
assert branches([], people) == {tuple(opts)}
# traps
men = women = orders
assert CH == [orders, OK, orders*2*2, orders*2**4, men*women*2]
allalt = 2 * orders * orders; assert allalt == 1152                         # alternating rows, partners anywhere
said(f"in {say(2**4 - len(pats))} of those {say(2**4)}, two men or two women")
# variant
assert count(5, alt) == 240 == 2 * 5*4*3*2*1; said("Two hundred forty!")

print("ok", OK)
