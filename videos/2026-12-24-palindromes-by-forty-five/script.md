# 5-Digit Palindromes and the 45 Test

## The question

Forwards or backwards, it's the same number. Does forty-five divide it?

Hi, I'm Vantee.

Here's today's AMC 8-style question: how many five-digit palindromes are multiples of forty-five?

Is it nine, ten, eleven, twenty, or twenty-two?

A palindrome reads the same both ways, like one, two, three, two, one.

So the first digit matches the last, and the second matches the fourth. The middle is free.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the five test, then the nine test

Welcome back! Forty-five is five times nine, and five and nine share no factors.

So a multiple of forty-five passes two tests: the five test and the nine test.

Five first. The last digit must be zero or five. But the first digit matches it!

A number can't start with zero. So our palindrome starts and ends with five.

Now the nine test: the digits must add to a multiple of nine.

The two fives make ten. The second digit shows up twice, so it adds double. Then add the middle.

Say the second digit is zero. Then we have ten, and the middle must be eight, to reach eighteen.

If the second digit is one, we have twelve, so the middle is six. Two gives four, and three gives two.

Now try four. Ten plus two fours is eighteen, already a multiple of nine!

So the middle can be zero. Or it can be nine, for twenty-seven. Both work!

Five: twenty so far, so the middle is seven. Six gives five, seven gives three, and eight gives one.

Nine: twenty-eight so far, so the middle is eight, for thirty-six.

Two middles must be nine apart, so they're zero and nine. Only the four lets zero work.

Ten second digits, one middle each, and one extra for the four. That makes

Eleven palindromes! Choice C.

## Solution 2: pick the target sum

Here's another way: start from the total. The two fives give ten, and the other three digits add at most twenty-seven.

So the total is between ten and thirty-seven. It must be eighteen, twenty-seven, or thirty-six.

For eighteen, we need eight more: the second digit doubled, plus the middle.

Doubling makes an even number, so the middle must be even: zero, two, four, six, or eight.

Each of those middles leaves just one second digit. So that's five ways.

For twenty-seven, we need seventeen more. Now the middle must be odd: one, three, five, seven, or nine. Five ways.

For thirty-six, we need twenty-six more. Two nines and an eight do it, and a smaller pair falls short. One way.

Five plus five plus one is eleven again! Pick this way when only a few totals are possible.

## Common traps

Choice B, ten, gives every second digit just one middle. It misses that four has two.

Choice A, nine, leaves out both palindromes with a four in second place.

Choice D, twenty, gives every second digit two middles. But only four gets two.

Choice E, twenty-two, is what you'd get if you counted each one twice, forwards and backwards.

But backwards, a palindrome is the same number.

## Your turn: fifteen

Your turn! How many five-digit palindromes are multiples of fifteen?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Fifteen: the answer

Fifteen is five times three. So it starts and ends with five again, and the digits add to a multiple of three.

If the second digit is one, four or seven, we already have twelve, eighteen or twenty-four.

Those are multiples of three, so the middle can be zero, three, six or nine. Three times four is twelve.

With the other seven second digits, we're off by one or two. Then three middles work, like two, five and eight.

Seven times three is twenty-one. Twelve plus twenty-one is

Thirty-three palindromes!

## Recap

The big idea: let the five test lock the outside digits, then let the nine test pick the inside.

And when zero works, check nine too.

Spot a palindrome on a clock today, and test it! Catch you later!
