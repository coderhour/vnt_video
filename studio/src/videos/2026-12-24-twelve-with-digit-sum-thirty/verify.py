"""Brute-force check: smallest multiple of 12 with digit sum 30. Lists in the narration are derived here."""

import json, re
BANKS = "/home/brad/code/vnt/priv/quiz_banks/"
def bank(name, qid):
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == qid and "prompt" in o: yield o
            for v in o.values(): yield from walk(v)
        elif isinstance(o, list):
            for v in o: yield from walk(v)
    return next(walk(json.load(open(BANKS + name + ".json"))))
strip = lambda c: re.sub(r"\\[()]|\^\\circ", "", c)

q = bank("amc_practice_amc8_number_theory_template", "c1-098")
ch = [int(strip(c)) for c in q["choices"]]
S = lambda n: sum(map(int, str(n)))
small = lambda s: next(n for n in range(12, 10**6, 12) if S(n) == s)
assert ch == [3999, 4998, 5898, 5988, 6888] and small(30) == 5988 == ch[q["correct_index"]] and q["correct_index"] == 3
assert all((n % 12 == 0) == (S(n) % 3 == 0 and n % 100 % 4 == 0) for n in range(1, 20000))
assert max(S(n) for n in range(1000)) == 27
def ends(lead, s=30): return [(n // 100 % 10, n % 100) for n in range(lead*1000, lead*1000 + 1000) if S(n) == s]
assert not ends(1) and not ends(2) and ends(3) == [(9, 99)]
assert sorted({e for _, e in ends(4)}) == [89, 98, 99] and all(sorted(str(n))[1:] == ["8", "9", "9"] for n in range(4000, 5000) if S(n) == 30)
five = {}
for h, e in ends(5): five.setdefault(h, []).append(e)
assert five[7] == [99] and five[8] == [89, 98] and five[9] == [79, 88, 97] and min(five) == 7
assert [e for h in five for e in five[h] if e % 4 == 0] == [88] and 88 == 4*22
# Solution 2: best endings
best = {}
for e in range(0, 100, 4): best[e % 10] = max(best.get(e % 10, (0, 0)), (S(e), e))
assert best[8] == (16, 88) and best[6] == (15, 96) and max(best[k][0] for k in (0, 2, 4)) <= 9 + 4 == 13
assert all((e // 10) % 2 == (0 if e % 10 == 8 else 1) for e in range(0, 100, 4) if e % 10 in (8, 6))
assert 30 - 16 == 14 and 14 - 9 == 5 and [n for n in range(5000, 6000) if S(n) == 30 and n % 12 == 0] == [5988]
# traps
assert ch[0] == min(n for n in range(10**4) if S(n) == 30) and ch[0] % 2 == 1
assert ch[1] % 100 == ch[2] % 100 == 98 == 4*24 + 2 and all(S(c) == 30 for c in ch)
assert ch[4] % 12 == 0 and 6 + 8 == 5 + 9 == 14 and ch[4] > 5988
# variant: digit sum 27
assert small(27) == 2988 and [n for n in range(1000) if S(n) == 27] == [999]
assert 27 - 16 == 11 and 11 - 9 == 2 and [n for n in range(2000, 3000) if S(n) == 27 and n % 12 == 0] == [2988]
print("OK", small(30), small(27))
