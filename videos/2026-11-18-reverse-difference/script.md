# Flip It, Subtract: What Always Divides? | AMC 8 Number Theory

## The question

Flip any five-digit number and subtract. Every result hides the same big factor.

Here's the AMC 8-style question. Take a five-digit number N. Reverse its digits to get R.

What is the largest whole number that divides N minus R, for every five-digit N?

Choice A is nine, B is eleven, C is ninety-nine, D is one hundred one, and E is nine thousand nine hundred ninety-nine.

Hi, I'm Vantee.

So: one number that divides N minus R, for every N.

One catch: reverse ten thousand, and you get zero, zero, zero, zero, one. That's just one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: place value

Welcome back! Let's give the digits letters: a, b, c, d, e.

N equals ten thousand a, plus one thousand b, plus one hundred c, plus ten d, plus e.

R has the same digits backwards: ten thousand e, plus one thousand d, plus one hundred c, plus ten b, plus a.

Now subtract, place by place. Digit c is in the hundreds place both times. It cancels!

For digit a: ten thousand a, minus one a, leaves nine thousand nine hundred ninety-nine a.

Digit e goes the other way: we lose nine thousand nine hundred ninety-nine e.

Digits b and d work the same way. One thousand minus ten is nine hundred ninety.

Put it all together, and here's N minus R.

Now look for a factor both numbers share. Nine thousand nine hundred ninety-nine is ninety-nine times one hundred one.

And nine hundred ninety is ninety-nine times ten.

So ninety-nine goes into both parts. It divides N minus R, every single time!

## Solution 1: nothing bigger

But is ninety-nine the LARGEST? Let's test two numbers.

Reverse ten thousand to get one. The difference, nine thousand nine hundred ninety-nine, is ninety-nine times one hundred one.

Next, eleven thousand one. Reverse it, and you get ten thousand eleven.

The difference is nine hundred ninety: ninety-nine times ten.

Our answer must divide both. So it also divides nine thousand nine hundred ninety-nine, minus ten times nine hundred ninety.

That's exactly ninety-nine! So nothing bigger works.

The answer is ninety-nine! Choice C.

## Solution 2: divisibility rules

Here's a quicker way, with two divisibility rules.

First, nine. Ten, one hundred, one thousand: each place value is one more than a multiple of nine.

So any number, minus the sum of its digits, is a multiple of nine.

N and R have the same digits, so the same digit sum. Nine divides N minus R!

Next, eleven. Ten is one less than eleven, and one hundred is one more than ninety-nine. The place values take turns.

So start at the ones digit, and take turns adding and subtracting the digits.

Here's the eleven rule: any number, minus that alternating sum, is a multiple of eleven.

With five digits, the first and last digits both get a plus. So reversing keeps the same alternating sum, and eleven divides N minus R!

Nine and eleven share no factor except one, so nine times eleven, ninety-nine, divides it.

The same two tests rule out anything bigger. Know the rules? Skip the algebra.

## Common traps

Choice A, nine, comes from the digit-sum rule alone. It works, but it's not the largest.

Choice B, eleven, is what you'd get if you used only the alternating-sum rule.

Choice D, one hundred one, divides nine thousand nine hundred ninety-nine, but not nine hundred ninety.

Choice E, nine thousand nine hundred ninety-nine, is what you'd get from testing only ten thousand. Eleven thousand one breaks it.

Here's the habit: place value first, then test examples.

## Your turn: four digits

Your turn! FOUR-digit numbers now. What's the largest number that always divides N minus R?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

Place value again. For a and d: one thousand minus one is nine hundred ninety-nine. For b and c: one hundred minus ten is ninety.

So N minus R is nine hundred ninety-nine times a minus d, plus ninety times b minus c.

Nine hundred ninety-nine is nine times one hundred eleven. Ninety is nine times ten. So nine always divides.

Test it. One thousand flips to one: the difference is nine hundred ninety-nine.

One thousand one hundred one flips to one thousand eleven. The difference is ninety.

Anything dividing both divides nine hundred ninety-nine minus eleven times ninety, which is nine. So the answer is nine!

## Recap

The big idea: place value finds the shared factor. Examples rule out anything bigger.

Now go flip some numbers of your own. See you at the next one!
