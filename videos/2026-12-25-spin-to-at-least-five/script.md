# Spin Until You Reach 5

## The question

You're five steps from the treasure, and a spinner says how far to go.

How many spins will it take, on average?

Here's the AMC 10-style puzzle. A spinner shows one, two, three or four, each with probability one over four.

It is spun again and again, and the numbers are added.

What is the expected number of spins until the total is at least five?

Hi, I'm Vantee.

The expected number means the average number of spins, over many, many games.

At least five means we land on the treasure, or go past it. Both count!

Spin a three, then a four. The total is seven, so this game takes two spins.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Work backwards

Welcome back! Let's work backwards. We'll start right next to the treasure.

From one step away, every spin finishes. So the average is exactly one spin.

Now stand two steps away. We always use one spin. Then what?

A two, a three or a four finishes. But a one leaves us one step away.

That happens one time in four, and then we need one more spin.

So the average is one, plus one over four. That's five over four.

Next, three steps away. A one leaves two steps, and a two leaves one step.

A three or a four finishes, so those add no more spins.

Each spin has the same chance, so we take one over four of each average: five over four, and one.

Those two averages add to nine over four. One over four of that is nine over sixteen.

Plus our first spin, and the average is twenty-five over sixteen.

Look at the averages so far. Each one is the last one times five over four!

But will that keep going? Let's compare four steps away with five.

From five away, a spin leaves us four, three, two or one step away.

From four away, it leaves us three, two or one step away, or finished.

Compare the two rows. The only new piece is one over four of the average from four away.

So the new average is the old average, plus one over four of it. That's times five over four!

Careful: the pattern stops at five. From six away, a spin can't bring us to one away.

The same check works from three steps away to four steps. So that average is one hundred twenty-five over sixty-four.

One more times five over four gives six hundred twenty-five over two hundred fifty-six. The answer is C!

## Solution 2: Play 256 games

Here's another way. Let's play a whole crowd of games at once.

Write down every possible list of four spins. Four choices each time makes two hundred fifty-six lists.

The lists are equally likely, so let each one be a game. How many spins do they use?

Every game uses a first spin. That's two hundred fifty-six spins.

One spin gives four at most, so every game needs a second spin. That's two hundred fifty-six more.

A third spin only happens if the first two add to four or less.

Let's make a list. Six of the sixteen pairs do that.

Six over sixteen of all the games is ninety-six games. So that's ninety-six more spins.

A fourth spin needs three spins adding to four or less. That's four of the sixty-four triples.

Four over sixty-four of the games is sixteen games, so sixteen more spins.

Just one game, with four ones, needs a fifth spin. And that spin always finishes.

Add them all up, and the crowd uses six hundred twenty-five spins.

Share those among two hundred fifty-six games, and it's choice C again!

When would you pick this one? When every game has to end after just a few spins.

## Common traps

Choice B, two, is five divided by the average number on one spin, five over two.

But every game needs at least two spins, and some need more. So the average is more than two.

Choice A, one hundred twenty-five over sixty-four, is less than two, so it's out too.

It's the average from four steps away. That's stopping one step too soon.

Choice D, five over two, is the average NUMBER on one spin. We want how many spins!

Choice E multiplies by five over four one time too many. From one step to five is four jumps, not five.

## Your turn: a variant

Your turn! This spinner shows one, two or three, all equally likely.

What's the expected number of spins until the total is at least four?

Pause the video and work it out. Start one step away!

*(Pause and try it: 5 s countdown)*

From one step away, it's one spin. From two away, it's one plus one over three, or four over three.

Now each new average adds one over three of the old one. So we multiply by four over three.

Three away is sixteen over nine. And four away is sixty-four over twenty-seven!

## Recap

Hoping for a total? Start near the finish, and find the average from each step away.

If you spot a pattern, check WHY it works, and where it stops.

Keep that pencil moving, and I'll see you next time!
