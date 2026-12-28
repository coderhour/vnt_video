# 12 Lights, 4 Step Ups: How Many Patterns? | AMC 10 Counting

## The question

Twelve lights, on or off.

How many patterns go from off to on exactly four times?

A row has twelve lights, and each light is on or off.

A step up is a place where an off light is followed, on its right, by an on light.

How many patterns of the row have exactly four step ups?

Is it one hundred sixty-five, three hundred thirty, four hundred ninety-five,

seven hundred fifteen, or one thousand two hundred eighty-seven?

Hi, I'm Vantee.

In this row, we step up here, here, here and here. Exactly four times, so it counts.

The two lights must be neighbors, in that order. On, then off is a step down.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the switches

Welcome back! Let's draw a bar wherever the lights change. Call each bar a switch.

There are two kinds of switch: a step up, and a step down.

Read from left to right. After a step up, you must step down before you can step up again.

So the switches take turns. From one step up to the next, there's exactly one step down.

Four step ups, and three step downs between them: at least seven switches.

Are more switches allowed? Yes, but only at the ends.

If the row starts with an on light, one extra step down comes first.

If the row ends with an off light, one extra step down comes last.

Twelve lights have eleven gaps. The first light and the gaps that switch give you the whole row.

Now let's make four cases, by the first and last light.

Starts off, ends on: seven switches. Picking seven of eleven gaps is the same as leaving out four.

Eleven times ten times nine times eight. Divide by twenty-four, the number of orders for four gaps.

That's three hundred thirty.

Starts off, ends off: one extra step down. Eight switches, so leave out three gaps.

Eleven times ten times nine, divided by six orders: one hundred sixty-five.

Starts on, ends on: eight switches again, so another one hundred sixty-five.

Starts on, ends off: both extras, nine switches. Leave out two gaps.

Eleven times ten, divided by two orders: fifty-five.

Add the four cases: three hundred thirty, one hundred sixty-five, one hundred sixty-five and fifty-five.

The total is seven hundred fifteen. Choice D!

## Solution 2: two extra lights

Four cases came from the messy ends. What if we fix the ends ourselves?

Put an extra on light in front, and an extra off light at the end.

A new step up? The front pair starts with on, and the end pair ends with off. So, never!

Now every row starts on and ends off. So the first and last switches are both step downs.

Four step ups, with a step down on both sides of each one: that's five step downs.

So every row we want has exactly nine switches. No more cases!

Fourteen lights have thirteen gaps. Pick nine for the switches, or leave out four.

Thirteen times twelve times eleven times ten, divided by twenty-four: seven hundred fifteen again!

And every pick works. Start on, change at each switch, then erase the two extras.

When would you pick this one? When the ends of a row keep splitting your count into cases.

## Common traps

Choice A, one hundred sixty-five, counts only the rows that start off and end off.

Choice B, three hundred thirty, counts only the rows that start off and end on.

Choice C, four hundred ninety-five, adds those two: all the rows that start off.

But a row can also start with an on light. Those rows add one hundred sixty-five, and fifty-five.

Choice E, one thousand two hundred eighty-seven, is what you'd get by picking eight of thirteen gaps.

Eight is one step down short. With the two extra lights in place, it's always nine.

## Your turn: a twist

Your turn, with a twist! Now the row has only eight lights.

How many patterns have exactly three step downs, an on light followed by an off light?

Pause the video, and choose your two extra lights wisely!

*(Pause and try it: 5 s countdown)*

## The twist: the answer

Now a new step down is what we must avoid. So put off in front, and on at the end.

The first and last switches are now both step ups.

Three step downs, with a step up on both sides of each one: four step ups. Seven in all.

Ten lights have nine gaps. Picking seven is the same as leaving out two.

Nine times eight, divided by two orders: thirty-six patterns!

## Recap

The big idea: a row is just its first light, plus the gaps where it switches.

Add extra lights to fix both ends, and four cases become one.

So seven hundred fifteen patterns have exactly four step ups. See you at the next one!
