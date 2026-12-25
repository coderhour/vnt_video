"""2026-12-24-zero-stickers-on-lockers (amc_practice_amc8_counting_template:c1-157): zeros written in 1..500."""
choices = [81, 89, 90, 91, 99]; correct_index = 3
z = lambda ns: sum(str(n).count('0') for n in ns)
place = lambda N, p: [n for n in range(1, N + 1) if len(str(n)) > p and str(n)[-1 - p] == '0']
ans = z(range(1, 501))
assert ans == 91 == choices[correct_index]
assert z([101]) == 1 and z([200]) == 2 and z([7]) == 0
# solution 1: blocks
assert [n for n in range(1, 100) if '0' in str(n)] == list(range(10, 91, 10)) and z(range(1, 100)) == 9
ends = [n for n in range(100, 200) if n % 10 == 0]; mid = [n for n in range(100, 200) if n // 10 % 10 == 0]
assert ends == list(range(100, 191, 10)) and mid == list(range(100, 110)) and len(ends) == len(mid) == 10
assert set(ends) & set(mid) == {100} and z([100]) == 2
blocks = [z(range(h, h + 100)) for h in range(100, 500, 100)]
assert blocks == [20] * 4 and sum(blocks) == 80 and z([500]) == 2 and 9 + 80 + 2 == ans
# solution 2: places
ones, tens, hund = (place(500, p) for p in range(3))
assert ones == list(range(10, 501, 10)) and len(ones) == 500 // 10 == 50
assert min(tens) == 100 and [n for n in tens if n < 500] == [h + k for h in (100, 200, 300, 400) for k in range(10)]
assert len(tens) == 41 and tens[-1] == 500 and hund == [] and 50 + 41 == ans
# traps as spoken
assert z(range(1, 500)) + min(z([500]), 1) == 90                                   # 500's two zeros counted as one
assert z(range(1, 500)) == 89                          # 500's zeros left out
assert ans - len([n for n in tens if 400 <= n <= 409]) == 81   # one group of ten missed
assert 99 - ans == 8
# variant 1..350
o, t, h = (place(350, p) for p in range(3))
assert o == list(range(10, 351, 10)) and len(o) == 35
assert t == [a + k for a in (100, 200, 300) for k in range(10)] and len(t) == 30 and h == []
assert z(range(1, 351)) == 65 == 35 + 30
print('ok', ans, 65)
