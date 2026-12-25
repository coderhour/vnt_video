"""Verify every number in 2026-12-24-bigger-than-its-reverse (bank amc_practice_amc8_number_theory_template:c1-727)."""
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

from itertools import product
def rev(n): return int(str(n)[::-1])
def nums(ds): return [100 * a + 10 * b + c for a, b, c in product(ds, repeat=3)]
def split(ns): return [[n for n in ns if f(n)] for f in (lambda n: n > rev(n), lambda n: n < rev(n), lambda n: n == rev(n))]

# --- main ---
N = nums(range(1, 10)); assert N == [n for n in range(100, 1000) if "0" not in str(n)]
win, lose, tie = split(N); choices = [288, 324, 360, 405, 729]
assert len(win) == 324 == choices[1]
for n, r in [(752, 257)]:
    assert rev(n) == r; said("asked", f"{w(n)} flips to {w(r)}")
assert 752 in win and 525 in tie
assert not any("smaller" in l or "831" in l for i, l in LINES if i == "asked")  # a loser before the pause rules out E

# --- Solution 1 ---
for n in N:
    a, c = n // 100, n % 10
    assert (n > rev(n)) == (a > c) and (n == rev(n)) == (a == c)
per = [sum(c < a for c in range(1, 10)) for a in range(1, 10)]
assert per == list(range(9)) and sum(per) == 36 and 36 * 9 == 324

# --- Solution 2 ---
assert len(N) == 9 ** 3 == 729 and len(tie) == 9 * 9 == 81 and 729 - 81 == 648 == 2 * 324
assert sorted(map(rev, win)) == sorted(lose)

# --- traps ---
assert 36 * 8 == 288 and 772 in win                                              # A
assert 36 * 10 == 360 == sum(n > rev(n) and n % 10 != 0 for n in range(100, 1000)) # C: zero allowed in the middle only
assert sum(c <= a for a in range(1, 10) for c in range(1, 10)) == 45 and 45 * 9 == 405 == len(win) + len(tie)  # D
assert lose and tie                                                              # E

# --- variant: odd digits ---
O = nums([1, 3, 5, 7, 9]); vw, vl, vt = split(O)
assert len(vw) == 50 and len(O) == 125 == 5 * 5 * 5 and len(vt) == 25 and 125 - 25 == 100
per = {a: sum(c < a for c in (1, 3, 5, 7, 9)) for a in (1, 3, 5, 7, 9)}
said("variant-answer", f"Three beats {w(per[3])} digit, five beats {w(per[5])}, seven beats {w(per[7])}, and nine beats {w(per[9])}")
assert sum(per.values()) == 10 and 10 * 5 == 50
reveal("sol1-count", "Three hundred twenty-four", w(324)); reveal("variant-answer", "Fifty", "fifty")
print("all checks pass: answer 324 (choice B), variant 50")
