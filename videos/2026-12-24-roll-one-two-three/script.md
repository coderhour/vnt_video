# Roll Until 1, 2 and 3 Show Up

## The question

Six rolls for each number. So, eighteen?

Tempting, but those waiting times overlap!

Today's AMC 10-style puzzle: a fair six-sided die is rolled again and again.

We stop when each of the numbers one, two and three has appeared at least once.

What is the expected number of rolls?

The choices: nine, ten, eleven, twelve, or eighteen.

Hi, I'm Vantee.

Expected number means the average, over many, many games.

Any order works, and repeats are fine. We need a one, a two and a three.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Stage by stage

Welcome back! First, a tool: how long do you wait for a lucky face?

Say only the three is lucky. Its chance is one over six on every roll.

Call the average waiting time W. Every game uses at least one roll.

Five times out of six, you miss. Then you're back at the start, because dice have no memory.

So W equals one, plus five over six of W. That means one over six of W is one.

The average wait is six rolls.

With two lucky faces, you miss four times out of six. So two over six of W is one: three rolls.

See the rule? The average waiting time is six, divided by the number of lucky faces.

Now our game. At the start, a one, a two or a three is new. That's three lucky faces.

Six divided by three: two rolls, on average, for the first new number.

Say it was a two. Now only a one or a three is new. Two lucky faces.

Six divided by two: three more rolls, on average.

Say a one came next. Now only the three is new. One lucky face: six more rolls.

Any other order works the same way. The lucky faces always go three, two, one.

Every game is stage one, then stage two, then stage three. So the average waiting times add.

Two, plus three, plus six, is eleven! The answer is C.

Look at the last stage. That one number takes six of the eleven rolls, on average!

## Solution 2: Fix the overlap

Here's another way: take that tempting eighteen, and repair it.

Here's one game. The rolls are five, three, six, one, three, four, two. That's seven rolls.

The three first shows up at roll two, the one at roll four, and the two at roll seven.

Add those times: two plus four plus seven is thirteen. Too many! The early rolls count again and again.

Now look at pairs of numbers. For each pair, take the earlier time: two, two, and four.

Subtract them: thirteen minus eight is five.

We added the earliest time once, but subtracted it twice. Add it back: five plus two is seven!

It works in every game: the pairs always give the earliest time twice, and the middle time once.

True in every game means true for the averages too.

Each single number takes six rolls, on average. Three numbers: eighteen.

For a pair, either of two faces will do: three rolls. There are three pairs, so nine.

The earliest of all three has three lucky faces: two rolls.

Eighteen, minus nine, plus two, is eleven again!

When would you pick this one? When you wait for the LAST of several things happening side by side.

## Common traps

Choice E, eighteen, gives every number its own six rolls, one after another.

But while you wait for a one, a two or a three can show up too.

Choice A, nine, is three plus six. That skips the wait for the first new number.

Choice B, ten, is what you'd get if the very first roll always helped: one plus three plus six.

But that roll could be a four, a five or a six. So stage one takes two rolls, on average.

Choice D, twelve, is what you'd get by adding one extra roll at the end.

But the game stops on the roll that shows the last new number. It's already counted.

## Your turn: a variant

Your turn! Now roll a fair twelve-sided die, numbered from one to twelve.

Stop when the numbers one, two, three and four have all appeared. What's the expected number of rolls?

Pause the video and work it out. Comment what you get!

*(Pause and try it: 5 s countdown)*

Four new numbers means four stages. The lucky faces go four, three, two, one.

Divide twelve by each: the waits are three, four, six, and twelve rolls.

Add them up, and you get twenty-five rolls!

## Recap

Break a long wait into stages, one for each new thing you still need.

Find the average waiting time for each stage, then add them up.

You have got this! See you next time!
