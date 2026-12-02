# Socks Until a Match: How Many? | AMC 10 Expected Value

## The question

Pull two socks from five mixed-up pairs. They match just one time in nine!

Here's the AMC 10-style question. A drawer holds five pairs of socks, each pair a different color.

Socks come out one at a time, at random, until two of the same color are out.

What is the expected number of socks taken out?

The five choices are on screen. Four are over sixty-three, and choice B is over six hundred twenty-five.

Hi, I'm Vantee.

Say we pull blue, yellow, then blue. Stop! That try took three socks.

Expected number means the average count over many, many tries.

It's at least two socks, and never more than six.

Six socks with only five colors must repeat a color.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Sock by sock

Welcome back! Let's go sock by sock. Safe means no match yet.

Sock one can't match anything, so it's always safe.

Sock two: nine socks are left, and one is the partner. Safe with chance eight over nine.

Sock three: eight are left. Two of them are partners of our socks, so six are safe. Six over eight.

Sock four: seven left, three partners, so four safe. Four over seven.

Sock five: six left, four partners, so only two safe. Two over six.

Sock six: five left, and all five are partners. It always makes a match.

Now the chance of stopping at each sock: stay safe, then pull a partner.

Stop at sock two: one over nine.

Stop at sock three: eight over nine, times two over eight. That's two over nine.

Stop at sock four: eight over nine, times six over eight, times three over seven. That's two over seven.

In the same way, sock five is sixteen over sixty-three, and sock six is eight over sixty-three.

Over sixty-three, the tops are seven, fourteen, eighteen, sixteen and eight. They add to sixty-three, a good check!

For the average, weight each stop by its number of socks.

Two times seven, plus three times fourteen, plus four times eighteen.

Then five times sixteen, plus six times eight.

That's fourteen, forty-two, seventy-two, eighty and forty-eight. The total is two hundred fifty-six.

So the average is two hundred fifty-six over sixty-three, just over four. The answer is C!

## Solution 2: Add the chances

Now a faster way, and this one has no extra steps.

Picture sixty-three tries that go exactly as the chances say.

Count how many tries reach sock one, sock two, and so on. Together, that's every sock pulled.

So the average is the chance each sock comes out, all added up.

Socks one and two always come out.

Sock three comes out only if sock two was safe: eight over nine.

Sock four needs one more safe sock: eight over nine, times six over eight, is two over three.

Then times four over seven is eight over twenty-one, and times two over six is eight over sixty-three.

Over sixty-three: sixty-three, sixty-three, fifty-six, forty-two, twenty-four and eight.

They add up to two hundred fifty-six. Same answer: choice C!

When would you pick this one? When the stopping chances get messy, add the chances of keeping going.

## Common traps

Now the traps. Remember, the answer must be between two and six socks.

Choice E is three hundred eighty-two over sixty-three. That's more than six, so it's impossible!

Choice D is exactly one more than our answer.

That's what you'd get by adding one more for the matching sock. But that sock is already counted.

Choice A is exactly one less. That's what you'd get by leaving sock one out of the sum.

Choice B treats each color like a roll of a five-sided die.

But a sock doesn't go back! Sock two is safe eight times in nine, not four in five.

## Your turn: a variant

Your turn! Now the drawer holds four pairs of socks, each pair a different color.

What is the expected number of socks taken out until two match?

Pause the video and work it out!

*(Pause and try it: 5 s countdown)*

Eight socks now. The safe chances are six over seven, four over six, and two over five.

Multiply as you go: six over seven, then four over seven, then eight over thirty-five.

Add one, one, and those three: one hundred twenty-eight over thirty-five. Just over three and a half!

## Recap

Here's the big idea.

An average count is the chance of each step happening, all added up.

For socks, multiply the safe chances one sock at a time.

Keep that pencil moving!
