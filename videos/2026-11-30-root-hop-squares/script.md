# Hop by the Root: How Many Squares? | AMC 10-Style Level 5

## The question

A robot hops along a number line, starting at one.

Each hop is its spot's root, rounded down.

Hi, I'm Vantee.

Here's the question. A sequence starts with a one equals one.

Each next term is the term plus the floor of its square root.

The floor means: round down to a whole number.

How many terms are perfect squares less than ten to the sixth?

Choice A, nine. Choice B, ten. Choice C, eleven.

Choice D, nineteen. Or choice E, twenty.

So each step adds the rounded-down root of the term, again and again.

We count the perfect squares that show up below one million.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: make a list

Welcome back! Let's make a list. The root of one is one, so we add one.

That gives two, then three. Their roots both round down to one.

At four, the root is two. So now we hop by two: six, eight, ten.

At ten, the root rounds down to three: thirteen, then sixteen.

At sixteen we hop by four: twenty, twenty-four, twenty-eight.

Keep going: thirty-three, thirty-eight, forty-four, fifty, fifty-seven, sixty-four.

Now circle the squares: one, four, sixteen, sixty-four.

Look at their square roots: one, two, four, eight. Each root doubles!

But a pattern from four examples is only a guess. Let's see WHY it works.

## Solution 2: the leftover countdown

Group the terms by their rounded-down root. Each group sits between two squares.

Write each term as a square plus a leftover. Twenty is sixteen plus four.

The root five group: twenty-five plus three, then twenty-five plus eight.

The root six group: thirty-six plus two, then thirty-six plus eight.

The root seven group: forty-nine plus one, then forty-nine plus eight.

The root eight group: sixty-four plus zero. The leftovers go three, two, one, zero!

Why does it drop by one? In the root k group, every hop is k.

That group holds leftovers up to two k, so a leftover from one to k gets two hops.

Two hops add two k. But the next square is two k plus one further on.

So we land one short, and the leftover shrinks by exactly one.

Let m be the root of any square. Three hops of size m land on m squared plus three of them.

That's m plus one, squared, with a leftover of m minus one.

It drops by one per group, so it hits zero in the group with root two m.

The next square has double that root, two times m. The root doubles, every time!

No square sneaks in between, because the leftover is never zero there.

So the square roots go one, two, four, eight, and keep doubling.

A square is below a million when its root is below one thousand.

Powers of two below one thousand: one, two, four, up to five hundred twelve.

Next is one thousand twenty-four, too big. That's two to the zero up to two to the ninth.

That's ten squares. The answer is B, ten.

When would you pick each way? The list finds the pattern fast. The leftover proves it.

## Common traps

Choice A, nine, is what you'd get if you skipped the first term, one.

But one is a perfect square, and it IS a term. Count it.

Choice C, eleven, counts one thousand twenty-four squared as well.

That equals 1,048,576, which is over a million. Too big!

Choices D and E come from the start of the list: one, two, four, eight, sixteen.

It looks like powers of two. But two and eight aren't squares, and thirty-two is skipped.

Counting all powers of two below a million gives twenty, or nineteen without the one.

## Your turn: a variant

Your turn. Same rule, but now the sequence starts at nine.

How many terms are perfect squares less than a million?

Pause and try it. Comment your answer below!

*(Pause and try it: 5 s countdown)*

Nine is three squared, and the leftover countdown works from any square.

So the roots double: three, six, twelve, twenty-four, forty-eight, ninety-six.

Then one hundred ninety-two, three hundred eighty-four, and seven hundred sixty-eight.

The next root, one thousand five hundred thirty-six, is too big. That's nine squares.

## Recap

Here's the key idea. Write each term as a square plus a leftover.

Watch the leftover count down, and the rule appears: the root doubles.

Happy solving!
