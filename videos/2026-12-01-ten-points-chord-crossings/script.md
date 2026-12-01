# 5 Random Chords: How Many Cross? | AMC 10 Probability

## The question

Pair up four points on a circle.

Only one way in three crosses!

Here's the AMC 10-style question. Ten points sit on a circle.

They're split at random into five pairs. Every pairing is equally likely.

Each pair is joined by a chord, so we get five chords.

What is the expected number of pairs of chords that cross each other?

Choice A: five over three. Choice B: two. Choice C: five over two.

Choice D: ten over three. Choice E: five.

Hi, I'm Vantee.

In this pairing, three pairs of chords cross each other.

Each point is used once, so two chords never share an end.

Expected number means the average count over every possible pairing.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Tally every crossing

Welcome back! Let's tally. First, how many pairings are there?

Point one picks its partner from the nine other points.

The next unpaired point picks from seven, then five, then three, then one.

Nine times seven times five times three is nine hundred forty-five pairings.

Now look at one crossing. It comes from two chords, so it uses exactly four points.

Four points on a circle can be joined in pairs in three ways.

Two ways join next-door points, and the chords miss. Only the criss-cross way crosses.

How many groups of four points are there? Ten choose four, that's two hundred ten.

Join one group criss-cross. How many pairings contain those two chords?

The other six points pair up freely: five times three times one, fifteen pairings.

So every group of four gives fifteen crossings, across all the pairings.

Total crossings: two hundred ten times fifteen, that's three thousand one hundred fifty.

The average is three thousand one hundred fifty over nine hundred forty-five.

Divide both by three hundred fifteen, and we get ten over three.

The answer is D, ten over three!

## Solution 2: One pair of chords at a time

Here's a faster way. The crossing count adds up one pair of chords at a time.

So the average count is the sum of each pair's chance of crossing.

Five chords make five choose two, that's ten pairs of chords.

Take one pair of chords. Their four endpoints could be joined in three ways.

Swap partners among those four points, and every other chord stays put.

So all three ways are equally likely, and only one of them crosses.

Each pair of chords crosses with chance one over three.

Ten pairs of chords, times one over three, makes ten over three. Same answer!

Pick this way when a count splits into many small yes-or-no pieces.

## Common traps

Choice A, five over three, uses five pairs of chords. But five chords make ten pairs.

Choice E, five, gives each pair a one in two chance. Only one join in three crosses.

Choice C, five over two, is what you'd get making both slips: five pairs, each with chance one over two.

Choice B, two, is what you'd get with four chords: six pairs times one over three.

## Your turn: a variant

Your turn! Twelve points on a circle are paired at random into six chords.

What is the expected number of pairs of chords that do NOT cross?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Six chords make six choose two, that's fifteen pairs of chords.

Each pair misses with chance two over three, since two of the three joins miss.

Fifteen times two over three is ten pairs that don't cross.

## Recap

To average a count, add up each small piece's chance, using only the four points it needs.

Keep that pencil moving!
