"""Brute-force check: units digit of 7^(7^7). Every number the narration states is derived here."""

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

from math import log10
q = bank("amc_practice_amc8_mixed_template", "c1-335")
ch = [int(strip(c)) for c in q["choices"]]
ans = pow(7, 7**7, 10)
assert ch == [1, 3, 5, 7, 9] and ch[q["correct_index"]] == ans == 3 and q["correct_index"] == 1
# slow check: multiply the last digit 7^7 times
d = 1
for _ in range(7**7): d = d*7 % 10
assert d == ans
assert int(7**7 * log10(7)) + 1 > 600_000                       # "more than six hundred thousand digits"
lap = [pow(7, k, 10) for k in range(1, 9)]
assert lap == [7, 9, 3, 1]*2 and (7*7, 9*7, 3*7, 1*7) == (49, 63, 21, 7)
left = [pow(7, k, 4) for k in range(1, 9)]
assert left == [3, 1]*4 and 7 == 4 + 3 and 3*7 == 21 == 5*4 + 1 and 1*7 == 4 + 3
assert 7**7 % 4 == 3 and lap[3 - 1] == 3
# Solution 2
assert 7**3 == 343 and 343*343 == 117649 and 117649*7 == 823543 == 7**7
assert 100 % 4 == 0 and 7**7 % 100 == 43 == 40 + 3 and 40 % 4 == 0
# traps: leftover -> digit
by_left = {k % 4: lap[k - 1] for k in range(1, 5)}
assert by_left == {1: 7, 2: 9, 3: 3, 0: 1}
assert (7**7)**7 == 7**49 and 49 % 4 == 1 and pow(7, 49, 10) == 7 == ch[3]
assert 7**7 % 2 == 1 and all(n % 4 not in (0, 2) for n in range(1, 100, 2))
assert 5 not in lap
# variant: 2^(3^5)
lap2 = [pow(2, k, 10) for k in range(1, 9)]
assert lap2 == [2, 4, 8, 6]*2 and 3**5 == 243 and 243 % 4 == 43 % 4 == 3
assert pow(2, 243, 10) == 2**243 % 10 == 8 == lap2[3 - 1]
print("OK", ans, 2**243 % 10)
