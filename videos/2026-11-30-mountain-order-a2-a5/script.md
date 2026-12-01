# Unimodal Permutations of 1-7: a2 < a5? | AMC 10-Style Level 5

## The question

Seven numbers can line up five thousand forty ways.

Only sixty-four make one mountain: up to seven, then down.

Here's the question. Arrange the numbers one through seven in a row.

The row is unimodal if it rises to its biggest number, then falls.

Only rising, or only falling, counts too.

Call the numbers a one through a seven, from left to right.

How many unimodal rows have a two less than a five?

Choice A, twenty-four. Choice B, thirty-two. Choice C, forty-four.

Choice D, forty-eight. Or choice E, fifty-two.

Hi, I'm Vantee.

So the row climbs to seven, then only goes down.

We compare the second number with the fifth. The second must be smaller.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: where is the seven?

Welcome back! Let's split into cases by where the seven sits.

Pick which numbers go left of seven. Left goes up, right comes down, so the row is fixed.

Seven in spot one: everything after it falls, so a two is bigger than a five. Zero ways.

Seven in spot two: the second number IS seven, the biggest. Zero again.

Seven in spot five: now a five is seven. Every row works.

Choose four of the other six numbers for the left side. That's fifteen ways.

Seven in spot six or seven: a two and a five both sit on the rising side.

So a two is smaller every time. Six ways plus one way makes seven.

Seven in spot three: two numbers on the left, four on the right.

Here a two is the bigger left number. A five is the second biggest right number.

So two right numbers must beat both left numbers. That forces six and five to the right.

Pick the left pair from one through four: six ways.

Seven in spot four: three numbers each side. Now a two is the middle left number.

A five is the biggest right number. It fails only when six and five are both on the left.

That's four bad picks out of twenty, so sixteen good ones.

Add up: six, plus sixteen, plus fifteen, plus seven, makes forty-four. The answer is C!

## Solution 2: left or right?

Here's a clever way. Build the row from the smallest number up.

Put one at the far left or far right. Then two at an end of the open spots, and so on.

Seven fills the last open spot. Try left, right, left, right, right, left.

We get one, three, six, seven, five, four, two. A mountain!

The number one sits at an end of every mountain, then two, and so on. So two to the sixth: sixty-four.

Which move fills spot two? The second left move.

Spot five is third from the right, so the third right move fills it.

Earlier moves place smaller numbers. So we need the second left before the third right.

Look at the first four moves. At least two lefts means at most two rights. That works.

Fewer than two lefts means three rights come first. That fails.

Four moves have sixteen patterns. Remove one with no lefts and four with one left: eleven.

Moves five and six can go either way. Eleven times four is forty-four again!

When would you pick this one? When the spots you compare sit deep inside the row.

## Common traps

Choice B, thirty-two, assumes an even split. It's half of sixty-four.

But it isn't a coin toss. Forty-four rows say yes, and only twenty say no.

Choice A, twenty-four, counts exactly two lefts in the first four moves: six times four.

But three lefts, or four lefts, work too. That's four more patterns, plus one.

Choice D, forty-eight, removes only the four patterns with one left: sixty-four minus sixteen.

It forgets the pattern with no lefts: right, right, right, right.

Choice E, fifty-two, checks the first five moves: twenty-six times two.

But spot five is filled by the THIRD right move, so only four moves matter.

## Your turn: a variant

Your turn. Now make mountains from the numbers one through six.

How many of them have a two less than a four?

Pause and try it. Comment your answer below!

*(Pause and try it: 5 s countdown)*

Six goes last, so one through five make the moves.

Spot two is the second left. Spot four is third from the right, so the third right.

Again we need at least two lefts in the first four moves: eleven patterns.

Move five is free, so times two. That's twenty-two mountains.

## Recap

Here's the key idea. Build a mountain from the smallest number, at the left or right end.

Then every mountain is a string of moves, and counting strings is quick.

Keep that pencil moving!
