"""Verify every number in 2026-12-24-plus-reverse-1231 (bank amc_practice_amc8_number_theory_template:c1-725)."""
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

def rev(n): return int(str(n)[::-1])
def fits(t): return [n for n in range(100, 1000) if n + rev(n) == t]
D = range(10)

# --- main ---
sols = fits(1231); choices = [6, 7, 8, 9, 16]
assert len(sols) == 8 == choices[2] and all(n % 10 for n in sols)      # no number ending in 0 sneaks in
assert 123 + rev(123) == 444
assert {n // 10 % 10 for n in sols} == {6} and {n // 100 + n % 10 for n in sols} == {11}
assert [n // 100 for n in sols] == list(range(2, 10))

# --- Solution 1 ---
assert [t for t in range(1, 19) if t % 10 == 1] == [1, 11]
assert max(n + rev(n) for n in range(100, 1000) if n // 100 + n % 10 == 1) == 281 < 300
mids = [b for b in D if (2 * b + 1) % 10 == 3]
assert mids == [1, 6]; said("sol1-middle", f"the middle digit {w(mids[0])} or {w(mids[1])}")
one = {n + rev(n) for n in range(100, 1000) if n // 100 + n % 10 == 11 and n // 10 % 10 == 1}
assert one == {1131}; said("sol1-middle", w(1131)); assert 1231 - 1131 == 100
assert 2 * 6 + 1 == 13
assert 11 + 1 == 12 and 1231 // 100 == 12                                 # the carry into the hundreds
pairs = [(a, 11 - a) for a in range(1, 6) if 11 - a <= 9]
said("sol1-count", ", ".join(f"{w(a)} and {w(c)}" for a, c in pairs[:-1]) + f", and {w(pairs[-1][0])} and {w(pairs[-1][1])}")
assert len(pairs) * 2 == 8 and 269 in sols and 962 in sols and rev(269) == 962

# --- Solution 2 ---
assert all(n + rev(n) == 101 * (n // 100 + n % 10) + 20 * (n // 10 % 10) for n in range(100, 1000))
assert 101 * 11 == 1111 and 1231 - 1111 == 120 == 20 * 6

# --- traps ---
assert len([n for n in range(100, 1000) if n // 100 + n % 10 == 11 and n // 10 % 10 in mids]) == 16   # E
assert len(range(1, 10)) == 9 and 11 - 1 == 10                                                         # D
assert 9 - 2 == 7                                                                                      # B
assert len([n for n in sols if "9" not in str(n)]) == 6 and 269 + 962 == 1231                          # A

# --- variant 1453 ---
v = fits(1453)
assert all(n % 10 for n in v)                                             # no number ending in 0 here either
assert len(v) == 6 and [n // 100 for n in v] == list(range(4, 10)) and {n // 10 % 10 for n in v} == {7}
assert max(n + rev(n) for n in range(100, 1000) if n // 100 + n % 10 == 3) < 500
assert 101 * 13 == 1313 and 1453 - 1313 == 140 == 20 * 7 and 13 - 9 == 4
reveal("sol1-count", "Eight numbers", "eight numbers"); reveal("variant-answer", "Six numbers", "six")
print("all checks pass: answer 8 (choice C), variant 6")
