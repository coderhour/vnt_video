def v_ai_20_questions():
    # fewest yes/no questions that ALWAYS find a secret whole number from 1 to 500:
    # q answers give only 2**q patterns, so q must satisfy 2**q >= 500; halving achieves it (worst case keeps the bigger half)
    n, q = 500, 0
    while n > 1:
        n = -(-n // 2)  # ceil(n / 2)
        q += 1
    assert 2 ** (q - 1) < 500 <= 2 ** q  # 256 < 500 <= 512
    return q  # 9
