# Five Kings, No Touching: How Many Ways? | AMC 10 Counting

## The question

Five kings share one board, and no two may touch.

Guess now. More than fifty ways, or fewer?

Five kings are placed on a five by five board, one in each row and one in each column,

so that no two kings are on squares that touch, even at a corner.

How many ways? Is it fourteen, twenty-four, thirty-two, fifty-three, or one hundred twenty?

Hi, I'm Vantee.

No chess skills needed! Every square around a king must stay empty, even the diagonal ones.

And each row and each column gets exactly one king.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: turn the board into a number

Welcome back! Go from the top row down, and write the column of each king.

This board says one, three, five, two, four. Every column has one king, so no digit repeats.

When do two kings touch? They must be in neighboring rows AND neighboring columns.

So here's the new rule: no two digits that differ by one may be next to each other.

Our strategy: place the pickiest digit first.

The digits one and five have three possible neighbors. Two, three and four have only two.

Two, three and four tie. Let's take three. Its only possible neighbors are one and five.

Three can sit at an end, with one neighbor. Or in the middle, with two.

Case one: three goes first. Next to it comes one, or five.

Say three, one. Next comes four or five, because two can't touch one.

Three, one, four forces two, then five. Three, one, five forces two, then four.

Now three, five. Next comes one or two, because four can't touch five.

Three, five, one forces four, then two. Three, five, two forces four, then one.

That's four numbers with three first.

Read each one backwards, and three is last. Four more! So the ends give eight.

Case two: three sits in the middle. It needs two neighbors, so they must be one AND five.

So one, three, five stick together, in this order or backwards. Let's call it the block.

Remember: four can't touch five, and two can't touch one. That decides the rest.

Block at the front: one, three, five, two, four. Or five, three, one, four, two.

Block in the center: four, one, three, five, two. Or two, five, three, one, four.

Block at the back: just read the front ones backwards. Two each time, three spots. Six!

Eight plus six. The answer is fourteen! Choice A.

## Solution 2: the friendship map

Now here's a faster way. Let's draw a friendship map.

Put each digit on a dot. Join two dots if they're allowed to be neighbors.

One joins three, four and five. Two joins four and five. And three joins five.

Now slide the dots into the order one, three, five, two, four. It's a pentagon!

Every side is a line, plus one shortcut inside, from one to five.

A good number is a trip along the lines that visits every dot exactly once.

First, trips around the ring. Start at any of the five dots, and go either way.

Five starts, times two directions. That's ten trips.

Other trips use the shortcut. Three can't sit between one and five now, so it goes at an end.

Three, one, five, two, four. And three, five, one, four, two. Backwards too, so four more!

Ten plus four. Fourteen again! Pick the map when the rule is about who sits next to whom.

## Common traps

One hundred twenty counts every way to put one king in each row and column, touching or not.

Fifty-three bans steps up by one, like two, three, but forgets steps down, like three, two.

Thirty-two is what you'd get if each of the five kings had two choices. They don't all have two.

Twenty-four is what you'd get if you put three first, then let the other four go anywhere.

## Your turn: one row fewer

Your turn! Now the board has four rows and five columns.

Place four kings, one in each row, all in different columns. No two may touch. How many ways?

Comment your answer, then pause and work it out!

*(Pause and try it: 5 s countdown)*

Four kings use four of the five columns. So each time, one dot leaves our friendship map.

Take out three. One, five, two, four make a ring. Four starts, two directions: eight trips.

Take out one. The chain three, five, two, four is left: two trips. Take out five: two more.

Take out two. Four now joins only one, so it sits at an end. Then three and five go either way.

That's two trips, and backwards makes four. Taking out four works the same way: four more.

Eight plus two plus two plus four plus four is twenty!

## Recap

The big idea: turn the board into a number, and the touching rule into a neighbor rule.

Then place the pickiest digit first, or draw the friendship map.

Happy solving!
