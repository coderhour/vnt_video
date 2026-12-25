"""Verify every number in 2026-12-24-ten-to-99-end-zeros (bank amc_practice_amc8_number_theory_template:c1-630)."""
import json, os
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000: return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")
def ws(ns, last="and"):
    ns = [w(n) for n in ns]
    return ns[0] if len(ns) == 1 else ", ".join(ns[:-1]) + f" {last} " + ns[-1]
HERE = os.path.dirname(os.path.abspath(__file__))
LINES = [(s["id"], l) for s in json.load(open(HERE + "/narration.json"))["scenes"] for l in s["lines"]]
def said(scene, text):
    """The derived text must really be spoken in that scene."""
    assert any(i == scene and text.lower() in l.lower() for i, l in LINES), (scene, text)
def reveal(scene, text, banned):
    """`banned` words are not spoken before the line that starts with `text`."""
    k = next(j for j, (i, l) in enumerate(LINES) if i == scene and l.startswith(text))
    start = next(j for j, (i, l) in enumerate(LINES) if i == ("asked" if scene.startswith("sol") else "variant"))
    for i, l in LINES[start:k]: assert banned not in l.lower(), (i, l)

from math import prod
def zeros(lo, hi):
    s = str(prod(range(lo, hi + 1))); return len(s) - len(s.rstrip("0"))
def v(n, p):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k

# --- main ---
R = range(10, 100); choices = [18, 20, 21, 22, 24]
assert zeros(10, 99) == 21 == choices[2]
assert len(R) == 90 and sum(n % 2 == 0 for n in R) == 45 and sum(v(n, 2) for n in R) >= 45 > 21
assert 12 * 15 == 180

# --- Solution 1 ---
m = [n for n in R if n % 5 == 0]
assert len(m) == 18 and (m[0], m[-1]) == (5 * 2, 5 * 19)
said("sol1-fives", f"are {w(m[0])}, {w(m[1])}, {w(m[2])}, and so on up to {w(m[-1])}")
extra = [n for n in R if v(n, 5) >= 2]
assert extra == [25, 50, 75] and all(v(n, 5) == 2 for n in extra) and min(n for n in range(1, 999) if v(n, 5) == 3) == 125
assert 18 + 3 == 21 == sum(v(n, 5) for n in R)

# --- Solution 2 ---
assert sum(n % 5 == 0 for n in range(1, 100)) == 19 and sum(v(n, 5) for n in range(1, 100)) == 22 == zeros(1, 99)
said("sol2", ws(extra))
assert [n for n in range(1, 10) if v(n, 5)] == [5] and 22 - 1 == 21

# --- traps ---
assert len(m) == 18                                       # A
assert 21 - 1 == 20                                       # B: one extra five missed
assert zeros(1, 99) == 22                                 # D: started from 1
assert zeros(1, 100) == 24 and v(100, 5) == 2             # E: 1 to 100

# --- variant: 101 to 130 ---
W = range(101, 131)
assert zeros(101, 130) == 8 and len(W) == 30 and sum(n % 2 == 0 for n in W) == 15
f = [n for n in W if n % 5 == 0]
assert len(f) == 6 and (f[0], f[-1]) == (105, 130) and [n for n in f if v(n, 5) > 1] == [125] and v(125, 5) == 3 and 6 + 2 == 8
reveal("sol1-fives", "Twenty-one", "twenty-one"); reveal("variant-answer", "Eight", "eight")
print("all checks pass: answer 21 (choice C), variant 8")
