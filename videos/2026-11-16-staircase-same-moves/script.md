# AMC 8 Practice: Stair Climbing Probability — Better Than a Coin Flip?

## The question

Two kids, one staircase. Same number of moves: better or worse than a coin flip?

This is a hard AMC 8-style question.

Amy and Ben each climb a six-step staircase, going up one or two steps each move.

Each of them picks one of all the possible ways at random, every way equally likely.

What is the probability that they make the same number of moves?

The choices are one over thirteen, one over four, four over thirteen,

sixty-three over one hundred sixty-nine, and one over two.

Hi, I'm Vantee.

Let's call a one-step move a single, and a two-step move a double.

A way up is a list of moves, like single, double, double, single.

We want the chance that their lists have the same LENGTH, not the same moves.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the pairs

Welcome back! First, let's list every way up, sorted by how many doubles it uses.

No doubles: six singles. That's one way, and it takes six moves.

One double plus four singles makes five moves. The double can be any of the five: five ways.

Two doubles plus two singles makes four moves. Here's where the doubles can go: six ways.

Three doubles: two plus two plus two is six, in three moves. Just one way.

One plus five plus six plus one is thirteen ways in all.

Now Amy picks one of the thirteen ways, and Ben picks one of the thirteen.

Thirteen times thirteen is one hundred sixty-nine pairs, and each pair is equally likely.

Which pairs match? Both use six moves: one way times one way is one pair.

Both use five moves: five ways for Amy, five for Ben. Five times five is twenty-five.

Four moves: six times six is thirty-six. Three moves: one times one, one more pair.

One plus twenty-five plus thirty-six plus one is sixty-three matching pairs.

So the chance is sixty-three over one hundred sixty-nine! Choice D.

Sixty-three is less than half of one hundred sixty-nine. So it's worse than a coin flip!

## Solution 2: the square picture

Here's a picture of the same count. Draw a thirteen by thirteen grid of cells.

Each row is one of Amy's ways. Each column is one of Ben's ways.

Sort both sides by number of moves: the six-move way, then five, then four, then three.

The matching cells form squares on the diagonal: one by one, five by five, six by six, one by one.

Their areas add up: one plus twenty-five plus thirty-six plus one is sixty-three cells.

In chances: Amy uses four moves with chance six over thirteen, and so does Ben.

Six over thirteen times six over thirteen is thirty-six over one hundred sixty-nine.

That's the big square! So square each group's chance, and add them up.

This picture shows why we square: the matches are the squares on the diagonal, and their total area is the answer.

## Common traps

Now the traps. Choice A, one over thirteen, is what you'd get if they had to pick the SAME way.

Only thirteen pairs pick the very same way. But the same number of moves is all we need!

Choice B, one over four, is what you'd get if all four move counts were equally likely.

Then Ben would match Amy one time in four. But four moves has six ways, three moves just one.

Choice C, four over thirteen, is what you'd get from four move counts over thirteen ways.

But a move count isn't a way up, so that fraction isn't a chance.

Choice E, one over two, is what you'd get by treating match or no match like a coin flip.

Even for four moves, the most common count, Ben matches only six times in thirteen.

Every other count is even less. So the full chance is under one over two too.

## Your turn: five steps

Your turn! Same game, but now the staircase has five steps.

What's the chance that Amy and Ben make the same number of moves?

Comment your answer, then pause and work it out!

*(Pause and try it: 5 s countdown)*

No doubles: five singles, one way, five moves.

One double plus three singles makes four moves. The double can be any of them: four ways.

Two doubles plus one single makes three moves. The single is first, middle or last: three ways.

One plus four plus three is eight ways. Eight times eight is sixty-four pairs.

Square each group's number of ways: one, sixteen and nine. That's twenty-six matching pairs.

Twenty-six over sixty-four, with top and bottom divided by two, is thirteen over thirty-two!

## Recap

First, group the ways by what must match. Here, that's the number of moves.

Two people pick on their own from one list? Match chance: each group's chance, squared, then added.

Keep climbing, and see you at the next one!
