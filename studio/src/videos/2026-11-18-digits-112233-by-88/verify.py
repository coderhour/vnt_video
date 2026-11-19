"""Verify 2026-11-18-digits-112233-by-88 (amc_practice_amc8_number_theory_template:c1-103).
Six-digit numbers using 1,1,2,2,3,3 each exactly twice; how many are multiples of 88?
Choices: 2, 4, 6, 8, 12; correct_index 1 (= 4)."""
from itertools import permutations

CHOICES = [2, 4, 6, 8, 12]
CORRECT_INDEX = 1


def shuffles(digits):
    return sorted({"".join(p) for p in permutations(digits)})


def alt_diff(s):  # odd places (1st, 3rd, 5th) minus even places (2nd, 4th, 6th)
    return sum(int(c) for c in s[0::2]) - sum(int(c) for c in s[1::2])


ALL = shuffles("112233")
assert len(ALL) == 90
# asked: 6*5*4*3*2*1 = 720, halved three times = 90
assert 6 * 5 * 4 * 3 * 2 * 1 == 720 and 720 // 2 // 2 // 2 == 90

answer = [s for s in ALL if int(s) % 88 == 0]
print("answer:", answer)
assert answer == ["213312", "233112", "312312", "332112"]
assert CHOICES[CORRECT_INDEX] == len(answer) == 4

# Solution 1, eleven test
assert 1 + 1 + 2 + 2 + 3 + 3 == 12
group_sums = {sum(map(int, t)) for s in ALL for t in (s[0::2], s[1::2])}
assert min(group_sums) == 4 == 1 + 1 + 2 and max(group_sums) == 8 == 3 + 3 + 2
assert max(abs(alt_diff(s)) for s in ALL) == 4  # too little for 11, so the sums must be equal
pass11 = [s for s in ALL if int(s) % 11 == 0]
assert pass11 == [s for s in ALL if alt_diff(s) == 0]
assert all(sorted(s[0::2]) == sorted(s[1::2]) == ["1", "2", "3"] for s in pass11)
# triples from 1,2,3 summing to 6 (repeats allowed): only 1+2+3 and 2+2+2
triples = {tuple(sorted(t)) for t in permutations([1, 1, 1, 2, 2, 2, 3, 3, 3], 3) if sum(t) == 6}
assert triples == {(1, 2, 3), (2, 2, 2)}
assert 3 * 2 * 1 == 6 and len(pass11) == 36 == 6 * 6
assert len(ALL) - len(pass11) == 54
# hook: 36 of 90 is far more than one in eleven
assert 36 / 90 > 1 / 11

# Solution 1, eight test on the 36
assert all(s[-1] == "2" for s in answer)
endings = sorted({s[3:] for s in pass11 if s[-1] == "2"})
assert endings == ["112", "122", "132", "312", "322", "332"]  # 4th in {1,3}, 5th in {1,2,3}
good_end = [e for e in endings if int(e) % 8 == 0]
assert good_end == ["112", "312"]
assert 112 == 8 * 14 and 312 == 8 * 39
assert 132 % 8 == 4 and 332 % 8 == 4 and 122 % 8 == 2 and 322 % 8 == 2
by_end = {e: [s for s in answer if s.endswith(e)] for e in good_end}
assert by_end == {"112": ["233112", "332112"], "312": ["213312", "312312"]}

# Solution 2, eight test first
end8_all = sorted({s[3:] for s in ALL if s[-1] == "2"})
assert end8_all == ["112", "122", "132", "212", "232", "312", "322", "332"]
end8 = [e for e in end8_all if int(e) % 8 == 0]
assert end8 == ["112", "232", "312"] and 232 == 8 * 29
fronts_232 = [s for s in ALL if s.endswith("232")]
assert fronts_232 == ["113232", "131232", "311232"]
assert [abs(alt_diff(s)) for s in fronts_232] == [2, 2, 2]
pass8 = [s for s in ALL if int(s) % 8 == 0]
assert [len([s for s in pass8 if s.endswith(e)]) for e in end8] == [3, 3, 6]

# Traps
trapA = len(good_end) * 1  # forgot the front swap: one number per ending
assert trapA == CHOICES[0] == 2
trapC = len(end8) * 2  # ran the 8 test first, forgot the 11 test on 232 (let it through), two numbers per ending
assert trapC == CHOICES[2] == 6
end4 = [e for e in endings if int(e[1:]) % 4 == 0]  # checked only the last two digits (test for 4)
assert end4 == ["112", "132", "312", "332"]
assert 12 % 4 == 0 and 32 % 4 == 0 and 22 % 4 != 0
# story: 132 and 332 also pass the test for 4, doubling 2 endings to 4 endings: 8 numbers
trapD = len([s for s in pass11 if int(s[-2:]) % 4 == 0])
assert len(end4) == 2 * len(good_end) and trapD == len(end4) * 2 == len([s for s in ALL if int(s) % 44 == 0]) == CHOICES[3] == 8
trapE = len(pass8)  # skipped the eleven test
assert trapE == 3 + 3 + 6 == CHOICES[4] == 12

# Variant: digits 1,1,2,2,5,5
V = shuffles("112255")
assert 1 + 1 + 2 + 2 + 5 + 5 == 16
vsums = {sum(map(int, t)) for s in V for t in (s[0::2], s[1::2])}
assert min(vsums) == 4 == 1 + 1 + 2 and max(vsums) == 12 == 5 + 5 + 2 and 12 - 4 == 8 < 11
vtriples = {tuple(sorted(t)) for t in permutations([1] * 3 + [2] * 3 + [5] * 3, 3) if sum(t) == 8}
assert vtriples == {(1, 2, 5)}  # 1,1 needs 6; 2,2 needs 4; 5,5 is too big
v11 = [s for s in V if int(s) % 11 == 0]
assert len(v11) == 36
vend = sorted({s[3:] for s in v11 if s[-1] == "2"})
assert vend == ["112", "122", "152", "512", "522", "552"]
vgood = [e for e in vend if int(e) % 8 == 0]
assert vgood == ["112", "152", "512", "552"]
assert 122 % 8 == 2 and 522 % 8 == 2
vans = [s for s in V if int(s) % 88 == 0]
assert len(vans) == len(vgood) * 2 == 8
print("variant:", vans)
print("all checks pass")
