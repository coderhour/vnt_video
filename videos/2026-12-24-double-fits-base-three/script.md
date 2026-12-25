# Double It in Base 3: Same Length? | AMC 10 Number Theory

## The question

A scoreboard shows only the digits zero, one and two.

Double the score. Does it need an extra digit?

For how many integers n from one to two thousand twenty-five

do n and two n have the same number of digits in base three?

Choice A: three hundred sixty-five. B: five hundred forty-nine. C: five hundred fifty. D: five hundred fifty-one. E: one thousand ninety-three.

Hi, I'm Vantee.

In base three, each place is worth three times the place to its right.

Take four. In base three it's one, one. Double it: eight is two, two. Still two digits, so four counts.

Now take five: that's one, two. Its double, ten, is one, zero, one. Three digits, so five fails.

How many numbers are like four?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: one length at a time

Let's start small, with the numbers that have three digits in base three.

They run from one, zero, zero, which is nine, to two, two, two, which is twenty-six.

So the double has to be twenty-six or less.

Half of twenty-six is thirteen. And thirteen in base three is one, one, one!

So nine, ten, eleven, twelve and thirteen all work. That's five numbers.

The same thing happens for every length.

The first number is a one followed by zeros. That's a power of three.

The last number that works is all ones.

Its double is all twos, the biggest number of that length. Go one higher, and the double spills over.

Now let's make a table. With one digit, only the number one works.

With two digits, three and four work. With three digits, we found five numbers.

With four digits, it's twenty-seven to forty. That's fourteen numbers.

With five digits, eighty-one to one hundred twenty-one. That's forty-one numbers.

With six digits, two hundred forty-three to three hundred sixty-four. That's one hundred twenty-two numbers.

With seven digits, seven hundred twenty-nine to one thousand ninety-three. That's three hundred sixty-five numbers.

From there up to two thousand twenty-five, every number has seven digits, but its double has eight.

Add up the whole column, and we get five hundred fifty. The answer is C!

## Solution 2: look at the first digit

Here's a faster way. In base three, the first digit is one or two.

If it's two, doubling makes at least four in that place. That always spills over.

So the first digit must be one. But is that enough?

Take the nine numbers with three digits that start with one. Line them up in order.

Up to one, one, one, the double fits. Right after it, the double spills over.

All ones sits exactly in the middle: four numbers before it, and four after it.

So take nine, add one, and cut it in half. Five numbers work!

For each length, the numbers starting with one come in a power of three: one, three, nine, up to seven hundred twenty-nine.

Those seven powers add up to one thousand ninety-three.

Add one for each of the seven lengths: one thousand one hundred. Half of that is five hundred fifty!

When would you pick this way? When the limit doesn't cut through the numbers starting with one.

## Common traps

Choice A, three hundred sixty-five, counts only the numbers with seven digits. The shorter ones count too!

Choice E, one thousand ninety-three, is the largest number that works. It's not how many work.

Remember five? It's below one thousand ninety-three, and it fails.

Choice B, five hundred forty-nine, is what you'd get if you forgot the number one.

One doubles to two, and that's still one digit. So one counts.

Choice D, five hundred fifty-one, is what you'd get if you also counted zero. But n starts at one.

## Your turn: a variant

Your turn. Same question, but now n goes from one to one hundred.

How many of them keep the same number of digits in base three when doubled?

Pause the video, and watch where the limit lands!

*(Pause and try it: 5 s countdown)*

The lengths one to four fit completely: one plus two plus five plus fourteen is twenty-two.

With five digits, the numbers that work run from eighty-one to one hundred twenty-one.

But this time we stop at one hundred. From eighty-one to one hundred is twenty numbers.

Twenty-two plus twenty is forty-two!

## Recap

The big idea: fix the number of digits, and find the last number whose double still fits.

In base three, that number is all ones. Then add up the counts for every length.

Keep that pencil moving!
