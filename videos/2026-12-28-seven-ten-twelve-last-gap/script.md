# Biggest Number 7, 10, 12 Can't Make? | AMC 10 Number Theory

## The question

Sevens, tens and twelves can build every big number. What's the biggest one they miss?

Hi, I'm Vantee.

Today's AMC 10-style puzzle is about building numbers.

What's the largest positive integer that can't be written as seven a plus ten b plus twelve c?

Here a, b and c are whole numbers, and zero is allowed.

The choices: eighteen, twenty-three, twenty-five, twenty-nine, or fifty-three.

Think of three kinds of blocks: sevens, tens and twelves.

Use as many of each as you like, even none.

Seven plus ten makes seventeen, and twelve plus twelve makes twenty-four.

But no blocks add up to eleven. We want the LARGEST number like that.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Rows of seven

Let's make a table. First, use only tens and twelves.

They make zero, ten, twelve, twenty, twenty-two, twenty-four, thirty, thirty-two, and so on.

Twenty-two is ten plus twelve, and thirty-two is two tens plus a twelve.

Now the sevens. Write the numbers from one to thirty-five in rows of seven.

Adding a seven moves you one row down, in the same column.

So once a column has one buildable number, everything below it is buildable too.

Any buildable number is some sevens plus a tens and twelves total from its own column.

Start with the column under seven. Seven is a block, so the whole column works.

Ten is the first in the column under three. Only three sits above it.

Twelve starts the column under five. Only five sits above it.

Twenty starts the column under six. Above it: six and thirteen.

Twenty-two starts the column under one. Above it: one, eight and fifteen.

Twenty-four lands under three, but ten already started that column.

Thirty starts the column under two. Above it: two, nine, sixteen and twenty-three.

The column under four waits longest, until thirty-two.

In any column with gaps, the last gap is one step of seven above the first buildable number.

So the largest gap is in the column that starts last, at thirty-two.

Thirty-two minus seven is twenty-five. The answer is C, twenty-five!

## Solution 2: Seven in a row

Here's another way: look for seven buildable numbers in a row.

Why seven? Add one seven to each, and you get the next seven numbers. Then do it again.

So after seven in a row, nothing is ever missed.

The choices tell us where to look. Let's try the numbers just after twenty-five.

Twenty-six is seven plus seven plus twelve. Twenty-seven is seven plus ten plus ten.

Twenty-eight is four sevens. Twenty-nine is seven plus ten plus twelve.

Thirty is three tens. Thirty-one is seven plus twelve plus twelve.

Thirty-two is ten plus ten plus twelve. That's seven in a row!

So every number from twenty-six up can be built. Now test twenty-five.

With no twelves, take away zero, one or two tens. That leaves twenty-five, fifteen or five.

With one twelve, the same step leaves thirteen or three. With two twelves, only one is left.

The sevens must fill what's left, but none of these is a multiple of seven.

So twenty-five can't be built, and it's the largest gap again!

Choose this way when the answer choices give you numbers to test.

## Common traps

Choice B, twenty-three, is a gap too. But stop there, and you miss twenty-five.

Choice A, eighteen, is what you'd get if you took two sevens from thirty-two, not one.

Choice D, twenty-nine, adds one of each block. But that shows twenty-nine CAN be built.

Choice E, fifty-three, is the largest gap if you use only sevens and tens.

With a twelve it works: three sevens, two tens and one twelve make fifty-three.

## Your turn: a variant

Your turn. What's the largest number you can NOT write as five a, plus eight b, plus nine c?

Again a, b and c are whole numbers, and zero is allowed.

Pause the video and make your table!

*(Pause and try it: 5 s countdown)*

Eights and nines make zero, eight, nine, sixteen, seventeen, and so on.

In rows of five, each of those starts a new column.

The last column to start is the one under two, at seventeen.

Seventeen minus five is twelve. The largest gap is twelve!

## Recap

Sort the numbers into columns by remainder, and find where each column starts working.

Take the column that starts last, and go one step back. That's the largest gap.

You have got this!
