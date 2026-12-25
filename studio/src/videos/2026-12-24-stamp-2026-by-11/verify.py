import json
def bank(ref):
    b, i = ref.split(":")
    d = json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{b}.json"))
    return next(q for q in (d.get("questions") or [x for r in d["rounds"] for x in r["questions"]]) if q["id"] == i)

q = bank("amc_practice_amc8_number_theory_template:c1-089")
C = [int(c.strip("\\()")) for c in q["choices"]]; assert C == [2, 4, 6, 11, 22]
rep = lambda b, n: int(str(b) * n)
ans = next(n for n in range(1, 100) if rep(2026, n) % 11 == 0)
assert ans == 11 == C[q["correct_index"]] and q["correct_index"] == 3 and len(str(rep(2026, 11))) == 44
assert rep(2026, 2) == 20262026
# solution 1
assert 11 * 184 == 2024 and 2026 - 2024 == 2 and 10000 == 9999 + 1 and 9999 == 11 * 909
assert all(2026 * 10 ** (4 * k) % 11 == 2 for k in range(30)) and all(rep(2026, n) % 11 == 2 * n % 11 for n in range(1, 40))
assert next(t for t in range(2, 99, 2) if t % 11 == 0) == 22 == 2 * 11
# solution 2
assert 100 == 9 * 11 + 1 and 1000 % 11 == 10 and 6 - 2 + 0 - 2 == 2
def alt(n): return sum(int(d) * (-1) ** i for i, d in enumerate(reversed(str(n))))
assert all(alt(rep(2026, n)) == 2 * n for n in range(1, 30))
# traps: leftover totals per choice, and what they leave
assert {n: 2 * n for n in C} == {2: 4, 4: 8, 6: 12, 11: 22, 22: 44}
assert {n: rep(2026, n) % 11 for n in C} == {2: 4, 4: 8, 6: 1, 11: 0, 22: 0} and len("2026") == 4
# variant
assert next(n for n in range(1, 50) if rep(312, n) % 9 == 0) == 3 and 3 + 1 + 2 == 6
assert next(t for t in range(6, 99, 6) if t % 9 == 0) == 18 and rep(312, 9) % 9 == 0 and 9 * 6 == 54
print("answer 11 (D), variant 3")
