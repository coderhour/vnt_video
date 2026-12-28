# Draw Until Two Add to 11: How Many? | AMC 10 Expected Value

## The question

Draw two different numbers from one to ten. They add up to eleven just one time in nine!

Here's the AMC 10-style question. The numbers one to ten are drawn one at a time, at random.

None go back. We stop when two of the numbers drawn so far add up to eleven.

What is the expected number of draws?

The five choices are on screen. Choice A is eleven over six, and the rest are over sixty-three.

Hi, I'm Vantee.

Say we draw three, five, then eight. Stop! Three and eight add up to eleven. That try took three draws.

Notice that the two numbers don't have to come out in a row.

Expected number means the average count over many, many tries.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Draw by draw

Welcome back! Every number has exactly one partner that makes eleven. For three, it's eight.

So the ten numbers split into five pairs. We stop when both numbers of a pair are out.

It takes at least two draws, and never more than six.

Six numbers from only five pairs must include both numbers of some pair.

Let's go draw by draw. Safe means no pair is complete yet. The first draw is always safe.

The second draw: nine numbers are left, and one is the partner. Safe with chance eight over nine.

The third draw: eight are left. Two are partners of our numbers, so six are safe. Six over eight.

The fourth draw: seven left, three partners, so four safe. Four over seven.

The fifth draw: six left, four partners, so only two safe. Two over six.

The sixth draw: five left, and all five are partners. It always completes a pair.

Now the chance of stopping at each draw: stay safe, then draw a partner.

Stop at the second draw: one over nine.

Stop at the third: eight over nine, times two over eight. That's two over nine.

Stop at the fourth: eight over nine, times six over eight, times three over seven. That's two over seven.

In the same way, the fifth draw is sixteen over sixty-three, and the sixth is eight over sixty-three.

Over sixty-three, the tops are seven, fourteen, eighteen, sixteen and eight. They add to sixty-three, a good check!

For the average, weight each stop by its number of draws.

Two times seven, plus three times fourteen, plus four times eighteen.

Then five times sixteen, plus six times eight.

That's fourteen, forty-two, seventy-two, eighty and forty-eight. The total is two hundred fifty-six.

So the average is two hundred fifty-six over sixty-three, just over four. The answer is D!

## Solution 2: Add the chances

Now a faster way, with no weights at all.

Picture sixty-three tries that go exactly as the chances say.

Count the tries that reach the first draw, the second draw, and so on. That's every draw made.

So the average is the chance that each draw happens, all added up.

The first and second draws always happen.

The third happens only if the second was safe: eight over nine.

The fourth needs one more safe draw: eight over nine, times six over eight, is two over three.

Then times four over seven is eight over twenty-one, and times two over six is eight over sixty-three.

Over sixty-three: sixty-three, sixty-three, fifty-six, forty-two, twenty-four and eight.

They add up to two hundred fifty-six. Same answer: choice D!

When would you pick this one? When stopping chances get messy, add the chances of keeping going.

## Common traps

Now the traps. Choice A is eleven over six. That's less than two draws, so it's impossible!

That's what you'd get by choosing safe pairs, but forgetting that each pair offers two numbers.

Take two draws. Two pairs out of five: ten ways. But two numbers from each makes forty safe sets, not ten.

Choice E is exactly one more. That's what you'd get by counting the last draw twice.

Choice B is exactly one less. That's what you'd get by leaving the first draw out of the sum.

Choice C is short by eight over sixty-three. That's what you'd get by forgetting the sixth draw.

## Your turn: a variant

Your turn! Now we draw from the numbers one to six, and none go back.

What is the expected number of draws until two of them add up to seven?

Pause the video and work it out!

*(Pause and try it: 5 s countdown)*

The pairs are one and six, two and five, three and four. The safe chances are four over five, then two over four.

Multiply as you go: four over five, then two over five.

Add one, one, and those two: sixteen over five. Just over three draws!

## Recap

Here's the big idea.

An average count is the chance of each step happening, all added up.

Here, split the numbers into pairs, then multiply the safe chances one draw at a time.

Keep exploring!
