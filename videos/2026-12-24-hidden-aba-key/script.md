# The Hidden ABA Key

## The question

This door opens when you press A, B, A in a row.

You get seven presses. How many ways can you open it?

Hi, I'm Vantee.

Here's the AMC 10-style question. Write a string of seven letters, each one A, B or C.

How many of these strings contain A, B, A, side by side, somewhere?

Is it three hundred forty-three, three hundred sixty-nine, or three hundred seventy?

Or is it four hundred five, or one thousand eight hundred seventeen?

Let's call A, B, A the key. It needs three neighboring spots, in that order.

A string may hold the key more than once. We still count that string just one time.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count, then fix

Welcome back! Let's slide the key along the seven spots.

It can start at spot one, two, three, four or five. That's five starting spots.

Lock the key in one place. The other four spots are free, with three choices each.

Three times three times three times three is eighty-one strings.

Five starting spots, times eighty-one, is four hundred five. But wait!

Look at this string. It has a key at spot one, and another key at spot three.

The two keys share the middle A! So we counted this string twice.

A string with two keys must lose one count. Let's check every pair of starting spots.

One step apart never works. The same spot would have to be both B and A.

Two steps apart, the keys share an A. Three pairs do this.

Each pair locks five letters and leaves two free. That's nine strings per pair, twenty-seven in all.

Three or four steps apart, the keys don't touch. Three more pairs do this.

Each pair locks six letters and leaves one free. That's three strings per pair, nine in all.

Twenty-seven plus nine is thirty-six. Take those away: three hundred sixty-nine.

Are we done? Not yet. One special string holds THREE keys.

We counted it three times. Then we took it away three times, once for each pair.

So now it isn't counted at all! Let's add it back once.

Three hundred sixty-nine plus one is…

Three hundred seventy, choice C!

## Solution 2: find the first key

Here's another way. Ask: when does the door open for the FIRST time?

Every winning string has exactly one first key. So let's sort by where that first key starts.

Spot one: the four letters after it are free. Eighty-one strings.

Spot two: one free letter before, three after. No earlier key can fit, so eighty-one again.

Spot three: two letters come before, so nine openings. But the opening A, B makes an earlier key!

Cross it out. Eight openings, times nine endings, is seventy-two.

Spot four: three letters come before, so twenty-seven openings. Four of them make an earlier key.

Twenty-three openings, times three endings, is sixty-nine.

Spot five: four letters come before, so eighty-one openings. Which ones make an earlier key?

Nine end in A, B. Three start with the key. Three end with the key.

One opening is on two of those lists. So nine plus three plus three, minus one, is fourteen.

Eighty-one minus fourteen is sixty-seven.

Add all five groups. Three hundred seventy again!

When would you pick this one? When you want each string in just one group from the start.

## Common traps

Choice D, four hundred five, stops too early. Strings with two keys are still counted twice.

Choice B, three hundred sixty-nine, forgets to add back the string with three keys.

Choice A, three hundred forty-three, is what you'd get if you took away twenty-seven twice.

Choice E, one thousand eight hundred seventeen, counts the strings with NO key.

There are two thousand one hundred eighty-seven strings in all. Remove ours, and that's what is left.

## Your turn: a variant

Your turn! Flip a coin six times, and write down each result in order.

How many of the sixty-four lists contain heads, tails, heads in a row?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Welcome back! The pattern can start at flip one, two, three or four.

Three flips stay free, so eight lists for each start. Four times eight is thirty-two.

Two steps apart, there are two pairs with one free flip. Two lists each, so four.

Three steps apart, there's one pair and nothing free. That's one more list.

Not one list has the pattern three times. So thirty-two minus five is…

Twenty-seven lists!

## Recap

When a pattern can overlap itself, check which starting spots can work together.

Here, we took away the pairs and added back the triple. Now every string counts exactly once.

See you at the next one!
