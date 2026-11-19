# Subsets with No Neighbors | AMC 8-Style Level 5

## The question

Count no-neighbor subsets, and a pinecone's spiral numbers, eight and thirteen, pop up!

Take the numbers one, two, three, and so on, up to ten.

How many subsets have no two consecutive whole numbers? The empty set counts too.

Here are your five choices.

Hi, I'm Vantee.

A subset is any group we pick from the ten numbers, like two, five and nine.

The rule: no two neighbors, like four and five. And picking nothing at all counts as one subset.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: start small

Welcome back! Ten numbers is a lot. Let's start small and look for a pattern.

With just the number one, we can pick nothing, or pick one. That's two subsets.

With one and two: nothing, just one, or just two. Both together is banned. Three subsets.

With one, two and three: nothing, one, two, three, and one with three. Five subsets!

Two, three, five. Can we get the next count without listing them all?

Let's split the subsets of one to four with one question: is four in it?

If four is out, we just have a subset of one to three. That's five ways.

If four is in, then three must be out. The rest is a subset of one and two. Three ways.

Five plus three is eight. So one to four has eight subsets.

The same split works for every size after that. Each count is the sum of the two before it.

Let's fill the table. Five plus eight is thirteen. Eight plus thirteen is twenty-one.

Thirteen plus twenty-one is thirty-four. Twenty-one plus thirty-four is fifty-five.

Thirty-four plus fifty-five is eighty-nine. That's the count for one to nine.

Fifty-five plus eighty-nine is one hundred forty-four! Choice C.

These are called the Fibonacci numbers. Each one is the sum of the two before it.

A pinecone often has eight spirals one way and thirteen the other. Both are in our table!

## Solution 2: count by size

Here's a second way. Let's sort the subsets by how many numbers they hold.

Picture ten squares in a row, one per number. Add one extra square, eleven, at the end, so ten has a partner too.

Glue each picked number to the square right after it. That square is never picked, so gluing it on is safe.

Now a subset is just a row of dominoes and single squares, eleven squares long.

Take two, five and nine. That's three dominoes and five single squares.

Each domino makes two squares into one piece. So eleven minus three is eight pieces.

Any three of those eight pieces can be the dominoes, and each choice gives a good subset.

Pick them one at a time: eight, then seven, then six ways. That's three hundred thirty-six.

But each group of three came up in three times two times one orders. Divide by six: fifty-six!

Same trick for each size. No numbers: one way. One number: one domino among ten pieces. Ten ways.

Two numbers: two dominoes among nine pieces. Nine times eight, over two, is thirty-six.

Four numbers: four dominoes and three squares, seven pieces. Choosing the three squares is easier: seven times six times five, over six: thirty-five.

Five numbers: six pieces, one of them a square. Six ways. Six dominoes would need twelve squares.

Add them up: one, ten, thirty-six, fifty-six, thirty-five, six. One hundred forty-four again!

When would you pick this one? When a question asks for subsets with an exact number of picks.

## Common traps

Choice A, eighty-nine, is our count for one to nine. That's one step too early.

It's also what you'd get if you forgot every subset that uses the number ten.

Choice B, one hundred twenty-eight, is two to the seventh, a tempting power of two.

But it's not in our table. The counts jump from eighty-nine straight to one hundred forty-four.

Choice D, two hundred thirty-three, is the count for one to eleven: one step too far.

Choice E, one thousand twenty-four, ignores the rule: each number in or out, ten twos multiplied.

Here's the habit: when a count is too big to list, split on the last number and build up.

## Your turn: numbers in a circle

Your turn! Put one through ten around a circle, so ten and one are neighbors too.

How many subsets have no two neighbors around the circle?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## The circle: the answer

Split on the number one. If one is out, the rest is the row two to ten: nine numbers.

Nine numbers in a row work just like one to nine. Our table says eighty-nine ways.

If one is in, then two and ten are out. The rest is the row three to nine: seven numbers.

Seven in a row: thirty-four. Eighty-nine plus thirty-four is one hundred twenty-three!

## Recap

The big idea: split by whether the last number is in, then build up one number at a time.

For no-neighbor subsets of a row, each count is the sum of the two counts before it.

Happy counting, and see you at the next one!
