# Subset Sums: Multiple of 8 AND Over 60 | AMC 10 Counting

## The question

Fifteen tokens, worth one to fifteen points.

How many handfuls score a multiple of eight, and over sixty?

Here's the question in math words.

How many subsets of one through fifteen have a sum that is a multiple of eight and greater than sixty?

The empty set counts too, with sum zero.

Choice A: one thousand twenty-four. B: two thousand forty-seven. C: two thousand forty-eight.

Choice D: four thousand ninety-six. Choice E: sixteen thousand three hundred eighty-four.

Hi, I'm Vantee.

Each number is in or out, so there are two to the fifteenth subsets.

Two to the fifteenth is thirty-two thousand seven hundred sixty-eight.

We need two things at once: a sum like eight, sixteen or twenty-four, and a sum bigger than sixty.

Let's handle them one at a time.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: families of eight

Welcome back! First condition: the sum is a multiple of eight.

Look at three special numbers: one, two and four.

Their subsets add up to every number from zero to seven, exactly once.

It's like paying any amount up to seven cents with coins worth one, two and four.

Now pick any choice of the other twelve numbers. Say three, nine and fourteen.

Their sum is twenty-six. Now throw in some of one, two and four.

The sums run from twenty-six up to thirty-three: eight numbers in a row.

Eight numbers in a row always hold exactly one multiple of eight.

Here it's thirty-two. We add two and four.

Call these eight subsets a family. Every family has exactly one good subset.

How many families? One for each choice of the other twelve numbers: two to the twelfth.

So four thousand ninety-six subsets have a sum that's a multiple of eight.

That's exactly one in eight of all the subsets.

Now the second condition: bigger than sixty. A mirror helps here.

One through fifteen add up to one hundred twenty.

Pair each subset with the numbers it leaves out. Their two sums add to one hundred twenty.

Our subset, two, three, four, nine and fourteen, has sum thirty-two. The leftovers add to eighty-eight.

One hundred twenty is a multiple of eight. So if one sum is a multiple of eight, its partner is too.

The two sums add to one hundred twenty, so they can't both be over sixty, or both under.

And neither one is exactly sixty, because sixty isn't a multiple of eight.

So in every good pair, exactly one subset is over sixty.

Half of four thousand ninety-six is two thousand forty-eight. That's choice C!

## Solution 2: remainder buckets

Here's another way to see the four thousand ninety-six: sort subsets into eight buckets by remainder.

We add the numbers one at a time, starting with one, two and four.

After those three, each bucket holds exactly one subset. The buckets are level.

Now add three. Each old subset either skips it, or takes it and moves three buckets along.

Level plus level is still level. Every bucket now holds two.

Each new number doubles every bucket and keeps them level.

Twelve more numbers, twelve doublings. Each bucket ends with four thousand ninety-six.

Now put the good sums on a number line: zero, eight, sixteen, and on up to one hundred twenty.

Sixty sits in the middle, between fifty-six and sixty-four.

The mirror swaps each spot below sixty with one above it, like zero with one hundred twenty.

So half the good subsets land above sixty. That's two thousand forty-eight again!

When would you pick this one? Buckets show all eight remainders at once, and why they come out equal.

## Common traps

Choice D, four thousand ninety-six, counts every multiple of eight. It forgets the over sixty part.

Choice E, sixteen thousand three hundred eighty-four, is half of all the subsets. It forgets the eight.

It isn't even right for over sixty alone. Some subsets hit exactly sixty, so a bit fewer than half are over.

Choice B, two thousand forty-seven, is what you'd get if you took away one more set, like the empty set.

But the empty set has sum zero. It was never over sixty, so there's nothing to take away.

Choice A, one thousand twenty-four, is what you'd get if you halved one time too many.

## Your turn: a variant

Your turn! How many subsets of one through eight have a sum that's a multiple of four and greater than eighteen?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

The helpers are one and two. Their subsets make zero, one, two and three, once each.

The six other numbers make two to the power six families: sixty-four multiples of four.

One through eight add up to thirty-six, a multiple of four. But eighteen is not.

So the mirror splits them evenly: thirty-two subsets!

## Recap

When a few numbers make every remainder exactly once, the sums split evenly across the remainders.

Then pair each set with its leftovers, and the mirror cuts the count in half.

Happy solving!
