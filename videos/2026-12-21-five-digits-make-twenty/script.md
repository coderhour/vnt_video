# Digits That Add to Twenty

## The question

Surprise: removing every bad case can remove too many.

Let's catch it, with digits adding to twenty.

Hi, I'm Vantee.

Today's AMC 10-style question: how many positive integers less than one hundred thousand

have digits that add up to twenty?

Is it five thousand six hundred one, or five thousand six hundred twenty-one?

Five thousand six hundred thirty-one, or five thousand six hundred forty-one?

Or ten thousand six hundred twenty-six?

Numbers below one hundred thousand have at most five digits.

Take nine thousand nine hundred twenty. Nine plus nine plus two is twenty. Count every one!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: marbles, then fix the overflow

Welcome back! First, write every number with five digits, using zeros in front.

Put a zero in front: zero, then nine, then nine, then two, then zero. Still twenty!

Now picture five jars, one for each digit. Drop twenty marbles into them.

Line up the twenty marbles with four dividers. The dividers split them into five jars.

That's twenty-four spots in a row. Choose four for the dividers. Their order doesn't matter.

Twenty-four times twenty-three times twenty-two times twenty-one, over four times three times two.

The bottom is twenty-four, so it cancels. That leaves ten thousand six hundred twenty-six fills.

But wait. A digit stops at nine! Some fills put ten or more marbles in one jar.

Like twelve, three, five, zero, zero. Twelve isn't a digit.

Let's count fills where the first jar overflows. Put ten marbles in it right away.

The other ten go anywhere, even into jar one. With four dividers, that's fourteen spots.

Fourteen times thirteen times twelve times eleven, over twenty-four, is one thousand one.

Any of the five jars could overflow. Five times that: five thousand five bad fills.

Ten thousand six hundred twenty-six minus five thousand five: five thousand six hundred twenty-one.

Done? Not quite. Look at ten, ten, zero, zero, zero.

Two jars overflow here. We removed it with jar one, and AGAIN with jar two!

It got removed twice, but it's only one bad fill. So add it back once.

How many fills have two jars over? Two tens use all twenty marbles, so the rest stay empty.

Just pick the two jars: five times four, over two. That's ten fills.

Three jars can't overflow. That would take thirty marbles.

Five thousand six hundred twenty-one plus ten is

Five thousand six hundred thirty-one! That's choice C.

## Solution 2: sort the bad fills

Here's another way: count every bad fill exactly once.

A bad fill has either exactly one jar over, or exactly two.

Exactly two jars over: those ten fills we counted.

Exactly one, say jar one: ten marbles in, the other ten shared freely. One thousand one fills.

Four of these fills put all ten extra marbles into another jar. That's two jars over, so take them out.

That leaves nine hundred ninety-seven. Times five jars: four thousand nine hundred eighty-five.

Add the ten, and the bad fills total four thousand nine hundred ninety-five.

Ten thousand six hundred twenty-six minus that is five thousand six hundred thirty-one. Same answer!

When would you pick this one? When overlaps feel slippery, sort the bad cases into kinds.

## Common traps

Choice E, ten thousand six hundred twenty-six, counts every fill. But twelve isn't a digit!

Choice B, five thousand six hundred twenty-one, removes the overflows but forgets the add-back.

Choice D, five thousand six hundred forty-one, is what you'd get if you added those ten back twice.

Choice A, five thousand six hundred one, is what you'd get if you took those ten away twice more.

But they were already removed too often. So they come back, once each.

## Your turn: digits that add to twenty-one

Your turn! How many positive integers less than ten thousand have digits that add up to twenty-one?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Twenty-one: the answer

Four jars this time, twenty-one marbles and three dividers: twenty-four spots.

Twenty-four times twenty-three times twenty-two, over six: two thousand twenty-four fills.

One jar over: put ten in, and share the other eleven.

Fourteen spots, choose three: three hundred sixty-four.

Four jars can do that: four times three hundred sixty-four, one thousand four hundred fifty-six.

Two jars over: ten each, with one marble left for any of the four jars.

Pick the two jars six ways, times four spots for that marble. Add back twenty-four.

Two thousand twenty-four, minus one thousand four hundred fifty-six, plus twenty-four, is

Five hundred ninety-two numbers!

## Recap

The big idea: count every fill, then remove the fills where a digit goes past nine.

A fill with two jars over gets removed twice, so add it back once.

Keep that pencil moving!
