import json
def bank(ref):
    b, i = ref.split(":")
    d = json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{b}.json"))
    return next(q for q in (d.get("questions") or [x for r in d["rounds"] for x in r["questions"]]) if q["id"] == i)

q = bank("amc_practice_amc8_number_theory_template:c1-085")
C = [int(c.strip("\\()")) for c in q["choices"]]; assert C == [1, 4, 5, 7, 10]
N = int("12" * 15); assert len(str(N)) == 30
ans = N % 11; assert ans == 4 == C[q["correct_index"]] and q["correct_index"] == 1
# solution 1
assert 12 - 11 == 1 and 100 == 99 + 1 and 99 == 9 * 11 and 1212 == 11 * 110 + 2
assert all(12 * 100 ** k % 11 == 1 for k in range(15)) and all(int("12" * k) % 11 == k % 11 for k in range(1, 16)) and 15 - 11 == 4
# solution 2
def alt(s): return sum(int(d) * (-1) ** i for i, d in enumerate(s))
assert 1000 % 11 == 10 and 2 - 1 == 1 and alt(str(N)[::-1]) == 15
# traps
assert 12 % 11 == 1                                             # A one block
assert 1 - 2 == -1 and alt(str(N)) == -15 and -15 + 22 == 7      # D signs from the left
assert alt("12") + 11 == 10                                      # E the same slip, one block
assert int("12" * 16) % 11 == 16 - 11 == 5 and 30 // 2 == 15     # C sixteen blocks
# variant
V = int("47" * 14); assert len(str(V)) == 28 and V % 11 == 9 and 47 == 4 * 11 + 3 and 7 - 4 == 3 and 14 * 3 == 42 and 42 - 33 == 9 and 3 * 11 == 33
print("answer 4 (B), variant 9")
