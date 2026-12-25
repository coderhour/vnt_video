# 2 Rules, 5 Numbers: How Many Functions? | AMC 10 Counting

## The question

The tempting answer is one hundred twenty.

It's wrong, because it forgets a rule.

How many functions f, from the set one to five to itself, obey both of these rules?

Rule one: f of x is at most x. Rule two: f of f of x equals f of x.

Choice A: thirty-two. Choice B: forty-two. Choice C: fifty-two.

Choice D: one hundred twenty. Choice E: one hundred ninety-six.

Hi, I'm Vantee.

A function gives each number one output. Here, inputs and outputs are all from one to five.

Rule one says the output is never bigger than the input.

Rule two says doing f twice gives the same result as doing it once.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Make groups

Let's draw f as arrows. Each number sends one arrow to its output.

By rule one, every arrow goes left, or loops back to its own number.

Now rule two. Say f sends four to two.

Do f again, and we get f of two. Rule two says that must still be two.

So two points to itself! Let's call a number like that a leader.

This works for any number. So every arrow lands on a leader.

Now put each leader in a group with everyone who points to it.

Arrows never go right, so each leader is the smallest number in its group.

Let's go backward. Start with any way to split the numbers into groups.

The smallest in each group must lead, so all the arrows are decided!

One split makes exactly one function. So let's just count the splits.

Let's make a list by group sizes. All five together: one way.

Four and one: pick the number that's alone. That gives five ways.

Three and two: pick the pair. Five choices, then four, but order doesn't matter. Ten ways.

Three, one and one: pick the two that stay alone. Ten ways again.

Two, two and one: five ways to pick who's alone.

The other four can pair up in three ways. Five times three is fifteen.

One pair and three alone: ten ways to pick the pair. Everyone alone: one way.

Add them up: one plus five plus ten plus ten plus fifteen plus ten plus one.

That makes fifty-two. The answer is C!

## Solution 2: One number at a time

Here's another way. Let's place the numbers in order, from one up to five.

Each new number can follow any leader already there, or become a new leader.

So with two leaders, the next number has three choices. That's always one more than the leaders.

Let's keep score in a table. Each column is how many leaders we have so far.

Number one must lead. Number two can follow it, or lead too.

To fill a box, multiply the box above by its leaders. Those are the followers.

Then add the box up and to the left. That's when the new number leads.

Row three is one, three, one. Row four is one, seven, six, one.

Number five is last, so just multiply each box by its number of choices.

One times two, seven times three, six times four, and one times five.

Two plus twenty-one plus twenty-four plus five is fifty-two again!

The list is great for small sets. Pick the table when the set gets bigger.

## Common traps

Choice D, one hundred twenty, multiplies one, two, three, four and five choices. It only uses rule one.

But send three to two, and two to one. Doing f twice takes three to one, not two!

Choice E, one hundred ninety-six, forgets rule one. Then any member of a group could lead.

Choice B, forty-two, comes from a different famous pattern, the Catalan numbers.

On a circle, it counts only groups that don't cross. It misses ten of our splits.

Choice A, thirty-two, is what you'd get with two choices for each of the five numbers.

But number one has only one choice, and later numbers can have more than two.

## Your turn: a variant

Your turn! Same two rules, but now f goes from the set one to six, to itself.

Here's a hint: finish row five of the table first.

Pause and work it out, then comment what you got!

*(Pause and try it: 5 s countdown)*

Row five is one, fifteen, twenty-five, ten, one. It adds up to fifty-two, so we're on track.

Now number six: multiply by two, three, four, five and six choices.

That gives two, forty-five, one hundred, fifty and six.

Add them up, and we get two hundred three!

## Recap

Remember: if doing f twice changes nothing, every arrow lands on a leader.

And if the leader must be the smallest, just count the ways to make groups.

You have got this!
