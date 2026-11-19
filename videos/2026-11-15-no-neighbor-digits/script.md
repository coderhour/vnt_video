# AMC 8 Practice: Counting Digit Arrangements — A Hidden Pentagon

## The question

Five digits. No neighbors differ by one.

Sounds easy? A pentagon hides inside!

This is a hard AMC 8-style question.

The digits one, two, three, four and five are each used once to make a five-digit number.

No two digits that differ by one may be next to each other.

How many such numbers are there?

Is it eight, ten, twelve, fourteen, or sixteen?

Hi, I'm Vantee.

So one and two can't touch. Neither can two and three, three and four, or four and five.

One, three, five, two, four works. Check each pair of neighbors!

Our job is to count ALL the good numbers, without missing any.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the pickiest digit first

Welcome back! Our strategy: place the pickiest digit first.

Each digit has a list of possible neighbors. One and five have three. Two, three and four have two.

Two, three or four would all work. Let's take three. Its only possible neighbors are one and five.

Three can sit at an end, with one neighbor. Or in the middle, with two.

Case one: three goes first. Next to it comes one, or five.

Say three, one. Next comes four or five, because two can't touch one.

Three, one, four forces two, then five. Three, one, five forces two, then four.

Now three, five. Next comes one or two, because four can't touch five.

Three, five, one forces four, then two. Three, five, two forces four, then one.

That's four numbers with three first.

Read each one backwards, and three is last. Four more! So the ends give eight.

Case two: three sits in the middle. It needs two neighbors, so they must be one AND five.

So one, three, five stick together, in this order or backwards. Let's call it the block.

Remember: four can't touch five, and two can't touch one. That decides the rest.

Block at the front: one, three, five, two, four. Or five, three, one, four, two.

Block in the center: four, one, three, five, two. Or two, five, three, one, four.

Block at the back: just read the front ones backwards. Two each time, three spots. Six!

Eight plus six. The answer is fourteen! Choice D.

## Solution 2: the hidden pentagon

Now here's a faster way. Let's draw a friendship map.

Put each digit on a dot. Join two dots if they're allowed to be neighbors.

One joins three, four and five. Two joins four and five. And three joins five.

Now slide the dots into the order one, three, five, two, four. It's a pentagon!

Every side is a line, plus one shortcut inside, from one to five.

A good number is a trip along the lines that visits every dot exactly once.

First, trips around the ring. Start at any of the five dots, and go either way.

Five starts, times two directions. That's ten trips.

One and five are already joined by the shortcut. Three between them would close a loop, so three goes at an end.

Three, one, five, two, four. And three, five, one, four, two. Backwards too, so four more!

Ten plus four. Fourteen again! Pick the map when the rule is about who sits next to whom.

## Common traps

Eight is what you'd get if you only put three at the ends. It can sit in the middle too!

Ten is what you'd get on the map if you left out the shortcut from one to five.

Twelve is what you'd get if you forgot the block can sit right in the center.

Sixteen is what you'd get if you assume the middle works like the ends, eight and eight.

But in the middle, three is squeezed between one and five. Each spot gives only two.

So here's a great habit. Place the pickiest digit first, and check every spot it can take.

## Your turn: swap five for six

Your turn! Now use the digits one, two, three, four and SIX, each once.

Again, no two digits that differ by one may be next to each other. How many numbers?

Comment your answer, then pause and work it out!

*(Pause and try it: 5 s countdown)*

Three still has just two possible neighbors: one and six.

Three, one first. Two, four and six line up in six orders, but two can't follow one. That leaves four.

Three, six first. One and two can't touch, so four goes between them. Two ways.

That's six with three first. Read them backwards: six more with three last.

Middle: three needs one and six, so one, three, six is a block.

Block at the front: after six, two and four go either way. After one, only four, then two. That's three.

Center gives two. The back is the front read backwards: three more. Three plus two plus three is eight.

Twelve plus eight is twenty! A friendlier digit means more numbers.

## Recap

The big idea: when some digits can't be neighbors, place the pickiest digit first.

Then try every spot it can take, the ends and the middle, and count each case.

See you at the next puzzle!
