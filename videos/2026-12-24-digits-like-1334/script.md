# 1334 Never Takes a Step Back: How Many? | AMC 8 Counting

## The question

One three three four. Can you count every number like it?

Hi, I'm Vantee.

How many four-digit numbers have each digit greater than or equal to the digit to its left?

One three three four is like that. Here are the choices for this AMC 8-style puzzle.

So moving right, a digit can stay the same or get bigger. It can never drop.

One three four three is out: its last three is smaller than the four before it.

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

Four digits, same trick: running totals of the three-digit row, from the right.

That's one, four, ten, twenty, thirty-five, fifty-six, eighty-four, one hundred twenty, one hundred sixty-five.

Now add up the four-digit row. Start with the big ones: one hundred sixty-five plus one hundred twenty is two hundred eighty-five.

Eighty-four and fifty-six make one hundred forty. Thirty-five, twenty, ten, four and one make seventy.

So it's two hundred eighty-five, plus one hundred forty, plus seventy.

That's four hundred ninety-five numbers! Choice C.

## Solution 2: dots and dividers

Now let's skip the table. Pick any four digits from one to nine, with repeats allowed.

Say three, four, one and three. Only one order never drops: one three three four.

Now the order is forced. All that matters is how many of each digit we use.

Picture nine boxes, for the digits one to nine. Drop four dots into them.

One three three four has one dot in box one, two in box three, and one in box four.

Write the dots in a row, with eight dividers between the nine boxes. That's twelve spots.

Every number we want makes one row, and every row makes one number. So let's count the rows.

Choose the four dot spots one at a time: twelve, then eleven, ten and nine choices.

But each set of four spots shows up in four times three times two times one orders. That's twenty-four.

So multiply, then divide by twenty-four. Twelve cancels four times three, and ten over two is five.

That leaves eleven times five times nine. Four hundred ninety-five again!

When would you pick this one? When the table would get too tall. It's called stars and bars.

## Common traps

Choice A, one hundred twenty-six, makes all four digits different. But one three three four has two threes, and that's allowed!

Choice B, three hundred thirty, is what you'd get with only seven dividers. That's just eight boxes for nine digits.

Choice D, seven hundred fifteen, also allows zeros: ten boxes, thirteen spots. But the digits zero, three, three, four only make three hundred thirty-four, a three-digit number!

Choice E, one thousand one, is what you'd get with ten boxes and ten dividers: fourteen spots.

But ten boxes in a row need only nine walls between them. And zero needs no box here.

## Your turn: only odd digits

Your turn! How many four-digit numbers never drop and use only odd digits, like one one five seven?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Only odd digits: the answer

The odd digits are one, three, five, seven and nine. So we need just five boxes.

Five boxes have four dividers between them. Four dots and four dividers make eight spots.

Choose four dot spots: eight times seven times six times five, over four times three times two times one.

Eight cancels four times two, and six over three is two. That leaves seven times two times five.

Seventy numbers!

## Recap

The big idea: a never-decreasing number is decided by how many of each digit it uses.

Give each allowed digit its own box, then count dots and dividers.

Stay level or step up, and I'll see you at the next puzzle!
