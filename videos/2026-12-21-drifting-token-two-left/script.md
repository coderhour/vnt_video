# Random Walk Forever: Does It Hit -2? | AMC 10-Style Level 5

## The question

A crab on a windy beach gets blown right twice as often as left.

Will it ever get two steps left of where it started?

Here's the question. A token starts at zero on a number line.

Each second, it moves one to the right with chance two over three.

Or it moves one to the left with chance one over three. It never stops.

What is the probability that the token ever reaches negative two?

Choice A: one over nine. B: one over four. C: one over three.

Choice D: four over nine. E: one over two.

Hi, I'm Vantee.

So the token leans to the right, but it keeps walking forever.

We want the chance it touches negative two even once, at any time.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: One step left, twice

To reach negative two, the token must first reach negative one.

From there, it needs one more step left of THAT spot.

That second trip is exactly like the first one, just shifted over.

So let's call x the chance of EVER getting one step left of where you are.

Look at the first second. Left, with chance one over three: done, we're one step left!

Right, with chance two over three. Now we're one step right of the start.

From there, we must get one step left TWICE. That chance is x times x.

So x equals one over three, plus two over three times x squared.

Multiply both sides by three: three x equals one plus two x squared.

Move everything to one side: two x squared, minus three x, plus one, equals zero.

It factors: two x minus one, times x minus one. So x is one over two, or one.

Which one is real? x equals one would mean it's SURE to step left someday.

But each second, the average move is two over three, minus one over three.

That's one third of a step to the right, every single second.

After three hundred seconds, it's one hundred steps to the right, on average.

A walker drifting away like that can escape for good. So x is one over two.

Now chain the two trips. Each has chance one over two, and each starts fresh.

So we multiply the two trips: one over two, multiplied by one over two, is one over four.

The answer is B: one over four.

## Solution 2: A fair score

Here's a clever second way. Let's give the token a score.

At zero, the score is one. A step right halves it. A step left doubles it.

So at negative one, the score is two. At negative two, it's four.

Now the magic: on average, one second never changes the score.

From a score of one: two over three, times one over two, is one over three.

Plus one over three, times two, is two over three. Total: one again!

It's a fair game, so the average score at the end equals the start: one.

Stop the game when the token hits negative two. Its score is then four.

If it never hits, it drifts off to the right, and its score shrinks toward zero.

So four times the chance, plus zero, equals one. The chance is one over four!

Bonus: for negative one, two times the chance equals one. That's our x, one over two.

When would you pick this way? When a score that stays fair is easy to find.

## Common traps

Now the traps. Choice A, one over nine, is left, left in the first two seconds.

That's only one path. The token can wander right and still come back.

Choice C, one over three, treats one left step as the whole trip to negative two.

Choice D, four over nine, is two over three, squared. That's the RIGHT-step chance.

Choice E, one over two, is the chance of reaching negative ONE. We need two steps.

Keeping the root x equals one would give one, a sure thing. That ignores the drift.

## Your turn: a variant

Your turn! Now it moves right with chance three over four, left with one over four.

What is the chance it ever reaches negative three?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

One step left: y equals one over four, plus three over four times y squared.

That gives three y squared, minus four y, plus one, equals zero.

It factors: three y minus one, times y minus one. The drift rules out one.

So the letter y is one over three. Three fresh trips: one over three, cubed, is one over twenty-seven.

Score check: left steps triple the score. Twenty-seven times one over twenty-seven is one!

## Recap

To find the chance of ever getting far, find the chance of one step first.

Then multiply once for each step, since each step is a fresh copy.

See you at the next one!
