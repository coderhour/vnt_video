# Seat 5 People at 2 Identical Round Tables | AMC 10 Counting

## The question

The tempting answer is one hundred. It's wrong!

Two round tables, five people, and one sneaky trap.

Five people sit at two identical round tables.

Each table must have at least one person, and a table can hold any number of people.

At each table, two seatings are the same if one is a rotation of the other.

In how many ways can they sit?

Hi, I'm Vantee.

Choice A: twenty. Choice B: thirty. Choice C: fifty. Choice D: sixty. Choice E: one hundred.

Meet Ava, Ben, Cal, Dee, and Eve. We care who shares a table, and the order around it.

Spin a table, and nothing changes. Everyone still has the same neighbors on the same sides.

And the tables are identical. Swap the two groups, and it's still the same seating.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split the group

Welcome back! Let's sort the seatings by how many people sit at each table.

Five people can split as one and four, or as two and three.

Four and one is just one and four again, because the tables are identical. So we have two cases.

First, a helper question. How many ways can four people sit around one table?

Spins don't count, so turn the table until Ava is at the top. Now she stays put.

Going clockwise from Ava, there are three choices for the next seat, then two, then one.

Three times two times one is six. So four people have six seatings.

With three people, pin one again. The other two can go in two orders, so that's two seatings.

With two people, pin one, and the other sits across. That's only one seating.

Case one: one person sits alone. There are five choices for who that is.

The other four have six seatings. Five times six is thirty.

Case two: a pair and a trio. The pair has five choices for the first person, then four for the second.

Five times four is twenty. But Ava then Ben is the same pair as Ben then Ava. So halve it: ten pairs.

The pair has one seating, and the trio has two. Ten times one times two is twenty.

Now add the two cases. Thirty plus twenty is fifty. That's choice C!

## Solution 2: one at a time

Here's a clever way. Let people walk in one at a time: Ava, Ben, Cal, Dee, then Eve.

Each newcomer can squeeze in at a table, or start the second table.

Squeezing in means sitting right after someone, going clockwise. That's one choice per person seated.

Is anything counted twice? No. Take the newcomer away, and only one earlier picture is left.

Start with Ava and Ben at separate tables. That's one way.

Cal can squeeze in after Ava, or after Ben. That's two ways.

Or Ava and Ben share a table, and Cal starts the other one. Two plus one is three ways.

Now the fourth person walks in. Three pictures, and three people to squeeze in after. That's nine ways.

Or she sits alone, and the first three share a table in two ways. Nine plus two is eleven.

Last comes Eve. Eleven pictures, and four people to squeeze in after. Eleven times four is forty-four.

Or she sits alone, and the other four share a table. That's the six seatings we found before.

Forty-four plus six is fifty. Both ways agree!

For a small group, list the splits. For a bigger group, go one person at a time.

## Common traps

Choice A is twenty. That's only the pair and the trio. The other split got left out.

Choice B: thirty. That's only the split with one person alone. So list every split first.

Choice D: sixty. You'd get that from ten pairs, times six orders for the trio in a line.

But a round table can spin, so those six orders make only two seatings. And a whole case is missing.

Choice E: one hundred. That treats the tables as different, like a left table and a right table.

Then every seating gets counted twice. The tables are identical, so cut it in half: fifty.

## Your turn: a variant

Your turn! Now SIX people sit at two identical round tables.

Each table still needs at least one person, and spins still don't count. How many ways?

Pause the video, and watch out for one sneaky split!

*(Pause and try it: 5 s countdown)*

Split one and five. Pin one of the five, and the rest have four times three times two times one, or twenty-four, orders.

There are six choices for who sits alone. Six times twenty-four is one hundred forty-four.

Two and four: six times five, cut in half, gives fifteen pairs. Times six seatings for the four, that's ninety.

Three and three: six times five times four is one hundred twenty. Each trio shows up six times, so twenty trios.

Here's the sneaky part. Picking a trio also picks the other one, so there are only ten splits.

Each trio has two seatings. Ten times two times two is forty.

Add all three cases, and the total is two hundred seventy-four!

Check it one at a time: fifty times five, plus twenty-four. It's two hundred seventy-four again!

## Recap

At a round table, pin one person, then order the rest.

When the tables are identical, list the splits, and never count a swap as new.

You have got this!
