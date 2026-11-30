# Seven Stairs, One Big Leap | AMC 8 Counting

## The question

Seven stairs up to the treehouse, and Dev's giant three-step leap only works once.

Here's the puzzle. Dev climbs seven steps. Each move, he goes up one, two, or three steps.

He makes at most one three-step move.

In how many ways can he reach the top? Here are the choices.

Hi, I'm Vantee.

A route is a list of moves that adds up to seven, like one, two, one, three.

Order matters, so two, one is different from one, two. And two leaps, like three, three, one, break the rule.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split into cases

Welcome back! Let's split the routes into two cases: no leap, or exactly one leap.

Case one, no leap. Every move is one step or two steps.

Think about the last move. It came from one step below, or from two steps below.

So each step's count is the count one step below, plus the count two steps below.

Step one: just one way. Step two: one plus one, or a single two. That's two ways.

Now add as we climb: one plus two is three, two plus three is five, then eight, thirteen, twenty-one. Twenty-one routes with no leap!

Case two: exactly one leap. Take it out, and the other moves climb four steps.

Our ladder shows four steps take five routes: one, one, one, one, and two, two,

and three more with a single two: two, one, one, then one, two, one, then one, one, two.

Now slot the leap back in. One, one, one, one has five spots: before, between, or after the moves.

A route with three moves has four spots. Three routes times four spots is twelve.

Two, two has two moves, so three spots. That's three more routes.

Five plus twelve plus three is twenty routes with one leap.

Both cases together: twenty-one plus twenty is...

Forty-one! Choice C.

## Solution 2: count all, then fix

Here's a clever way: forget the rule, count every route, then remove the bad ones.

With leaps allowed anytime, the last move came from one, two, or three steps below. So add those three.

The ground has one way: standing still. Step one has one way, and step two has two.

Step three: one plus one plus two is four. Then seven, thirteen, twenty-four, and forty-four.

Forty-four routes with no rule. Now remove the ones with two or more leaps.

Two leaps make six steps, so one hop of one step is left.

The hop goes first, in the middle, or last. That's three bad routes.

Three leaps would be nine steps, too many. So there are no others.

Forty-four minus three is forty-one. Same answer!

When would you pick this one? When the ways that break the rule are few and easy to list.

## Common traps

Choice A, twenty-one, is what you'd get if you forgot the leap routes. That's case one alone.

Choice B, thirty-six, is what you'd get if you forgot the spot after the last move.

You'd count four, plus three times three, plus two. That's fifteen, and twenty-one plus fifteen is thirty-six.

Choice D, forty-four, counts every route and ignores the at-most-one rule.

Choice E, forty-seven, is what you'd get if you ADDED the three bad ways to forty-four, instead of taking them away.

## Your turn: eight steps

Your turn! Now the stairs have eight steps. Same moves, and still at most one leap. How many ways?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Eight steps: the answer

Let's count all, then fix. Extend the ladder: thirteen plus twenty-four plus forty-four is eighty-one.

Two leaps make six steps, so two steps are left: one move of two, or two hops of one.

With a two, there are three moves, and the two goes first, in the middle, or last. Three routes.

With two hops, there are four moves. List where the two hops can go: six routes.

So nine bad routes. Eighty-one minus nine is...

Seventy-two!

## Recap

The big idea: split by how many special moves you use. Count the rest, then slot the special move in.

Or count every route, and take away the ones that break the rule.

Now go count your own stairs at home, and I'll see you next time!
