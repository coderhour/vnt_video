# Multiples of Five With a Repeated Digit | AMC 8-Style Level 4

## The question

Two, two, one, five: a number with twins inside!

Hi, I'm Vantee.

How many four-digit multiples of five have at least two digits that are the same?

Is it five hundred four, seven hundred ninety-two, or eight hundred forty-eight?

Or is it nine hundred fifty-two, or one thousand two hundred ninety-six?

A multiple of five ends in zero or five.

At least two the same means twins, triplets, or all four. Twins don't have to be neighbors.

So five two three five counts. Three seven two zero doesn't.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the opposite

Welcome back! Twins, triplets, all four the same: that's a lot of cases.

The opposite is just one case: all different digits. Count those, then subtract from the total.

First, the total: nine choices for the first digit, ten for each middle digit, and two for the last.

Nine times ten times ten times two is one thousand eight hundred.

Now make all the digits different. The last digit has the strictest rule, so split by it.

Ending in zero: that leaves nine choices for the first digit, then eight, then seven.

Nine times eight times seven is five hundred four.

Ending in five: the first digit can't be five, and it can't be zero. Eight choices.

The second digit can't be five or the first digit. But zero is allowed now! Eight choices again.

The third digit must avoid the three digits already used. Seven choices.

Eight times eight times seven is four hundred forty-eight.

Five hundred four plus four hundred forty-eight is nine hundred fifty-two numbers with no repeats.

Now take them away from one thousand eight hundred. That leaves

Eight hundred forty-eight numbers! Choice C.

## Solution 2: count the twins directly

We can also count the twins directly. Look at the first and last digits.

If both are five, we already have twins. The middle two can be anything: ten times ten, one hundred numbers.

If not, a zero ending allows nine first digits, and a five ending allows eight. That's seventeen pairs.

Now the second digit. If it copies either end, the third digit is free: two times ten, twenty ways.

If it's one of the eight other digits, the third must copy one of three digits: eight times three, twenty-four ways.

That's forty-four ways for each pair. Seventeen times forty-four is seven hundred forty-eight.

Add the one hundred, and we get eight hundred forty-eight again!

When would you count the opposite? When you see at least, and the opposite is just one case.

## Common traps

Choice D, nine hundred fifty-two, counts the numbers with all digits different. That's the opposite!

Choice A, five hundred four, counts only the all-different numbers that end in zero.

Choice E, one thousand two hundred ninety-six, is what you'd get if you took away only those five hundred four.

Choice B, seven hundred ninety-two, is what you'd get if you took away five hundred four for each ending.

But ending in five gives fewer, because zero is still banned from the front.

## Your turn: three-digit even numbers

Your turn! How many three-digit even numbers have at least two digits that are the same?

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

## Three-digit even numbers: the answer

In total, nine times ten times five is four hundred fifty even numbers.

All different, ending in zero: nine times eight is seventy-two.

Ending in two, four, six or eight: eight times eight for each one. Four times sixty-four is two hundred fifty-six.

Take both groups away from four hundred fifty, and you get

One hundred twenty-two numbers!

## Recap

The big idea: to count repeats, count the numbers with all digits different, and subtract.

Split by the last digit, because ending in zero frees up the first digit.

Check the next price tag you see for twins. Catch you next time!
