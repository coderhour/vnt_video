# AMC 8 Practice: Three Numbers Whose Sum Is a Multiple of 3 — Not 73!

## The question

One third of all the ways, about seventy-three? That's the trap answer.

Hi, I'm Vantee.

Here's the question. Choose three different numbers from one to twelve.

How many ways make their sum a multiple of three? The order does not matter.

Is it twelve, sixty-four, or seventy-three?

Or is it seventy-six, or eighty-eight?

A pick is three different numbers, like one, five and nine. Nine, five, one is the same pick.

One plus five plus nine is fifteen, a multiple of three. So that pick counts!

Our job: count every pick whose sum is a multiple of three.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by remainder

Welcome back! Listing every pick would take forever. Let's sort the numbers instead.

Divide each number by three, and look at the remainder. It's zero, one or two.

Remainder zero: three, six, nine and twelve. Those are the multiples of three.

Remainder one: one, four, seven and ten. Remainder two: two, five, eight and eleven.

Three groups, with four numbers in each.

To test a sum, we only need the remainders. For one, five and nine, they're one, two and zero.

One plus two plus zero is three, a multiple of three. Just like fifteen!

So which three remainders add to a multiple of three? Let's test the patterns.

Three the same: zero, zero, zero makes zero. One, one, one makes three. Two, two, two makes six.

All good! And all different: zero, one, two makes three. Good too!

The only other kind is two the same and one different. Like one, one, two: that makes four. No good.

Here's why that kind always fails. Start from three the same, which works.

Change one remainder, and the sum moves by just one or two. So it can't land on a multiple of three.

## Solution 1: count both kinds

So a good pick is either all three from one group, or one from each group.

All from one group: choose three of its four numbers. Just pick the one to leave out. Four ways!

Three groups, four ways each. Three times four is twelve.

One from each group: four choices from each of the three groups.

Four times four times four is sixty-four. Each number comes from its own group, so nothing repeats.

Twelve plus sixty-four. The answer is seventy-six! Choice D.

## Solution 2: count the bad picks

Here's another way: count ALL the ways, then take away the bad ones.

In order, there are twelve times eleven times ten ways. That's one thousand three hundred twenty.

But each pick shows up in three times two times one orders. That's six.

One thousand three hundred twenty divided by six is two hundred twenty picks in all.

The bad picks are the ones with two from one group and one from another.

The group for the pair: three ways. The group for the single: two ways left. Three times two is six.

Two of the four numbers in a group: four times three, but each pair shows up in two orders. That's six.

Then one of the four numbers in the other group. Six times six times four is one hundred forty-four.

Two hundred twenty minus one hundred forty-four is seventy-six again!

When would you pick this way? When the bad picks are easier to count, or as a double check.

## Common traps

Choice C, seventy-three, is what you'd get if you took one third of all two hundred twenty picks.

Two hundred twenty divided by three is about seventy-three. But the sums don't split evenly.

Choice B, sixty-four, counts only one from each group. It forgets the twelve all-from-one-group picks.

Choice A, twelve, is the opposite. It counts only those twelve picks, and forgets the sixty-four.

Choice E, eighty-eight, is what you'd get if you added those twelve picks twice.

Sixty-four plus twelve plus twelve is eighty-eight. Each one counts only once!

So here's a great habit. When a sum must be a multiple of three, sort by remainder first.

## Your turn: one to ten

Your turn! Same question, but now choose three different numbers from one to ten.

How many ways give a sum that's a multiple of three? Watch out, the groups aren't equal now!

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

## Variant: the answer

Sort again. Remainder zero: three, six, nine. Remainder one: one, four, seven, ten. Remainder two: two, five, eight.

All from one group: each group of three has one way, take all three. The group of four: leave one out, four ways.

One plus four plus one is six.

One from each group: three times four times three is thirty-six.

Six plus thirty-six is forty-two!

## Recap

The big idea: to check a sum for a multiple of three, only the remainders matter.

For three numbers, the remainders must be all the same or all different. Count both kinds, then add.

Happy counting, and see you at the next one!
