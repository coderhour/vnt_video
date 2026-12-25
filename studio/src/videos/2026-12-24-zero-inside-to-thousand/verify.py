"""2026-12-24-zero-inside-to-thousand (amc_practice_amc8_mixed_template:c1-431): numbers 1..1000 with at least one digit 0."""
choices = [171, 180, 181, 190, 271]; correct_index = 2
has = lambda a, b: [n for n in range(a, b + 1) if '0' in str(n)]
none = lambda a, b: [n for n in range(a, b + 1) if '0' not in str(n)]
ans = len(has(1, 1000))
assert ans == 181 == choices[correct_index]
assert has(40, 40) and has(600, 600) and str(600).count('0') == 2
# solution 1
assert has(1, 99) == list(range(10, 91, 10)) and len(has(1, 99)) == 9
end = [n for n in range(100, 200) if n % 10 == 0]; mid = [n for n in range(100, 200) if n // 10 % 10 == 0]
assert end == list(range(100, 191, 10)) and mid == list(range(100, 110)) and set(end) & set(mid) == {100}
assert len(end) == len(mid) == 10 and sorted(set(end) | set(mid)) == has(100, 199)
blocks = [len(has(h, h + 99)) for h in range(100, 1000, 100)]
assert blocks == [19] * 9 and 9 * 19 == 171 == len(has(100, 999)) and 171 + 9 == 180 == len(has(1, 999)) and has(1000, 1000)
# solution 2
assert (len(none(1, 9)), len(none(10, 99)), len(none(100, 999)), len(none(1000, 1000))) == (9, 9 * 9, 9**3, 0)
assert 9**3 == 729 and 9 + 81 + 729 == 819 == len(none(1, 1000)) and 1000 - 819 == ans
# traps as spoken
assert len(has(100, 999)) == choices[0] and len(has(1, 999)) == choices[1]
assert 1000 - 729 == choices[4] and len(none(1, 99)) == 90 == 9 + 81 and 271 - 90 == ans and none(7, 7) and none(42, 42)
assert 19 * 10 == choices[3] == sum('0' in f'{n:02d}' for n in range(100)) + 171   # 1-99 treated like 00-99
# variant 1..700
assert (len(none(1, 9)), len(none(10, 99)), len(none(100, 699)), len(none(700, 700))) == (9, 81, 6 * 9 * 9, 0)
assert 6 * 81 == 486 and 9 + 81 + 486 == 576 and 700 - 576 == 124 == len(has(1, 700)) == 9 + 6 * 19 + 1
print('ok', ans, 124)
