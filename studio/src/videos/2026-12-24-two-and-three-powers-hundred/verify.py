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

# n in 1..100 with 5 | 2^n + 3^n
CH, IDX = [20, 25, 50, 51, 75], 2
f = lambda n: 2 ** n + 3 ** n
R = range(1, 101); win = [n for n in R if f(n) % 5 == 0]
choices(CH, win, IDX); assert win == [n for n in R if n % 2]; said(f"{W(len(win))} values!")
assert all((k % 5 == 0) == (k % 10 in (0, 5)) for k in range(1000)) and f(1) == 5
# solution 1
p2, p3 = [2 ** n for n in range(1, 6)], [3 ** n for n in range(1, 6)]
said("Powers of two: " + lst(p2)); said("Powers of three: " + lst(p3))
d2, d3 = [x % 10 for x in p2], [x % 10 for x in p3]
said("The last digits go " + lst(d2[:4]) + ", then two again"); said("They end in " + lst(d3[:4]) + ", then three again")
assert d2[4] == 2 and d3[4] == 3 and all(2 ** (n + 4) % 10 == 2 ** n % 10 and 3 ** (n + 4) % 10 == 3 ** n % 10 for n in range(1, 200))
for i, o in enumerate(("First", "Second", "Third", "Fourth")):
    x, y = d2[i], d3[i]; said(f"{o} step: {W(x)} plus {W(y)} is {W(x + y)}."); assert ((x + y) % 5 == 0) == (i % 2 == 0)
# solution 2
assert all(f(n + 2) == 4 * f(n) + 5 * 3 ** n and (f(n + 2) % 5 == 0) == (f(n) % 5 == 0) for n in range(1, 200))
assert 9 == 4 + 5 and 2 ** 2 + 3 ** 2 == 4 + 9 == 13
# traps
one = [n for n in R if n % 4 == 1]; three = [n for n in R if n % 4 == 3]
trap(1, len(one), CH); assert one[:3] == [1, 5, 9] and three[:3] == [3, 7, 11] and len(three) == 25
trap(3, len(range(1, 102, 2)), CH); trap(0, len([n for n in R if n % 5 == 0]), CH); trap(4, 3 * 100 // 4, CH)
assert f(3) % 5 == 0 and f(10) % 5 != 0
# variant: 2^n + 4^n, 1..70
g = lambda n: 2 ** n + 4 ** n
v = [n for n in range(1, 71) if g(n) % 5 == 0]
said("Powers of four end in " + lst([4 ** n % 10 for n in range(1, 5)])); said("The totals end in " + lst([g(n) % 10 for n in range(1, 5)]))
assert v == list(range(2, 71, 4)) and 17 * 4 == 68 and len([n for n in v if n <= 68]) == 17 and 69 not in v and 70 in v
assert len(v) == 18; said(f"{W(len(v))} values!")
print("OK", len(win), len(v))
