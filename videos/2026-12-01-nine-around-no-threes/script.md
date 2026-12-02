# 1 to 9 in a Circle, Neighbor Sums Dodge 3 | AMC 10 Counting

## The question

Color nine numbers by remainder, and just four circle patterns survive.

Here's the AMC 10-style question.

The numbers one to nine go around a circle, one at each of nine equally spaced spots.

Turning the circle doesn't make a new placement, but a mirror image does.

In how many placements is the sum of every two neighbors NOT a multiple of three?

Choice A: two hundred eighty-eight. Choice B: four hundred thirty-two. Choice C: eight hundred sixty-four.

Choice D: one thousand seven hundred twenty-eight. Choice E: seven thousand seven hundred seventy-six.

Hi, I'm Vantee.

So every pair of neighbors must add up to a number that three does NOT divide.

Spin the whole circle, and it's the same placement. Flip it over, and it's a new one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Color by remainder

Welcome back! Let's swap each number for its remainder when you divide by three.

Three, six and nine leave zero. Let's color them gray.

One, four and seven leave one. They're green.

Two, five and eight leave two. They're purple.

To test a sum for three, we only need to add the two remainders.

Gray plus gray is zero plus zero. That's a multiple of three, so it's banned.

Green plus purple is one plus two, which makes three. That one is banned too.

Green plus green makes two, purple plus purple makes four, and gray beside either is fine.

So no two grays touch. The three grays cut the circle into three runs.

Inside a run, green and purple can't sit side by side, so each run is all one color.

The runs fill the other six spots, and each run has at least one spot.

The green runs must total exactly three spots, and so must the purple runs.

Runs of two, two and two can't do that. Neither can one, one and four.

Only one, two and three work: a long run of three, and two short runs that make three.

Now let's count. Turns don't count as new, so pin the nine at the top. Now it can't spin.

Clockwise from the nine, the run lengths can come in any order: three times two times one, six orders.

The other two grays, three and six, can swap. That's two ways.

The long run is all green or all purple. Two more ways.

Then one, four and seven fill the green spots in three times two times one, six ways.

Two, five and eight fill the purple spots in six ways too.

Six times two times two times six times six is eight hundred sixty-four.

The answer is C, eight hundred sixty-four!

## Solution 2: Patterns first

Here's a second way. Let's find the color patterns first, then fill in numbers.

The run of three is easy to spot, so it works like a landmark. It stops the spinning.

Choose its color: green or purple. That's two ways.

Then, walking clockwise past the next gray, that run is one long or two long.

Two times two: just four patterns, the four from the start.

Each pattern has three gray spots, three green spots and three purple spots.

Each color's numbers fill their spots in six ways: six times six times six is two hundred sixteen.

Four times two hundred sixteen is eight hundred sixty-four again!

Pick this way when the pattern has a landmark that does the pinning for you.

## Common traps

Choice E, seven thousand seven hundred seventy-six, counts every turn as a new placement.

Each placement has nine turns, all different, so that's nine times too many.

Choice B, four hundred thirty-two, also treats mirror images as the same. The question says they're different.

A mirror flips the run order, so no placement matches its mirror. Merging halves the count.

Choice D, one thousand seven hundred twenty-eight, is what you'd get by doubling for clockwise or counterclockwise.

But our six run orders already include both directions.

Choice A, two hundred eighty-eight, is what you'd get by also treating the run order as a circle.

With the nine already pinned, that divides for turns twice: two orders instead of six.

## Your turn: a variant

Your turn! Put one to eight around a circle, with the same rules. How many placements?

Pause and try it, then comment what you got!

*(Pause and try it: 5 s countdown)*

Now there are just two grays, three and six, so they make two runs.

Three greens and three purples need two runs of three.

Pin the three at the top. The six must sit straight across, four steps away.

Choose which of the two runs is green: two ways. Then six ways for the greens and six for the purples.

Two times six times six is seventy-two!

## Recap

Swap numbers for remainders, find the color pattern, then fill in the numbers.

Here, four patterns times two hundred sixteen fillings gave the whole count.

Keep that pencil moving!
