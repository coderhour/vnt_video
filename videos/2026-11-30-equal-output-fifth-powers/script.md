# Find a^5+b^5+c^5 Without Solving | AMC 10-Style Level 5

## The question

Three friends feed three different numbers into the same math machine.

And the same number pops out all three times!

Hi, I'm Vantee.

The machine takes a number, cubes it, then subtracts three times the number.

Distinct real numbers a, b and c, none of them zero, give the same output.

What is a to the fifth plus b to the fifth plus c to the fifth, all over a b c?

The choices: minus fifteen, minus five, five, nine, or fifteen.

Call that shared output k. So a cubed minus three a equals k, and the same for b and c.

We never learn the numbers. Our goal: add up the fifth powers, then divide by a b c.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: compare two at a time

Welcome back! Compare two at a time: a cubed minus three a equals b cubed minus three b.

Gather the terms: a cubed minus b cubed equals three times, a minus b.

The left side factors: a minus b, times a squared plus a b plus b squared.

a and b are different, so a minus b isn't zero. We can divide it away!

That leaves a squared plus a b plus b squared equals three.

Pair b with c, and the same steps give b squared plus b c plus c squared equals three.

Now subtract those two equations. The b squared terms cancel.

What's left is a squared minus c squared, plus a b minus b c, equals zero.

Pull out a minus c: a minus c, times a plus b plus c, equals zero.

a and c are different, so a plus b plus c must be zero. Our first big clue!

Next, a b plus b c plus c a. Swap c for minus a minus b.

It turns into minus, a squared plus a b plus b squared. That's minus three.

So the squares add to zero squared, minus two times minus three. That's six.

Now the product a b c. Add the three machine equations: the cubes add to three k.

Here's a neat fact: when a plus b plus c is zero, the cubes add to three a b c.

Why? With c equal to minus a minus b, the cubes add to minus three a b, times a plus b.

And minus, a plus b, is c. So that's three a b c.

So three a b c equals three k, and a b c equals k. It isn't zero, so dividing is safe.

Last, the fifth powers. The machine says a cubed equals three a plus k.

So a to the fifth is a squared times a cubed: a squared times, three a plus k.

That's three a cubed plus k a squared. The same holds for b and c.

Add all three: three times three k, plus k times six. That's fifteen k.

Divide by a b c, which is k. The answer is…

Fifteen!

## Solution 2: one cubic, three roots

Here's a faster way. All three numbers solve t cubed minus three t minus k equals zero.

A cubic has at most three roots, so a, b and c are exactly its roots.

Multiply out t minus a, t minus b, t minus c. No t squared term, so a plus b plus c is zero.

The t term gives a b plus b c plus c a, minus three. The last term gives a b c equals k.

Now climb a power ladder. Each rung is three times the rung two below, plus k times three below.

The bottom rungs: the zeroth powers add to three, the numbers to zero, the squares to six.

Cubes: three times zero, plus k times three, so three k.

Fourth powers: three times six, plus k times zero. Eighteen.

Fifth powers: three times three k, plus k times six. Fifteen k, so fifteen again!

When would you pick this one? When equal outputs let one equation hold all the numbers.

## Common traps

Minus fifteen is what you'd get from one sign slip: a cubed PLUS three a. Every step flips with it.

Nine is what you'd get if you dropped the k a squared piece and kept only nine k.

Five is what you'd get if you took a b c as three k, mixing it up with the sum of the cubes.

Minus five is what you'd get if you made both slips: the sign, and a b c as three k.

## Your turn: cube minus six times

Your turn! A new machine cubes a number and subtracts six times the number.

Distinct real numbers a, b and c give the same output.

What is a to the fourth plus b to the fourth plus c to the fourth?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Cube minus six: the answer

Same steps: a plus b plus c is zero, and a b plus b c plus c a is minus six.

So the squares add to zero, minus two times minus six. That's twelve.

Each a to the fourth is a times a cubed: six a squared plus k a.

Add them: six times twelve, plus k times zero. That's…

Seventy-two! No letter k left at all.

## Recap

The big idea: numbers with equal outputs are the roots of one cubic.

So the sum, the products of pairs, and the product of all three come straight from that cubic.

Then trade high powers for low ones, one rung at a time. Happy solving!
