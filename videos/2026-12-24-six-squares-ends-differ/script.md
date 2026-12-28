# Six Squares, Ends Can't Match | AMC 8-Style Level 5

## The question

Something is wrong with this row of six squares. Can you spot it?

Hi, I'm Vantee.

Here's today's AMC 8-style puzzle. Six squares in a row are each colored red, blue or green.

Squares next to each other must be different colors, and the first and last squares must differ too.

How many colorings are possible? Thirty, sixty-four, sixty-six, ninety, or ninety-six?

So red, blue, green, red, blue, green works. Its neighbors differ, and so do its two ends.

But change the last square to red, and it breaks the rule. Now the two ends match.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count, then take away

Welcome back! First, forget the rule about the two ends. Just keep neighbors different.

The first square has three choices. Each of the other five only has to differ from the one before: two choices.

So start with three and double it five times. That's ninety-six rows.

Some of those break the rule: their first and last squares match. How many?

In a bad row, the last square copies the first. So cover it up, and look at the other five.

The fifth square sat next to that copy. So it can't match the first square!

That means the five squares left make a good row: neighbors differ, and the ends differ too.

And it works backward: take a good row of five, add a copy of its first square, and you get one bad row of six.

So the good rows of six are all ninety-six rows, minus the good rows of five.

The same trick works for shorter rows too. So let's start small and climb.

Three squares: the ends differ, and the middle differs from both. Three times two times one is six good rows.

Four squares: start with three and double it three times. Twenty-four rows. Take away six: eighteen good ones.

Five squares: forty-eight rows. Take away eighteen: thirty good ones.

Now six squares: ninety-six rows, take away thirty. That leaves

Sixty-six colorings! Choice C.

## Solution 2: track the last color

Here's another way. Say the first square is red. Let's count the rows that end in red, and the rows that don't.

Take a row that ends in red. The next square is blue or green, so it grows into two rows that don't end in red.

Take a row that doesn't end in red. It also grows two ways: one ends in red, and one doesn't.

So the new red count is the old not-red count. The new not-red count is the old red twice, plus the old not-red.

Two squares: zero rows end in red, and two don't.

Three squares: two and two. Four squares: two and six.

Five squares: six and ten. Six squares: ten and twenty-two.

We want the ends to differ, so not red: twenty-two. Blue or green could start too, so times three. Sixty-six again!

When would you pick this one? When you like a table that grows one square at a time.

## Common traps

Now the traps. Ninety-six forgets that the first and last squares must be different too.

Thirty is the rows we threw away, the ones whose two ends match.

Sixty-four is what you'd get if you gave all six squares two choices: six twos multiplied.

But the first square has three choices. And the last one sometimes has just one, because it dodges two colors.

Ninety would mean that only six rows have matching ends. But we found thirty of them.

## Your turn: five squares, five colors

Your turn! Now there are five squares in a row, and five colors to pick from.

Neighbors still differ, and so do the first and last squares. How many colorings are there?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Five squares, five colors: the answer

The cover-up trick still works: each bad row hides a shorter good row. So climb again.

Three squares: all three must be different. Five times four times three is sixty good rows.

Four squares: five times four times four times four is three hundred twenty rows. Take away sixty: two hundred sixty good ones.

Five squares: four times as many rows, one thousand two hundred eighty. Take away two hundred sixty, and that leaves

One thousand twenty colorings!

## Recap

The big idea: count without the tricky rule, then take away the rows that break it.

Here, each bad row hides a good row that's one square shorter. So start small and climb.

Grab three crayons, color a row, and check both of its ends. Bye for now!
