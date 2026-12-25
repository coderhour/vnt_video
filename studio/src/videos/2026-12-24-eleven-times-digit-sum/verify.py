"""Verify every number in 2026-12-24-eleven-times-digit-sum (bank amc_practice_amc8_mock_test_template:c2-533)."""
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

def ds(n): return sum(map(int, str(n)))
def fits(k): return [n for n in range(100, 1000) if n == k * ds(n)]

# --- main ---
sols = fits(11); choices = [0, 1, 2, 3, 9]
assert sols == [198] and choices[1] == len(sols)
assert ds(100) == 1 and 11 * 1 != 100
assert max(ds(n) for n in range(100, 1000)) == 27 and 11 * 9 < 100 <= 11 * 10

# --- Solution 1: the gap = target - digit sum ---
gap = {s: s - ds(11 * s) for s in range(10, 28)}
assert gap[10] == 8 and gap[11] == 7
said("sol1-run", f"{w(110)}. Its digits add to {w(ds(110))}, but we need ten. That's {w(gap[10])} short")
said("sol1-run", f"{w(121)}. Its digits add to {w(ds(121))}, but we need eleven. {w(gap[11])} short")
assert all(gap[s + 1] == gap[s] - 1 and ds(11 * s + 11) == ds(11 * s) + 2 for s in range(10, 18)) and gap[18] == 0
said("sol1-run", f"eleven times {w(18)}, the gap is gone: {w(11 * 18)}")
carry = lambda n: n % 10 == 9 or n // 10 % 10 == 9                               # does adding 11 carry?
assert [11 * s for s in range(10, 27) if carry(11 * s)] == [198, 209]            # only the steps to 209 and to 220
assert 11 * 19 == 209 and (ds(209), gap[19]) == (11, 8) and 11 * 20 == 220 and (ds(220), gap[20]) == (4, 16)
assert all(gap[s + 1] == gap[s] - 1 for s in range(20, 27)) and 11 * 27 == 297 and gap[27] == 9
assert [s for s in gap if gap[s] == 0] == [18]

# --- Solution 2: 89a = b + 10c ---
for n in range(100, 1000):
    a, b, c = map(int, str(n))
    assert (n == 11 * (a + b + c)) == (89 * a == b + 10 * c)
assert 9 + 10 * 9 == 99 < 89 * 2 == 178 == min(89 * a for a in range(2, 10))
assert [(b, c) for b in range(10) for c in range(10) if b + 10 * c == 89] == [(9, 8)]

# --- traps ---
assert 0 == len([s for s in range(10, 18) if gap[s] == 0])                       # A: only misses at first
assert [11 * s for s in range(10, 28) if ds(11 * s) == 18] == [198, 297]         # C: 297 also adds to 18
row = [n for n in range(110, 199) if n % 11 == 0]
assert len(row) == 9 and sum(n != 11 * ds(n) for n in row) == 8                  # E

# --- variant: 13 times ---
v = fits(13)
assert sorted(v) == [117, 156, 195] and len(v) == 3
assert (100 - 13, 13 - 10, 13 - 1) == (87, 3, 12) == (3 * 29, 3 * 1, 3 * 4)
assert 9 + 4 * 9 == 45 < 2 * 29
pairs = [(c, 29 - 4 * c) for c in range(10) if 0 <= 29 - 4 * c <= 9]
assert [c for c, _ in pairs] == [5, 6, 7] and min(29 - 4 * c for c in range(5)) == 13 and all(4 * c > 29 for c in (8, 9))
said("variant-answer", "c is five, six or seven: " + ", ".join(w(100 + 10 * b + c) for c, b in pairs))
reveal("sol1-rest", "Just one", "choice b"); reveal("variant-answer", "Three!", "three numbers")
print("all checks pass: answer 1 (choice B), variant 3")
