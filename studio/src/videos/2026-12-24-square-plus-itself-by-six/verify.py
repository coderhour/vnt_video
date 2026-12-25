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

# n in 1..100 with 6 | n^2 + n
CH, IDX = [33, 50, 66, 67, 100], 2
f = lambda n: n * n + n
R = range(1, 101); win = [n for n in R if f(n) % 6 == 0]
choices(CH, win, IDX); said(f"{W(len(win))} numbers!")
assert f(5) == 25 + 5 == 5 * 6 == 30 and f(4) == 16 + 4 == 20 and 20 % 6
# solution 1
assert all(f(n) == n * (n + 1) and f(n) % 2 == 0 for n in R)
assert all((k % 6 == 0) == (k % 2 == 0 and k % 3 == 0) for k in range(1000))
g0, g2, g1 = [n for n in R if n % 3 == 0], [n for n in R if (n + 1) % 3 == 0], [n for n in R if n % 3 == 1]
assert sorted(g0 + g2) == win and len(g0) == len(g2) == 33 and g0[-1] == 99 and [n + 1 for n in g2] == g0
said(f"{lst(g2[:3])}, up to {W(g2[-1])}"); said("Three times thirty-three is ninety-nine")
# solution 2
assert [n for n in R if n not in win] == g1 and len(g1) == 34 and g1[-1] == 100 and 100 - 1 == 33 * 3
said(lst(g1[:3]) + ", and so on, up to one hundred"); said("One hundred minus thirty-four is sixty-six")
# traps
trap(0, len(g0), CH); trap(3, len(g0) + len(g1), CH); trap(4, len([n for n in R if f(n) % 2 == 0]), CH)
trap(1, len([n for n in R if n % 2 == 0]), CH); said(f"{lst(g1[:3])}, instead of {lst(g2[:3])}")
assert 4 in g1 and 5 in win
# variant: 10 | n^2 + n, 1..80
v = [n for n in range(1, 81) if f(n) % 10 == 0]
assert sorted({n % 10 for n in v}) == [0, 4, 5, 9] and v == [n for n in range(1, 81) if n % 10 in (0, 4, 5, 9)]
assert 80 == 8 * 10 and len(v) == 8 * 4 == 32; said(f"{W(len(v))} numbers!")
print("OK", len(win), len(v))
