# 5 Campers, 3 Activities, 1 Clash | AMC 10 Counting

## The question

Five campers, three activities, and two of the activities run at the same time.

How many different sign-up sheets can they make?

How many ordered triples, made of A, B, and C, all non-empty subsets of the set one, two, three, four, five

satisfy two rules: together, A, B, and C cover all five numbers,

and A and B have no number in common?

Hi, I'm Vantee.

Let's turn the five numbers into five campers. Each set is the sign-up list for one activity.

A is archery and B is boating. Both run in the morning, so nobody can do both.

C is climbing, in the afternoon. Any camper can add it.

Every camper joins something, and non-empty means every activity gets at least one camper.

Ordered means it matters which list is which. Swap lists A and B, and it's a new sheet.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: camper by camper

Welcome back! Let's follow just one camper, and list every choice that camper has.

Archery only, boating only, or climbing only. Or climbing with archery, or climbing with boating.

Archery with boating is a clash, and so is doing all three. That leaves five choices.

Each of the five campers has five choices. Five to the fifth power is three thousand one hundred twenty-five.

But some of those sheets leave an activity empty, so let's remove them. Say nobody does archery.

Cross out both choices with archery. Three are left, and three to the fifth power is two hundred forty-three.

No boating works the same way. That's another two hundred forty-three sheets.

Is climbing the same? Careful! Climbing is in three of the choices, so only two are left.

Two to the fifth power is thirty-two. In total, that's five hundred eighteen sheets to remove.

Three thousand one hundred twenty-five minus five hundred eighteen is two thousand six hundred seven. But don't stop yet!

What if all five campers do climbing only? Then archery is empty, and boating is empty too.

That sheet was in two of our groups, so we removed it twice. Let's add it back once.

The same thing happens if all five do archery only, or if all five do boating only.

That's three sheets to add back. All three activities can't be empty, because campers must join something.

Two thousand six hundred seven plus three is two thousand six hundred ten. Choice A!

## Solution 2: who skips the morning?

Here's a way with nothing to add back. Ask: how many campers will skip the morning?

A camper who skips the morning must climb. The others pick archery or boating, and may add climbing.

First, say nobody skips. Five campers each pick archery or boating, so that's thirty-two ways.

Two of those ways put everybody in the same activity, so thirty ways are left.

For climbing, each camper says yes or no. That's thirty-two ways, but not all no, so thirty-one.

Thirty times thirty-one is nine hundred thirty.

Next, say one camper skips. There are five ways to choose who, and that camper climbs.

The other four can pick in sixteen ways. Take away the two where they all match, and it's fourteen.

Climbing already has a camper, so the other four say yes or no freely. That's sixteen ways.

Five times fourteen times sixteen is one thousand one hundred twenty.

Now two campers skip. Five times four is twenty, but that counts each pair twice, so ten pairs.

The other three pick in eight minus two, or six ways, and they have eight ways to say yes or no.

Ten times six times eight is four hundred eighty.

Last, three campers skip. Choosing three to skip is choosing two to stay, so it's ten ways again.

Those two pick different activities, two ways, with four ways to say yes or no. That makes eighty.

Could four or five skip? No, we need at least two campers to fill archery and boating.

Add the four cases, and you get two thousand six hundred ten. It matches!

Solution one is faster. Pick solution two when you'd rather not track what was removed twice.

## Common traps

Choice E: three thousand one hundred twenty-five counts every sheet, even with an empty activity.

Choice D: two thousand eight hundred fifty-one forgets that boating can't be empty.

Choice C: two thousand six hundred forty forgets that climbing can't be empty.

Choice B: two thousand six hundred thirty-nine forgets climbing too, and never adds anything back.

## Your turn

Your turn! This time the set has just four numbers: one, two, three, four.

A, B, and C are non-empty and cover all four, and A and B share no number. How many triples?

Pause the video and use the plan you liked best.

*(Pause and try it: 5 s countdown)*

Each number still has five choices. Five to the fourth power is six hundred twenty-five.

If A is empty, three to the fourth power is eighty-one. The same goes for B.

If C is empty, two to the fourth power is sixteen. That's one hundred seventy-eight to remove.

That leaves four hundred forty-seven. Add back three, and the answer is four hundred fifty!

## Recap

List the choices for ONE number, then multiply, because every number has the same choices.

Then remove the cases with an empty set, and add back the sheets we removed twice.

See you at the next one!
