# No Sum Divisible by 3 or 4! | AMC 10 Number Theory

## The question

A hundred numbers to pick from, and you can't even take twenty!

Two tiny rules about sums get in the way.

We're building a set of whole numbers from one to one hundred.

Add any two different numbers in the set. The sum can't be divisible by three, or by four.

What is the largest number of elements the set can have?

Choice A: nine. Choice B: ten. Choice C: eleven. Choice D: twelve. Choice E: seventeen.

Hi, I'm Vantee.

So two and five can be together. Their sum is seven, and seven passes both tests.

But two and six can't. Their sum is eight, and eight is divisible by four.

We want the biggest set where every single pair passes.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: One rule at a time

Let's take the rule for three first, and sort the numbers by remainder.

Two multiples of three add up to a multiple of three. So the set holds at most one of them.

Next, add a remainder one and a remainder two. The remainders make three, so that fails too.

So apart from one possible multiple of three, all the numbers share one remainder.

Now the rule for four. At most one multiple of four can join.

Remainder two is a loner too, because two plus two is four. So at most one of those.

And remainder one can't mix with remainder three, because one plus three is four.

So we have at most three loners. Everybody else is the main group.

The main group shares one remainder for three, and one remainder for four.

So any two of its numbers differ by a multiple of three and of four. That means a multiple of twelve!

Start at one and keep adding twelve: one, thirteen, twenty-five, all the way to ninety-seven.

That's nine numbers. Ten numbers would need nine jumps of twelve, and that's too far to fit.

So at most nine main numbers, plus at most three loners. The set can't pass twelve.

But can we really reach twelve? Let's hunt for three loners that fit.

Every main number is one plus some twelves. Adding twelves never changes either test.

So for a loner, we only test it with one. Nine is a multiple of three, and nine plus one is ten. It passes!

Next, take four, a multiple of four. Four plus one is five. It passes!

Last, take ten. It has remainder two for four, and ten plus one is eleven. It passes!

The loners with each other make thirteen, fourteen and nineteen. Those all pass.

And two main numbers always add up to remainder two, for both rules. They pass too.

Every pair works! The largest set has twelve numbers, so the answer is D!

## Solution 2: The remainder clock

Here's another way. Remainders for twelve cover both rules at once, so let's draw a clock.

One, thirteen and twenty-five all land on spot one.

Which spots can hold many? Two numbers on one spot add up to that spot doubled, so test the double.

Only one, five, seven and eleven pass. Every other spot holds at most one number.

Can two of these big spots team up? One plus five is six, and all the other pairs fail too.

So we get just one big spot. Spot one holds nine numbers. The others hold only eight each.

With spot one, only spots zero, four, six, nine and ten pass both tests.

Zero, six and nine are all multiples of three, so we get just one of those.

Nine fits with both four and ten. So nine numbers plus three more is twelve again!

Any other big spot gets at most three loners too. Eight plus three is only eleven.

Pick solution one to prove a limit. Pick solution two to find the numbers themselves.

## Common traps

Choice A, nine, is what you'd get if you keep the main group and forget the loners.

Choice B, ten, is what you'd get if you add only one loner.

Choice C, eleven, is what you'd get if you stop after two loners, or start from spot five.

Choice E, seventeen, is what you'd get if you mix spots one and five. That's nine plus eight.

But one plus five is six, and six is divisible by three.

## Your turn: a variant

Your turn! Pick whole numbers from one to fifty. No two of them may add up to a multiple of six.

What is the largest number of elements your set can have?

Pause and work it out, then comment what you got!

*(Pause and try it: 5 s countdown)*

Sort by remainder for six. Remainders zero and three are loners: at most one number each.

Remainder one clashes with five, and two clashes with four. So take one side of each pair.

Remainder one has nine numbers, and five has eight. Remainder two has nine, and four has eight.

This time, the two big groups fit together, because one plus two is only three!

The two lone numbers fit as well. Nine plus nine, plus two more, makes twenty!

## Recap

Remember: sort by remainder. Ask which groups can hold many, and which hold only one.

Then build the biggest mix of groups that don't clash.

See you at the next one!
