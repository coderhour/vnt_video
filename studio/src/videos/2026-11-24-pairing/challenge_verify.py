# merge into .claude/skills/math-formula/challenges_verify.py (uses its `math` import)
def v_pairing():
    pal = [n for n in range(100, 1000) if str(n) == str(n)[::-1]]
    divs = [d for d in range(1, 145) if 144 % d == 0]
    p = math.prod(divs)
    x = y = 0
    while p % 2 == 0: p //= 2; x += 1
    while p % 3 == 0: p //= 3; y += 1
    assert p == 1
    return sum(pal), x + y
