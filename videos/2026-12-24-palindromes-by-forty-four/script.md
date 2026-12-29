# Which Palindromes Can 44 Divide? | AMC 8 Number Theory

## The question

Forty-four is a palindrome. Which bigger palindromes does it divide?

Hi, I'm Vantee.

Here's today's AMC 8-style question.

A palindrome reads the same forward and backward, like four, seven, seven, four.

How many four-digit palindromes are divisible by forty-four?

Choice A is ten, B is twenty, C is twenty-five, D is forty, and E is forty-five.

So forty-four has to go in evenly, with nothing left over.

And the first digit can't be zero, or the number isn't four digits long.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split forty-four

Welcome back! Forty-four is four times eleven, and four and eleven share no factor.

So forty-four divides a number exactly when four and eleven both divide it.

Start with eleven. Here's its test: go along the digits, taking turns to subtract and add.

If you land on zero, or any other multiple of eleven, then eleven divides the number.

Our palindrome is a, b, b, a. So that's a, minus b, plus b, minus a. Zero, every time!

So eleven divides every four-digit palindrome. Only the four is left to check.

## Solution 1: the test for four

Four divides a number exactly when it divides the last two digits. Here, those are b, then a.

The number must be even, and a isn't zero. So a is two, four, six or eight.

Ending in two, we have twelve, thirty-two, fifty-two, seventy-two and ninety-two. That's five endings.

The ones in between, like twenty-two, have two left over.

Ending in four: zero four, twenty-four, forty-four, sixty-four and eighty-four. Five more.

Ending in six: sixteen, thirty-six, fifty-six, seventy-six and ninety-six. Five again.

And eight: zero eight, twenty-eight, forty-eight, sixty-eight and eighty-eight. The last five.

So that's four last digits, with five ways each. Four times five is…

Twenty palindromes! Choice B.

## Solution 2: count the endings

Here's another way. The ending fixes everything. Ending in one, two? It must be two, one, one, two.

So count the endings that four divides. The biggest is ninety-six, four times twenty-four.

With zero zero as well, that makes twenty-five endings.

But a zero at the end means a zero in front. So zero zero, twenty, forty, sixty and eighty are out.

Twenty-five minus five is twenty. Same answer!

Pick this way when it's quicker to count everything, then remove a few.

## Common traps

Choice C, twenty-five, is what you'd get if you kept the five endings with a zero.

Choice D, forty, is what you'd get if you only checked for even: four last digits, times ten.

But two, two, two, two is even, and four doesn't divide it. Even isn't enough.

Choice E, forty-five, is half of all ninety palindromes. But we found only twenty that work.

Choice A, ten, is what you'd get if you missed the endings with an odd tens digit, like twelve.

## Your turn: six digits

Your turn! How many six-digit palindromes are divisible by forty-four?

Pause the video, and give it a try!

*(Pause and try it: 5 s countdown)*

## Six digits: the answer

Now it's a, b, c, c, b, a. Subtract and add in turn, and everything cancels to zero again.

So eleven always divides it, and only the four is left to check.

The last two digits are b, then a, just like before. That's twenty good endings.

The new digit, c, is free. It can be anything from zero to nine, so it has ten choices.

Twenty times ten is…

Two hundred palindromes!

## Recap

The big idea: split the divisor into parts that share no factor, then test each part.

And remember: eleven divides every palindrome with an even number of digits.

Now go and stump a friend with that one. See you soon!
