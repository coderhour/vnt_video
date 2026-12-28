# Like 1224: Count the No-Drop Numbers | AMC 8 Counting

## The question

Four digits, no steps down allowed. How many numbers can you build?

Hi, I'm Vantee.

The digits of one two two four never go down from left to right.

How many four-digit numbers have digits like that? Here are the choices.

Never go down means each digit is the same as the one before it, or bigger.

So one three two four is out: its two is smaller than the three before it.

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

Now add that row in friendly groups. One hundred sixty-five and thirty-five make two hundred.

One hundred twenty and twenty make one hundred forty. Eighty-four and fifty-six do too.

Ten, four and one make fifteen. So: two hundred, plus one hundred forty twice, plus fifteen.

That's four hundred ninety-five numbers! Choice C.

## Solution 2: dots and dividers

Here's a slicker way. Pick any four digits from one to nine. Repeats are fine.

Say four, two, one and two. Only one order never goes down: one two two four.

Now the order is forced. All that matters is how many of each digit we use.

Picture nine boxes, for the digits one to nine. Drop four dots into them.

One two two four has one dot in box one, two in box two, and one in box four.

Write the dots in a row, with eight dividers between the nine boxes. That's twelve spots.

Each row like that matches exactly one of our numbers. So let's count the rows.

Choose the four dot spots one at a time: twelve, then eleven, ten and nine choices.

But each set of four spots shows up in four times three times two times one orders. That's twenty-four.

So multiply, then divide by twenty-four. Twelve cancels four times three, and ten over two is five.

That leaves eleven times five times nine. Four hundred ninety-five again!

When would you pick this one? For longer numbers: no table! It's called stars and bars.

## Common traps

Choice A, one hundred twenty-six, is what you'd get if digits couldn't repeat: nine times eight times seven times six, over twenty-four.

Choice B, two hundred ten, bans repeats too, but allows zero: ten times nine times eight times seven, over twenty-four.

Choice D, seven hundred fifteen, allows repeats and zero. Ten boxes, nine dividers, thirteen spots.

But it counts zero one two four. That's just one hundred twenty-four, not a four-digit number!

Choice E, one thousand one, is what you'd get if you let zero in and also used ten dividers: fourteen spots.

But ten boxes in a row need only nine walls between them. And we need just nine boxes!

## Your turn: five digits

Your turn! How many five-digit numbers have digits that never go down from left to right?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Five digits: the answer

Still nine boxes, but now five dots. Five dots and eight dividers make thirteen spots.

That's thirteen times twelve times eleven times ten times nine, over five times four times three times two times one.

Twelve cancels four times three, and ten cancels five times two. That leaves thirteen times eleven times nine.

One thousand two hundred eighty-seven numbers!

## Recap

The big idea: a never-decreasing number is decided by how many of each digit it uses.

So make one box for each digit you're allowed, then count dots and dividers.

Stack your dots, count your spots, and see you next time!
