import json
def bank(ref):
    b, i = ref.split(":")
    d = json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{b}.json"))
    return next(q for q in (d.get("questions") or [x for r in d["rounds"] for x in r["questions"]]) if q["id"] == i)

q = bank("amc_practice_amc8_mixed_template:c1-344")
C = [int(c.strip("\\()")) for c in q["choices"]]; assert C == [1, 9, 89, 91, 99]
ans = 99 ** 99 % 100; assert ans == 99 == C[q["correct_index"]] and q["correct_index"] == 4
# solution 1
assert 99 * 99 == 9801 == 98 * 100 + 1
r, seq = 1, []
for k in range(1, 100):
    r = r * 99 % 100; seq.append(r); assert r == 99 ** k % 100 == (99 if k % 2 else 1)
assert seq[:4] == [99, 1, 99, 1]
assert all((100 * h + s) * 99 % 100 == s * 99 % 100 for h in range(50) for s in range(100))
# solution 2
assert 99 * 99 == 99 * 100 - 99 and divmod(99, 2) == (49, 1) and 49 * 2 == 98 and (99 * 99) ** 49 % 100 == 1
# traps
assert 99 ** 98 % 100 == 1 and 99 ** 100 % 100 == 1          # A: exponent treated as even
assert 99 ** 99 % 10 == 9                                      # B: last digit only
assert 9 ** 99 % 100 == 89                                     # C: base 9
assert 91 % 10 == 1 and all(99 ** k % 10 == 9 for k in range(1, 100, 2))  # D
# variant
assert 29 ** 50 % 30 == 1 and 29 * 29 == 841 == 28 * 30 + 1 and 28 * 30 == 840 and 50 == 25 * 2
print("answer 99 (E), variant 1")
