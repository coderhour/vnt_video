"""amc_practice_amc8_counting_template:c1-692: 6-letter A/B words, no letter three times in a row."""
import json
from itertools import product, groupby
q = next(q for r in [json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json"))]
         for q in (r.get("questions") or [x for d in r["rounds"] for x in d["questions"]]) if q["id"] == "c1-692")
C = [int(c.strip("\\()")) for c in q["choices"]]
assert C == [13, 24, 26, 32, 64]
runs = lambda w: tuple(len(list(g)) for _, g in groupby(w))
good = lambda n, m=2: ["".join(w) for w in product("AB", repeat=n) if max(runs(w)) <= m]
W = good(6); ans = len(W)
assert C.index(ans) == q["correct_index"] == 2
assert "AABABB" in W and "ABBBAA" not in W and runs("ABBBAA") == (1, 3, 2)
# solution 1: table, and the "ends in a single / double" step is a true one-to-one match
f = {n: len(good(n)) for n in range(1, 7)}
assert f == {1: 2, 2: 4, 3: 6, 4: 10, 5: 16, 6: 26} and 2 ** 3 - 2 == 6
o = {"A": "B", "B": "A"}
for n in range(3, 7):
    s = [w + o[w[-1]] for w in good(n - 1)]; d = [w + 2 * o[w[-1]] for w in good(n - 2)]
    assert sorted(s + d) == sorted(good(n))
# solution 2: block patterns by number of doubles
P = {runs(w) for w in W}
by = {k: sum(p.count(2) == k for p in P) for k in range(4)}
assert by == {0: 1, 1: 5, 2: 6, 3: 1} and 4 * 3 // 2 == 6 and len(P) == 13 and 2 * len(P) == ans
assert {len(p) for p in P if p.count(2) == 1} == {5} and {len(p) for p in P if p.count(2) == 2} == {4}
assert all(sum(runs(w) == p for w in W) == 2 for p in P)
# traps as spoken
assert len(P) == C[0] and 2 ** 6 == C[4] and C[4] // 2 == C[3]
assert len([w for w in W if runs(w) != (2, 2, 2)]) == C[1]
assert {w for w in W if runs(w) == (2, 2, 2)} == {"AABBAA", "BBAABB"}
# variant: no four in a row
g = {n: len(good(n, 3)) for n in range(1, 7)}
assert g == {1: 2, 2: 4, 3: 8, 4: 14, 5: 26, 6: 48}
assert 8 + 4 + 2 == 14 and 14 + 8 + 4 == 26 and 26 + 14 + 8 == 48
assert max(by) == 3 and 3 * 2 == 6  # three doubles already fill the word, so the sort by doubles stops there
print("answer 26 (index 2), variant 48")
