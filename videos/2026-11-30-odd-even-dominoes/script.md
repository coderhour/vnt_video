# 1 to 12, No Neighbors, Odds = Evens | AMC 10 Counting

## The question

One to twelve: pick six, no neighbors, three odd.

Surprise: exactly ONE way!

Here's the AMC 10-style question. How many subsets of one to twelve have no two consecutive numbers,

and the same number of odd numbers as even numbers? The empty set counts.

Choice A: fifty-eight. Choice B: sixty-one. Choice C: sixty-two.

Choice D: sixty-three. Choice E: sixty-eight.

Hi, I'm Vantee.

Two and seven works: one odd, one even, and they aren't neighbors.

Two and three is out, because they're neighbors. One and three is out too: two odds, no evens.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: odd-even dominoes

Welcome back! Let's pair the numbers into dominoes: one and two, three and four, up to eleven and twelve.

Each domino is a neighbor pair, so we take at most one number from it.

Mark a domino O if we take its odd number, E if we take its even number. Otherwise, leave it blank.

Now, can numbers from two different dominoes clash? Look at two and three.

Two is the E of the first domino. Three is the O of the next one. So E right before O is banned.

O then O, like one and three: fine. E then E, like two and four: fine. O then E, like one and four: fine.

And as many odds as evens means as many O marks as E marks.

Each subset is now a string of six marks. Let's make cases by the number of O marks.

With no O marks at all, every domino is blank. That's the empty set, one way.

Three O marks and three E marks fill all six dominoes. No blanks at all!

An O can never come after an E, so the three O marks go first, then the three E marks.

That's one, three, five, eight, ten, twelve. The one way from the start!

One O and one E: six dominoes for the O, then five left for the E. That's thirty.

Now remove E right before O. That pair can start at five places. Thirty minus five is twenty-five.

Two O marks and two E marks: four letters and two blanks.

First, list the orders of the four letters. There are six of them.

Then drop the two blanks into the five gaps around the letters.

The order with both O marks first is always safe.

Both blanks in one gap: five ways. Two different gaps: five times four, over two as blanks look alike. Ten. So fifteen.

Four orders have one E right before an O. One blank must go between them.

The other blank can go in any of the five gaps. Five ways each, so twenty.

The last order switches from E to O twice. Both blanks are used up there: one way.

Fifteen plus twenty plus one is thirty-six.

Now add the cases. One plus twenty-five plus thirty-six plus one is sixty-three! Choice D.

## Solution 2: glue the bad pair

Here's a second way to get the thirty-six: count everything, then remove the bad ones.

Pick two of the six dominoes for the O marks: fifteen ways. Two of the four left for the E marks: six ways.

Fifteen times six is ninety strings, good and bad.

A bad string has an E right before an O. Glue that pair into one tile.

Place the tile, an O, an E and two blanks. Five spots for the tile, four for the O, three for the E: sixty.

But a string with two glued pairs got counted twice. Two tiles and two blanks: six such strings.

So there are sixty minus six, fifty-four bad strings. Ninety minus fifty-four is thirty-six again!

When would you pick this way? When the forbidden pattern is one short block you can glue.

## Common traps

Choice E, sixty-eight, forgets to remove the five bad strings with one O mark: thirty, not twenty-five.

Choice C, sixty-two, leaves out the empty set. The question says it counts!

Choice B, sixty-one, also leaves out the six-number set: one, three, five, eight, ten, twelve.

Choice A, fifty-eight, is what you'd get by taking those five bad strings away twice.

## Your turn: one to ten

Your turn! Same rules, but now use the numbers one to ten.

No two consecutive, as many odds as evens, and the empty set counts. How many subsets?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## One to ten: the answer

Now there are five dominoes. With no O marks at all, there is one way.

One O and one E: five times four is twenty, minus four bad spots. Sixteen.

Two of each: four letters and just one blank.

The order with both O marks first: the blank goes in any of five gaps. Five ways.

The four orders with one E before an O: the blank must go there. Four more.

The last order needs two blanks, so it's out. That's nine. And three of each won't fit.

One plus sixteen plus nine is twenty-six!

## Recap

The big idea: pair the numbers into dominoes. Then no neighbors just means no E right before an O.

Then count the strings case by case, or count them all, then glue the bad pairs and subtract them.

Keep those dominoes handy. Happy solving!
