# No Neighbors, Even Size: How Many Subsets?

## The question

Eighteen parking spots in a row. No two cars may park side by side.

How many ways leave an EVEN number of cars?

Here's the AMC 10-style version. A subset of one to eighteen is called spread out

if no two of its numbers are consecutive. The empty set counts too.

How many spread-out subsets have an even number of elements?

Hi, I'm Vantee.

So three and five can be together, but three and four can't.

Even size means zero, two, four elements, and so on. The empty set has zero.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Count by size

Welcome back! Let's sort the sets by size, then add up the even sizes.

Zero elements: only the empty set. That's one.

Now a trick to squeeze out the gaps. Take four numbers: three, seven, nine, fifteen.

Keep the first. Slide the second back one, the third back two, the fourth back three.

We get three, six, seven, twelve: four different numbers, all from one to fifteen.

Fifteen is eighteen minus three, because the last one slid back three.

It works in reverse too, so the four-number sets match fifteen choose four.

Two numbers slide back one, so two elements give seventeen choose two: one hundred thirty-six.

Four elements: fifteen choose four, which is one thousand three hundred sixty-five.

Six elements: thirteen choose six, which is one thousand seven hundred sixteen.

Eight elements: eleven choose eight, which is one hundred sixty-five.

Ten elements: zero ways. Ten numbers with gaps need nineteen spots, and we have eighteen.

Add them up: three thousand three hundred eighty-three. That's choice C!

## Solution 2: Pair them up

Now a cleverer way. First, count ALL the spread-out sets.

With just the number one, there are two sets: empty, or one. With one and two, there are three.

Add a new last number. Sets without it: that's the old count.

Any set with it must skip the number before, so that's the count from two steps back.

So each count is the two before it added: two, three, five, eight, thirteen.

Keep going to eighteen numbers, and the total is six thousand seven hundred sixty-five.

If even and odd sets were equal, we could cut that in half.

But six thousand seven hundred sixty-five is odd! So one side has more.

Let's give every set a partner whose size is one bigger or one smaller.

Rule one: if two is NOT in the set, flip the number one. Put it in, or take it out.

That's safe, because two is missing. And the size changes by exactly one.

The partner is still missing two, so the rule sends it right back.

If two IS in, then three is out. So flip four when five is missing: that's safe too.

If five is in as well, try seven, then ten, then thirteen, then sixteen.

Which set never finds a partner? The one holding two, five, eight, eleven, fourteen and seventeen.

Every other number touches one of those, so nothing else fits. Six elements: even!

So even sets beat odd sets by exactly one.

Even equals six thousand seven hundred sixty-five plus one, then half of that.

That's three thousand three hundred eighty-three again!

Pairing finds the difference fast. When a question compares even and odd, try pairing first.

## Common traps

Choice B, three thousand three hundred eighty-two, is the odd count.

That's what you'd get if the leftover set landed on the odd side.

Choice D, three thousand three hundred eighty-four, is what you'd get counting the empty set twice.

It's already in: zero elements, one set.

Choice A, two thousand ninety-one, is the answer for one to seventeen. One number too few.

Choice E, five thousand four hundred seventy-three, is the answer for one to nineteen.

## Your turn: a variant

Your turn! Same rule, but now the numbers one to fifteen.

How many spread-out subsets have an even number of elements?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

From our list, the total for fifteen numbers is one thousand five hundred ninety-seven.

Pair them the same way. The leftover set is two, five, eight, eleven, fourteen.

Careful: that's five elements, so this time ODD wins by one.

Even is one thousand five hundred ninety-seven minus one, then half: seven hundred ninety-eight.

Check by sizes: one, ninety-one, four hundred ninety-five, two hundred ten, and one.

They add to seven hundred ninety-eight too!

## Recap

To compare even and odd, pair the sets by adding or removing one number.

Only the leftover sets decide the difference. Keep that pencil moving!
