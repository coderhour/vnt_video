# f(f(f(x))) = f(x), f(x) ≠ x: How Many Functions?

## The question

The tempting answer is fifteen. It's wrong, and here's the trap.

Cross out one f, and you lose most of the answers.

Here's an AMC 10-style counting question.

How many functions f, from the set one to six to itself, follow two rules?

Rule one: f of f of f of x equals f of x, for every x.

Rule two: f of x never equals x.

Choice A: fifteen. Choice B: four hundred ninety-five.

Choice C: seven hundred thirty-five. Choice D: nine hundred sixty.

Choice E: nine hundred seventy-five.

Hi, I'm Vantee.

Each number from one to six sends an arrow to its output.

Rule one: three steps along the arrows land where one step lands.

Rule two: no number sends an arrow to itself.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Partners and loners

Let's draw each function as arrows. Every number sends one arrow to its output.

Call a number a target if at least one arrow lands on it.

Now the key step. Say f sends x to y, so y is a target.

Then f of f of y is f of f of f of x. Rule one says that's f of x, which is y.

So two steps from y bring you back to y. And by rule two, y can't point to itself.

So y and f of y point at each other. They swap! Let's call them partners.

Every target has a partner, so targets come in pairs: two, four or six of them.

Every other number is a loner. Its arrow can only land on a target.

Every such picture works: one step reaches a partner, two more steps swap back to it.

Let's make a list by the number of targets.

Two targets: six times five over two, fifteen ways to pick them. They swap.

The four loners each point at one of the two: two to the fourth, sixteen.

Fifteen times sixteen is two hundred forty.

Four targets: fifteen ways again, the same as picking the two loners.

Now pair them up. The smallest target picks its partner: three choices. The last two pair up.

The two loners pick from four targets each: four times four, sixteen.

Fifteen times three times sixteen is seven hundred twenty.

Six targets: no loners. The smallest picks a partner, five ways, then three ways, then one.

Five times three times one is fifteen.

Add them: two hundred forty plus seven hundred twenty plus fifteen.

That's nine hundred seventy-five. The answer is E!

## Solution 2: Count the handshakes

Here's a second way: count the swapping pairs directly, like handshakes.

One handshake among six people: fifteen ways. Times sixteen for the loners, two hundred forty.

Two handshakes: fifteen choices for the first, then six for the second, from the other four.

That counts each set of two handshakes twice, so it's ninety over two: forty-five.

That's fifteen times three, like our pairing step. Times sixteen: seven hundred twenty.

Three handshakes: fifteen ways, as before. The total is nine hundred seventy-five again!

Use handshakes as a double-check whenever pairing up feels slippery.

## Common traps

Choice A, fifteen, is the cross-out trap.

Cross out one f from rule one, and you'd get f of f of x equals x, for every x.

That only allows everyone in pairs: the fifteen six-target functions.

But loners are allowed. Let one and two swap, and send everyone else to one.

Then f of f of three is two, not three. Yet rule one still holds!

Choice B, four hundred ninety-five, is what you'd get pairing four targets only one way.

Choice C, seven hundred thirty-five, leaves out the two-target case.

Choice D, nine hundred sixty, leaves out the case with six targets and no loners.

## Your turn: a variant

Your turn! Same two rules, but now f goes from the set one to five, to itself.

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Five is odd, so there's always a loner. Two targets: ten ways, times two cubed. That's eighty.

Four targets: five ways, times three pairings, times four for the loner. That's sixty.

Eighty plus sixty is one hundred forty!

## Recap

Remember the rule: three steps land where one step lands, and no number points at itself.

Then every target swaps with a partner.

So pair up the targets first, then let every loner point at any target.

You have got this!
