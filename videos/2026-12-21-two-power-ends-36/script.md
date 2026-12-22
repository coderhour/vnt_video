# 2^36 Ends in 36. Who Else Does That? | AMC 10-Style Level 5

## The question

Two to the thirty-sixth ends in thirty-six!

Its own exponent, at the very end. Who else does that?

For how many whole numbers n from one to one thousand is two to the n minus n divisible by one hundred?

Choice A: one. B: five. C: ten. D: twenty. E: fifty.

Hi, I'm Vantee.

A difference divisible by one hundred ends in zero zero.

So two to the n and n must end in the same two digits.

Two to the thousandth has over three hundred digits. So we only track endings.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: last digits first

Let's start small. For n equals one, two minus one is one. That fails.

From n equals two on, two to the n is a multiple of four.

The difference is a multiple of one hundred, so it's a multiple of four too.

Then n is two to the n minus the difference. Both are multiples of four, so n is as well.

Now the last digit. Two to the fourth is sixteen. Two to the eighth is two hundred fifty-six.

For a multiple of four, two to the n is sixteen times sixteen times sixteen, and so on.

Six times six is thirty-six, which ends in six again. So the last digit stays six.

So n must end in six too, and be a multiple of four.

Endings like twenty-six or forty-six fail. The last two digits decide divisibility by four.

The endings that work are sixteen, thirty-six, fifty-six, seventy-six and ninety-six.

Next, let's make a list: the last two digits of each power of two.

To double, we only need the last two digits. Sixty-four doubled is one hundred twenty-eight, so keep twenty-eight.

Twenty-eight doubled is fifty-six. Then twelve, then twenty-four, and so on up to two to the twenty-second.

Two to the twenty-second ends in zero four, just like two to the second!

From there every step repeats. The pattern cycles every twenty steps.

Now our five endings. Each one is sixteen plus a multiple of twenty.

So two to the n always ends the same way as two to the sixteenth.

Two to the sixteenth is sixty-five thousand, five hundred thirty-six. It ends in thirty-six!

So n must end in thirty-six. Only one ending survives.

Thirty-six, one hundred thirty-six, and so on, up to nine hundred thirty-six.

One number in each hundred, so ten numbers in all. The answer is C, ten.

## Solution 2: split into four and twenty-five

Here's a second way, with remainders. One hundred is four times twenty-five.

A number is divisible by one hundred exactly when it's divisible by four and by twenty-five.

The four test we already did. So n is a multiple of four.

Anything divisible by twenty-five is divisible by five. So check five first.

Sixteen leaves remainder one by five. Multiply such numbers, and the remainder stays one.

So two to the n leaves remainder one, and n must leave remainder one too.

Multiples of four that leave one: sixteen, thirty-six, fifty-six. They come every twenty.

Remainders by twenty-five come from the last two digits. So they repeat every twenty too.

Two to the n leaves the same remainder as two to the sixteenth.

Sixty-five thousand, five hundred thirty-six leaves eleven when divided by twenty-five.

So the number n also leaves remainder eleven. That gives eleven, thirty-six, sixty-one or eighty-six in each hundred.

Which one is sixteen plus a multiple of twenty? Only thirty-six. Same answer, ten.

When would you pick this one? When the divisor isn't one hundred, and last digits can't help.

## Common traps

Choice A, one, is what you'd get if you stop at thirty-six. But each hundred has its own.

Choice B, five, counts the five endings from sixteen to ninety-six. Four of them fail the last test.

Choice D, twenty, is what you'd get if you only checked divisibility by fifty.

Then thirty-four sneaks in. Two to the thirty-fourth ends in eighty-four, and the gap is only fifty.

So two endings per hundred, thirty-four and thirty-six. Times ten hundreds, that's twenty.

Choice E, fifty, is what you'd get if you stop after the last digit: five endings per hundred.

## Your turn: a variant

Your turn! For how many n from one to five hundred is two to the n PLUS n divisible by one hundred?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Again n is a multiple of four, so two to the n ends in six.

Now the endings must add up to zero zero, so n ends in four.

Those endings are four, twenty-four, forty-four, sixty-four, eighty-four: each is four plus a multiple of twenty.

So two to the n ends like two to the fourth, in sixteen. Then n must end in eighty-four.

Eighty-four, one hundred eighty-four, up to four hundred eighty-four. That's five numbers.

## Recap

The big idea: never compute giant powers. Track only their last digits.

The endings repeat in a cycle, so check one cycle, then count the matches.

Keep that pencil moving!
