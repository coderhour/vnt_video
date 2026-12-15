# Exactly Three Double Heads | AMC 10-Style Level 5

## The question

Four heads in a row hide three double heads. Domenico checked.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: a coin is flipped ten times, and the results are written in order.

How many strings have exactly three places where a head is followed right away by another head?

Is it forty-seven, eighty-four, one hundred twenty, one hundred eighty-seven, or four hundred four?

Call each such place a double. Heads, heads, heads, tails has two doubles.

Doubles can overlap, so four heads in a row hold three. We need exactly three doubles in all.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the blocks

Let's call a run of heads, with tails or an end on each side, a block.

A block of five heads holds four doubles: always one fewer than its heads.

So doubles equal heads minus blocks. We need heads minus blocks to be three.

That means four heads in one block, five in two, six in three, or seven in four.

Eight heads in five blocks need four tails to split them. Only two are left, so that's out.

Each case has two jobs. First, split the heads into blocks.

Second, drop the blocks into the gaps around the tails, one block per gap.

Four heads, one block: six tails leave seven gaps, so seven strings.

Five heads, two blocks: there are four spots between the heads, so four ways to split.

Five tails make six gaps. Pick two: six times five over two, fifteen. That's sixty in all.

Six heads, three blocks: pick two of the five spots. Five times four over two, ten splits.

Four tails make five gaps. Picking three means leaving two out: ten. Ten times ten, one hundred.

Seven heads, four blocks: pick three of six spots. Six times five times four over six, twenty.

Three tails make four gaps, so the four blocks fill all of them. Twenty strings.

Add the four cases: seven, sixty, one hundred, and twenty.

One hundred eighty-seven. Choice D!

## Solution 2: squash the doubles

Now a sneaky second way. In every double, call the second head an extra.

Pull out the three extras. Every block shrinks to one lone head, and ten flips become seven.

Now no two heads touch. To rebuild, place the lone heads, then share out the three extras.

One lone head: seven spots, and it takes all three extras. Seven strings.

Two lone heads share three extras four ways: three and zero, two and one, one and two, zero and three.

With fifteen ways to place them, that's sixty. Three lone heads: ten places, ten shares, one hundred.

Notice: places match the gap picks from before, and shares match the splits.

Four lone heads fit seven flips just one way, with twenty ways to share. Same total!

Pick this when a pattern overlaps itself: squash the overlap, count, then grow it back.

## Common traps

Choice B, eighty-four, is picking three of the nine neighbor places to be doubles, then stopping.

That skips filling the other flips. Some picks fill many ways, some can't be filled at all.

Choice E, four hundred four, counts AT LEAST three doubles, so strings with four or more sneak in.

Exactly four doubles alone adds one hundred sixteen extra strings.

Choice C, one hundred twenty, is what you'd get if you picked three of all ten flips.

But only nine flips have a next flip, and the rest of the string still needs counting.

Choice A, forty-seven, is just too few: the five-heads case alone gave sixty.

## Your turn: eight flips

Your turn! Flip a coin eight times. How many strings have exactly three doubles?

Pause the video and count them up!

*(Pause and try it: 5 s countdown)*

## Eight flips: the answer

Heads minus blocks is still three. Four heads, one block: four tails, five gaps. Five strings.

Five heads, two blocks: four splits. Three tails make four gaps, pick two: six. That's twenty-four.

Six heads, three blocks: ten splits, and two tails leave exactly three gaps. Ten strings.

Seven heads leave one tail, but four blocks need three. Add five, twenty-four and ten.

Thirty-nine strings!

## Recap

When a pattern overlaps, count blocks: doubles equal heads minus blocks.

Keep flipping, and I'll see you next time!
