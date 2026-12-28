# Six Kids Point at Random: No Matching Pair? | AMC 10-Style Level 5

## The question

Six children each point at one of the others. Will any two point at each other? Guess now!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: six children stand in a circle.

Each child points at one of the other five, chosen at random, with all choices independent.

What is the probability that no two children point at each other?

The choices: two over five, one thousand four hundred seventy-two over three thousand one hundred twenty-five, fifty-nine over one hundred twenty-five, one over two, or three over five.

Let's draw each choice as an arrow. Every child has exactly one arrow.

If two children point at each other, let's call it a match. We want NO match anywhere.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: add, fix, flip

Welcome back! Our strategy: find the chance of at least one match, then flip it.

Take Ava and Ben. They match if Ava points at Ben, AND Ben points at Ava.

Each of those has chance one over five. One over five times one over five is one over twenty-five.

Six children times five partners is thirty, but that counts each pair twice. So, fifteen pairs.

Add them up: fifteen times one over twenty-five is fifteen over twenty-five.

But wait! Some outcomes got counted twice.

If Ava and Ben match, AND Cal and Dot match, we added that outcome once for each pair.

Can Ava match with Ben AND with Cal? She would need to point at two children. Impossible!

So a double match needs four different children. Choose one pair: fifteen ways.

The four children left make six pairs. Fifteen times six is ninety.

Either pair could be chosen first, so that's each double match twice. Half of ninety: forty-five.

Each has chance one over twenty-five times one over twenty-five. Take away forty-five over six hundred twenty-five.

Not done yet! Six children can make THREE matches at once.

We added that outcome three times, once for each match.

Its three matches also make three double matches, so we took it away three times. Now it counts zero times!

It should count once, so add it back. Ava has five partners, then the next child has three: fifteen ways.

All six arrows must be right, so add fifteen over fifteen thousand six hundred twenty-five.

Let's put all three over three thousand one hundred twenty-five.

On top: one thousand eight hundred seventy-five, minus two hundred twenty-five, plus three, is one thousand six hundred fifty-three.

That's the chance of at least one match. We want no match, so take it away from one:

One thousand four hundred seventy-two over three thousand one hundred twenty-five! Choice B.

## Solution 2: count every outcome

Here's another way: count outcomes. Six children, five choices each: five to the sixth is fifteen thousand six hundred twenty-five.

Three matches: fifteen ways to pair everyone up, and every arrow is set. Fifteen outcomes.

Exactly two matches: forty-five ways to choose them. The last two children have twenty-five outcomes.

One of those makes a third match, so keep twenty-four. Forty-five times twenty-four is one thousand eighty.

Exactly one match, say Ava and Ben. The other four children have five choices each: six hundred twenty-five.

Throw out new matches: six pairs, times twenty-five for the other two children, is one hundred fifty.

That throws out three double matches twice, so put three back. We keep four hundred seventy-eight.

Any of the fifteen pairs could be the match. Fifteen times four hundred seventy-eight is seven thousand one hundred seventy.

In total, eight thousand two hundred sixty-five outcomes have a match. That leaves seven thousand three hundred sixty with none.

Divide the top and bottom by five: one thousand four hundred seventy-two over three thousand one hundred twenty-five. Same answer!

When would you pick this way? When there are only a few cases, or to double-check.

## Common traps

Now the traps. Choice E, three over five, is fifteen over twenty-five: just our first sum.

It never fixes the overlaps, and it's about getting a match, not avoiding one.

Choice A, two over five, is one minus three over five. It flips, but it never fixes the overlaps.

Choice C, fifty-nine over one hundred twenty-five, fixes the double matches but forgets the triple ones.

Choice D, one over two, is what a fifty-fifty guess gives. But match and no match aren't equally likely.

## Your turn: only neighbors

Your turn! Now each child points at one of the two children right beside them, at random.

What is the probability that no two of the six point at each other?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Only neighbors: the answer

Only six pairs can match now, each with chance one over four. Six times one over four is six over four.

That's more than one, so there must be overlaps! Two of the six pairs can be chosen in fifteen ways.

Six of those share a child, so nine are left. Take away nine over sixteen.

Three matches can happen in two ways, so add two over sixty-four. That makes sixty-two over sixty-four.

Flip it: two over sixty-four, which is one over thirty-two!

Check it: with no match, everyone points the same way around. That's two outcomes out of sixty-four!

## Recap

The big idea: add the single matches, take away the doubles, then add back the triples.

And check which overlaps can really happen. Matches that share a child never happen together.

When a question asks for none, try finding at least one, then flip it. Happy solving!
