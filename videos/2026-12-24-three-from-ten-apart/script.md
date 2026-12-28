# 1 to 10: Pick 3, None Side by Side | AMC 8 Counting

## The question

No four with five, no neighbors at all. How many trios work?

Hi, I'm Vantee.

Here's an AMC 8-style question. Choose three different numbers from one to ten.

No two of them can be consecutive, like four and five. How many ways? Here are the choices.

Order doesn't matter. Picking one, five, nine is the same as picking nine, five, one.

One, four, seven works. One, two, six doesn't: one and two are next-door neighbors.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: pick the middle first

Welcome back! Call our three numbers small, middle and big. Let's choose the middle first.

Say the middle is five. The small one can't be four, so it's at most three.

So the small one is one, two or three. That's three choices.

The big one can't be six. Seven through ten: four choices.

Every small one goes with every big one. Three times four: twelve trios with five in the middle.

The middle can go from three, with one below it, up to eight, with ten above it.

Middle three: one small choice, and six big ones, five through ten. One times six.

Each step up, the small side gains a choice and the big side loses one.

So the rows go one times six, two times five, and so on, down to six times one.

That's six, ten, twelve, then twelve, ten, six. Each half adds to twenty-eight, so double that.

Fifty-six ways! Choice B.

## Solution 2: squeeze the gaps

Here's a slicker way. Let's squeeze the gaps out of one, three, six.

Keep the small number. Take one off the middle one, and two off the big one.

One, three, six becomes one, two, four. Now neighbors are allowed!

Why does it work? Each gap shrinks by exactly one, and a gap of two still leaves one.

The big one is at most ten, so after the squeeze it's at most eight.

So every trio with no neighbors becomes three different numbers from one to eight.

Going back, add zero, one and two. Two, three, eight becomes two, four, ten.

That always works: each gap grows by one, from at least one to at least two.

So let's count trios from one to eight. Pick in order: eight, then seven, then six choices.

Eight times seven times six is three hundred thirty-six. But that counts each trio once per order.

Any of the three can go first, then either of two, then the last one. Six orders.

Three hundred thirty-six over six is fifty-six again!

When would you pick this way? When the range is huge, or you pick more than three numbers.

## Common traps

Choice E, one hundred twenty, skips the rule. Ten times nine times eight, over six, counts every trio.

Choice C, sixty-four, is how many trios BREAK the rule. One hundred twenty minus sixty-four is our fifty-six.

Choice A, forty-eight, is what you'd get if you took some of the rule breakers away twice.

There are nine neighbor pairs, like one and two. Each can join any of eight other numbers. That's seventy-two.

One hundred twenty minus seventy-two is forty-eight. But the trio one, two, three got taken away twice!

Once for one and two, once for two and three. There are eight runs like that, so add eight back.

Choice D, eighty-four, is what you'd get if the big one dropped by just one: any trio from one to nine.

But three numbers have two gaps, and each gap gives up one. So the big one drops by two.

## Your turn: five numbers

Your turn! Now choose FIVE of the numbers from one to eleven.

Again, no two chosen numbers can be consecutive. How many ways?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## Five numbers: the answer

Squeeze again. In order, take off zero, one, two, three and four.

Eleven minus four is seven, so it's any five different numbers from one to seven.

Picking five to keep is the same as picking two to leave out!

Seven times six is forty-two. But each pair comes in two orders, so take half.

Twenty-one ways!

## Recap

The big idea: when no two picks can be neighbors, take off zero, one, two, and so on.

That turns them into plain picks from a smaller range, and the gap rule is gone!

Now go close some gaps of your own. See you soon!
