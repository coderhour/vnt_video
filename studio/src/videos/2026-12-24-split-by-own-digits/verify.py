"""Verify every number in 2026-12-24-split-by-own-digits (bank amc_practice_amc8_mixed_template:c1-434)."""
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
def ok(n): return n % ds(n) == 0
T = range(10, 100)

# --- main ---
sols = [n for n in T if ok(n)]; choices = [18, 21, 23, 25, 30]
assert len(sols) == 23 == choices[2] and len(T) == 90
assert ds(12) == 3 and 12 // 3 == 4 and ds(13) == 4 and 13 % 4 == 1

# --- Solution 1: groups by digit sum ---
grp = {s: [n for n in T if ds(n) == s] for s in range(1, 19)}
hit = {s: [n for n in g if n % s == 0] for s, g in grp.items()}
assert grp[1] == hit[1] == [10] and grp[2] == [11, 20] and hit[2] == [20]
said("sol1-small", "Digit sum three is " + ws(grp[3])); assert hit[3] == grp[3]
assert hit[4] == [40] and hit[5] == [50]
said("sol1-mid", "digit sum six, three numbers work: " + ws(hit[6])); assert len(hit[6]) == 3; assert all(n % 2 for n in grp[6] if n not in hit[6]) and 15 in grp[6]
assert hit[7] == [70] and hit[8] == [80]
assert hit[9] == grp[9] and len(grp[9]) == 9 and grp[9][-1] == 90
said("sol1-mid", ", ".join(w(n) for n in grp[9][:3]) + ", and so on up to " + w(grp[9][-1]))
assert max(ds(n) for n in T if n % 10 == 0) == 9 and hit[10] == []
said("sol1-big", ws(hit[12]))
assert all(hit[s] == [] for s in [11] + list(range(13, 19)))
assert all(n // 10 == n % 10 and ds(n) % 2 == 0 for n in T if n % 11 == 0) and 33 % 11 == 0
assert max(len(grp[s]) for s in range(13, 19)) == 6
sizes = [len(hit[s]) for s in range(1, 19) if hit[s]]
said("sol1-big", "add up the groups: " + ws(sizes)); assert sum(sizes) == 23

# --- Solution 2: n = 9 x tens digit + digit sum ---
assert 48 == 4 * 9 + 4 + 8 == 36 + ds(48) and 36 % 12 == 0
for n in T: assert n == 9 * (n // 10) + ds(n) and ok(n) == (9 * (n // 10) % ds(n) == 0)
row = {a: [n for n in sols if n // 10 == a] for a in range(1, 10)}
span = lambda a: (min(ds(n) for n in T if n // 10 == a), max(ds(n) for n in T if n // 10 == a))
assert span(1) == (1, 10) and span(4) == (4, 13)
said("sol2", ws([ds(n) for n in row[1]]) + " divide it"); said("sol2", "That's " + ws(row[1]))
said("sol2", ws([ds(n) for n in row[4]]) + " divide it"); assert 9 * 4 == 36
said("sol2", "you get " + ws([len(row[a]) for a in range(1, 10)]))

# --- traps ---
assert 11 % 2 == 1 and 22 % 4 == 2 and 23 + 2 == 25                                  # D
upto9 = [n for n in sols if ds(n) <= 9]
assert len(upto9) == 21 and sorted(set(sols) - set(upto9)) == [48, 84]               # B
tens = [n for n in T if n % 10 == 0]
assert len(tens) + len(grp[9]) == 18 and set(tens) & set(grp[9]) == {90} and 12 not in tens + grp[9]  # A
assert sum(n % 3 == 0 for n in T) == 30 and not ok(15)                               # E

# --- variant: 100 to 120 ---
v = [n for n in range(100, 121) if ok(n)]
by = {s: [n for n in v if ds(n) == s] for s in range(1, 12) if any(ds(n) == s for n in v)}
assert by == {1: [100], 2: [110], 3: [102, 111, 120], 4: [112], 6: [114], 9: [108, 117]} and len(v) == 9
said("variant-answer", f"Digit sum four: {w(by[4][0])} works. Digit sum six: {w(by[6][0])} works")
said("variant-answer", "Digit sum three: " + ws(by[3])); said("variant-answer", "Digit sum nine: " + ws(by[9]))
reveal("sol1-big", "Twenty-three", "twenty-three"); reveal("variant-answer", "Nine", "nine numbers")
print("all checks pass: answer 23 (choice C), variant 9")
