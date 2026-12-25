"""Checks for 2026-12-24-double-it-nine-divisors (amc_practice_amc8_number_theory_template:c1-170).
n multiple of 6, d(n) = 6, d(2n) = 9."""
import json
q = None
def walk(o):
    global q
    if isinstance(o, dict):
        if o.get("id") == "c1-170": q = o
        for v in o.values(): walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
walk(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json")))
CH = [12, 18, 24, 36, 72]
assert [f"\\({c}\\)" for c in CH] == q["choices"]
def exps(n):
    e, p = {}, 2
    while n > 1:
        while n % p == 0: e[p] = e.get(p, 0) + 1; n //= p
        p += 1
    return e
N = 60000
cnt = [0] * (N + 1)
for i in range(1, N + 1):
    for j in range(i, N + 1, i): cnt[j] += 1
d = lambda n: cnt[n]
divs = lambda n: [k for k in range(1, n + 1) if n % k == 0]

first = [n for n in range(6, N // 5 + 1, 6) if d(n) == 6]
assert first == [2**2 * 3, 2 * 3**2] == [12, 18]            # only two candidates
sol = [n for n in first if d(2 * n) == 9]
assert sol == [18] and CH.index(18) == 1 == q["correct_index"]
# rule + example 28; the worked "six has four divisors"
def rule(n):
    r = 1
    for a in exps(n).values(): r *= a + 1
    return r
assert all(rule(n) == d(n) for n in range(1, 2000))
assert exps(28) == {2: 2, 7: 1} and d(28) == 6 and divs(6) == [1, 2, 3, 6]
# third prime -> at least eight
assert min(d(n) for n in range(1, 5000) if len(exps(n)) >= 3) == 8
def splits(k, lo=2):       # factorisations of k into factors > 1
    return [[k]] + [[a] + r for a in range(lo, int(k**.5) + 1) if k % a == 0 for r in splits(k // a, a)]
assert [s for s in splits(6) if len(s) >= 2] == [[2, 3]] and [s for s in splits(9) if len(s) >= 2] == [[3, 3]]
assert exps(24) == {2: 3, 3: 1} and d(24) == 8 == 4 * 2 and exps(36) == {2: 2, 3: 2} and d(36) == 9
assert divs(18) == [1, 2, 3, 6, 9, 18] and 36 // 2 == 18
# traps
assert d(12) == 6 and d(24) == 8 and 2 * 12 == 24 and 2 * 18 == 36 and d(72) == 12
# variant: multiple of 10, d(n) = 6, d(5n) = 9
v1 = [n for n in range(10, N // 5 + 1, 10) if d(n) == 6]
assert v1 == [2**2 * 5, 2 * 5**2] and [n for n in v1 if d(5 * n) == 9] == [20]
assert exps(5 * 50) == {2: 1, 5: 3} and d(250) == 8 == 2 * 4 and exps(100) == {2: 2, 5: 2} and d(100) == 9

lines = [l for s in json.load(open(__file__.replace("verify.py", "narration.json")))["scenes"] for l in s["lines"]]
r = lines.index("Eighteen, choice B!")
assert [l for l in lines[:r] if "eighteen" in l.lower()] == [l for l in lines if l.startswith("What is n? Is it")]
r = lines.index("Twenty is our number!")
assert not any("twenty" in l.lower().replace("twenty-", "") for l in lines[:r])
print("OK: 18 (choice B); variant 20")
