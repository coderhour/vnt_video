# A Random Walk Around the Clock

## The question

The tempting answer is six moves. It's wrong.

Six is the fastest trip, not the average one.

A token starts on the twelve of a clock face, with the numbers one to twelve around a circle.

Each move takes it to one of the two neighboring numbers, each with chance one over two.

What is the expected number of moves until it first reaches six?

Choice A: six. B: twelve. C: twenty-four. D: thirty-six. E: seventy-two.

Hi, I'm Vantee.

So the token wanders at random, one step at a time.

We want the average number of moves until it lands on six for the first time.

Expected means the long-run average over many, many tries.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: price each rung

Let's start by noticing what really matters.

Seven and five are both one step from six. Eight and four are both two steps away.

Only the distance to six matters, not which side the token is on.

So fold the clock into a ladder, with distance zero at the bottom.

The twelve is six steps from six either way, so it sits on the top rung.

Now let's price each rung: the average number of moves to get one rung lower.

From the top, both moves go down. So the top rung costs exactly one move.

From distance five, half the time we step down. Half the time we slip back up.

A slip costs one move up, then the full price of rung five again.

So the price P equals one, plus one over two times the quantity one plus P.

Double both sides: two P equals three plus P. So P equals three.

The same thinking works on every rung.

A slip costs the price of the rung above, then this rung's price again.

Solve it like before, and each rung costs exactly two more than the rung above it.

So the prices, from the top down, are one, three, five, seven, nine and eleven.

To get from the top all the way down, we pay every rung once.

One plus three plus five plus seven plus nine plus eleven is thirty-six.

Odd numbers stack into a square: six by six.

The answer is thirty-six moves, choice D.

## Solution 2: the square score

Now a clever way, with a score that grows all by itself.

Keep a number X: add one for a clockwise move, subtract one for the other way.

The token reaches six exactly when X first hits six or minus six.

Our score is X squared, and it starts at zero.

From any X, the next score is X plus one, squared, or X minus one, squared.

Their average is X squared plus one. So each move adds one point, on average.

When the token stops, the score is always exactly thirty-six.

One point per move, thirty-six points at the end: thirty-six moves on average.

When would you pick this one? When the goal is the same distance both ways round.

## Common traps

Now the traps. Choice A, six, is the fewest moves, not the average.

Six moves works only if all six go the same way: two chances out of sixty-four.

Choice B, twelve, is what you'd get if every rung cost two moves.

Choice C, twenty-four, is what you'd get if every rung cost four moves.

But the rungs don't cost the same. Near the six, a slip back up is expensive.

Choice E, seventy-two, is what you'd get by doubling thirty-six for the two directions.

Each rung already holds both directions, so that counts them twice.

## Your turn: reach the three

Your turn. Same clock, same start on the twelve, same random moves.

What is the expected number of moves until it first reaches three?

Pause the video and build the ladder!

*(Pause and try it: 5 s countdown)*

The three is three steps from twelve one way, and nine steps the other way.

Fold the clock around three. The nine is now the top rung, and the twelve is on rung three.

The rung prices don't change: one, three, five, seven, nine and eleven.

From rung three, we pay only the bottom three rungs: seven, nine and eleven.

Seven plus nine plus eleven is twenty-seven moves.

Fun check: three times nine is twenty-seven too, the two distances multiplied.

## Recap

Here's the big idea.

For a random walk, track the distance to the goal, and price one step at a time.

Slips near the goal cost more, so add up the rising prices.

You have got this!
