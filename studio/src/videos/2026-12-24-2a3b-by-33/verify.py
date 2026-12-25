"""amc_practice_amc8_mixed_template:c1-294: 2A3B divisible by 33."""
import json
r = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json"))
q = next(q for q in (r.get("questions") or [x for d in r["rounds"] for x in d["questions"]]) if q["id"] == "c1-294")
C = [int(c.strip("\\()")) for c in q["choices"]]
assert C == [1, 2, 3, 4, 6]
D = range(10); AB = [(a, b) for a in D for b in D]
num = lambda a, b: 2030 + 100 * a + b
H = [(a, b) for a, b in AB if num(a, b) % 33 == 0]; ans = len(H)
assert C.index(ans) == q["correct_index"] == 2
assert [num(*p) for p in H] == [2739, 2838, 2937] and H == [(7, 9), (8, 8), (9, 7)]
# solution 1: tests
for a, b in AB:
    assert (num(a, b) % 11 == 0) == ((a + b - 5) % 11 == 0) and (num(a, b) % 3 == 0) == ((5 + a + b) % 3 == 0)
assert max(a + b for a, b in AB) == 18
assert sorted({a + b for a, b in AB if num(a, b) % 11 == 0}) == [5, 16] and 5 + 22 == 27 > 18
assert (5 + 5) % 3 and 5 + 16 == 21 == 3 * 7 and 16 - 9 == 7
# solution 2: blocks
assert 100 == 99 + 1 and 99 == 3 * 33
for a, b in AB: assert (num(a, b) % 33 == 0) == ((20 + a + 30 + b) % 33 == 0)
assert [t for t in range(50, 69) if t % 33 == 0] == [66] and 66 - 50 == 16
# traps
five = [(a, b) for a, b in AB if a + b == 5]
assert len(five) == C[4] and five[:2] == [(0, 5), (1, 4)] and all(num(*p) % 11 == 0 and num(*p) % 3 for p in five)
assert len([p for p in H if p[0] != p[1]]) == C[1]
assert [p for p in H if p[0] == p[1]] == [(8, 8)] and C[0] == 1
assert 6 + 10 == 16 and ans + 1 == C[3]
# variant 5A1B
V = [(a, b) for a, b in AB if (5010 + 100 * a + b) % 33 == 0]
assert V == [(a, 6 - a) for a in range(7)] and len(V) == 7
assert [t for t in range(60, 79) if t % 33 == 0] == [66]
assert all((n % 33 == 0) == (n % 3 == 0 and n % 11 == 0) for n in range(10000))  # the two tests are enough
print("answer 3 (index 2), variant 7")
