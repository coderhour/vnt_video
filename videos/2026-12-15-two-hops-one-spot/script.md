# f(f(x)) Is Constant: What Are the Odds? | AMC 10-Style Level 5

## The question

Ruth picks a random function on four numbers. Put a fraction on her odds now!

Hi, I'm Vantee.

In this AMC 10-style question, f sends each number one to four to a number one to four.

Ruth picks one of all two hundred fifty-six such functions, each equally likely.

What's the chance that f of f of x has the same value for every x?

Choice A: one over sixteen. Choice B: one over eight. Choice C: five over thirty-two.

Choice D: three over sixteen. Choice E: one over four.

Apply f, then apply f again. Every starting number must land on one shared spot.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a hub and two rings

Welcome back! Draw f as arrows, one from each number to its output.

Call the spot where every two-step trip ends the hub.

Now take any number that an arrow lands on. One more step finishes a two-step trip.

So every number an arrow lands on must point straight at the hub.

Every trip's second arrow lands on the hub, so the hub points to itself!

Ring one points at the hub, and ring two points at ring one. Nothing may point at ring two.

Check any picture like this: two hops reach the hub, then it loops in place.

Let's make a list. Say the hub is one, and place the other three numbers.

Case one: all three point straight at the hub. That's one picture.

Case two: one number in ring two, three ways, pointing at either other number, two ways. Six.

Case three: two in ring two, both pointing at the last number. Three ways to pick it.

All three can't be in ring two: no ring one number would be left to point at.

One plus six plus three is ten per hub. Four hubs make forty, out of two hundred fifty-six.

Divide top and bottom by eight. The probability is…

Five over thirty-two! Choice C.

## Solution 2: list the outputs

Here's a second route: sort the functions by their set of outputs.

Outputs point at the hub, so a second output needs a pointer that isn't an output.

Two extra outputs would need five numbers, so there's at most one extra.

Just one output: everyone points at the hub. That's four functions, one per hub.

Two outputs: four choices of hub, times three for the other output. Twelve pairs.

The other output points at the hub. The last two each pick: the hub, or the other output.

Two times two is four, but at least one must pick the other output. Four minus one is three.

Twelve pairs times three is thirty-six. Plus the four makes forty again!

Pick this route when a problem asks which values a function can take.

## Common traps

Now the traps. Choice A, one over sixteen, is sixteen out of two hundred fifty-six.

That's what you'd get if you skipped case two: one plus three is four, times four hubs.

Choice B, one over eight, is thirty-two out of two hundred fifty-six.

That's what you'd get if case three forgot to pick the ring one number: one plus six plus one, times four.

Choice D, three over sixteen, is forty-eight out of two hundred fifty-six.

That's what you get if you skipped the minus one from the second method and forgot the four: twelve times four.

Choice E, one over four, is sixty-four out of two hundred fifty-six.

That's what you'd get if you allowed three steps, like two to three to four to one.

## Your turn: a variant

Your turn! Now f maps one to three to themselves. Same question: what's the chance?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Fix the hub. Both others point at it, or one points at the other: two ways. Three in all.

Three hubs make nine, out of twenty-seven functions. The chance is…

One over three!

## Recap

Remember: when two steps always meet, every output points straight at the hub.

Draw four dots tonight and test some arrows in two steps. Have a great week!
