# Eight Books, No Two Side by Side | AMC 8-Style Level 5

## The question

Lea can take books from this shelf, but never two side by side. How many ways?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: eight books stand on a shelf. Lea takes at least one book.

She never takes two books that stand next to each other. How many ways can she choose her books?

Thirty-three, thirty-four, fifty-four, fifty-five, or eighty-nine?

Only WHICH books she takes matters, not the order she picks them up.

Books one and three are fine together. Books three and four are not. And taking nothing doesn't count.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: one book per gap

Welcome back! Let's sort her choices by how many books she takes.

Here's a picture. Line up the books that she leaves behind.

There's a gap between each pair, and one at each end.

Each book she takes slips into its own gap. One per gap, so two taken books never touch.

And every way of filling the gaps gives a different allowed pick. So we just count gap choices.

One book: seven stay behind, making eight gaps. Eight ways.

Two books: six stay behind. Five gaps between them, plus two ends: seven gaps.

Seven choices for one book, six for the other. Each pair got counted twice, so seven times six, over two. Twenty-one ways.

Three books: five stay, six gaps. Six times five times four.

Each group of three came up in six orders, so divide by six. Twenty ways.

Four books: four stay, five gaps. Choosing four gaps is the same as skipping one. Five ways.

Five books: three stay, making just four gaps. Five books won't fit, so we stop.

Add them up: eight plus twenty-one plus twenty plus five makes

Fifty-four!

## Solution 2: walk along the shelf

Here's a second way. Walk along the shelf, one book at a time, and keep two counts.

Taken counts the picks so far that take the book you're on. Skipped counts the picks that leave it.

Taking nothing counts for now. We'll take it out at the very end.

Book one: take it, or skip it. One and one.

On to the next book. You may take it only if the last one was skipped. So new Taken is old Skipped.

You may always skip it. So new Skipped is old Taken plus old Skipped.

Book two: one taken, two skipped. Book three: two and three. Book four: three and five.

Book five: five and eight. Book six: eight and thirteen. Book seven: thirteen and twenty-one.

Book eight: twenty-one taken, thirty-four skipped. Together, fifty-five.

Take away the one choice with no books at all. Fifty-five minus one is

Fifty-four again!

When would you pick this one? When the shelf is long and counting each size gets slow.

## Common traps

Fifty-five is the trap next door. It counts taking nothing, but Lea takes at least one book.

Thirty-four is what you'd get if you read only the Skipped column for book eight.

That misses all twenty-one picks that take book eight, and it still counts taking nothing.

Thirty-three is what you'd get if you forgot one end gap: seven, fifteen, ten and one.

That's really the count for a shelf of seven books. One book short.

Eighty-nine is what you'd get if you walked one book too far, to a ninth book, and kept the empty pick.

Book nine: thirty-four and fifty-five. Together, eighty-nine.

## Your turn: twelve books

Now it's your turn! Twelve books stand on a shelf. Lea takes exactly four, never two side by side.

How many ways can she choose them?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Twelve books: the answer

Four taken means eight stay behind. Eight books make nine gaps: seven between, plus two ends.

Choose four of the nine gaps. Nine times eight times seven times six is three thousand twenty-four.

Each group of four came up in four times three times two times one, twenty-four orders. So divide by twenty-four

One hundred twenty-six ways!

## Recap

The big idea: give each taken book its own gap among the books left behind, ends included.

Count the gaps for each number of books, choose, and add. Then ask: does taking nothing count?

Pull a few books from your own shelf, and picture the gaps. Happy reading!
