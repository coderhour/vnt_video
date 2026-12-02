# Think It's 52? Fix the Double Count | AMC 10 Functions

## The question

This robot doubles its distance each turn.

Which spots bring it home in six turns, not sooner?

Here's the math version. f of x is two x, for x from zero to one over two.

For x from one over two to one, f of x is two minus two x.

How many x from zero to one make f, applied six times, equal x,

but f of x, f of f of x, and f applied three times are all NOT equal to x?

Fifty-two, fifty-four, fifty-six, sixty, or sixty-two?

Hi, I'm Vantee.

Two x is the doubling. Two minus two x is the bounce: past one, it folds back.

So we want starting spots that are back home after six turns.

But not already home after one, two, or three turns.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: zigzags and overlaps

Welcome back! Our strategy: draw the graph, and count where it meets the line y equals x.

A point on y equals x has output equal to input. That's a spot where the robot is home.

The graph of f is a tent: two straight pieces, each running between zero and one.

Now apply f twice. While x crosses one piece, f of x sweeps all the way from zero to one.

So f of f of x traces a whole tent over each piece. Four pieces now.

Each extra turn doubles the pieces: two, four, eight, sixteen, thirty-two, sixty-four.

Every piece runs from the bottom to the top, so it crosses y equals x exactly once.

Corners sit at height zero or one, so no crossing gets counted twice.

So f applied six times equals x at sixty-four spots.

The same idea gives eight spots for three turns, four for two turns, and two for one turn.

Now let's remove the spots that come home too early.

Home after one turn? Then it's home after two turns too. So those two are inside the four.

Home after two turns means home after four and six. Home after three means home after six.

So from sixty-four, we take away the eight and the four.

But wait! Some spots are in both groups: home after two turns AND after three.

After two turns it's home, so turn three acts like turn one. It lands home, so one turn does it.

So the overlap is the two one-turn spots. We took them away twice, so add them back once.

Sixty-four minus eight minus four plus two. So the answer is…

Fifty-four!

## Solution 2: sort by first return

Here's a tidier way: sort every home-after-six spot by its FIRST return.

If the robot first comes home after k turns, it repeats that same loop forever.

So it's home after k turns, two k, three k, and at no other times.

To be home after six turns, k must divide six: one, two, three, or six.

First home after one turn: two spots, zero and two over three.

First home after two turns: four spots minus those two. That leaves two over five and four over five.

First home after three turns: eight minus two, so six spots.

Every other spot first returns at turn six: sixty-four minus two minus two minus six.

That's fifty-four again!

Bonus check: these spots travel in loops of six, and fifty-four is nine loops of six.

When would you pick this one? With many shorter loops, sorting them avoids double counting.

## Common traps

Choice A, fifty-two, is what you'd get if you took away eight and four, but never added two back.

Those two spots were taken away twice, so they'd be removed one time too many.

Choice C, fifty-six, is what you'd get if you only took away the eight three-turn spots.

Choice D, sixty, is what you'd get if you only took away the four two-turn spots.

Choice E, sixty-two, is what you'd get if you only took away the two one-turn spots.

Choices C, D and E each keep some spots the question rules out.

## Your turn: ten turns

Your turn! Same robot. How many starting spots are home after ten turns,

but NOT home after one, two, or five turns?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Ten turns: the answer

Ten turns make two to the tenth pieces. That's one thousand twenty-four spots.

Five turns give thirty-two spots, and two turns give four.

Home after two AND five turns means home after one, because five minus two minus two is one.

One thousand twenty-four minus thirty-two minus four plus two. So the answer is…

Nine hundred ninety! That's ninety-nine loops of ten.

## Recap

Big idea: a zigzag whose pieces each run from bottom to top meets y equals x once per piece.

Then take away the early returns, and add back anything you took away twice.

Keep that pencil moving!
