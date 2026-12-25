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

# 1..500, multiples of 5, remainder 1 by 3 and by 4
CH, IDX = [7, 8, 9, 41, 42], 1
win = [n for n in range(1, 501) if n % 5 == 0 and n % 3 == 1 and n % 4 == 1]
choices(CH, win, IDX); said(f"{W(len(win))} numbers!")
assert (10 % 5, 10 % 3, 10 % 4) == (0, 1, 2)
# solution 1
merged = [n for n in range(1, 501) if n % 3 == 1 and n % 4 == 1]
assert lcm(3, 4) == 12 and merged == list(range(1, 501, 12)); said(lst(merged[:4]) + ", and so on")
assert merged[0] % 5 and merged[1] % 5 and merged[2] == 25 == win[0]
assert lcm(12, 5) == 60 and win == list(range(25, 501, 60)); said(f"{lst(win[:2])}, and on, up by sixty")
assert 7 * 60 == 420 and 420 + 25 == 445 == win[-1] and 445 + 60 == 505; said("four hundred forty-five"); said("five hundred five")
# solution 2
assert all(n % 10 == 5 and (n - 1) % 10 == 4 and (n - 1) % 12 == 0 for n in win)
m = [k for k in range(0, 60) if 12 * k % 10 == 4]; assert all(k % 10 in (2, 7) for k in m)
assert [d for d in range(10) if 2 * d % 10 == 4] == [2, 7] and all(12 * k % 10 == 2 * (k % 10) % 10 for k in range(100)); said("two makes four, seven makes fourteen")
use = [k for k in m if 12 * k + 1 <= 500]; assert [12 * k + 1 for k in use] == win and len(use) == 8
said(lst(use, "and ")); assert m[8] == 42 and 12 * 42 == 504; said("twelve times forty-two is five hundred four")
# traps
trap(0, len(win[:-1]), CH); trap(2, len(range(25, 506, 60)), CH); trap(4, len(merged), CH); trap(3, len(merged[1:]), CH)
assert merged[-1] == 493; said(f"The list {lst(merged[:3])}, up to {W(493)} has {W(len(merged))} numbers")
assert all((merged[i] % 5 == 0) == (i % 5 == 2) for i in range(len(merged)))
# variant: 1..600, multiples of 7, remainder 2 by 3 and by 5
q = [n for n in range(1, 601) if n % 3 == 2 and n % 5 == 2]; v = [n for n in q if n % 7 == 0]
assert lcm(3, 5) == 15 and q == list(range(2, 601, 15)) and q[5] == v[0] == 77; said(lst(q[:6]))
assert 15 * 7 == 105 and v == list(range(77, 601, 105)) and v[-1] + 105 == 602; said(lst(v))
assert len(v) == 5; said(f"{W(len(v))} numbers!")
print("OK", len(win), len(v))
