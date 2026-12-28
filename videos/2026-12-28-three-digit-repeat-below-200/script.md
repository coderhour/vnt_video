# Repeating Block of Three Digits | AMC 10-Style Level 5

## The question

One over twenty-seven repeats zero three seven. One over thirty-seven repeats zero two seven!

So which other fractions do that? Here's today's AMC 10-style puzzle.

For how many positive whole numbers n, below two hundred,

does the decimal for one over n have a repeating block of exactly three digits?

Choice A, three. Choice B, seven. Choice C, nine.

Choice D, eleven. Or choice E, thirteen.

Hi, I'm Vantee.

The block is the SHORTEST string that repeats. One third is zero point three three three, forever.

Its block is just the single digit three, even though three three three also repeats.

So we want every n below two hundred where the smallest block of one over n has three digits.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the nines test

Welcome back! Warm-up: one over thirty-seven is zero point zero two seven, repeating.

Its block has three digits, so n equals thirty-seven counts.

Now one over seventy-four. That's one over thirty-seven, cut in half.

It's zero point zero, and then one three five repeats. Still three digits!

Why? Ten times one over seventy-four is five over thirty-seven. The two is gone!

Factors of two and five only delay the start. They never change the block length.

So strip every two and five out of n. What's left, call it the core, decides everything.

Now the nines rule. Multiply a three-digit repeat by one thousand, and it slides over one whole block.

Subtract the original, and nine hundred ninety-nine copies of it equal the block.

So one over the core equals the block over nine hundred ninety-nine.

Flip it around: the core number times the block equals nine hundred ninety-nine. So the core number divides it!

Nine hundred ninety-nine is twenty-seven times thirty-seven.

Twenty-seven is three times three times three, and thirty-seven is prime.

Its divisors below two hundred: one, three, nine, twenty-seven, thirty-seven, and three times thirty-seven, which is one hundred eleven.

They all repeat every three digits, but some have a SHORTER block. It must fit evenly into three.

Two digits won't fit. One digit will, and then the core divides nine. Cross out one, three and nine.

Three cores survive: twenty-seven, thirty-seven and one hundred eleven.

Now put the twos and fives back, staying below two hundred.

We can multiply by two, four or five. Even eight times twenty-seven is too big: two hundred sixteen.

Twenty-seven gives twenty-seven, fifty-four, one hundred eight and one hundred thirty-five. That's four numbers.

Thirty-seven gives thirty-seven, seventy-four, one hundred forty-eight and one hundred eighty-five. Four more!

One hundred eleven gives just itself, because two hundred twenty-two is too big.

Four plus four plus one is nine. The answer is nine, choice C!

## Solution 2: the remainder clock

Here's a second way to check each core number: the remainder clock.

Do the long division of one by thirty-seven, and watch only the remainders.

Ten is too small, so ten stays. One hundred leaves twenty-six. Two hundred sixty leaves one.

We're back to one after three steps. Same remainder means the same digits again, so the block is three.

Twenty-seven runs one, ten, nineteen, then back to one. Three steps again.

One hundred eleven runs one, ten, one hundred, then one. Three steps!

But nine goes from one straight back to one. A single step, so nine is out.

When would you pick this one? To check a single core fast. The nines test finds them all.

## Common traps

Choice A, three, counts only the three cores. It forgets to put the twos and fives back.

Choice B, seven, is what you'd get leaving out two multiples of five: one hundred thirty-five and one hundred eighty-five.

Choice D, eleven, is what you'd get letting two hundred sixteen and two hundred twenty-two slip in.

Their blocks do have three digits, but they're past the limit.

Choice E, thirteen, is what you'd get counting up to three hundred. That adds two hundred seventy and two hundred ninety-six too.

## Your turn: a four-digit block

Your turn! For how many n below one thousand does one over n have a shortest block of exactly four digits?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Four digits means the core divides four nines, which is ninety-nine times one hundred one.

A shorter block has one or two digits, so its core divides ninety-nine. Cross those out.

One hundred one is prime, so every core left is a multiple of it: one hundred one, three hundred three and nine hundred nine.

The first gives one hundred one, two hundred two, four hundred four, five hundred five and eight hundred eight.

The second gives three hundred three and six hundred six. The third gives just nine hundred nine.

Five plus two plus one makes eight numbers!

## Recap

First, strip the twos and fives from n. They only delay the start.

Then the block length is the fewest nines the core number divides.

Happy solving!
