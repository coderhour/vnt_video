# 8 Random Steps: Is the Bug Home? | AMC 10 Probability

## The question

A bug takes eight random steps on a grid. Where is it now?

The single most likely spot is right back home!

A bug starts at the origin of a grid. Each second it moves one unit north, south, east, or west.

Each direction has probability one over four, and the moves are independent.

What is the probability that the bug is back at the origin after eight seconds?

Choice A: thirty-five over five hundred twelve.

Choice B: one thousand two hundred twenty-five over sixteen thousand three hundred eighty-four.

Choice C: one hundred seventy-five over two thousand forty-eight.

Choice D: one thousand two hundred twenty-five over eight thousand one hundred ninety-two. Choice E: thirty-five over one hundred twenty-eight.

Hi, I'm Vantee.

Independent means that the bug forgets. No move changes the chances of the next one.

It may pass through home early. We only check where it is after the eighth move.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Sort the Routes

Let's count routes. Each move has four choices, so eight moves give four to the eighth routes.

That's sixty-five thousand five hundred thirty-six routes, all equally likely.

To end at home, every north needs a south, and every east needs a west.

So the eight moves form four pairs. Let's sort by how many of them are north-south pairs.

First, no north-south pairs. That means four easts and four wests.

Pick four of the eight seconds for east. In order, that's eight times seven times six times five picks.

But each group of four shows up in twenty-four orders. So divide by twenty-four: seventy ways.

Next, one north-south pair. North has eight moves to pick from, then south has seven: fifty-six ways.

Pick three of the other six moves for east. That's six times five times four, over six: twenty ways.

Fifty-six times twenty is one thousand one hundred twenty routes.

Now two north-south pairs. Pick four of the eight moves for them: seventy ways again.

Two of those four are norths. That's four times three, over two: six ways. The easts get six ways too.

Seventy times six times six is two thousand five hundred twenty routes.

Three pairs or four pairs? Turn the map sideways, and they match the one-pair and no-pair cases.

Add all five cases, and we get four thousand nine hundred routes home.

So the probability is four thousand nine hundred over sixty-five thousand five hundred thirty-six.

Divide the top and bottom by four: one thousand two hundred twenty-five over sixteen thousand three hundred eighty-four. Choice B!

But wait. Four thousand nine hundred is seventy times seventy. Is that an accident?

## Solution 2: Two Hidden Coins

It's no accident! Let's look along the diagonals. One step east is the same as two half moves.

Go half a diagonal northeast, then half a diagonal southeast. You land one step east!

Every step splits like this: one half move on the blue diagonal, and one on the orange diagonal.

So flip two coins. Blue picks northeast or southwest. Orange picks northwest or southeast.

Two fair coins give four equally likely results, and they match the bug's four moves exactly.

When is the bug home? Blue moves can't undo orange moves, because the diagonals cross.

So blue must balance by itself: four northeasts and four southwests. And orange must balance too.

Eight blue flips have two to the eighth, or two hundred fifty-six, results. Seventy balance, as in our first case.

Seventy over two hundred fifty-six is thirty-five over one hundred twenty-eight.

Orange has the same chance, and the two coins are independent. So we multiply!

Thirty-five over one hundred twenty-eight, times itself, is one thousand two hundred twenty-five over sixteen thousand three hundred eighty-four.

Our surprise makes sense now. An even split is the likeliest result for each coin, so home wins!

When would you pick this one? When all four directions are equally likely.

## Common traps

Choice E, thirty-five over one hundred twenty-eight, balances only one coin. Home needs both.

Choice D doubles the answer. Blue AND orange must balance, so we multiply, and nothing gets doubled.

Choice C is what you'd get if orange had only six flips. But every second flips both coins.

Choice A is what you'd get if orange balanced with chance one over four. Its real chance is a bit bigger.

## Your turn: a variant

Your turn! The same bug starts at the origin again, but it takes only four random steps.

What is the probability that it ends exactly two units east of the origin?

Pause the video, and see what the two coins must do!

*(Pause and try it: 5 s countdown)*

Two steps east make two northeast half moves and two southeast half moves.

So blue must end two ahead. In four flips, that's three northeasts and one southwest.

The southwest can be any of the four flips. That's four of the sixteen results, or one over four.

Orange needs three southeasts and one northwest. That's one over four too.

One over four times one over four is one over sixteen. That's the answer!

## Recap

Four equally likely directions on a grid are really two coins, one for each diagonal.

Solve one coin at a time, then multiply.

Keep that pencil moving!
