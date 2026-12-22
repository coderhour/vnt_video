# No Gap of 2 or 4: How Many Subsets? | AMC 10 Counting

## The question

Sixty-five thousand subsets. Two tiny rules wipe out almost all.

Let's count the survivors with one neat split.

How many subsets of the numbers one to sixteen, including the empty set,

contain no two numbers that differ by two, and no two numbers that differ by four?

Choice A: twenty-eight. B: fifty-six. C: seven hundred twenty-nine. D: seven hundred eighty-four. E: three thousand twenty-five.

Hi, I'm Vantee.

So we pick any numbers from one to sixteen, or none at all.

Banned: two picks that are two apart, or four apart. Three apart or six apart is fine.

We want the number of allowed picks.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split, then build up

Welcome back! Look at the forbidden gaps: two and four. Both are even.

Two numbers with an even gap are both odd, or both even.

So an odd number and an even number can never clash.

Let's split them: eight odd numbers in one row, eight even numbers in another.

Now picking odds and picking evens are two separate jobs.

In the odd row, a gap of two means next-door neighbors.

A gap of four means one seat apart, with one number in between.

So any two picks in a row need at least two empty seats between them.

Let's call f of n the number of ways to pick from a row of n seats.

An empty row has one way: pick nothing.

One seat: pick it or don't. Two ways.

Two seats: none, the first, or the second. Three ways.

Three seats: none, or any one seat. Four ways.

Look at the last seat. If it's empty, the rest is a row of n minus one seats.

If it's picked, the two seats before it must stay empty.

That leaves a row of n minus three seats.

So f of n equals f of n minus one, plus f of n minus three.

Four seats: four plus two is six.

Five seats: six plus three is nine. Six seats: nine plus four is thirteen.

Seven seats: thirteen plus six is nineteen. Eight seats: nineteen plus nine is twenty-eight.

So the odd row has twenty-eight choices. The even row has the same pattern, so twenty-eight too.

Every odd choice pairs with every even choice, so we multiply.

Twenty-eight times twenty-eight is seven hundred eighty-four. The answer is D!

## Solution 2: count by size

Here's another way to count one row of eight: sort by how many seats we pick.

Zero picks: one way. One pick: eight ways.

Two chosen seats need two empty spacer seats between them. Pull those spacers out.

Six seats remain, and any two of them work. Push the spacers back in, and the pair is legal.

Six choose two is fifteen.

Three picks need two gaps, so four spacers. Four seats remain: four choose three is four.

Four chosen seats would need six spacers, leaving only two seats. That's impossible.

One plus eight plus fifteen plus four is twenty-eight. Same as before!

When would you pick this one? On short rows. For long rows, Solution 1's rule is faster.

## Common traps

Choice A, twenty-eight, counts just one row. It forgets the other half.

Choice B, fifty-six, adds the two rows. But you pick odds AND evens together, so multiply.

Choice C, seven hundred twenty-nine, is twenty-seven squared.

That's what you'd get if you dropped the empty pick from each row.

Choice E, three thousand twenty-five, is fifty-five squared.

That's what you'd get if you banned only next-door neighbors, and missed the gap of four.

## Your turn: a variant

Your turn. Use the numbers one to eighteen.

No two may differ by three, and no two may differ by six. How many subsets, empty set included?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Three and six are both multiples of three.

So split the numbers by their remainder after dividing by three: three rows of six.

In each row, a gap of three is next door, and a gap of six is one seat apart.

That's our same seat rule, so each row has f of six, which is thirteen ways.

Three rows, so thirteen times thirteen times thirteen.

That's two thousand one hundred ninety-seven.

## Recap

When every forbidden gap is a multiple of one number, split the set by remainders.

Numbers in different rows never clash, so count each row, then multiply.

Happy solving, and see you next time!
