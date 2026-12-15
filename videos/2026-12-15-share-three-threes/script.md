# When Does 216 Divide (n^2-1)(2^n+1)? | AMC 10-Style Level 5

## The question

The tempting answer here is fifty. It's wrong, and n equals three shows why.

It all comes down to sharing the threes.

For how many whole numbers n, from one to one hundred eighty,

is n squared minus one, times two to the n plus one, divisible by two hundred sixteen?

Choice A: ten. B: twenty. C: thirty. D: forty. E: fifty.

Hi, I'm Vantee.

Two to the one hundred eightieth is huge. So we won't multiply. We'll count factors.

Two hundred sixteen is eight times twenty-seven: three twos and three threes.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: share the threes

Start with the twos. Two to the n plus one is always odd, so it has none.

If n is even, n squared minus one is odd too. No twos at all. So n must be odd.

For odd n, n squared minus one is n minus one, times n plus one: two evens in a row.

One of two evens in a row is a multiple of four. So we get three twos, for every odd n.

Now the threes. We need three of them, shared between the two parts.

Divide powers of two by three. The remainders go two, one, two, one. Odd powers leave two.

So for odd n, two to the n plus one is a multiple of three. That's one three for free.

How many more do we need? It depends on whether n is a multiple of three. Two cases.

Case one: n is NOT a multiple of three.

Divide powers of two by nine. Here are the remainders in a cycle: two, four, eight, seven, five, one.

For odd n that skip the multiples of three, we land on two or five. Add one: three or six.

Never zero. So two to the n plus one has exactly one three. The other two come from n squared minus one.

n minus one, n, n plus one are three in a row, so exactly one is a multiple of three. It isn't n.

So n minus one or n plus one must be a multiple of nine, to hold both threes.

The odd ones: one, seventeen, nineteen, thirty-five, and so on. Two per eighteen, so twenty in all.

Case two: n IS a multiple of three. Then n minus one and n plus one have no threes at all.

So two to the n plus one needs all three threes. It must be a multiple of twenty-seven.

Try n equals three: eight plus one is nine. Only two threes. Not enough!

Try n equals nine: five hundred twelve plus one is five hundred thirteen. That's twenty-seven times nineteen!

Odd multiples of three go up by six. Each step multiplies two to the n by sixty-four.

Sixty-four leaves ten by twenty-seven. So the remainders go eight, twenty-six, seventeen, then eight again.

Twenty-six is one less than twenty-seven. So only n equals nine, twenty-seven, forty-five, and so on, work.

That's every eighteenth number from nine to one hundred seventy-one: ten numbers.

Twenty plus ten is thirty. The answer is C, thirty!

## Solution 2: one block of eighteen

A second way: find where the pattern repeats, then check just one block.

Double, and subtract twenty-seven whenever you pass it: two, four, eight, sixteen, five, ten, and on.

At n equals eighteen, the remainder is back to one. So two to the n repeats every eighteen.

Odd or even, and the remainder by nine, repeat within eighteen too. So the whole test does.

So we check the odd n from one to seventeen. n equals one gives zero, which every number divides.

Add one to each remainder. Zero means at least three threes. Nine or eighteen means two. The rest, one.

Nine: the number eighty has no threes, but five hundred thirteen has three. Enough!

Seventeen: two hundred eighty-eight has two threes, and two to the n plus one adds one. Enough!

Every other odd n reaches only two threes. So each block of eighteen has three hits.

Ten blocks make one hundred eighty, so three times ten is thirty again!

When would you pick this one? When everything repeats, and one block is small enough to check.

## Common traps

Choice E, fifty, is what you'd get if all thirty odd multiples of three worked in case two.

But n equals three gives eight times nine, which is seventy-two. That's only two threes.

Choice D, forty, counts every n one away from a multiple of nine, even or odd.

But n equals eight gives sixty-three: odd, so no twos at all.

Choice B, twenty, is case one alone. Choice A, ten, is case two alone. Each forgets a case.

## Your turn: a variant

Your turn! Now it's n minus one, times two to the n plus one.

For how many n from one to ninety is it divisible by fifty-four?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Fifty-four is two times twenty-seven. n minus one must be even, so n is odd.

Case one: n minus one alone must hold two threes. So one, nineteen, thirty-seven, fifty-five, seventy-three.

Case two is the same as before: nine, twenty-seven, forty-five, sixty-three, eighty-one.

Five plus five is ten. The answer is ten!

## Recap

The big idea: break the divisor into prime powers, then ask which part can supply each prime.

When a prime could come from either part, split into cases and count each one.

Keep exploring, and happy factor hunting!
