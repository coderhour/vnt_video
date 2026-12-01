# Equal Digits for 2024: How Many Bases? | AMC 10-Style Level 5

## The question

In base forty-five, two thousand twenty-four is forty-four, forty-four.

Surprise: in base two thousand twenty-three, it's just one, one!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: for how many whole numbers b, at least two, is two thousand twenty-four, written in base b,

a number with at least two digits that are all the same?

Choice A: seven. Choice B: eight. Choice C: nine. Choice D: fifteen. Choice E: sixteen.

In base b, every digit is a whole number less than b. Base ten uses zero to nine.

So forty-four is one single digit in base forty-five. We draw it in a box.

Our goal: count every base where two thousand twenty-four has two or more digits, all equal.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: test the divisors

Welcome back! Let's start with two equal digits. Call the digit a, in base b.

In base ten, seventy-seven is seven tens plus seven. That's seven times eleven.

In base b, the digits a, a mean a times b, plus a. That's a times the sum b plus one.

So two thousand twenty-four must equal a times b plus one.

And remember the rule: the digit a must be less than the base b.

Two thousand twenty-four is two cubed, times eleven, times twenty-three.

Its divisors: one, two, four, eight, eleven, twenty-two, twenty-three, forty-four,

then forty-six, eighty-eight, ninety-two, one hundred eighty-four, two hundred fifty-three, five hundred six, one thousand twelve, two thousand twenty-four.

Sixteen divisors, and each one could be b plus one. Let's test them.

Try b plus one equal to forty-six. Then b is forty-five, and a is forty-four.

Forty-four is less than forty-five. It works!

Try b plus one equal to forty-four. Then b is forty-three, but a is forty-six.

That digit is bigger than the base. It fails!

Smaller divisors make b even smaller and a even bigger, so they all fail.

From forty-six up, b gets bigger and a gets smaller, so all eight of those divisors work.

But wait! Could two thousand twenty-four have three or more equal digits?

Three digits a, a, a mean a times b squared, plus a times b, plus a.

That's a times the sum b squared plus b plus one.

Now, b squared plus b is b times b plus one: two numbers in a row, so it's even.

Add one, and b squared plus b plus one is always odd.

Two thousand twenty-four is eight times two hundred fifty-three. Its odd divisors are one, eleven, twenty-three and two hundred fifty-three.

But b squared plus b plus one starts at seven, then thirteen, twenty-one... It skips eleven, twenty-three and two hundred fifty-three.

Four or more digits needs b cubed at most two thousand twenty-four. So b is twelve or less.

Here's two thousand twenty-four in bases two to twelve. No row has all its digits equal.

So only the two-digit bases count. The answer is eight!

That's choice B. And base two thousand twenty-three from the start is one of the eight!

## Solution 2: pair up the divisors

Here's a faster way to count. Pair each divisor with its partner, like forty-four and forty-six.

The digit is less than b, so it's the smaller one. The bigger one is b plus one.

One catch: the two can't be next-door numbers, or the digit would equal the base.

Our closest pair is forty-four and forty-six, two apart. Forty-four is less than forty-five. Safe!

For divisors, two cubed gives four choices, eleven gives two, twenty-three gives two. Four times two times two is sixteen.

Sixteen divisors make eight pairs, and each pair gives exactly one base. Eight again!

When would you pick this way? When a number has too many divisors to test one by one.

## Common traps

Choice A, seven, is what you'd get if you skipped base two thousand twenty-three.

In that base, the digit is one, and b plus one is two thousand twenty-four. So it counts!

Choice C, nine, is what you'd get if you let b plus one be forty-four.

But then the digit is forty-six, and base forty-three only has digits up to forty-two.

Choice D, fifteen, is what you'd get if you used every divisor above one as b plus one.

That forgets to check that the digit is less than the base.

Choice E, sixteen, uses all sixteen divisors as b plus one. But one and two give base zero or one!

## Your turn: 2025

Your turn! For how many bases is two thousand twenty-five written with exactly two digits, both the same?

Hint: two thousand twenty-five is forty-five squared.

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## 2025: the answer

Two thousand twenty-five is forty-five squared, so it's three to the fourth times five squared.

Three to the fourth gives five choices, five squared gives three. Five times three is fifteen divisors.

Fifteen is odd, so one divisor has no partner.

That leaves seven pairs, like one and two thousand twenty-five. Each pair gives one base.

The odd one out is forty-five times forty-five. That's base forty-four, with digit forty-five. Too big!

So the answer is seven!

## Recap

Here's the big idea.

Equal digits a, a in base b means a times b plus one. So match b plus one to a divisor.

Then check that the digit is less than the base.

Now go try the variant again without me!
