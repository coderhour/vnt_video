# f(2n) = f(n): Largest Value Up to 100? | AMC 10-Style Level 5

## The question

Even spots copy, odd spots add from halfway back.

How big can it get by spot one hundred?

Here's the question. A sequence starts with f of one equals one.

Rule one: at an even spot, two n, f copies the value at n.

Rule two: at an odd spot, two n plus one, add the values at n and at n plus one.

What is the largest value of f of n, for n from one to one hundred?

Choice A: thirteen. B: seventeen. C: nineteen.

Choice D: twenty-one. E: thirty-four.

Hi, I'm Vantee.

We want the BIGGEST value in the first one hundred spots, not the value at spot one hundred.

Even spots only copy, so every new, bigger value appears at an odd spot.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: find the champions

Welcome back! Let's make a table. f of one is one, and f of two copies it: one.

f of three adds f of one and f of two. One plus one makes two.

Spot four copies spot two: one. Spot five adds spots two and three: three.

Keep going the same way up to sixteen. Here's the whole row.

Now split the spots into blocks. Each block starts at a power of two and doubles in size.

One. Two to three. Four to seven. Eight to fifteen.

In each block, circle the biggest value. Let's call it the champion.

Blocks four to seven and eight to fifteen each have two champions, mirror twins. Let's follow the first one.

The champions are one, two, three and five. Those are Fibonacci numbers.

Now look at where they sit: one, three, five, eleven.

Each spot is double the last, plus one or minus one, taking turns.

Let's follow that chain. Eleven doubled is twenty-two. Minus one gives twenty-one.

f of twenty-one adds f of ten and f of eleven. Ten copies five, so that's three plus five: eight.

Next, forty-three. f of forty-three is f of twenty-one plus f of eleven: thirteen.

Then eighty-five. f of eighty-five is f of forty-three plus f of twenty-one: twenty-one.

Each new champion adds the last two. That's exactly how Fibonacci grows!

The next spot would be one hundred seventy-one. That's past one hundred, so we stop.

The champion of the block sixty-four to one hundred twenty-seven is twenty-one.

The answer is twenty-one, choice D!

## Solution 2: neighbor pairs

A pattern is a great guess. Now let's PROVE nothing up to one hundred beats twenty-one.

Look at two neighbors, f of n and f of n plus one. Call their values x and y.

Double n. The new neighbors at two n and two n plus one are x, and x plus y.

Or the pair one step over, at two n plus one and two n plus two: x plus y, and y.

Either way, the new pair keeps one old value and makes one sum.

The new bigger value is x plus y, so its limit is the two old limits added.

The new smaller value is x or y, so its limit is the old bigger limit.

Start with f of one and f of two: one and one. Now grow the limits block by block.

One, two, three, five, eight, thirteen, twenty-one. The limits are Fibonacci too.

Every spot up to one hundred sits below one hundred twenty-eight, in the first seven blocks.

So f of n is at most twenty-one. And f of eighty-five hits twenty-one exactly.

When would you pick this one? When a pattern looks right, but you want to be sure.

## Common traps

Choice A, thirteen, is f of forty-three, the champion up to sixty-four.

That's what you'd get if you stopped one block too early.

Choice B, seventeen, is a real value. It's f of seventy-seven, but it isn't the biggest.

Choice C, nineteen, is f of eighty-three, very close to eighty-five!

That's what you'd get if you checked spots near eighty-five, but missed eighty-five itself.

Choice E, thirty-four, is the next champion, at one hundred seventy-one. That's past one hundred.

And don't just try spot one hundred. It copies twenty-five, so it's only seven.

## Your turn: a variant

Your turn! Same rules for f.

What is the largest value of f of n, for n from one to two hundred?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Welcome back! The next champion spot is eighty-five doubled, plus one: one hundred seventy-one.

It fits under two hundred! f of one hundred seventy-one adds f of eighty-five and f of eighty-six.

Eighty-six copies forty-three. So that's twenty-one plus thirteen: thirty-four.

The limit for spots up to two hundred fifty-five is thirty-four, so the answer is thirty-four!

## Recap

Even spots copy, so the champions live at odd spots.

Their spots go double, plus or minus one. Their values are Fibonacci numbers.

Then check the last champion fits the range.

Happy solving!
