# Ten ± Signs: Is P(2) Divisible by 3? | AMC 10 Polynomials

## The question

Ten switches each add or subtract a power of two.

How many settings make a multiple of three?

Here's the AMC 10-style question. P of x is a polynomial with ten coefficients.

Every coefficient, from a nine down to a zero, is either one or negative one.

How many of these polynomials have P of two divisible by three?

Is it two hundred fifty-six, three hundred forty-one, three hundred forty-two, three hundred forty-three, or five hundred twelve?

Hi, I'm Vantee.

Plug in two. The powers of x become one, two, four, eight, all the way up to five hundred twelve.

Each coefficient puts a plus or a minus in front. Those are our ten switches.

We count the settings whose total is a multiple of three. Negative totals count too.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: flip the switches

Welcome back! Let's start small, with only two switches: two and one.

The four totals are negative three, negative one, one and three.

Those are odd numbers, two apart, and none repeats. Does that last for ten switches?

Set all ten switches to minus. The ten values add up to one thousand twenty-three.

So the lowest total is negative one thousand twenty-three.

Now flip the four switch. We stop subtracting four, and we start adding four. That's a jump of eight.

The same goes for every switch. Flipping it to plus adds double its value.

Let N be the sum of the flipped values. Then the total is negative one thousand twenty-three, plus two N.

What can N be? Look at the switch values. They are the binary place values!

For example, to make N equal six, flip four and two. No other choice works.

Every whole number from zero to one thousand twenty-three has exactly one binary form. So N hits each one once.

That makes the totals odd numbers, two apart, from negative one thousand twenty-three to one thousand twenty-three.

One thousand twenty-three is three times three hundred forty-one. So our start is already a multiple of three.

So two N must be a multiple of three as well. Two has no factor of three, so N must have it.

So N is zero, three, six, and so on, up to one thousand twenty-three.

That's three times zero, three times one, up to three times three hundred forty-one.

Counting the zero, that's three hundred forty-one plus one. The answer is choice C: three hundred forty-two!

## Solution 2: one switch at a time

Here's another way. Build the total one switch at a time, starting from the smallest.

No power of two has a factor of three.

So with one sign, a switch leaves remainder one. With the other sign, it leaves two.

Is the total so far a multiple of three? Then either sign breaks it.

If the total so far leaves one, we need two. If it leaves two, we need one. Exactly one sign fixes it!

Call a setting a winner if its total is a multiple of three.

Each old setting that lost makes one new winner. So take the old settings, minus the old winners.

One switch has two settings, plus one and minus one. That's zero winners.

Add the second switch. Two old settings minus zero old winners is two. They are three and negative three!

Add the third switch. Four old settings minus two old winners is two.

Keep going: six, ten, twenty-two, forty-two, eighty-six, one hundred seventy.

For the tenth switch, five hundred twelve minus one hundred seventy is three hundred forty-two. It matches!

Pick this way when the divisor is three. The first way works for other divisors too.

## Common traps

Choice B, three hundred forty-one, is what you'd get if you forgot N equals zero. But all minuses is a real winner.

Choice D, three hundred forty-three, is what you'd get by adding a total of zero. But every total is odd, so zero never happens.

Choice A, two hundred fifty-six, is what you'd get if eight signs were free, and the last two were forced.

But if those eight already make a multiple of three, there are two ways to finish.

Choice E, five hundred twelve, is half of all the settings. But only about a third are multiples of three.

## Your turn: a variant

Your turn! Now there are six coefficients, from a five down to a zero. Each is one or negative one.

How many of these polynomials have P of two divisible by five?

Pause here, and find the lowest total first!

*(Pause and try it: 5 s countdown)*

The six values add up to sixty-three. So the lowest total is negative sixty-three.

The totals are the odd numbers from negative sixty-three to sixty-three, once each.

The positive multiples of five are five, fifteen, twenty-five, thirty-five, forty-five and fifty-five. That's six.

Swap every sign, and you get six more below zero.

Six plus six is twelve. So twelve polynomials work!

## Recap

Put a plus or a minus on one, two, four, eight, and so on. Every setting makes a different odd total.

They fill every odd number from the lowest to the highest. So just count the multiples you need.

Happy solving!
