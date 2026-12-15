# Random Arrows on 1 to 4: Expected Loopers? | AMC 10-Style Level 5

## The question

Vince's four numbers point anywhere they like. How many find their way back?

Hi, I'm Vantee.

Here's an AMC 10-style question.

a function f sends each number from one to four to a random one of them.

A number is looping if applying f again and again brings it back to itself.

What is the expected number of looping numbers?

Choice A: one hundred ninety-five over one hundred twenty-eight.

Choice B: seventeen over eight. Choice C: seventy-one over thirty-two.

Choice D: nine over four. Choice E: five over two.

Every number fires one arrow at its target. Aiming at itself is allowed too.

In this picture, one and two swap, and three points at itself. Four never gets back.

Four choices per arrow make two hundred fifty-six equally likely pictures.

Expected means the average count of loopers.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: follow one number

Follow number one. Its first arrow points to itself with chance one over four. A loop already!

Otherwise, with chance three over four, it lands on a new number.

Its arrow is still a fresh random pick. It goes home to one with chance one over four.

If it points to itself, chance one over four, one never comes home.

With chance two over four, we reach a new number.

Home in two steps: three over four, times one over four. That's three over sixteen.

Home in three steps: three over four, times two over four, times one over four. Six over sixty-four.

Home in four steps: three over four, two over four, then one over four to the last new number.

Then one over four brings us home.

The last arrow still has four choices, and only one goes home. That's six over two hundred fifty-six.

Put every chance over two hundred fifty-six.

One over four is sixty-four. Three over sixteen is forty-eight.

Six over sixty-four is twenty-four. Six over two hundred fifty-six is six.

Add them up: one hundred forty-two.

So number one loops in one hundred forty-two of the two hundred fifty-six pictures.

Same for two, three and four. In total, that's four times one hundred forty-two loopers.

Share them over two hundred fifty-six pictures, and the average number of loopers is…

Seventy-one over thirty-two!

That's choice C, a little more than two loopers per picture.

## Solution 2: count the loops

Now let's count whole loops. A loop uses one, two, three or four numbers.

One-number loops: four of them. Each needs one arrow right, chance one over four.

Two-number loops: choose the pair, six ways. Each needs two arrows right, chance one over sixteen.

Three-number loops: four ways to choose them, two ways around. Eight loops, chance one over sixty-four.

Four-number loops: after one, order the other three, six ways. Chance one over two hundred fifty-six.

Loops never share a number, so each loop adds its size to the count of loopers.

Loops times chance times size: one, plus three over four, plus three over eight, plus three over thirty-two.

Over thirty-two, that's thirty-two, twenty-four, twelve and three. Same answer, and quick when loops are easy to list!

## Common traps

Choice A counts the loops themselves, not the numbers on them.

One, plus three over eight, plus one over eight, plus three over one hundred twenty-eight. That's choice A.

Choice B, seventeen over eight, leaves out the four-number loops and their three over thirty-two.

Choice E, five over two, is what you'd get if the last arrow always went home, not one time in four.

Choice D, nine over four, is what you'd get if you counted eight four-number loops, not six.

That's seventy-two over thirty-two: one thirty-second too big. Our sum is exact.

## Your turn

Your turn! Now three numbers, one, two and three, point at random. What's the expected number of loopers?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

One-number loops: three of them, chance one over three each. That adds one.

Two-number loops: three pairs, chance one over nine, two loopers each. That adds two over three.

Three-number loops: two of them, chance one over twenty-seven, size three. That adds two over nine.

Over nine, that's nine plus six plus two. So the expected number is…

Seventeen over nine!

## Recap

To average the loopers, find one number's chance to come home, then add it up for every number.

Draw four random arrows tonight, and count who comes home. Until the next loop!
