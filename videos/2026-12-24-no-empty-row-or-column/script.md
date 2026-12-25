# No Empty Row, No Empty Column

## The question

Three kids, three clubs. Every kid joins at least one,

and no club stays empty. How many ways can they sign up?

Write a one for joined and a zero for not joined. Here's the puzzle, AMC 10-style.

Each cell of a three by three grid is filled with a zero or a one.

How many fillings have one or more ones in every row, and in every column too?

Choice A: one hundred seventy-four. B: two hundred sixteen. C: two hundred sixty-two.

Choice D: two hundred sixty-four. E: two hundred sixty-five.

Hi, I'm Vantee.

So no row can be all zeros, and no column can be all zeros.

Extra ones are fine. A row can hold one, two, or three of them.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Subtract, then fix

Two rules at once is a lot. Let's handle the rows first.

Each cell has two choices, so a row has two times two times two, eight patterns.

One of those is all zeros, and that's not allowed. Seven patterns are left.

Three rows: seven times seven times seven is three hundred forty-three.

Now every row is happy. But some columns might still be empty.

Say column one is empty. Then each row can only use its other two cells.

That's four patterns, minus the all-zero one. Three patterns per row.

So three times three times three, twenty-seven grids leave column one empty.

Any of the three columns could be empty. Three times twenty-seven is eighty-one.

Should we just subtract eighty-one? Careful! Let's check for repeats.

What if columns one AND two are both empty?

Then every row must put its one in column three. That's a single grid.

We counted it under column one, and again under column two.

There are three grids like this, one for each column that can hold all the ones.

Each got counted twice, so we give one back for each. Add three.

Could all three columns be empty? No, because then every row would be empty too.

Three hundred forty-three, minus eighty-one, plus three.

That's two hundred sixty-five. Choice E!

This method is called inclusion and exclusion. Subtract, then fix the double counts.

## Solution 2: What's still missing?

Let's try a second way. Fill the top two rows, then ask which columns still need a one.

Each top row has seven patterns, so there are seven times seven, forty-nine top pairs.

First kind: the pair reaches just one column. Both rows match, so there are three pairs.

Row three must fill the two missing columns. Its other cell is free, so two ways.

Three times two is six fillings.

Second kind: the pair reaches exactly two columns. There are three ways to pick those columns.

Inside them, each row has three patterns, so three times three is nine pairs.

But two of those nine reach only one column. That leaves seven. Three times seven is twenty-one.

Row three must fill the one missing column. Its other two cells are free: four ways.

Twenty-one times four is eighty-four fillings.

Last kind: they reach all three. Forty-nine minus three minus twenty-one is twenty-five pairs.

Now row three can be any of seven patterns. Twenty-five times seven is one hundred seventy-five.

Six plus eighty-four plus one hundred seventy-five is two hundred sixty-five again!

When would you pick this one? For a small grid, or to double-check your answer.

## Common traps

Choice C, two hundred sixty-two, subtracts eighty-one but never gives back the three.

Choice D, two hundred sixty-four, also removes the all-zero grid. But that was never in our count.

For choice A, start with all five hundred twelve fillings.

Subtract one hundred sixty-nine with an empty row, and the same number with an empty column.

But fillings with both problems got subtracted twice. You'd have to add those back.

Choice B is six cubed. You'd get it if you banned all-ones rows and forgot the columns.

## Your turn: a variant

Your turn! Now FOUR kids sign up for the three clubs.

Every kid joins at least one club, and no club stays empty.

How many ways can they sign up? Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Four rows with seven patterns each. Seven to the fourth is two thousand four hundred one.

One empty column: three to the fourth is eighty-one. Times three columns, two hundred forty-three.

Two empty columns: three fillings, each counted twice. So give three back.

The answer is two thousand one hundred sixty-one.

## Recap

Two rules at once? Count one rule directly, then subtract what breaks the other.

And always give back anything you subtracted twice.

Happy solving!
