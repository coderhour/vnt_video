import json
def bank(ref):
    b, i = ref.split(":")
    d = json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{b}.json"))
    return next(q for q in (d.get("questions") or [x for r in d["rounds"] for x in r["questions"]]) if q["id"] == i)

q = bank("amc_practice_amc8_mixed_template:c1-299")
C = [int(c.strip("\\()")) for c in q["choices"]]; assert C == [98568, 98640, 98712, 98730, 98760]
ds = lambda n: sum(map(int, str(n))); dist = lambda n: len(set(str(n))) == 5
A = [n for n in range(10000, 100000) if n % 72 == 0 and dist(n)]
assert max(A) == 98712 == C[q["correct_index"]] and q["correct_index"] == 2 and len(A) > 1
assert all((n % 72 == 0) == (n % 8 == 0 and n % 9 == 0) for n in range(100000)) and 1000 % 8 == 0
# solution 1
assert 9 + 8 + 7 == 24 and 6 + 5 == 11 and [t for t in range(24, 36) if t % 9 == 0] == [27]
ends = sorted((f"{x}{y}" for x in range(7) for y in range(7) if x != y and 24 + x + y == 27), reverse=True)
assert ends == ["30", "21", "12", "03"]
assert 730 == 8 * 91 + 2 and 721 % 2 and 712 == 8 * 89
assert max(n for n in range(10000, 98700) if dist(n)) < 98700 and not [n for n in range(98800, 100000) if dist(n)]
# solution 2
top = max(n for n in range(10000, 100000) if dist(n)); assert top == 98765
assert divmod(top, 72) == (1371, 53) and top - 53 == 98712 and dist(98712)
# traps
assert 98760 % 8 == 0 and ds(98760) == 30 and 30 % 9
assert ds(98730) == 27 and 730 % 8
assert max(n for n in range(10000, 100000) if dist(n) and n % 8 == 0) == 98760   # eight test only
assert max(n for n in range(10000, 100000) if dist(n) and n % 9 == 0) == 98730   # nine test only
assert 98640 in A and 98712 - 98640 == 72
assert 98568 % 72 == 0 and str(98568).count("8") == 2
assert 760 == 8 * 95 and 640 == 8 * 80 and 568 == 8 * 71 and (ds(98640), ds(98568)) == (27, 36)   # trap rows on screen
# variant: the smallest
assert min(A) == 10296
rest = [d for d in range(10) if d not in (1, 0, 2)]
sums = [x + y for x in rest for y in rest if x != y]
assert (min(sums), max(sums)) == (3 + 4, 9 + 8) and [t for t in range(3 + 7, 3 + 17 + 1) if t % 9 == 0] == [18]
assert [f"{x}{y}" for x in rest for y in rest if x != y and x + y == 15] == ["69", "78", "87", "96"]
assert 269 % 2 and 287 % 2 and 278 == 8 * 34 + 6 and 296 == 8 * 37
print("answer 98712 (C), variant 10296")
