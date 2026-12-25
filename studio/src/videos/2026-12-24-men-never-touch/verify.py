"""Verify 2026-12-24-men-never-touch (amc_practice_amc8_counting_template:c1-224)."""
import json, os, re
from itertools import combinations, permutations, product
from math import lcm, prod
HERE = os.path.dirname(os.path.abspath(__file__))
BANK, QID = "amc_practice_amc8_counting_template:c1-224".split(":")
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

nomm = lambda g: "MM" not in g
noww = lambda g: "WW" not in g
assert raw(4, nomm) == count(4, nomm) == OK == 120
pats = [f for f in product("MW", repeat=4) if nomm(genders(f))]
assert len(pats) == 5 and all("WM" not in "".join(f) for f in pats)        # never a man-first block after a woman-first one
mf = sorted(f.count("M") for f in pats)
said("man-first blocks can be " + seq(mf, ", or ") + ". That's " + say(len(pats)) + " patterns")
orders = len(list(permutations(range(4)))); assert orders == 24 == 4*3*2*1
assert len(pats) * orders == OK
# solution 2: men's chair sets with no two touching
sets = [s for s in combinations(range(1, 9), 4) if all(b - a > 1 for a, b in zip(s, s[1:]))]
assert len(sets) == 5 == 2 + 3
assert all(sum(c in (2*b+1, 2*b+2) for c in s) == 1 for s in sets for b in range(4))
assert sorted(tuple(i+1 for i, g in enumerate(genders(f)) if g == "M") for f in pats) == sorted(sets)
assert 4 + 3 == 7 and 8 - 7 == 1
# traps
assert CH == [1*orders, 2*orders, 4*orders, OK, 2**4*orders]
assert sum(len(set(f)) == 1 for f in pats) == 2                            # 48
said("ninety-six is what you'd get if you missed one pattern: four times twenty-four")
said(f"in {say(2**4 - len(pats))} of those {say(2**4)}, two men")
# variant: five couples, no two women touching
v = [f for f in product("MW", repeat=5) if noww(genders(f))]
assert all("MW" not in "".join(f) for f in v)                              # woman-first blocks, then man-first
said("woman-first blocks can be " + seq(sorted(f.count("W") for f in v), ", or ") + f". That's {say(len(v))} patterns")
assert count(5, noww) == 720 == len(v) * 120; said("Seven hundred twenty!")

print("ok", OK)
