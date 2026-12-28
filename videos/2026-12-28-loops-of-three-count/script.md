# 1/n in Blocks of 3: How Many? | AMC 10 Repeating Decimals

## The question

One over seven loops after six digits. Which fractions like it loop after exactly three?

Hi, I'm Vantee.

Here's today's AMC 10-style puzzle. Take positive whole numbers n with no factor two or five.

For how many of them does one over n have a shortest repeating block of exactly three digits?

Choice A: two. Choice B: four. Choice C: five. Choice D: six. Choice E: eight.

One over seven repeats one four two eight five seven, so its shortest block has six digits.

Twelve digits repeat too, but only the shortest block counts.

Why no two or five? They delay the start. One over six is zero point one, then sixes forever.

Without them, the block starts right after the point.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: turn the block into nines

Welcome back! Say the decimal for one over n repeats a block called K, where K has three digits.

Multiply one over the number n by one thousand. One block jumps in front of the point, and the tail stays the same.

Subtract one over n, and the tails cancel. Nine hundred ninety-nine over n equals K.

So n times K is nine hundred ninety-nine. That means n must divide nine hundred ninety-nine!

Factor it. Nine hundred ninety-nine is twenty-seven times thirty-seven.

Its divisors are one, three, nine, twenty-seven, thirty-seven, one hundred eleven, three hundred thirty-three and nine hundred ninety-nine.

It works backwards too. If n times K is nine hundred ninety-nine, then one over n repeats K.

But are all of those blocks as short as they can be? Let's check.

Exactly three means the shortest block. One over nine is zero point one one one, repeating.

One one one repeats too, but the shortest block is just one digit. So nine doesn't count.

Same subtraction, but with ten: a one-digit block means n divides nine.

So cross out three and nine. Cross out one too, because one over one is just one.

Two-digit blocks can't fit evenly into three digits, so nothing else gets crossed out.

Twenty-seven, thirty-seven, one hundred eleven, three hundred thirty-three and nine hundred ninety-nine stay.

Check: one over twenty-seven repeats zero three seven. One over thirty-seven repeats zero two seven.

The other blocks are zero zero nine, zero zero three and zero zero one. All three digits long!

So the number of values that work is…

Five! Choice C.

## Solution 2: remainders and a grid

Here's another way. Do the long division for one over n, and watch only the remainders.

Each step, write a zero after the remainder and divide. Back to one? The digits start over.

Three steps turn one into one thousand. If that leaves one, n divides nine hundred ninety-nine.

But if ten already leaves one, n divides nine, and the loop closes after just one step.

Now count without a list. Twenty-seven is three times three times three, and thirty-seven is prime.

A divisor can use no threes, one, two or all three. That's four choices.

Thirty-seven is either in or out. That's two choices, and four times two is eight divisors.

With thirty-seven in, the number can't divide nine. So all four of those count.

With thirty-seven out, we have one, three, nine and twenty-seven. Only twenty-seven doesn't divide nine.

Four plus one is five. The same answer!

Pick this way when the list of divisors would get long.

## Common traps

Choice E, eight, is what you'd get if you counted every divisor of nine hundred ninety-nine.

But one, three and nine divide nine, so they never have a three-digit shortest block.

Choice D, six, is what you'd get if you crossed out one and nine, but kept three.

But one over three is zero point three, repeating. One digit, not three.

Choice B, four, is what you'd get if you forgot nine hundred ninety-nine itself. Its block is zero zero one.

Choice A, two, is what you'd get if you stopped at twenty-seven and thirty-seven, and missed the bigger divisors.

## Your turn: a two-digit block

Your turn! Again, n has no factor two or five.

For how many n does one over n have a shortest block of exactly two digits?

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

With a two-digit block, n times the block is ninety-nine. So n divides ninety-nine.

Its divisors are one, three, nine, eleven, thirty-three and ninety-nine.

One, three and nine divide nine, so cross them out. How many are left?

Three numbers!

One over eleven repeats zero nine, one over thirty-three repeats zero three, and one over ninety-nine repeats zero one.

## Recap

The big idea: for a three-digit block, n without its twos and fives divides nine hundred ninety-nine, but not nine.

List the divisors, then cross out the ones with a shorter block.

Keep that pencil moving!
