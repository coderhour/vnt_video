import json, os
from math import lcm
TEXT = " ".join(l for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"] for l in s["lines"]).lower()
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def W(n):
    if n < 20: return U[n]
    if n < 100: return T[n // 10] + ("-" + U[n % 10] if n % 10 else "")
    return U[n // 100] + " hundred" + (" " + W(n % 100) if n % 100 else "")
def lst(xs, last=""):
    w = [W(x) for x in xs]
    return ", ".join(w[:-1]) + ", " + last + w[-1]
def said(s):
    """the words the narration speaks, built from computed data"""
    assert s.lower() in TEXT, "not spoken: " + s
def choices(ch, win, idx):
    assert len(win) == ch[idx]; said(lst(ch, "or ")); said(f"Choice {'ABCDE'[idx]}.")
def trap(k, v, ch):
    assert ch[k] == v, (k, v); said(f"Choice {'ABCDE'[k]}, {W(v)}")

# 1..300, remainder 3 by 6 and 5 by 8
CH, IDX = [6, 11, 12, 13, 25], 2
ok = lambda n: n % 6 == 3 and n % 8 == 5
win = [n for n in range(1, 301) if ok(n)]
choices(CH, win, IDX); said(f"{W(len(win))} numbers!")
assert (9 % 6, 9 % 8) == (3, 1)
# solution 1
eights = [n for n in range(1, 301) if n % 8 == 5][:3]; said(lst(eights) + ".")
said(" ".join(f"{W(n)} leaves {W(n % 6)}." for n in eights)); assert eights[2] == 21 == win[0]
assert lcm(6, 8) == 24 and 8 % 6 and 16 % 6 and win == list(range(21, 301, 24))
said(f"{lst(win[:3])}, and so on, going up by twenty-four")
assert 11 * 24 == 264 and 264 + 21 == 285 == win[-1] and 285 + 24 == 309
said("two hundred sixty-four. Add twenty-one, and we're at two hundred eighty-five"); said("three hundred nine")
# solution 2
new = [n + 3 for n in win]; assert new == [k for k in range(1, 304) if k % 24 == 0] == [24 * i for i in range(1, 13)]
assert 3 + 3 == 6 and 5 + 3 == 8 and 12 * 24 == 288 and 13 * 24 == 312 > 303; said("two hundred eighty-eight"); said("three hundred twelve")
# traps
trap(0, len(range(21, 301, 48)), CH); assert 6 * 8 == 48 and ok(45) and 45 not in range(21, 301, 48)
trap(1, len(win) - 1, CH); trap(3, len(range(21, 310, 24)), CH); trap(4, 300 // 12, CH)
assert 21 + 12 == 33 and 33 % 8 == 1
# variant: 1..500, 7 by 10 and 12 by 15
v = [n for n in range(1, 501) if n % 10 == 7 and n % 15 == 12]
assert lcm(10, 15) == 30 and 7 + 3 == 10 and 12 + 3 == 15 and 500 + 3 == 503 and 480 // 30 == 16 and 30 * 17 == 510 > 503
assert [n + 3 for n in v] == [30 * i for i in range(1, 17)] and len(v) == 16; said(lst([n + 3 for n in v][:3]) + ", and on up to " + W(v[-1] + 3)); said(f"{W(len(v))} numbers!")
print("OK", len(win), len(v))
