# 14 Numbers, Two Rows: How Many Ways? | AMC 10 Counting

## The question

Fourteen numbers, two rows, and two rules.

Where can the number two go? Take a guess!

Hi, I'm Vantee.

The numbers one to fourteen fill a grid with two rows and seven columns, one in each cell.

Every row increases from left to right.

Every column increases from top to bottom.

In how many ways can this be done?

So each number is smaller than the one on its right, and smaller than the one below it.

We want to count every grid that follows both rules.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: place them in order

Let's start small: two rows, three columns, and the numbers one to six.

One is the smallest number, so it must go in the top left corner.

Two goes right next to it, or right below it. Both can work!

Say two and three both go in the bottom row. Now look above the three: an empty cell.

It gets a bigger number later, so that column would go down. Not allowed!

Try every case, and exactly five grids work.

Now the big idea: place the numbers in order, from one up to fourteen.

Each number takes the next free cell from the left, in the top row or the bottom row.

Why not skip a cell? A bigger number would land there later, on the left. That breaks the row.

For the columns, every bottom cell needs the cell above it filled first.

So at every moment, the bottom row never has more numbers than the top row.

Each grid is now one list: top or bottom, fourteen times, keeping that rule.

So we just count lists. Turn each one into a path on a map.

Top is a step right, bottom is a step up. The path never goes above the diagonal.

Each corner counts its paths: the ones from the left, plus the ones from below.

The lowest row is all ones: there's one way to walk straight right.

The next row up is one, two, three, four, five, six, seven.

Then two, five, nine, fourteen, twenty, twenty-seven.

Keep adding. The five on the diagonal is our small grid with three columns!

Near the end, one hundred thirty-two plus two hundred ninety-seven is four hundred twenty-nine.

The last step only goes up, so it stays four hundred twenty-nine. The answer is B!

## Solution 2: the flip trick

Here's a second way: count every list, then take away the bad ones.

Forget the column rule for now. Choose which seven of the fourteen numbers go on top.

Fourteen choose seven is three thousand four hundred thirty-two lists.

A list is bad if the bottom row ever gets ahead. Stop at the first moment it does.

There are seven of each, and the bottom is ahead by exactly one. So the rest has one extra top.

Now flip the rest: every top becomes bottom, and every bottom becomes top.

The rest now has one extra bottom. In all, that's six on top and eight on the bottom.

It works backwards too. With eight on the bottom, the bottom row must get ahead somewhere.

Flip after that first moment, and you get the bad list back.

So the bad lists match the lists with six on top: fourteen choose six, or three thousand three.

Three thousand four hundred thirty-two minus three thousand three is four hundred twenty-nine again!

When would you pick this one? When the map is too big to fill by hand.

## Common traps

Choice A, one hundred thirty-two, is the count for six columns. One column short.

Choice C, one thousand four hundred thirty, is the count for eight columns.

Choice E, three thousand four hundred thirty-two, counts every list, even the bad ones.

Choice D, one thousand seven hundred sixteen, is what you'd get if exactly half the lists were bad.

But three thousand three of them are bad. That's far more than half!

## Your turn: a variant

Your turn! Now the top row has six cells, and the bottom row has only three, lined up on the left.

Place the numbers one to nine, with the same two rules. How many ways?

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

The bottom row still never gets ahead. So walk six steps right and three steps up.

At that corner, add the left and below: twenty-eight plus twenty is forty-eight.

The flip trick agrees: eighty-four lists minus thirty-six bad ones. Forty-eight ways!

## Recap

So where can the number two go? Next to the one, or below it.

The big idea: place the numbers in order, and write down the row of each one.

Then both rules become one: the bottom row never gets ahead.

See you at the next one!
