# How Many n Make 360 Divide n³+n²−n−1? | AMC 10 Number Theory

## The question

The tempting answer is twenty-four. It's wrong.

One sneaky remainder gets left out. Let's catch it.

For how many integers n, from one to three hundred sixty,

is n cubed plus n squared minus n minus one divisible by three hundred sixty?

The choices are eight, twelve, sixteen, twenty-four, and thirty-two.

Hi, I'm Vantee.

So we plug in every n from one to three hundred sixty, and count the multiples of three hundred sixty.

Three hundred sixty tests by hand? Let's find a smarter way.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: factor, then last digits

Strategy one starts by factoring. Group the first two terms, then the last two.

That gives n squared times n plus one, minus one times n plus one.

Both parts share n plus one. Pull it out: n plus one, times n squared minus one.

And n squared minus one is n minus one, times n plus one.

So our expression is n minus one, times n plus one, squared.

Check n equals two: eight plus four minus two minus one is nine, and one times three squared is nine!

Next, split three hundred sixty into eight times nine times five.

A number is a multiple of three hundred sixty exactly when it passes three gates: eight, nine, AND five.

Gate eight first. If n is even, n minus one and n plus one are both odd. The product is odd. Fail.

If n is odd, both are even. n plus one, squared, holds two factors of two, and n minus one adds a third.

Three factors of two make eight. So gate eight just asks: is n odd?

Time for gate number five. Five is prime, so it must divide n minus one or n plus one.

So n ends in one or six, or n ends in four or nine.

Odd AND one of those? Then the last digit of n is one or nine.

Gate nine is the tricky one. We need two factors of three.

Of n minus one, n, and n plus one, exactly one is a multiple of three.

If it's n plus one, squaring gives two threes. Pass!

That's when n leaves remainder two, five, or eight after dividing by nine.

If it's n itself, there's no three at all. Fail.

If it's n minus one, there's only one copy. So n minus one must be a multiple of nine.

That's remainder one. So four remainders pass: one, two, five, and eight.

Now count. From one to ninety, nine numbers end in one: one, eleven, up to eighty-one.

Each step adds ten, one more than nine. So their remainders by nine go one, two, three, up to eight, then zero.

All nine remainders show up once, so exactly four of these numbers pass gate nine.

The nine numbers ending in nine work the same way: four more pass. That's eight in every ninety.

Adding ninety keeps the last digit and the remainder by nine, so each block of ninety repeats.

Three hundred sixty is four blocks of ninety. Four times eight is thirty-two.

The answer is thirty-two, choice E.

## Solution 2: multiply the gates

Strategy two is faster: count what passes each gate, then multiply.

Give every n a fingerprint: its remainders after dividing by eight, by nine, and by five.

Two numbers can't share one: their difference would be a multiple of eight, nine, and five, so of three hundred sixty.

Three hundred sixty numbers, three hundred sixty fingerprints: each one shows up exactly once.

Gate eight passes four remainders, the odd ones. Gate nine passes four, and gate five passes two.

A winner picks one passing remainder at each gate. Each pick matches exactly one number.

Four times four times two is thirty-two. Same answer!

When would you pick this one? When each gate is quick to count on its own.

## Common traps

Now the traps. Twenty-four is four times three times two: it forgets remainder one at gate nine.

But n equals nineteen works: eighteen times twenty squared is seven thousand two hundred, twenty times three hundred sixty.

Twelve is what you'd get if you also dropped remainder four at gate five: four times three times one.

Nineteen breaks both: it leaves remainder one after dividing by nine, and four after dividing by five.

Sixteen is what you'd get by letting only one and seven through gate eight: two times four times two.

But eleven leaves remainder three, and it works: ten times twelve squared is four times three hundred sixty.

Eight is what you'd get if only remainders one away from a multiple passed each gate.

That's one and seven, one and eight, and one and four. Two times two times two.

## Your turn: a variant

Your turn. Flip two signs: n cubed minus n squared minus n plus one.

For how many n from one to one hundred eighty is it divisible by one hundred eighty?

Pause the video and try it now!

*(Pause and try it: 5 s countdown)*

Factor the same way: n minus one, squared, times n plus one. Now the square sits on n minus one.

One hundred eighty is four times nine times five. The gate for four needs n to be odd, so two remainders.

Gate nine: three divides n minus one, or nine divides n plus one. That's remainders one, four, seven, and eight.

Gate five still lets two remainders through. Two times four times two is sixteen.

## Recap

Factor first, split the big number into gates, and see where the square lands.

Now go try the variant again without me!
