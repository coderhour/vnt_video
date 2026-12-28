# 1/88: Which Digits Loop? | AMC 10-Style Level 5

## The question

One over eighty-eight starts out messy. Then it repeats thirty-six, thirty-six, forever!

How many fractions fall into a two-digit loop? Here's today's AMC 10-style puzzle.

For how many positive whole numbers n, under one hundred,

does one over n have a shortest repeating block of exactly two digits?

For example, one over twenty-two counts. It's zero point zero, and then four five repeats.

Choice A, three. Choice B, five. Choice C, six.

Choice D, eight. Or choice E, nine.

Hi, I'm Vantee.

Shortest block matters. One third is zero point three three three, forever.

Its block is just the single digit three, even though three three also repeats.

So one third does NOT count. We need a smallest block of exactly two digits.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the nines test

Welcome back! Warm-up: one over eleven is zero point zero nine, zero nine, repeating.

Its block has two digits, so n equals eleven counts.

Now one over twenty-two. Multiply top and bottom by five: it's five over one hundred ten.

That's five elevenths, zero point four five repeating, slid over one place. Still two digits!

Factors of two and five only delay the start. They never change the block length.

So strip every two and five out of n. What's left, call it the core, decides everything.

Now the nines rule. A two-digit block repeating is that block over ninety-nine.

Here's why. Multiply by one hundred, and the decimal slides over two places.

Subtract the original. The tails cancel, so ninety-nine copies equal the block.

So one over the core equals the block over ninety-nine.

Flip it around: the core number times the block equals ninety-nine. So the core number divides it!

It works backwards too: one over thirty-three is three over ninety-nine, so zero three repeats.

Two digits means the core divides ninety-nine, which is nine times eleven.

Its divisors are one, three, nine, eleven, thirty-three and ninety-nine.

But three and nine divide nine, so their block is just ONE digit. Cross them out.

Core one means only twos and fives, like one half. Those decimals stop. Cross it out too.

Three cores survive: eleven, thirty-three and ninety-nine.

Now put the twos and fives back, staying under one hundred.

Eleven gives eleven, twenty-two, forty-four, eighty-eight and fifty-five.

That's five numbers. One hundred ten would be too big.

Thirty-three gives thirty-three and sixty-six. Ninety-nine gives just ninety-nine.

Five plus two plus one is eight. The answer is eight, choice D!

## Solution 2: multiples of eleven

Here's a faster way. The core divides ninety-nine, but not nine. So it needs the eleven!

That makes n a multiple of eleven: eleven times one, up to eleven times nine.

Strip that multiplier too. What's left of it has to divide nine.

One, two, four, five and eight all strip down to one. Good!

Three and six strip down to three. Nine stays nine. Good again!

But seven stays seven, and seven doesn't divide nine. So seventy-seven is out.

Nine multiples minus one leaves eight. Same answer!

When would you pick this one? When every core that works shares one prime, like eleven.

## Common traps

Choice E, nine, counts every multiple of eleven under one hundred.

But one over seventy-seven repeats zero one two nine eight seven. That's six digits!

Choice A, three, counts only the three cores. It forgets to put the twos and fives back.

Choice B, five, is what you'd get stopping after the core eleven. The other two cores are missing.

Choice C, six, is what you'd get counting all six divisors of ninety-nine.

## Your turn: a three-digit block

Your turn! For how many n under one hundred is the shortest block of one over n exactly three digits?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Three digits means the core divides nine hundred ninety-nine.

Nine hundred ninety-nine is twenty-seven times thirty-seven.

Under one hundred, its divisors are one, three, nine, twenty-seven and thirty-seven.

One, three and nine go out, just like before. The other two don't divide nine or ninety-nine.

Twenty-seven gives twenty-seven and fifty-four. Thirty-seven gives thirty-seven and seventy-four.

Two plus two makes four numbers!

## Recap

First, strip the twos and fives from n. They only delay the start.

Then the block length is the fewest nines the core number divides.

See you at the next one!
