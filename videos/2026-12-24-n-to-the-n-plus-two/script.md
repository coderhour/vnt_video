# 10¹² or 9¹¹: Which Is a Fourth Power? | AMC 10 Number Theory

## The question

Ten to the twelfth is a perfect fourth power. Nine to the eleventh isn't!

Here's today's AMC 10-style puzzle. Take a whole number n from one to one hundred.

Raise it to the power n plus two.

For how many values of n is the result a perfect fourth power?

Hi, I'm Vantee.

Choice A: thirty-two. Choice B: thirty-five. Choice C: fifty. Choice D: fifty-two. Choice E: one hundred.

When n is ten, the exponent is twelve. When n is nine, the exponent is eleven.

A perfect fourth power is a whole number times itself, with four copies in all.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Four Equal Piles

Four equal copies means the prime factors must split into four equal piles.

Ten is two times five. So ten to the twelfth has twelve twos and twelve fives.

Deal them out. Every pile gets three twos and three fives, which makes one thousand!

Nine is three times three. So nine to the eleventh has twenty-two threes.

Each pile gets five threes, and then there are two left over. No good!

So for EVERY prime, the number of copies must be a multiple of four.

In our power, we count the copies inside n, then multiply by the exponent, n plus two.

Four is two times two. So that product needs at least two factors of two.

Let's ask: how many of them does n plus two bring? That gives three cases.

Case one: n plus two is a multiple of four. It brings both factors all by itself!

So every one of these works: two, six, ten, and so on, up to ninety-eight.

That's one number in every four. One hundred divided by four is twenty-five values.

Case two: n is a multiple of four. Then n plus two is even, but not a multiple of four.

It brings just ONE factor. So the copies inside n must bring the other one.

That means every prime appears an even number of times in n. So n is a perfect square!

Which squares are multiples of four? Four, sixteen, thirty-six, sixty-four and one hundred.

That's five more values.

Case three: n is odd. Then n plus two is odd too, so it brings no factors of two.

Now n must bring both factors, for every prime. So n itself is a fourth power!

Up to one hundred, the fourth powers are one, sixteen and eighty-one.

The odd ones are one and eighty-one. That's two more values, and yes, one counts!

Twenty-five plus five plus two makes thirty-two. The answer is A!

## Solution 2: Peel Off Fours

Here's a faster way. Let's peel the exponent off in groups of four!

Nine to the eleventh has two groups of four nines, with three nines left over.

Each full group is already a fourth power. So only the leftover part needs checking.

Nine cubed is seven hundred twenty-nine. That isn't a fourth power, so the whole thing fails.

Put one to one hundred in four rows, counting by fours. Each row has its own leftover.

Row two has nothing left over. All twenty-five numbers work!

Row four leaves n squared. That's a fourth power only when n is a square. That's five values!

Row three leaves only the letter n. We need one, sixteen or eighty-one, but none of them is in this row.

Row one leaves n cubed, one n short of a full group. So that missing n must be a fourth power.

One and eighty-one are both here. The total is thirty-two again!

Which way to pick? Piles show you why it works. Peeling is quick when the exponent keeps changing.

## Common traps

Choice E, one hundred, says every n works. But nine to the eleventh already failed.

Choice D, fifty-two, lets in every multiple of four, not just the squares.

Check n equals eight. Eight to the tenth is two to the thirtieth, and thirty isn't a multiple of four.

Choice C, fifty, makes the same mistake, and it also forgets all the odd numbers.

Choice B, thirty-five, takes all five odd squares, like nine. But odd n must be a fourth power.

## Your turn: a variant

Your turn! Now n goes from one to fifty, and the exponent is n plus ONE.

For how many values of n is this new power a perfect fourth power?

Pause the video, and check your three cases!

*(Pause and try it: 5 s countdown)*

First, n plus one is a multiple of four for three, seven, eleven, up to forty-seven. Twelve values!

For the other odd numbers, n plus one brings one factor of two. So n must be a square.

Those are one, nine, twenty-five and forty-nine. Four values!

If n is even, then n plus one is odd. So n must be a fourth power: only sixteen.

Twelve plus four plus one. The answer is seventeen!

## Recap

For a fourth power, every prime needs a number of copies that's a multiple of four.

So check how many factors of two the exponent brings. The base must bring the rest!

Keep that pencil moving!
