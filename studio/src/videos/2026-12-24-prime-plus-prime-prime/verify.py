"""amc_practice_amc8_number_theory_template:c1-950: primes a<b<c, a+b=c, c<80."""
import json
r = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json"))
q = next(q for q in (r.get("questions") or [x for d in r["rounds"] for x in d["questions"]]) if q["id"] == "c1-950")
C = [int(c.strip("\\()")) for c in q["choices"]]
assert C == [6, 7, 8, 9, 10]
prime = lambda n: n > 1 and all(n % d for d in range(2, int(n ** .5) + 1))
def groups(ok):
    return [(a, b, a + b) for a in range(2, 200) if prime(a) for b in range(a + 1, 200) if prime(b) and prime(a + b) and ok(a + b)]
G = groups(lambda c: c < 80); ans = len(G)
assert C.index(ans) == q["correct_index"] == 2
assert all(a == 2 for a, _, _ in G) and not prime(3 + 7)
# spoken lists
assert [p for p in range(80) if prime(p)] == [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79]
T = [(b, c) for _, b, c in G]
assert T == [(3, 5), (5, 7), (11, 13), (17, 19), (29, 31), (41, 43), (59, 61), (71, 73)]
# solution 2: middles
M = [m for m in range(6, 200, 6) if m + 1 < 80]
assert M[-1] == 78 and len(M) == 13
work = [m for m in M if prime(m - 1) and prime(m + 1)]; fail = [m for m in M if m not in work]
assert fail == [24, 36, 48, 54, 66, 78] and len(work) == 7
assert [(m - 1, m + 1) for m in work] == T[1:]
assert [n for m in fail for n in (m - 1, m + 1) if not prime(n)] == [25, 35, 49, 55, 65, 77]
assert all((b + 1) % 6 == 0 for b in range(5, 5000) if prime(b) and prime(b + 2))
# example rows of three in a row on screen (sol2)
assert all(sum(n % 3 == 0 for n in row) == 1 for row in ([7, 8, 9], [11, 12, 13]))
# traps
assert ans - 1 == C[1] and [c for _, _, c in G][-2:] == [61, 73] and ans - 2 == C[0]
assert 77 == 7 * 11 and prime(79) and 57 == 3 * 19 and prime(59) and ans + 1 == C[3] and ans + 2 == C[4]
# variant
V = groups(lambda c: 80 < c < 120)
assert V == [(2, 101, 103), (2, 107, 109)]
# every multiple of 6 whose upper neighbour lies between 80 and 120
assert [m for m in range(6, 200, 6) if 80 < m + 1 < 120] == [84, 90, 96, 102, 108, 114]
assert 85 % 5 == 0 and 91 == 7 * 13 and 95 % 5 == 0 and 115 % 5 == 0
assert 120 + 1 > 120 and 78 + 1 < 80  # middles 78 and 120 fall outside the variant's range
print("answer 8 (index 2), variant 2")
