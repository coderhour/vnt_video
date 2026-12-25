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

# 1..100: red = multiples of 3, blue = 1, 5, 9, ...; exactly one mark
CH, IDX = [34, 41, 42, 50, 58], 2
red, blue = set(range(3, 101, 3)), set(range(1, 101, 4))
both = sorted(red & blue); win = red ^ blue
choices(CH, win, IDX); said(f"{W(len(win))} spots!")
said(lst([3, 6, 9]) + ", and so on"); said(lst(sorted(blue)[:4]) + ", and so on")
# sizes
a, b, c = len(red), len(blue), len(both)
assert (a, b, c) == (33, 25, 8) and 3 * a == 99 == max(red)
said(f"Three times {W(a)} is {W(3 * a)}, so Ana marks {W(a)} spots")
assert max(blue) == 97 and max(blue) + 4 == 101 and (97 - 1) // 4 == 24 == b - 1
said("Ben's last spot is ninety-seven, since one hundred one is too big. One to ninety-seven is twenty-four steps of four")
# shared
assert both[:2] == [9, 21] and lcm(3, 4) == 12 and all(y - x == 12 for x, y in zip(both, both[1:]))
said(f"red hits {lst([x for x in sorted(red) if 9 < x <= 21])}. Blue hits {lst([x for x in sorted(blue) if 9 < x <= 21])}.")
assert both[-1] == 93 and 93 + 12 == 105 and 93 - 9 == 84 == 7 * 12
said("The last one is ninety-three. The next, one hundred five"); said("eighty-four, or seven steps of twelve. That's eight shared spots")
assert len(red - blue) == 25 and len(blue - red) == 17
said("thirty-three minus eight, twenty-five, are red only"); said("twenty-five minus eight, seventeen, are blue only")
# solution 2 and traps
assert a + b == 58 and 2 * c == 16 and a + b - 2 * c == 42
trap(4, a + b, CH); trap(3, a + b - c, CH); trap(0, a + b - 3 * c, CH)
trap(1, a + 24 - 2 * c, CH)                       # Ben given 24 (steps) instead of 25 spots
# variant: 1..90, multiples of 5 and 1, 7, 13, ...
r, l = set(range(5, 91, 5)), set(range(1, 91, 6)); s = sorted(r & l)
assert len(r) == 18 and max(r) == 90 and len(l) == 15 and max(l) == 85 and 84 == 14 * 6
assert s == [25, 55, 85] and lcm(5, 6) == 30 and s[-1] + 30 > 90 and 25 == 1 + 4 * 6 and not {5, 10, 15, 20} & l
said("go up by thirty: " + lst(s)); said(f"{W(s[-1] + 30 > 90 and len(s))} shared spots"); assert 18 + 15 == 33 and len(r ^ l) == 27; said(f"{W(len(r ^ l))} spots!")
print("OK", len(win), len(r ^ l))
