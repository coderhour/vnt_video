# How Many Subsets of 1–9 Make a Square? | AMC 10-Style Level 4

## The question

Pick different numbers from one to nine and multiply. If seven is in, it's never a perfect square!

Today's AMC 10-style puzzle: how many subsets of one to nine multiply to a perfect square?

The empty set, with nothing in it, has product one, and it counts.

Choice A, sixteen. B, thirty-one. C, thirty-two. D, sixty-four. Or E, one hundred twenty-eight.

Hi, I'm Vantee.

A subset is any group of numbers picked from one to nine. Picking nothing at all is allowed too.

Multiply the picked numbers. We want a perfect square, like thirty-six, which is six times six.

For example, two, three and six multiply to thirty-six. That group counts!

Even the group holding just the number one counts. One is one times one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: pick freely, then fix

Welcome back! First, when is a number a perfect square?

Split it into primes. Thirty-six is two times two, times three times three.

Every prime shows up an even number of times. That's the test for a perfect square.

So for each prime, give it a light that flips every time the prime shows up.

A product is a perfect square exactly when every light ends up off.

The primes up to nine are two, three, five and seven. Four primes, so four lights.

Here's the trick: each of those primes is also a number in our set.

Picking the number seven flips the seven light, and nothing else.

So the four primes work like fix-it buttons, one per light.

Now split one to nine into two piles: the four primes, and everything else.

Everything else is one, four, six, eight and nine. Let's call that the free pile.

Pick any numbers you like from the free pile. Say six and eight.

Six is two times three, so the two light and the three light turn on.

Eight is two times two times two. Those three flips leave the two light off.

Only the three light is still on. Fix it: add the number three.

Six times eight times three is one hundred forty-four, or twelve squared. Every light is off!

Each light has exactly one fix: press its prime, or don't.

No number in that pile flips the five light or the seven light, so five and seven always stay out.

That's why seven never works: no other number here has a seven inside to pair with it.

So each pick from the free pile gives exactly one square subset, and every one comes this way.

The free pile has five numbers, and each one is in or out. That's two choices, five times.

Picking nothing is one of those picks. It gives the empty set, and that counts here.

Two to the fifth is thirty-two! Choice C.

## Solution 2: sort and list

Here's a second way: sort the numbers, then make a list. Five and seven stay out, as before.

One, four and nine are perfect squares. They leave every light as it was, so they're free.

Each is in or out: two times two times two is eight ways.

That leaves two, three, six and eight. Only three and six flip the three light, so they go together.

If both are out, two and eight go together too: pick neither, or multiply both to get sixteen.

If both are in, six has flipped the two light. So we need exactly one of two and eight.

Three times six times two is thirty-six. Three times six times eight is one hundred forty-four.

So four groups work, and each joins any of the eight ways. Four times eight is thirty-two again!

When would you pick this one? When the set is small. For big sets, use the free pile.

## Common traps

Choice B, thirty-one, leaves out the empty set. But this question says the empty set counts.

Choice A, sixteen, is two to the fourth. That's what you'd get if you forgot the number one.

One flips no lights, so it can join any group that works. That doubles the count.

Choice D, sixty-four, is two to the sixth. You'd get that if seven joined the free pile.

Choice E, one hundred twenty-eight, is what you'd get if five AND seven both joined it.

But only five flips the five light, and only seven flips the seven light. So both stay out.

## Your turn: one to fourteen

Your turn! Same question, but for one to fourteen.

How many subsets of one to fourteen multiply to a perfect square? The empty set still counts.

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## One to fourteen: the answer

The primes up to fourteen: two, three, five, seven, eleven and thirteen. That's six fix-it buttons.

That leaves eight free numbers: one, four, six, eight, nine, ten, twelve and fourteen.

Two to the eighth is two hundred fifty-six!

## Recap

Here's the big idea.

A product is a perfect square when every prime shows up an even number of times.

When each prime is in the set, pick the rest freely and let the primes fix the lights.

You have got this!
