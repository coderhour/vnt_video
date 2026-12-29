"""2026-12-24-one-digit-repeats-forever (amc_practice_amc8_arithmetic_template:c1-141): n in 2..20 with 1/n repeating one digit."""
choices = [2, 3, 5, 6, 7]; correct_index = 3
def dec(n):
    """long division of 1/n -> (digits before the repeat, repeating block); block '' = stops"""
    r, seen, d = 1, {}, ''
    while r and r not in seen:
        seen[r] = len(d); r *= 10; d += str(r // n); r %= n
    return (d, '') if not r else (d[:seen[r]], d[seen[r]:])
def only25(n):
    for p in (2, 5):
        while n % p == 0: n //= p
    return n == 1
R = range(2, 21)
one = [n for n in R if len(dec(n)[1]) == 1]; stop = [n for n in R if not dec(n)[1]]
rest = [n for n in R if len(dec(n)[1]) > 1]
assert len(one) == 6 == choices[correct_index]
assert dec(6) == ('1', '6') and dec(4) == ('25', '')
# solution 1
assert stop == [2, 4, 5, 8, 10, 16, 20] == [n for n in R if only25(n)]
assert one == [3, 6, 9, 12, 15, 18] == [n for n in R if n % 3 == 0]
assert (dec(3), dec(9), dec(12), dec(15), dec(18)) == (('', '3'), ('', '1'), ('08', '3'), ('0', '6'), ('0', '5'))
assert rest == [7, 11, 13, 14, 17, 19] and dec(11) == ('', '09') and dec(7) == ('', '142857')
assert [len(dec(n)[1]) for n in (13, 14, 17, 19)] == [6, 6, 16, 18]
# solution 2: 1/n repeats one digit exactly when n = (3 or 9) x (2s and 5s only)
for k in range(1, 9): assert k * 10**12 // 9 == int(str(k) * 12)          # k/9 = 0.kkk...
for n in range(2, 2000):
    built = any(n % t == 0 and only25(n // t) for t in (3, 9))
    assert (len(dec(n)[1]) == 1) == built
    if built: assert 9 * 10**12 % n == 0
three = lambda a, b: [3 * k for k in range(1, b + 1) if only25(k) and a <= 3 * k <= b]
nine = lambda a, b: [9 * k for k in range(1, b + 1) if only25(k) and a <= 9 * k <= b]
assert three(2, 20) == [3, 6, 12, 15] and three(2, 24)[-1] == 24 and nine(2, 20) == [9, 18] and nine(2, 36)[-1] == 36 and len(nine(2, 36)) == 3
# traps
assert len(stop) == choices[4]
assert [n for n in one if dec(n)[0] == ''] == [3, 9] and choices[0] == 2
assert [n for n in one if n <= 10] == [3, 6, 9] and choices[1] == 3
assert len([n for n in one if n != 6]) == choices[2]
# variant 21..50
v = [n for n in range(21, 51) if len(dec(n)[1]) == 1]
assert v == [24, 30, 36, 45, 48] and three(21, 50) == [24, 30, 48] == [3 * 8, 3 * 10, 3 * 16] and nine(21, 50) == [36, 45] == [9 * 4, 9 * 5]
assert three(49, 80)[0] == 60 and nine(46, 80)[0] == 72
assert dec(21)[1] == '047619' and dec(27)[1] == '037' and 21 == 3 * 7 and 27 == 3**3
assert 1 / 18 < 0.0556 and dec(18) == ("0", "5")   # sign-off
# numbers that are on screen but not spoken
assert 12 * 75 == 900 and 6 * 15 == 90 and 75 * 10**6 // 9 == 8333333 and 3 * 20 == 60 and 9 * 8 == 72
import os, re   # every coloured decimal in the scenes: rep('0.<once>', '<repeating>')
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'Composition.tsx')).read()
shown = re.findall(r'lhs="1/(\d+) ="\s+rhs=\{rep\(\'0\.(\d*)\', \'(\d+)\'', src)
assert len(shown) == 12
for n, pre, block in shown:
    a, b = dec(int(n))
    assert pre == a and len(block) % len(b) == 0 and block == b * (len(block) // len(b)), (n, pre, block)
print('ok', len(one), len(v))
