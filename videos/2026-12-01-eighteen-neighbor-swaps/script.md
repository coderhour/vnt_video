# How Many Lines Need 18 Swaps?

## The question

Lines that need eighteen swaps are exactly as many as lines that need three.

Let's prove it.

Seven children of different heights stand in a line.

A move swaps two children who are next to each other.

We want them lined up from shortest to tallest.

For how many of the seven factorial orders is the fewest number of moves exactly eighteen?

Hi, I'm Vantee.

So the goal is shortest on the left, tallest on the right.

Seven factorial is five thousand forty orders. We want the ones whose best is eighteen moves.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Moves = out-of-order pairs

Call a pair out of order when the taller child stands left of the shorter one.

Seven children make twenty-one pairs, since seven times six over two is twenty-one.

Now swap two neighbors. Every other pair keeps its left-right order.

Only the swapped pair flips, so the out-of-order count changes by exactly one.

So a line with eighteen out-of-order pairs needs at least eighteen moves.

Is eighteen enough? If the line isn't sorted, a taller child stands right before a shorter one.

Swap those two, and the count drops by one. Repeat until it hits zero.

So the fewest moves equals the number of out-of-order pairs.

## The flip trick

Eighteen out of twenty-one pairs is a lot to track. Here's the trick.

Turn the whole line around, so the left end becomes the right end.

Every pair that was out of order is now in order, and the other way around.

So eighteen out-of-order pairs become twenty-one minus eighteen, which is three.

Each line has exactly one mirror line, so the two counts are equal.

New question: how many orders have exactly three out-of-order pairs?

## Solution 1: share out three pairs

Let's build the line one child at a time, shortest first.

Each new child is the tallest so far, so it adds one out-of-order pair per child to its right.

Child two can add zero or one. Child three can add zero, one or two.

Children four to seven can each add three or more, so no limit for us.

Each list of amounts builds exactly one line, so we count the lists.

We share three out-of-order pairs among children two to seven.

Case one: one child adds all three. Only children four to seven can. That's four ways.

Case two: one child adds two, and another child adds one.

Children three to seven can add two: five choices. Any other child adds one: five more.

That's five times five, or twenty-five ways.

Case three: three different children add one each. Choose three of six: twenty ways.

Four plus twenty-five plus twenty is forty-nine.

The answer is B, forty-nine.

## Solution 2: count, then subtract

Here's a faster count of the same lists.

Forget the limits first. Line up three stars and five bars, for six children.

That's choosing three spots out of eight, which is fifty-six.

Now remove the lists that break a limit.

Child two adding two: five lists. Child two adding three: one list. That's six bad lists.

Child three adding all three: just one bad list.

Both at once would need five pairs, so nothing is removed twice.

Fifty-six minus six minus one is forty-nine. Same answer!

Pick this one when the cases pile up: count freely, then subtract the rule-breakers.

## Common traps

Choice E, fifty-six, is what you'd get if you forgot both limits.

Choice D, fifty-five, forgets that child two can add only one.

Choice C, fifty, forgets that child three can add at most two.

Choice A, thirty-five, is seven choose three: what you'd get by just picking three children.

But picking three children doesn't say where anyone stands.

## Your turn

Your turn! Now there are six children. How many orders need exactly thirteen moves?

Pause and try it. Flip the line first!

*(Pause and try it: 5 s countdown)*

Six children make fifteen pairs, so flip: fifteen minus thirteen is two.

One child adds two: children three to six, so four ways.

Two children add one each: choose two of five, so ten ways.

Four plus ten is fourteen orders.

## Recap

Fewest neighbor swaps equals the number of out-of-order pairs.

And flipping the line turns that count into what's left of all the pairs.

Keep that pencil moving!
