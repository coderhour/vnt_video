# 1 to 5, but 3 Can't Touch 4: How Many? | AMC 8 Counting

## The question

One to five in a row, but some neighbors don't get along!

Hi, I'm Vantee.

Write the numbers one to five in a row, with no two consecutive numbers, like three and four, side by side.

How many ways can you do it? In this AMC 8-style puzzle, is it ten, twelve, fourteen, sixteen, or twenty?

So one and two can't touch. Neither can two and three, three and four, or four and five.

One, three, five, two, four works. Check each pair of neighbors!

Each number here is a single digit, so let's call them digits.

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

That's four rows. Read each one backwards, and three is last. Four more! The ends give eight.

Case two: three sits in the middle. It needs two neighbors, so they must be one AND five.

So one, three, five stick together, in this order or backwards. Let's call it the block.

Remember: four can't touch five, and two can't touch one. That decides the rest.

Block at the front: one, three, five, two, four. Or five, three, one, four, two.

Block in the center: four, one, three, five, two. Or two, five, three, one, four.

Block at the back: just read the front ones backwards. Two each time, three spots. Six!

Now add the ends and the middle: eight plus six.

That's fourteen ways! Choice C.

## Solution 2: the hidden pentagon

Now here's a faster way. Let's draw a friendship map.

Put each digit on a dot. Join two dots if they're allowed to be neighbors.

One joins three, four and five. Two joins four and five. And three joins five.

Now slide the dots into the order one, three, five, two, four. It's a pentagon!

Every side is a line, plus one shortcut inside, from one to five.

A good row walks the lines, each dot once. Around the ring: five starts, two directions, ten trips.

Now use the shortcut, so one and five touch. Then three can't sit between them, so it goes at an end.

Three, one, five, two, four. And three, five, one, four, two. Backwards too, so four more!

Ten plus four. Fourteen again! Pick the map when the rule is about who sits next to whom.

## Common traps

Ten is what you'd get on the map if you left out the shortcut from one to five.

Twelve is what you'd get if you forgot the block can sit right in the center.

Sixteen is what you'd get if the middle gave eight, like the ends. But its three spots give two each.

Twenty is what you'd get if all five digits could start four rows, like three. But one starts only two!

## Your turn: a new set

Your turn! Same rule, but now the numbers are one, three, four, five and seven. How many ways?

Comment your answer, then pause and work it out!

*(Pause and try it: 5 s countdown)*

## The new set: the answer

Four is the picky one. It can't touch three or five, so its only possible neighbors are one and seven.

Four first: next comes one or seven. No other numbers clash, so the last three go in any of six orders.

Two times six is twelve. Read them backwards: twelve more with four last. The ends give twenty-four.

Four in the middle: one, four, seven is a block, in this order or backwards. That's two blocks.

Line up the block, the three and the five in six orders. Two times six is twelve. So, twenty-four plus twelve.

That's thirty-six ways!

## Recap

The big idea: when some digits can't be neighbors, place the pickiest digit first.

Then try every spot it can take, the ends and the middle, and count each case.

Be nice to picky neighbors, and I'll see you next time!
