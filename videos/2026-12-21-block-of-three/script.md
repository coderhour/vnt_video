# Smallest n With a 3-Digit Repeat | AMC 8-Style Level 5

## The question

Adele divides one by ninety-seven: ninety-six digits go by before it repeats!

Hi, I'm Vantee.

Here's today's AMC 8-style puzzle. What is the smallest positive whole number n,

so that one over n has a repeating block of exactly three digits?

Choice A: three. Choice B: seven. Choice C: eleven. Choice D: thirteen. Choice E: twenty-seven.

Exactly three means the shortest block. One over nine is zero point one one one, repeating.

One one one repeats too, but the shortest block is just one digit. So nine doesn't count.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: long division, choice by choice

Welcome back! Let's divide one by each choice, smallest first, and watch only the remainders.

Each step, write a zero after the remainder and divide. Back to one? The digits start over.

Start with three. Ten divided by three is three, remainder one. One step, so a one-digit block.

Now seven. Ten gives remainder three, thirty gives two, twenty gives six.

Sixty leaves four. Forty leaves five. Fifty leaves one. Six steps, so a six-digit block.

For eleven, ten leaves ten, then one hundred leaves one. Two steps, so two digits, zero nine.

Thirteen: ten, nine, twelve, three, four, then one. Another loop of six steps!

Last, twenty-seven. Ten leaves ten, because twenty-seven doesn't fit, so the first digit is zero.

One hundred divided by twenty-seven is three, remainder nineteen.

One hundred ninety divided by twenty-seven is seven, remainder one. Back to one after three steps!

The digits were zero, three, seven. So one over twenty-seven is zero point zero three seven, repeating.

Three, seven, eleven and thirteen all fail. So the smallest choice that works is…

Twenty-seven! Choice E.

## Solution 2: why nothing smaller works

Could a smaller number outside the choices work? Say the block K starts right after the point.

Multiply one over the number n by one thousand. One block jumps in front of the point, and the tail stays the same.

Subtract one over n, and the tails cancel. Nine hundred ninety-nine over n equals K.

So n times K is nine hundred ninety-nine. That means n must divide nine hundred ninety-nine!

Factor it. Nine hundred ninety-nine is twenty-seven times thirty-seven.

Its divisors are one, three, nine, twenty-seven, thirty-seven, one hundred eleven, three hundred thirty-three and nine hundred ninety-nine.

Three and nine also divide nine, so their blocks shrink to one digit. And one over one is just one.

Next comes twenty-seven. Thirty-seven works too, as zero point zero two seven, repeating, but it's bigger.

Twos and fives in n only delay the start. One over six is zero point one, then sixes forever.

They never change the block's length, they just make n bigger. So nothing below twenty-seven works.

Pick this way to be sure no number outside the choices sneaks in.

## Common traps

Choice A, three, is the trap of checking only that three divides nine hundred ninety-nine.

It does, but one over three is zero point three, repeating. One digit, not three.

Choice B, seven, repeats one four two eight five seven. That block has six digits.

Choice C, eleven, repeats just zero nine. That's two digits.

Choice D, thirteen, repeats zero seven six nine two three. Six digits again.

Seven and thirteen divide six nines, nine hundred ninety-nine thousand, nine hundred ninety-nine. Not three nines!

## Your turn: a four-digit block

Your turn! Now find the smallest n where one over n has a repeating block of exactly four digits.

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

## Four-digit block: the answer

A block of four digits sits over four nines, nine thousand nine hundred ninety-nine. Without twos and fives, n divides it.

Factor it. Nine thousand nine hundred ninety-nine is ninety-nine times one hundred one.

But blocks of one or two digits fit into four, too. Those values of n divide ninety-nine.

So cross out the divisors of ninety-nine. The smallest divisor left is…

One hundred one!

Check: one over one hundred one is zero point zero zero nine nine, repeating. Great job if you got it!

## Recap

The big idea: for a three-digit block, n without its twos and fives divides nine hundred ninety-nine, but not nine.

Grab a pencil tonight, divide one by forty-one, and count its block. Have fun with it!
