# AMC 8 Practice: Choosing Grid Squares That Don't Touch — Is It 62?

## The question

Sixty-two looks like the answer to this grid puzzle. But it counts the WRONG picks.

Here's the question. A three by three grid has nine unit squares.

How many ways can you choose three squares, so that no two chosen squares share a side?

Is it sixteen, twenty, twenty-two, twenty-four, or sixty-two?

Hi, I'm Vantee.

Sharing a side means touching edge to edge, like these two squares.

Touching only at a corner is fine! These two diagonal squares are allowed.

So we want groups of three squares, with no two touching edge to edge.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: cases on the center

Welcome back! Our first strategy: split into cases, using the center square.

Let's name the squares. Four corners, four edge squares in the middle of each side, and the center.

Case one: we pick the center. It touches all four edge squares, so those are out.

So the other two must be corners. And corners never share a side with each other.

Four pairs of corners along the sides, plus two diagonal pairs. That's six ways.

Case two: no center. All three come from the ring of eight squares around it.

Three corners never touch. Just leave one of the four corners out. Four ways.

Three edge squares never touch either. Leave one of the four out. Four ways.

Two corners and one edge square. The top edge square touches both top corners.

So the corners must be the bottom two. One way for each edge square. Four ways.

One corner and two edge squares. The top left corner touches the top and left edge squares.

So the edge squares must be the right and bottom ones. One way per corner. Four ways.

Four plus four plus four plus four is sixteen ways in the ring.

Add the six from case one. Sixteen plus six is twenty-two!

## Solution 2: count the bad picks

Now a second way. Count the BAD picks, and take them away from all the picks.

First, all the picks. Nine choices, then eight, then seven. That's five hundred four.

Each group of three comes up in three times two times one, six orders. Divide by six: eighty-four.

A bad pick has a touching pair. Two in each of three rows, two in each of three columns. Twelve!

Take a touching pair, and add any of the other seven squares. Twelve times seven is eighty-four.

Eighty-four bad picks? That's every single pick! Something's off.

Look at this chain of three squares. It holds TWO touching pairs.

We counted it once with the left pair, and again with the right pair. Twice!

Two neighbors of one square never touch each other. So only chains get counted twice.

Straight chains: three rows and three columns. That's six.

Bent chains are L shapes. Each two by two block holds four, and there are four blocks. Sixteen.

Six plus sixteen is twenty-two chains. Subtract each one once, to undo the double count.

Bad picks: eighty-four minus twenty-two is sixty-two.

Good picks: eighty-four minus sixty-two. Twenty-two, the same answer!

Twenty-two chains and twenty-two good picks? That match is just a coincidence here.

When would you pick this way? When breaking the rule is easier to count than following it.

## Common traps

Now, the wrong answers. Sixty-two is the count of BAD picks. It answers the opposite question.

Sixteen is what you'd get if you forgot case one, the picks with the center.

Twenty is what you'd get with four center picks, missing the two diagonal pairs. Sixteen plus four.

Twenty-four is the answer for choosing just TWO squares.

Nine times eight is seventy-two, but each pair comes up in two orders. Thirty-six pairs.

Minus the twelve touching pairs, that's twenty-four.

So read what's asked, and check every case, including the center.

## Your turn: a two by four grid

Your turn: a grid two squares tall and four wide. How many ways to choose three, no two sharing a side?

Comment your answer, then pause the video and go for it!

*(Pause and try it: 5 s countdown)*

## Two by four: the answer

Let's count the bad picks. All picks: eight times seven times six, over six, is fifty-six.

Touching pairs: three in each row, so six, plus four in the columns. That's ten.

Each pair, plus one of the six other squares. Ten times six is sixty.

Straight chains: two in each row of four, so four. The columns are only two tall, so none there.

Bent chains: the three two by two blocks hold four L shapes each. Twelve.

Four plus twelve is sixteen chains. The bad picks: sixty minus sixteen is forty-four.

Good picks: fifty-six minus forty-four is twelve! Great work if you got it.

## Recap

Here's the big idea. When a rule is easier to break than follow, count the bad picks, then subtract.

And when you count over pairs, undo anything you counted twice.

Keep counting carefully, and I'll see you at the next one!
