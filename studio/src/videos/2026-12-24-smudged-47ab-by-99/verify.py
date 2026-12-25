import json
def bank(ref):
    b, i = ref.split(":")
    d = json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{b}.json"))
    return next(q for q in (d.get("questions") or [x for r in d["rounds"] for x in r["questions"]]) if q["id"] == i)

q = bank("amc_practice_amc8_mixed_template:c1-286")
C = [int(c.strip("\\()")) for c in q["choices"]]; assert C == [5, 7, 9, 11, 13]
ds = lambda n: sum(map(int, str(n)))
hits = [n for n in range(4700, 4800) if n % 99 == 0]
assert hits == [4752]; A, B = divmod(hits[0] % 100, 10); assert (A, B) == (5, 2); ans = A + B; assert C.index(ans) == q["correct_index"] == 1
# solution 1: blocks
assert 100 == 99 + 1 and all((4700 + ab) == 47 * 99 + (47 + ab) for ab in range(100))
assert 47 + 99 == 146 and 2 * 99 == 198 > 146 and [t for t in range(47, 147) if t % 99 == 0] == [99] and 99 - 47 == 52
# solution 2
assert 48 * 99 == 4800 - 48 == 4752 and 4752 - 99 == 4653 and 4752 + 99 == 4851
# traps: digit total = 11 + (A+B) for every choice; only the answer gives a multiple of 9
assert {c: 4 + 7 + c for c in C} == {5: 16, 7: 18, 9: 20, 11: 22, 13: 24}
assert [c for c in C if (11 + c) % 9 == 0] == [7]
for c in C:
    if c != ans: assert not [n for n in range(4700, 4800) if ds(n) == 11 + c and n % 9 == 0]
assert (4653 // 100, 4851 // 100) == (46, 48)
assert C.index(9) == 2 and [c for c in C if c % 9 == 0] == [9]   # C: only A + B tested for nine
assert C.index(11) == 3 and 4774 == 11 * 434 and 7 + 4 == 11 and ds(4774) == 22 and 4774 % 9
# variant AB15
v = [n for n in range(1000, 10000) if n % 100 == 15 and n % 99 == 0]
assert v == [8415] and 99 - 15 == 84 and 8 + 4 == 12
assert (10 + 15, 99 + 15) == (25, 114) and [t for t in range(25, 115) if t % 99 == 0] == [99]
# recap rule: blocks from the right
for n in range(1, 30000):
    s, m = 0, n
    while m: s += m % 100; m //= 100
    assert (n % 99 == 0) == (s % 99 == 0)
print("answer 7 (B), variant 12")
