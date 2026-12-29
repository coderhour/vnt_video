# 4 Squares, 3 Colors: Do Neighbors Match? | AMC 8-Style Level 4

## The question

Four squares, three colors. How many colorings have neighbors that match?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: each square in a two by two grid is colored red, blue or green.

How many colorings have at least one pair of squares that share a side and have the same color?

Is it eighteen, fifty-seven, sixty-three, seventy-two, or seventy-eight?

Sharing a side means side by side, or one right above the other. That's four touching pairs.

Squares that meet only at the center point don't count as a touching pair.

At least one means one matching pair is enough. Two or more are fine too.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the opposite

Welcome back! Counting every kind of match is messy. Let's count the opposite: no match at all.

First, all the colorings. Four squares, three choices each. Three to the fourth is eighty-one.

Now we take away the colorings where every touching pair is different.

Look at the top left and bottom right squares. They don't share a side, so they may match.

Case one: they do match. That's three choices for their color.

Each of the other two squares touches only those two. So it avoids one color: two choices each.

Three times two times two is twelve.

Case two: they're different. Three choices, then two.

Now each of the other squares touches both of those colors. Only the third color is left.

Three times two times one is six.

Twelve plus six is eighteen colorings with no match.

So take eighteen away from eighty-one, and you get…

Sixty-three colorings! That's choice C.

## Solution 2: count the matches directly

Now let's check it a second way. Sort the matches by how many colors we use.

One color: everything matches. That's three colorings.

Two colors: pick which two, in three ways. Each square is one or the other: two to the fourth, sixteen.

Skip the two that are all one color, and the two checkerboards with no match. That leaves twelve.

Three times twelve is thirty-six.

Three colors: one color is used twice. For a match, those two squares must touch.

Four touching pairs, three colors for the pair, and two ways to fill the rest. That's twenty-four.

Three plus thirty-six plus twenty-four is sixty-three again!

## Common traps

Now the traps. Choice A, eighteen, counts the colorings with NO match. That's the opposite question.

Choice B, fifty-seven, is what you'd get if you took away three times two times two times two.

That's twenty-four. It goes around the grid, but forgets that the last square touches the first.

Choice E, seventy-eight, takes away the three grids that are all one color. But those DO have matches!

Choice D, seventy-two, would leave just nine colorings with no match. Case one alone already has twelve.

## Your turn: five colors

Your turn! Same two by two grid, but now there are five colors to choose from.

How many colorings have at least one touching pair that matches?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Five colors: the answer

All colorings: five to the fourth is six hundred twenty-five. Now count the ones with no match.

If the top left and bottom right match: five times four times four is eighty.

If not: five times four, then the other squares avoid two colors: times three, times three. That's one hundred eighty.

Eighty plus one hundred eighty is two hundred sixty. Take that away from six hundred twenty-five…

Three hundred sixty-five colorings!

## Recap

Big idea: when you see at least one, try counting none, and subtract from the total.

And five colors gave us one coloring for each day of the year. See you next time!
