# 6 Friends Point: Nobody Points Back? | AMC 10 Probability

## The question

Six friends each point at someone else.

What's the chance that no two of them point at each other?

Hi, I'm Vantee.

Six friends stand in a circle. Each one points at one of the other five, chosen at random.

All the choices are independent. What is the probability that no two friends point at each other?

Two friends pointing at each other make a mutual pair. Let's draw it as a two-way arrow.

Each friend has five equal choices. We want zero mutual pairs.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Subtract, then add back

Counting zero pairs head-on is hard. So let's flip it.

Find the chance of at least one mutual pair, then subtract it from one.

Take one pair, say Ann and Bo.

Ann points at Bo with chance one over five, and Bo points back with chance one over five.

Both happen with chance one over twenty-five.

How many pairs? Each of six friends pairs with five others. Six times five, over two, is fifteen.

Fifteen pairs, one over twenty-five each: fifteen over twenty-five.

But an outcome with two mutual pairs got counted twice. Which pairs can even happen together?

Could Ann and Bo, and also Ann and Cal, both be mutual? Ann would point at Bo AND at Cal.

She has only one finger to point with. Pairs that share a friend never happen together.

Two separate pairs, like Ann and Bo, and Cal and Dee: four arrows must line up.

That's one over twenty-five, times one over twenty-five: one over six hundred twenty-five.

How many ways to pick two separate pairs? Choose the two friends left out: fifteen ways.

The other four split into two pairs in three ways. Fifteen times three is forty-five.

Three separate pairs use all six friends: one over fifteen thousand six hundred twenty-five.

To pair up all six: a partner for Ann, five ways. Then the next friend, three ways. Fifteen in all.

Now inclusion-exclusion: subtract the singles, add back the doubles, subtract the triples.

Why the triples? A three-pair outcome was subtracted three times, then added back three times.

Simplified, the pieces are three over five, nine over one hundred twenty-five, and three over three thousand one hundred twenty-five.

Put all four pieces over three thousand one hundred twenty-five.

Three thousand one hundred twenty-five minus one thousand eight hundred seventy-five is one thousand two hundred fifty.

Plus two hundred twenty-five, minus three: one thousand four hundred seventy-two.

The answer is one thousand four hundred seventy-two over three thousand one hundred twenty-five. Choice B!

That's about forty-seven percent, a bit less than one half.

## Solution 2: Count exact pairs

Here's a check with no adding back. Sort every outcome by exactly how many mutual pairs it has.

Five choices for each of six friends: five to the sixth is fifteen thousand six hundred twenty-five outcomes.

Exactly three pairs: fifteen outcomes, one for each way to split the six into pairs.

Exactly two pairs: forty-five ways to choose those pairs. The other two friends have twenty-five combos.

Take away the one where they point at each other: twenty-four. Forty-five times twenty-four is one thousand eighty.

Exactly one pair: fifteen ways to pick it. The other four have six hundred twenty-five combos.

Remove the combos with a pair among those four: six times twenty-four with one pair, and three with two.

Six hundred twenty-five minus one hundred forty-four minus three is four hundred seventy-eight.

Times fifteen pairs: seven thousand one hundred seventy.

Bad outcomes: seven thousand one hundred seventy, plus one thousand eighty, plus fifteen, is eight thousand two hundred sixty-five.

That leaves seven thousand three hundred sixty good ones. Divide both by five: the same answer!

Pick this way to double-check, or when the adding back gets confusing.

## Common traps

Choice D, three over five, is our first guess for at least one pair.

It counts some outcomes twice, and it's the chance of a pair, not of no pair.

Choice A, two over five, subtracts that guess and stops. It never adds back the doubles.

Choice C, fifty-nine over one hundred twenty-five, adds back the doubles but skips the triples.

It misses by only three over three thousand one hundred twenty-five. Tiny, but still wrong!

Choice E, twenty-four over twenty-five, is the chance that one single pair isn't mutual. We need all fifteen pairs.

## Your turn

Your turn. Five friends, and each points at one of the other four at random.

What is the probability that no two point at each other?

Pause the video and try it with inclusion-exclusion!

*(Pause and try it: 5 s countdown)*

One pair is mutual with chance one over four, times one over four: one over sixteen. There are ten pairs.

Two separate pairs: leave one friend out, five ways, then split the four in three ways. Fifteen.

Three pairs would need six friends, so no triples this time!

One, minus ten over sixteen, plus fifteen over two hundred fifty-six, is one hundred eleven over two hundred fifty-six.

## Recap

For zero bad pairs, flip it: count the bad pairs that can happen together.

Subtract singles, add back doubles, subtract triples. Combos that can't happen at once add nothing.

Happy problem solving!
