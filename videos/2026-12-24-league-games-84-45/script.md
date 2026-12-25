# Two Tests, 1,260 Numbers: Who Passes? | AMC 10 Divisibility

## The question

In a league, every team hosts every other team once.

With n teams, that's n times n minus one games.

Now an AMC 10-style question. For how many integers n, from one to one thousand two hundred sixty,

is n times n minus one divisible by eighty-four, and n times n plus one divisible by forty-five?

Choice A: four. Choice B: eight. Choice C: twelve. Choice D: sixteen. Choice E: twenty-four.

Hi, I'm Vantee.

So n meets two neighbors: the number before it, and the number after it.

Test n equals twenty-one. Twenty-one times twenty is four hundred twenty, and that's five eighty-fours.

But twenty-one times twenty-two is four hundred sixty-two, and forty-five doesn't divide it. So twenty-one fails.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: factor by factor

Welcome back! Let's break the big numbers into pieces that share no factors.

Eighty-four is four times three times seven. So n times n minus one needs all three pieces.

Forty-five is nine times five. So n times n plus one needs both of those.

Look at the threes. They show up in BOTH rules, so let's start there.

Multiples of three are three steps apart. So two neighbors can't both be multiples of three.

So n and n plus one can't share the work of making nine. One of them is a multiple of nine all alone.

Suppose it's n plus one. Then the two numbers just before it, n and n minus one, are NOT multiples of three.

But the first rule needs a three from n or n minus one. The two rules crash!

So it has to be n. If n is a multiple of nine, both rules get their threes.

Now the four. Only one of n and n minus one is even, so that one must be a multiple of four.

So when we divide n by four, the remainder is zero or one. Two options.

Seven is prime, so it divides n or n minus one. The remainder by seven is zero or one. Two options again.

Five is prime too. It divides n or n plus one, so the remainder by five is zero or four. Two more options.

Does each mix of remainders really give a number? There are four times nine times five times seven mixes.

That's one thousand two hundred sixty mixes, for one thousand two hundred sixty numbers.

Two numbers with the same mix differ by a multiple of one thousand two hundred sixty, so no mix repeats.

So every mix is used exactly once! Now count the good ones.

Two options for four, one for nine, two for five, two for seven. Multiply, and you get eight. Choice B!

## Solution 2: hunt them down

Want to meet the winners? Let's make a list, starting with the forty-five rule.

We know n is a multiple of nine, and five divides n or n plus one.

If five divides n, then n is a multiple of forty-five.

If five divides n plus one, then n is nine, fifty-four, ninety-nine, and so on.

Those jump by forty-five too, but they start at nine.

Each family has twenty-eight numbers. Start with the multiples of forty-five.

Keep a number if four divides it, or divides the number before it. Fourteen are left.

Now do the same with seven. Just four survive: 225, 540, 945 and 1260.

Run both tests on the other family, and four more survive: 189, 504, 729 and 1044.

Four plus four is eight. Same answer!

When would you pick this one? When you need the numbers themselves.

For just a count, Solution 1 is faster.

## Common traps

Choice D, sixteen, is what you'd get if n plus one could be the multiple of nine too.

Then 224 sneaks in. Next door, 225 is a multiple of nine. But neither 224 nor 223 is a multiple of three.

Choice E, twenty-four, is what you'd get if n only had to be a multiple of three.

Then 84 sneaks in. But eighty-four times eighty-five has only a single three, so nine doesn't divide it.

Choice A, four, is what you'd get if four had to divide n itself. You'd miss 225, where 224 brings the four.

Choice C, twelve, is what you'd get if five could also divide n minus one.

Then 36 sneaks in, thanks to thirty-five. But thirty-five isn't part of the second rule.

## Your turn: a variant

Your turn! For how many integers n, from one to one hundred eighty,

is n times n minus one divisible by thirty-six, and n times n plus one divisible by fifteen?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Thirty-six is four times nine, and fifteen is three times five. Both rules need threes again.

This time nine must divide n or n minus one. If it's n minus one, n and n plus one have no three. Crash!

So n is a multiple of nine: one option. Four gives two options, and five gives two options.

Two times one times two is four. The winners are 9, 45, 144 and 180!

## Recap

Split each rule into pieces, and look for a prime that shows up in both.

Neighbors never share a prime, so that prime may leave you just one option.

Keep that pencil moving!
