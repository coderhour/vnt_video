# Three Digits That Never Fall | AMC 8-Style Level 5

## The question

One hundred thirteen: its digits stay level, then climb. They never fall.

Hi, I'm Vantee.

How many three-digit numbers have digits that never decrease from left to right?

Like one hundred thirteen, or two hundred fifty-nine. Here are the choices.

Never decrease means each digit is the same as the one before it, or bigger.

But one hundred thirty-two is out: its two is smaller than the three before it.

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

Add that row. One, three, six and ten make twenty. Fifteen and twenty-one more make fifty-six.

Twenty-eight, thirty-six and forty-five make one hundred nine. Add the fifty-six.

One hundred sixty-five! Choice C.

## Solution 2: dots and dividers

Here's a slicker way. Pick any three digits from one to nine. Repeats are fine.

Say nine, two and five. Only one order never goes down: two hundred fifty-nine.

Now the order is forced. All that matters is how many of each digit we use.

Picture nine boxes, for the digits one to nine. Drop three dots into them.

One hundred thirteen has two dots in box one, and one dot in box three.

Write the dots in a row, with eight dividers between the nine boxes. That's eleven spots.

Each row like that matches exactly one of our numbers. So let's count the rows.

Choose the three dot spots one at a time: eleven, then ten, then nine choices.

But each set of three spots shows up in three times two times one orders. That's six.

Eleven times ten times nine is nine hundred ninety. Divide by six: one hundred sixty-five again!

When would you pick this one? For longer numbers: there's no table to build.

It's called stars and bars.

## Common traps

Choice A, eighty-four, is what you'd get if digits couldn't repeat: nine times eight times seven, over six.

Choice B, one hundred twenty, bans repeats too, but allows zero: ten times nine times eight, over six.

Choice D, two hundred twenty, allows repeats and zero. That's one more divider: twelve times eleven times ten, over six.

But it counts zero one three. That's just thirteen, not a three-digit number!

Choice E, seven hundred twenty-nine, is nine times nine times nine. It lets the digits come in any order.

A good habit: before you count, ask two questions. Can digits repeat? Can zero show up?

## Your turn: a four-digit code

Your turn! A code has four digits, and each digit is from one to six.

The digits never decrease from left to right. How many codes are there?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

The code has four digits, so four dots. The digits one to six give us six boxes.

Six boxes have five dividers between them. Four dots and five dividers make nine spots.

Choose four dot spots: nine times eight times seven times six, over four times three times two times one.

Eight cancels four times two, and six over three is two. That leaves nine times seven times two.

One hundred twenty-six codes!

## Recap

The big idea: a never-decreasing number is decided by how many of each digit it uses.

So make one box for each digit you're allowed, then count dots and dividers.

Sort your digits, stack your dots, and see you at the next puzzle!
