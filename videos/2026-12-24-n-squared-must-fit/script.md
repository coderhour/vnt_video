# How Many n Make n² a Factor? | AMC 8 Number Theory

## The question

Pick a number and square it. Does it still fit inside?

Hi, I'm Vantee.

Here's an AMC 8-style question. Our big number is two to the sixth, times three to the fourth, times five cubed.

For how many positive whole numbers n is n squared a factor of it?

Is it eighteen, twenty-four, thirty-six, seventy, or one hundred forty?

The big number is built from six twos, four threes and three fives, all multiplied.

Try n equals ten. Ten is two times five, so ten squared uses two twos and two fives. We have those, so ten counts.

Try n equals seven. Seven squared needs two sevens, and we have none. So seven is out.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: halve each prime

Welcome back! Squaring n means n times n. So every prime in n shows up twice as many times.

If n has a single two, its square has two of them. If n has two, its square has four.

And n can't use any other prime, because the big number has only twos, threes and fives.

Start with the twos. The big number has six, and half of six is three. So n has at most three twos.

It can have zero, one, two or three of them. Zero is allowed too, so that's four choices.

Next, the threes. There are four, and half of four is two. So n has zero, one or two of them. That's three choices.

Now the fives. There are three. If n had two fives, its square would need four, and that's too many.

So n has no fives, or just one five. Two choices.

Any choice of twos goes with any choice of threes and any choice of fives. Four times three times two is…

Twenty-four numbers! Choice B.

## Solution 2: factors of the biggest n

Here's another way: build the biggest n. Take three twos, two threes and one five.

Eight times nine times five is three hundred sixty.

Every n that works picks from those primes, so it divides three hundred sixty.

No factor of three hundred sixty has too many of any prime, so every factor works.

So let's list the factors in pairs. One and three hundred sixty. Two and one hundred eighty. Three and one hundred twenty. Four and ninety.

Five and seventy-two. Six and sixty. Eight and forty-five. Nine and forty.

Ten and thirty-six. Twelve and thirty. Fifteen and twenty-four. Eighteen and twenty.

After eighteen, the next factor is twenty, and we already have it. So the list is done.

Twelve pairs, with two numbers in each. That's twenty-four again!

When would you pick this one? When the biggest n is small enough to list its factors.

## Common traps

Choice A, eighteen, is what you get if you stop at two twos: three times three times two.

But if n has three twos, its square has six. That's exactly how many we have, so it fits!

Choice C, thirty-six, is what you get if n can have two fives: four times three times three.

Choice E, one hundred forty, counts every factor of the big number. With zero allowed, that's seven times five times four.

But it's n squared that has to fit, not just n.

Choice D, seventy, is half of that. But we cut each prime's count in half, not the total.

## Your turn: a variant

Your turn! Now the big number is two to the eighth, times three to the fifth, times seven.

For how many positive whole numbers n is n squared a factor of it?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Variant: the answer

Eight twos: half is four, so n has zero to four of them. Five choices.

Five threes: n can have two at most, because three would need six. So zero, one or two. Three choices.

There's only one seven, and a square would need two. So n has no sevens. One choice.

Five times three times one is…

Fifteen numbers!

## Recap

The big idea: squaring doubles every prime's count. So halve each exponent, and round down.

Then count the choices for each prime, with zero included, and multiply.

Don't be afraid to be square, and I'll see you next time!
