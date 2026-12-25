# Dominoes Can't Fill 3×7. But 3×8? | AMC 10 Counting

## The question

Dominoes can NEVER cover a three by seven rectangle.

Add one more column, and there are lots of ways. How many?

In how many ways can a three by eight rectangle be completely covered by one by two dominoes?

No overlaps and no gaps, and a domino may lie either way.

Choice A: eighty-one. B: one hundred twenty-three. C: one hundred fifty-three.

Choice D: one hundred sixty-four. E: one hundred seventy-seven.

Hi, I'm Vantee.

We have twenty-four squares, so we need twelve dominoes. Each one stands up or lies flat.

Why did three by seven fail? It has twenty-one squares, an odd number, and dominoes cover two at a time.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Clean cuts and blocks

Our strategy: look for clean cuts. A clean cut is a top-to-bottom line that no domino crosses.

Clean cuts split a covering into blocks. A block has no clean cut inside it.

Can a block be three columns wide? No! Nine squares is odd. Every odd width fails the same way.

So blocks are two, four, six or eight columns wide. Let's find them all!

Start with column one. It has three squares, so standing dominoes can't fill it alone.

If three dominoes lie flat, they fill two columns. That's our first block.

Otherwise, one stands and one lies flat. The flat one is at the bottom or at the top.

Say it's at the bottom. It pokes into column two, with two empty squares above it.

Stand a domino there, and the block closes. Flip it upside down for a twin.

So there are THREE blocks of width two.

But what if two flat dominoes go there instead? They poke into column three.

Now column three has one empty square, at the bottom. Only a flat domino fits.

It pokes into column four, with two empty squares above it. We've seen this before!

Close it now, and the block is four wide. Keep going, and it closes at six, or at eight.

Nothing else ever fits. So each longer width has just TWO blocks: this zigzag and its flipped twin.

## Solution 1: list the blocks

Now let's make a list. Which block widths add up to eight?

Four blocks of width two, with three choices each. Three times three times three times three is eighty-one.

One four and two twos: two times three times three is eighteen.

The four can go first, in the middle, or last. Three times eighteen is fifty-four.

Two fours: two choices each, so four ways.

A six and a two: two times three is six, and there are two orders. Twelve ways.

One big eight: two ways.

Add them up: eighty-one, fifty-four, four, twelve and two.

That makes one hundred fifty-three. The answer is C!

## Solution 2: build it up

Here's a second way: build up from short rectangles.

Choose the FIRST block. What's left is a shorter rectangle, and we already know its count.

Two columns wide: three ways.

Four columns: a two-wide block, then three ways for the rest. That's nine. Or a four-wide block: two more. Eleven!

Six columns: three times eleven, plus two times three, plus two. Forty-one ways.

Now eight columns. If the first block is two wide, we get three times forty-one: one hundred twenty-three.

Four wide gives two times eleven, twenty-two. Six wide gives two times three, six. Eight wide gives two.

The total is one hundred fifty-three again!

When would you pick this one? For longer rectangles, where the list gets long.

## Common traps

Choice A, eighty-one, uses only blocks of width two. It forgets the zigzags.

Choice B, one hundred twenty-three, only counts coverings that START with a two-wide block. It misses thirty.

Choice D, one hundred sixty-four, is four times forty-one. It's a shortcut, but it's missing a step.

Take a six-wide covering. Put a new two-wide block in front: three ways.

Or stretch its first block: slide the end over, and fit in three flat dominoes. One more way.

But a block of three flat dominoes has no end to slide! Eleven coverings start with it, so subtract eleven.

Choice E, one hundred seventy-seven, is what you'd get with six kinds of six-wide block, instead of two.

## Your turn: a variant

Your turn! Draw a line down the middle of our three by eight rectangle.

How many of the one hundred fifty-three coverings have at least one domino crossing that line?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Let's count the opposite first: nothing crosses, so the middle line is a clean cut.

Each half is three by four, with eleven coverings. Eleven times eleven is one hundred twenty-one.

One hundred fifty-three minus one hundred twenty-one is thirty-two. So thirty-two coverings have a domino across the line!

Our blocks agree. The single eight gives two. A six and a two gives twelve. Two, four, two gives eighteen. Total: thirty-two!

## Recap

Find the blocks you can't cut. Then count the ways to line them up.

See you at the next one!
