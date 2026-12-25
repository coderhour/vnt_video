# How Many Streaks of Heads in 10 Flips? | AMC 10 Probability

## The question

Ten free throws, each one equally likely to hit or miss.

How many hot streaks should you expect?

Swap each shot for a fair coin: heads is a hit, tails is a miss.

We flip the coin ten times in a row.

A block is a run of heads that can't be made longer. Each side has a tail or the end of the list.

What is the expected number of blocks with at least two heads?

Is it one, nine over eight, five over four, three over two, or nine over four?

Hi, I'm Vantee.

Look at this list. Two heads in a row: that counts. One lonely head is too short.

Three heads in a row are still just ONE block. So this list scores two.

The expected number is the average score over all the possible lists.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: flag the starts

Welcome back! Let's call a block with at least two heads a long block.

It could have two heads, or three, or even ten. Sorting by length gets messy.

So here's a trick. Plant a flag on the flip where each long block starts.

Every long block has exactly one start. So counting flags is counting long blocks.

When does a flip get a flag? It must be heads, and the next flip must be heads too.

The flip before it must be a tail. Otherwise, the block started earlier.

Tail, head, head: three flips, one over two each. Multiply them, and the chance is one over eight.

Flip one is special. It has no flip before it, so it needs only two heads: chance one over four.

Flip ten never gets a flag, because there's no next flip.

That leaves flips two through nine: eight flips with chance one over eight.

Can we add these chances? Picture all one thousand twenty-four lists of ten flips, equally likely.

Flip one has a flag in a quarter of the lists. That's two hundred fifty-six flags.

Flip two has a flag in an eighth of the lists: one hundred twenty-eight flags. So does each flip up to nine.

Eight times one hundred twenty-eight is one thousand twenty-four. So the lists hold one thousand two hundred eighty flags.

For the average, divide by the number of lists. That's the same as adding the chances!

One over four, plus eight times one over eight.

One over four plus one is five over four. Choice C!

No list has one and a quarter blocks, of course. It's an average, like goals per game.

## Solution 2: pairs minus triples

Here's another way, with no flags. Count every pair of heads that sit side by side.

Two heads make one pair. Three heads make two pairs. Four heads make three pairs.

That counts long blocks too many times. So let's count triples too: three heads side by side.

Two heads make zero triples. Three heads make one triple. Four heads make two triples.

Pairs minus triples is one, every time! One more head adds one more pair and one more triple.

A lonely head has no pairs and no triples, so it adds zero. Perfect.

A pair can sit in nine places, each with chance one over four. On average, nine over four pairs.

A triple can sit in eight places, each with chance one over eight. On average, one triple.

Nine over four minus one is five over four again!

When would you pick this one? When you don't want to treat the first flip as a special case.

## Common traps

Choice A, one, is eight times one over eight. It forgets a block that starts at flip one.

Choice B, nine over eight, uses one over eight for flip one too. But flip one needs no tail before it.

Choice E, nine over four, stops at the pairs. A block of three heads gets counted twice.

Choice D, three over two, is what you'd get by adding an extra one over four for the end of the list.

But a block that ends at flip ten already has its flag, back where it started.

## Your turn: a twist

Your turn, with a twist! Now flip the coin nine times.

What is the expected number of blocks with at least THREE heads?

Pause the video, and plant your flags with care!

*(Pause and try it: 5 s countdown)*

## The twist: the answer

At flip one, we need three heads: chance one over eight.

At a later flip, we need a tail, then three heads: chance one over sixteen.

The last possible start is flip seven, since it needs flips eight and nine. So flips two through seven: six flips.

Six times one over sixteen is three over eight.

Add one over eight for flip one, and the answer is one over two!

## Recap

The big idea: for the average number of blocks, add the chances that one starts at each flip.

Then check both ends of the list, because the ends play by different rules.

Back to our free throws: expect five over four hot streaks of two or more, on average. Keep that pencil moving!
