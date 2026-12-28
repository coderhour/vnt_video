# Do 2 of 6 People Point at Each Other? | AMC 10 Probability

## The question

Six people each point at someone else.

Will two of them point at each other? Better or worse than a coin flip?

Hi, I'm Vantee.

Six people stand in a room. Each person points at one of the other five, chosen at random.

All choices are independent. What's the chance that at least two people point at each other?

Two people pointing at each other make a mutual pair. Let's draw it as a two-way arrow.

Each person has five equal choices. We want at least one mutual pair: one, two, or three.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Add, then fix overlaps

Let's add up the chances of single pairs first, then fix whatever we count twice.

Take one pair, say Ann and Bo.

Ann points at Bo with chance one over five, and Bo points back with chance one over five.

Both happen with chance one over twenty-five.

How many pairs? Each of six people pairs with five others. Six times five, over two, is fifteen.

Fifteen pairs, one over twenty-five each: fifteen over twenty-five.

But an outcome with two mutual pairs got counted twice. Which pairs can even happen together?

Could Ann and Bo, and also Ann and Cal, both be mutual? Ann would point at Bo AND at Cal.

She has only one finger to point with. Pairs that share a person never happen together.

Two separate pairs, like Ann and Bo, and Cal and Dee: four arrows must line up.

That's one over twenty-five, times one over twenty-five: one over six hundred twenty-five.

How many ways to pick two separate pairs? Choose the two people left out: fifteen ways.

The other four split into two pairs in three ways. Fifteen times three is forty-five.

Three separate pairs use all six people: one over fifteen thousand six hundred twenty-five.

Pair up all six: Ann's partner, five ways. Then the next person's, three ways. Fifteen in all.

Now inclusion-exclusion: add the singles, subtract the doubles, add back the triples.

Why? A three-pair outcome was added three times, then subtracted three times. Add it back!

Put all three pieces over three thousand one hundred twenty-five.

One thousand eight hundred seventy-five, minus two hundred twenty-five, plus three: one thousand six hundred fifty-three.

The answer is one thousand six hundred fifty-three over three thousand one hundred twenty-five. Choice D!

That's about fifty-three percent, a bit better than a coin flip.

## Solution 2: Count exact pairs

Here's a check with no overlaps. Sort every outcome by exactly how many mutual pairs it has.

Five choices for each of six people: five to the sixth is fifteen thousand six hundred twenty-five outcomes.

Exactly three pairs: fifteen outcomes, one for each way to split the six into pairs.

Exactly two pairs: forty-five ways to choose those pairs. The other two people have twenty-five combos.

Take away the one where they point at each other: twenty-four. Forty-five times twenty-four is one thousand eighty.

Exactly one pair: fifteen ways to pick it. The other four have six hundred twenty-five combos.

Remove the combos with a pair among those four: six times twenty-four with one pair, and three with two.

Six hundred twenty-five minus one hundred forty-four minus three is four hundred seventy-eight.

Times fifteen pairs: seven thousand one hundred seventy.

Add them up: seven thousand one hundred seventy, plus one thousand eighty, plus fifteen, is eight thousand two hundred sixty-five.

Put that over fifteen thousand six hundred twenty-five, then divide both by five. The same answer!

Pick this way to double-check, or when the overlaps get confusing.

## Common traps

Choice E, three over five, is our first sum. It never takes away the double counting.

Choice C, sixty-six over one hundred twenty-five, subtracts the doubles but skips the triples.

It misses by only three over three thousand one hundred twenty-five. Tiny, but still wrong!

Choice A, fifty-four over one hundred twenty-five, is what you'd get if you subtracted all one hundred five ways to pick two pairs.

But sixty of those share a person, so they never happen. Only forty-five count.

Choice B, one thousand four hundred seventy-two over three thousand one hundred twenty-five, is the opposite: no two people point at each other.

## Your turn

Your turn. Four people, and each points at one of the other three at random.

What is the probability that at least two people point at each other?

Pause the video and try it with inclusion-exclusion!

*(Pause and try it: 5 s countdown)*

One pair is mutual with chance one over three, times one over three: one over nine. There are six pairs.

Two separate pairs: the four people split up in three ways, each with chance one over eighty-one.

Three pairs would need six people, so no triples this time!

Six over nine is fifty-four over eighty-one. Take away three over eighty-one: fifty-one over eighty-one.

Divide both by three: seventeen over twenty-seven!

## Recap

For at least one pair, add up the pairs, then fix the pairs that can happen together.

Add singles, subtract doubles, add back triples. Combos that can't happen at once add nothing.

See you at the next one!
