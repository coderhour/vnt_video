# Fill a 2×8 Board: Dominoes + L Tiles | AMC 10 Counting

## The question

Dominoes alone can cover a two by eight board in exactly thirty-four ways.

Next, add an L-shaped piece. How many ways now? Take a guess!

In how many ways can a two by eight board be covered, with no gaps or overlaps,

using one by two dominoes, and L-shaped pieces made of three squares? Pieces may be turned.

Choice A: thirty-four. Choice B: one hundred seventeen. Choice C: two hundred thirty-four.

Choice D: two hundred fifty-eight. Choice E: two hundred eighty.

A board two squares tall, eight long. That's sixteen squares.

A domino covers two squares. An L piece covers three, and it can be turned four ways.

Every square gets covered exactly once. And a cover with only dominoes still counts.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the top-left square

Welcome back! Here's the strategy: some tile must cover the top-left square. Which one?

A standing domino leaves a two by seven board.

A lying domino on top needs a lying twin under it. Nothing else fits. That leaves two by six.

Or an L. Only two L tiles work. This third one would trap the square below it.

Each good L leaves one square sticking out. A lying domino can fill it, and the bump moves along.

Or a second L tile fills it, and closes the block.

So an L starts a zigzag: an L, maybe some lying dominoes, then an L. It's three to eight long.

Each zigzag has a mirror twin, flipped top to bottom. So there are two of every length.

Let's fill a table. A zigzag can fill the whole board: one way. So length zero counts as one.

Length one: one way. Length two: two standing dominoes, or a lying pair. Two ways.

The rule: one shorter, plus two shorter, plus double everything the zigzags leave.

Length three: two, plus one, plus double one. That's five.

Now length four: five, plus two, plus double one plus one. That's eleven.

Length five: eleven, plus five, plus double two plus one plus one. That's twenty-four.

Length six: twenty-four, plus eleven, plus double five plus two plus one plus one.

That's twenty-four plus eleven plus eighteen: fifty-three ways.

Each step, the zigzag leftovers gain one more count. Nine plus eleven is twenty.

Length seven: fifty-three, plus twenty-four, plus double twenty. One hundred seventeen.

Length eight's leftovers: twenty plus twenty-four, forty-four. Double that is eighty-eight.

One hundred seventeen plus fifty-three plus eighty-eight: two hundred fifty-eight. Choice D!

## Solution 2: flat and bumpy boards

Here's a second way: flat boards, and bumpy ones, with one extra square sticking out on the left.

On a flat board, a domino start leaves a flat board. An L leaves a bumpy board, two shorter.

There are two good L tiles, so that bumpy count gets doubled.

On a bumpy board, cover the lonely square first. A lying domino leaves a bumpy board, one shorter.

An L instead leaves a flat board, one shorter. Add those two.

Bumpy one is just an L shape: one way. Bumpy two is one plus one, two.

Bumpy three is two plus two, four. Bumpy four is four plus five, nine.

Bumpy five is nine plus eleven, twenty. Bumpy six is twenty plus twenty-four, forty-four.

Flat eight: one hundred seventeen, plus fifty-three, plus two times forty-four. The same answer!

When would you pick this way? For long boards. Just two short rules!

## Common traps

Choice A, thirty-four, uses dominoes only. It forgets every cover with an L piece.

Choice B, one hundred seventeen, stops one step early, at the two by seven board.

Choice C, two hundred thirty-four, is just double one hundred seventeen. It misses twenty-four.

From length seven to length eight, we gain one hundred seventeen PLUS twenty-four.

Choice E, two hundred eighty, is too many. Both ways give exactly two hundred fifty-eight.

## Your turn: standing dominoes

Ready for a challenge? Same idea, one new rule.

Cover a two by seven board with the same pieces, but every domino must stand up. How many ways?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

Let's check. No domino can lie down, so the lying pair is gone.

And only an L can fill the bump. So every zigzag is three long, and there are two of them.

New rule: one shorter, plus double three shorter.

Lengths zero, one, and two: one way each. Length three: one plus double one, three.

Length four: three plus double one, five. Length five: five plus double one, seven.

Length six: seven, plus double three. That's thirteen.

Length seven: thirteen, plus double five. That's twenty-three!

## Recap

To count the ways to tile a strip, ask which tile covers the first square. Then count what's left.

Build up from the short boards, one length at a time.

Happy solving!
