"""Verify amc_practice_amc8_mock_test_template:c2-094 (raft): exact fractions plus every spoken number."""
import json, os
_N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
SC = {s["id"]: " ".join(s["lines"]).lower() for s in _N["scenes"]}
_U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """whole number -> spoken words"""
    if n < 0: return "negative " + w(-n)
    if n < 20: return _U[n]
    if n < 100: return _T[n // 10] + ("-" + _U[n % 10] if n % 10 else "")
    return _U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")


def lst(ns, last=" and "):
    """spoken list: a, b and c"""
    return ", ".join(map(w, ns[:-1])) + last + w(ns[-1])


def said(scene, text):
    assert text.lower() in SC[scene], (scene, text)


from fractions import Fraction as F
CHOICES, CORRECT = [2, 4, 8, 15, 30], 3


def raft(down, up, dist):
    """solve boat + cur = dist/down, boat - cur = dist/up; time = dist / cur"""
    cur = (F(dist, down) - F(dist, up)) / 2
    boat = F(dist, down) - cur
    assert boat > cur > 0 and dist / (boat + cur) == down and dist / (boat - cur) == up
    return dist / cur, boat, cur


assert {raft(3, 5, d)[0] for d in range(1, 200)} == {15} and CHOICES[CORRECT] == 15   # any distance
t, boat, cur = raft(3, 5, 60)
assert (60 // 3, 60 // 5, boat, cur, t) == (20, 12, 16, 4, 15) and 20 - 12 == 8
said("sol1-pick", "sixty miles in three hours is twenty"); said("sol1-pick", "sixty miles in five hours is twelve")
said("sol1-current", "sixteen plus four is twenty, and sixteen minus four is twelve")
# solution 2: trips in 15 hours
assert 15 // 3 == 5 and 15 // 5 == 3 and (5 - 3) // 2 == 1 and F(15) * cur / 60 == 1
# traps
assert 5 - 3 == 2 and (3 + 5) // 2 == 4 and 3 + 5 == 8 and 60 // 4 == 15 and 60 / (cur / 2) == 30
said("traps", f"two is {w(5)} minus {w(3)}"); said("traps", "four is the average of three and five"); said("traps", "eight is three plus five")
said("traps", f"in four hours, the raft would need {w(60 // 4)} miles an hour"); said("traps", f"sixty divided by two is {w(60 // 2)}")
# variant
v, vb, vc = raft(4, 6, 48)
assert (48 // 4, 48 // 6, vc, v) == (12, 8, 2, 24) and v not in CHOICES
assert {raft(4, 6, d)[0] for d in range(1, 200)} == {24}
said("variant-answer", "twenty-four hours")
print("answer", t, "variant", v)
