# Random Walk to 5: How Many Moves? | AMC 10 Probability

## The question

Every move here is a fair coin flip. Yet the token's first move is certain.

Here's the AMC 10-style question. A token starts at one on a number line.

Each move, it steps one unit left or right, each with chance one over two.

It stops as soon as it reaches zero or five.

Given that it stops at five, what is the expected number of moves it made?

The choices: four, six, eight, twelve, or twenty-four.

Hi, I'm Vantee.

So we only look at the trips that end at five.

Among those trips, how many moves does one take, on average?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Tilted odds, one climb at a time

Welcome back! Step one: from each spot, what's the chance of finishing at five?

At zero it's zero, and at five it's one, because the trip is already over.

From any spot in between, the next move is a fair flip to either neighbor.

So each spot's chance is the average of its two neighbors' chances.

That only works if the chances climb in equal steps, one over five at a time.

So from spot k, the chance is k over five. From spot one, just one over five.

Step two: among trips that end at five, how often does a move go up?

Stand at spot two. Half the moves go up to three, half go down to one.

From three, three over five of trips finish at five. From one, only one over five.

So the winning trips go up and down in the ratio three to one.

Up wins three times out of four. The coin is tilted now!

From spot k, the weights are k plus one for up, and k minus one for down.

From spot one, that's two up and zero down. So the first move always goes up!

From three, it's four to two, and from four, it's five to three.

Step three: cut the trip into four climbs: one to two, two to three, three to four, four to five.

The trip's length is the sum of the four climbs, so we add their averages.

Climb one to two: the first move always goes up, so it takes exactly one move.

Climb two to three: one move, and three times out of four, that's it.

One time in four it slips down to one, climbs back to two in one move, and tries again.

So C equals one, plus one over four times one plus C. That gives C equals five over three.

Climb three to four: a slip happens one time in three, and the trip back takes five over three.

Solve it the same way, and that climb takes seven over three.

Climb four to five: a slip happens three times in eight, and climbing back takes seven over three.

That climb takes exactly three moves.

Add the four climbs: one, plus five over three, plus seven over three, plus three.

That's eight moves. The answer is C, eight.

## Solution 2: The odd-number shortcut

Here's a faster way. Write the climbs over three: three, five, seven and nine over three.

The tops are the odd numbers. Each climb is two over three longer than the last.

The same slip equation keeps that pattern going, climb after climb.

Now, the odd numbers from one to nine add up to five squared, twenty-five.

Leave out the first one, and three plus five plus seven plus nine is twenty-four.

Divide by three: twenty-four over three is eight. Same answer!

So the shortcut is five squared minus one squared, over three. Pick it when the line is long.

## Common traps

Choice A, four, is the average over ALL trips, with no condition.

Trips ending at zero are short, three moves on average, and they pull the mix down.

Eight times one over five, plus three times four over five, makes four.

Choice B, six, would mean one step back per trip on average. Eight moves means two steps back.

Choice D, twelve, is what you'd get if every climb took three moves, like the slowest one.

Choice E, twenty-four, is what you'd get if zero were a wall the token bounces off.

It's also three plus five plus seven plus nine, if you forget to divide by three.

## Your turn: a variant

Your turn! Same token, starting at one, but now it stops at zero or seven.

Given that it stops at seven, what's the expected number of moves?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

The weights don't depend on the far end, so the first four climbs stay the same.

Two more climbs follow the pattern: eleven over three and thirteen over three.

Shortcut: seven squared minus one, over three. Forty-eight over three is sixteen moves!

## Recap

When you know how a walk ends, reweigh each move by its chance of getting there.

Then cut the trip into one-step climbs, and add their averages.

Happy solving!
