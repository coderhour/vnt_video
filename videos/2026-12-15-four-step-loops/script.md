# f(f(n)) = 13 − n: How Many Functions?

## The question

Twelve numbers, one strange rule. How many functions follow it?

More than a hundred, or fewer? Guess now!

Here's an AMC 10-style question about functions.

How many functions f, from the set one to twelve to itself, follow one rule?

The rule: f of f of n equals thirteen minus n, for every n.

Choice A: fifteen. Choice B: sixty. Choice C: one hundred twenty.

Choice D: seven hundred twenty. Choice E: nine hundred sixty.

Hi, I'm Vantee.

So f sends each number to one of the twelve.

Do f twice, and you must land on thirteen minus where you started.

Call two numbers partners when they add to thirteen: one and twelve, two and eleven, and so on.

So doing f two times must always land on your partner.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Follow the loop

Let's follow one number around. Start at one, and say f of one is some number c.

Two steps from one must reach its partner, twelve. So f of c is twelve.

Two steps from c must reach thirteen minus c. One step from c is twelve.

So f of twelve is thirteen minus c.

Two steps from twelve must reach one. So f of thirteen minus c is one.

We're back at one! It's a loop of four: one, c, twelve, thirteen minus c.

The loop holds two partner pairs: one and twelve, and c and thirteen minus c.

Can c be one? Then f of f of one is one, not twelve. No!

Can c be twelve? Then f of twelve is twelve too, and two steps from twelve stay at twelve. No!

So c can be any of the other ten numbers.

Check one loop: one goes to two, two to twelve, twelve to eleven, eleven back to one.

Each number's two steps land on its partner. It works!

Now build f one loop at a time. Pick f of one: ten choices. That fills a loop of four.

Eight numbers are left. Take the smallest one left.

It can't go to itself or its partner, so it has six choices. That fills a second loop.

Four numbers are left, two partner pairs. The smallest one left has two choices.

Ten times six times two is one hundred twenty. The answer is C!

## Solution 2: Pair up the pairs

Here's another way. Line up the six partner pairs like dominoes.

Every loop joins exactly two pairs. So we split the six pairs into three teams of two.

The first pair picks a teammate: five choices. The first pair left over picks from three.

The last two pairs team up: one way. Five times three times one is fifteen ways.

Each team makes a loop in two ways. Take the team one and twelve, with two and eleven.

One goes to two, or one goes to eleven. After that first step, the whole loop is forced.

The two loops are the same circle, run in opposite directions.

Three teams, two ways each: two cubed is eight.

Fifteen times eight is one hundred twenty again!

See the link? The ten in solution one is five teammates times two directions.

When would you pick this way? When you want every factor named, so traps are easy to spot.

## Common traps

Choice A, fifteen, counts the teams but forgets the two ways to join each one.

Choice B, sixty, is fifteen times two times two: what you'd get if one team had only one way.

Choice D, seven hundred twenty, puts the teams in order: a first team, a second, a third.

But teams have no order, so each split gets counted six times.

Seven hundred twenty over six is back to one hundred twenty.

Choice E, nine hundred sixty, is fifteen times four cubed: four ways per team.

That picks f of one and f of two freely. But if f of one is two, then f of two must be twelve.

## Your turn: a variant

Your turn! Now f goes from the set one to eight to itself.

The rule: f of f of n equals nine minus n. How many functions?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Partners now add to nine, so there are four pairs.

f of one can't be one or eight: six choices. That fills one loop.

The smallest number left has two choices. Six times two is twelve!

Check with teams: three ways to team up four pairs, times two times two. Twelve again!

Bonus: for one to ten, five pairs can't all team up in twos. So the answer is zero!

## Recap

Remember: when f twice sends every number to its partner, follow one number around.

Each loop joins two partner pairs. Count the ways to team them up, then two ways for each loop.

Keep exploring, and I'll see you next time!
