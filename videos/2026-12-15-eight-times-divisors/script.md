# 80 Has 10 Divisors. Who Else? | AMC 10 Number Theory

## The question

Eighty has exactly ten divisors. And eighty is eight times ten!

Which other numbers pull the same trick?

Let d of n be the number of positive divisors of n.

What is the sum of all positive integers n with n equal to eight times d of n?

Hi, I'm Vantee.

So n must be exactly eight times its own divisor count.

Eighty works. We need every number that works, added up.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Find a ceiling, then list

Strategy one: find a ceiling, then make a list.

Divisors come in pairs. For eighty: one and eighty, two and forty, four and twenty.

In every pair, the smaller partner is at most root n.

So there are at most root n pairs, and at most two root n divisors.

Then n, which is eight times d of n, is at most sixteen root n.

Divide both sides by root n: root n is at most sixteen.

So n is at most two hundred fifty-six. That's our ceiling!

Write n as eight times t. Then t is the divisor count, from one to thirty-two.

If t is odd, every divisor of n is one, two, four or eight, times an odd divisor of t.

So n has four times as many divisors as t: an even count. But t is odd. No match!

That leaves sixteen candidates: sixteen, thirty-two, and so on, up to two hundred fifty-six.

For each one, compare its divisor count with n over eight.

Sixteen has five divisors, but needs two. Thirty-two has six, but needs four.

Eighty has ten divisors, and eighty over eight is ten. A match!

Ninety-six has twelve divisors, and ninety-six over eight is twelve. Another match!

Every other candidate misses. Eighty plus ninety-six is one hundred seventy-six: choice D!

## Solution 2: Split off the twos

Strategy two: split n into its twos and its odd part.

Write n as two to the a, times an odd number k.

Eight divides n, so a is at least three.

Each divisor of n is a power of two, from one up to two to the a, times a divisor of k.

That's a plus one choices for the twos, times d of k choices for the odd part.

So two to the a times k equals eight times a plus one, times d of k.

Cancel the eight: two to the a minus three, times k, equals a plus one, times d of k.

When a is three: k equals four times d of k. But k is odd, and four times anything is even. No!

When a is four: two k equals five times d of k. So five divides k.

Our pair rule says d of k is at most two root k. So k is at most twenty-five.

Check five, fifteen and twenty-five. Only five works: ten equals ten. So n is eighty.

When a is five: two k equals three times d of k. So three divides k, and k is at most nine.

Three works: six equals six. Nine fails. So n is thirty-two times three, ninety-six.

What about a of six or more? Compare two to the a minus three with a plus one.

At six, it's eight against seven. After that, the left doubles while the right grows by one.

And k is at least d of k, since its divisors all lie between one and k.

So the left side always wins. No more solutions: eighty plus ninety-six again!

When would you pick this one? When you know a prime that must divide n.

## Common traps

Choice A, eighty, is what you'd get if you found the case a equals four and stopped.

Choice B, ninety-six, is the same slip the other way: it misses eighty.

Choice C, one hundred twenty-eight, is a tempting power of two. But it has eight divisors.

Eight times eight is sixty-four, not one hundred twenty-eight.

Choice E, two hundred fifty-six, is our ceiling, not a solution. It has nine divisors.

Eight times nine is seventy-two, far from two hundred fifty-six.

## Your turn: a variant

Your turn! Find every n with n equal to four times d of n.

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Split off the twos: n is two to the a, times an odd k. Four divides n, so a is at least two.

Cancel the four: two to the a minus two, times k, equals a plus one, times d of k.

When a is two: k equals three times d of k. So three divides k, and k is at most thirty-six.

Among three, nine, fifteen, and up to thirty-three, only nine works. Nine has three divisors!

When a is three: k equals two times d of k, an even number. But k is odd. No!

When a is four: four k equals five times d of k, so k is a multiple of five, at most six. Five fails: twenty is not ten.

So n is four times nine, thirty-six. It has nine divisors, and four times nine is thirty-six!

## Recap

Split off the prime you know divides n, then compare sizes.

Divisor counts grow slowly, so only small cases survive.

Keep that pencil moving!
