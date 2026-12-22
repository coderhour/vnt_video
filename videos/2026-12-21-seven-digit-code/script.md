# 7-Digit Code, All 4 Keys: How Many? | AMC 10 Counting

## The question

Maya's lock needs a seven-digit code from just four keys.

Hi, I'm Vantee.

How many strings of seven digits, each digit one, two, three or four,

use all four digits and never have two equal digits next to each other?

Rule one: every digit from one to four shows up at least once.

Rule two: no digit sits right next to a copy of itself. One, one is not allowed.

So one two one three four one four works. One two three two one three two fails: it has no four.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Count, then remove

Rule one is the hard one. So let's set it aside and use rule two only.

The first digit can be any of the four keys: four choices.

Each next digit can be anything except the one right before it: three choices.

Four times three to the sixth: two thousand nine hundred sixteen strings.

Now remove the strings that break rule one. Let's sort them by how many digits they use.

Just one digit? Seven of the same in a row breaks rule two. Zero strings.

Exactly two digits, like one and two? They must take turns: one, two, one, two, and so on.

Four keys make six pairs, and either digit can go first. Six times two: twelve strings.

Exactly three digits? First pick the digit that's left out: four ways.

Say four is left out. Rule two with three keys gives three times two to the sixth.

That's one hundred ninety-two strings. But six of them just take turns, two for each pair.

So one hundred eighty-six use exactly three digits. Times four: seven hundred forty-four.

Remove both buckets: two thousand nine hundred sixteen, minus seven hundred forty-four, minus twelve.

That leaves two thousand one hundred sixty. The answer is C!

## Solution 2: Inclusion-exclusion

Here's a faster recipe. Count the strings with no four: one hundred ninety-two, like before.

The same goes for leaving out one, two or three.

Subtract four times one hundred ninety-two: seven hundred sixty-eight.

But look at one two one two one two one. It has no three AND no four.

So it was subtracted twice. Every string that takes turns was.

Add each one back once: six pairs times two is twelve strings.

Missing three digits at once means one digit only. That's impossible.

Two thousand nine hundred sixteen, minus seven hundred sixty-eight, plus twelve: two thousand one hundred sixty again!

Pick this recipe for longer codes or more keys. Pick the buckets to see exactly what gets removed.

## Common traps

Choice E, two thousand nine hundred sixteen, forgets rule one. It's our count before removing anything.

Choice B, two thousand one hundred forty-eight, subtracts seven hundred sixty-eight and stops.

It never adds back the twelve strings that take turns, which were subtracted twice.

Choice D, two thousand one hundred eighty-four, is what you'd get if you mixed the two methods.

It removes the exact three-digit bucket, seven hundred forty-four, then still adds twelve back.

In the bucket method, the twelve were never removed twice. They must be subtracted.

Choice A, one thousand six hundred eighty, is what you'd get if the first and last digits also had to differ.

That's the count for seven digits bent into a circle. Our code is a straight line.

So a code like one two three four two three one starts and ends the same, and still counts.

## Your turn

Your turn. Now the code has just five digits, from the keys one, two, three and four.

It must use all four keys, with no equal neighbors. How many codes?

Pause the video and try it with inclusion-exclusion!

*(Pause and try it: 5 s countdown)*

Rule two alone: four times three to the fourth, three hundred twenty-four.

No four: three times two to the fourth, forty-eight. Four ways to pick the missing digit: one hundred ninety-two.

Add back the twelve take-turns strings, two for each of the six pairs.

Three hundred twenty-four, minus one hundred ninety-two, plus twelve: one hundred forty-four!

## Recap

When a question says use every digit, count without that rule first.

Then remove the strings that miss a digit, and add back the ones you removed twice.

Happy solving!
