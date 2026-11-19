# Digits That Never Decrease | AMC 8-Style Level 5

## The question

Four hundred ninety-five counts only the four-digit numbers. Shorter numbers count too!

How many positive whole numbers less than ten thousand have digits that never decrease, left to right?

Like one two two four, or just seven. Here are the choices.

Hi, I'm Vantee.

Never decrease means each digit is the same as the one before it, or bigger.

Below ten thousand means one, two, three or four digits. We count every length.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: build a table

Welcome back! First, can a zero ever show up?

The first digit can't be zero, and no digit after it can be smaller. So no zeros at all!

Let's build a table. Each row is a length, and each column is the first digit.

With one digit, all nine digits one through nine work. That's nine numbers, one in each column.

Two digits starting with one: the second digit can be one through nine. Nine ways.

Starting with two: eight ways. Then seven, six, down to one. Nine plus eight, down to one, is forty-five.

Here's the trick for longer numbers. Take three digits that start with seven.

Then comes a pair that starts with seven, eight or nine. The two-digit row says three, two, one. Six!

So each entry adds up the row above, from its own column to the right.

Running totals from the right: one, three, six, ten, fifteen, twenty-one, twenty-eight, thirty-six, forty-five.

Add the row: one hundred sixty-five three-digit numbers.

Four digits, same trick: running totals of the three-digit row, from the right.

That's one, four, ten, twenty, thirty-five, fifty-six, eighty-four, one hundred twenty, one hundred sixty-five.

Those add up to four hundred ninety-five. That's the four-digit count.

Nine, plus forty-five, plus one hundred sixty-five, plus four hundred ninety-five, is seven hundred fourteen! Choice C.

## Solution 2: dots and dividers

Here's a slicker way. Put zeros in front, so every number has four digits.

Seven becomes zero, zero, zero, seven. The digits one, two, two, four don't change.

Zero is the smallest digit, so the order still works.

Zeros only ever sit at the front, so we can strip them off.

Now the order is forced. All that matters is how many of each digit we use.

Picture ten boxes, for the digits zero to nine. Drop four dots into them.

One two two four has one dot in box one, two in box two, and one in box four.

Write the dots in a row, with nine dividers between the ten boxes. That's thirteen spots.

Choose the four dot spots one at a time: thirteen, then twelve, eleven and ten choices.

But each set of four spots shows up in four times three times two times one orders. That's twenty-four.

Twelve cancels four times three, and ten over two is five. Thirteen times eleven times five is seven hundred fifteen.

But one string is zero zero zero zero, and zero isn't positive. Seven hundred fifteen minus one is seven hundred fourteen!

When would you pick this one? For long numbers: one calculation counts every length.

It's called stars and bars.

## Common traps

Choice A, four hundred ninety-five, counts only the four-digit numbers. It misses all the shorter ones.

Choice B, six hundred sixty-nine, is what you'd get if you skipped the forty-five two-digit numbers.

Choice D, seven hundred fifteen, is what you'd get if you forgot to take out the all-zero string.

Choice E, one thousand one, is what you'd get with ten dividers: fourteen spots, and the same division.

But ten boxes in a row need only nine walls between them.

A good habit: after a slick trick, check the edges. Is every string you counted really allowed?

## Your turn: below one hundred thousand

Your turn! Same rule, but now count the positive whole numbers below one hundred thousand.

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Pad to five digits. Five dots and nine dividers make fourteen spots.

That's fourteen times thirteen times twelve times eleven times ten, over five times four times three times two times one.

Twelve cancels four times three, and ten cancels five times two. Fourteen times thirteen times eleven is two thousand two.

Take away zero zero zero zero zero, and the answer is two thousand one!

## Recap

The big idea: a never-decreasing number is decided by how many of each digit it uses.

So pad with zeros, count dots and dividers, and remove the all-zero string.

Sort your digits, stack your dots, and see you at the next puzzle!
