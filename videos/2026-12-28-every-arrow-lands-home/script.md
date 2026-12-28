# 4 Numbers, 1 Rule: How Many Functions?

## The question

Do this function twice, and you get the same as doing it once.

Yet it still moves numbers around!

Here's an AMC 10-style counting question.

How many functions f, from the set one to four to itself, satisfy this rule?

f of f of x equals f of x, for every x.

Choice A: nine. Choice B: fifteen. Choice C: forty.

Choice D: forty-one. Choice E: two hundred fifty-six.

Hi, I'm Vantee.

Each number from one to four gets an output, also from one to four.

The rule says applying f twice gives the same result as applying it once.

We count every function that obeys the rule for all four inputs.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Pick the homes

Let's draw each function as arrows. Every number sends one arrow to its output.

With no rule, there are four to the fourth: two hundred fifty-six functions.

Now the key step. Say f sends x to y.

Then f of y is f of f of x. The rule says that equals f of x, which is y.

So f of y equals y. The number y points to itself!

Let's call a number that points to itself a home.

Every output is a home, so every arrow lands on a home.

So each number is either a home, or points straight at a home.

And every picture like that works. One step reaches a home, and the next step stays put.

Let's make a list by the number of homes.

One home: four ways to pick it, and everyone points there. That's four.

Two homes: six ways to pick them. The other two numbers each pick one of the two.

That's two times two, which is four. Six times four is twenty-four.

Three homes: four ways, and the last number picks one of three. That's twelve.

Four homes: everyone points to itself. Just one way.

Add them up: four plus twenty-four plus twelve plus one.

That's forty-one. The answer is D!

## Solution 2: Teams and captains

Here's the same picture as a sports day: teams with captains.

Each home is a captain, and every player points to their own team's captain.

So first split the four numbers into teams, then pick a captain for each team.

One team of four: one way to split, and four possible captains. That's four.

Three and one: four ways to pick the loner, then three captains for the big team. Twelve.

Two and two: three ways to split, because number one has three possible partners.

Each pair has two possible captains, so two times two. Three times four is twelve.

Two, one and one: six ways to pick the pair, and two captains. Twelve.

Four teams of one: one way, and everyone captains themselves.

Four, twelve, twelve, twelve and one add to forty-one again!

Counting homes is quicker, and teams make a great double-check.

Pick teams when a problem already talks about groups with leaders.

## Common traps

Choice C, forty, leaves out one function: the one where every number points to itself.

It changes nothing, so doing it twice is the same as doing it once. It counts!

Choice B, fifteen, only picks the homes: four plus six plus four plus one.

But the other numbers still have to choose a home, and those choices multiply.

Choice A, nine, is what you'd get from four plus four plus one.

That skips two homes, and forgets that the last number has three homes to choose from.

Choice E, two hundred fifty-six, counts every function, even ones that break the rule.

Say one goes to two, and two goes to three. Then twice is not the same as once.

## Your turn: a variant

Your turn! Same rule, same set, but now number one must point to itself. How many functions?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Number one is always a home now. If it's the only home, there's just one way.

Two homes: three ways to pick the second one, times two times two. That's twelve.

Three homes: three ways to pick the other two, times three. That's nine. Four homes: just one.

One plus twelve plus nine plus one is twenty-three!

## Recap

Remember: if f of f equals f, every output points to itself.

So pick the homes first, then send every other number to a home.

Now go try the variant again without me!
