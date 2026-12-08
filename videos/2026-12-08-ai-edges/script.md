# How AI Finds Edges in a Photo | The Math Behind AI

## Nine numbers, one outline

A tiny grid of nine numbers, slid across this kitten photo, helps turn it into this.

Many image AIs begin with a step like this. So how does it work?

Hi, I'm Vantee.

Today, you'll slide that grid over a picture by hand, and find its edges yourself.

## What is an edge?

Last time, a dial decided how adventurous the AI's next word would be.

Today, we're back to pictures. Remember episode one? A picture is a grid of numbers.

Here's the heart from episode one. One is white, and zero is black.

An edge is where the picture changes: from dark to bright, or from bright to dark.

Look at one row: a zero, then six ones, then a zero.

For each pixel, take its right neighbor, minus its left neighbor.

At the heart's left side: one minus zero is one. Not zero, so it's an edge!

Inside the heart: one minus one is zero. No change, no edge.

## A grid of nine numbers

One odd pixel could fool a single row. So let's check three rows at once.

Nine numbers: minus ones on the left, zeros in the middle, ones on the right.

Put it on top of the picture, over a three-by-three patch of pixels.

Multiply each pixel by the number on top of it. Then add up all nine.

That's just like our tiny decider: multiply, then add. The nine numbers are its weights.

Let's try it on the heart's lower left side.

The left column of pixels is all zeros. Minus one times zero is zero, three times.

The middle column gets times zero, so it always drops out.

The right column is one, one and zero. Times one, they stay one, one and zero.

Add all nine: two. Not zero, so it's an edge: dark on the left, bright on the right.

We write that two in a new grid, in the same spot.

Now slide the grid over to the heart's lower right side.

This time, the bright pixels are on the left: minus one, minus one, zero. Total: minus two.

Negative means bright on the left, dark on the right. The sign shows the direction.

## Your turn

Your turn! Here's a patch near the heart's left side. What number does the grid give?

Pause and multiply all nine, then comment your answer!

*(Pause and try it: 5 s countdown)*

Left column: one, one, zero. Times minus one: minus one, minus one, zero.

The middle column drops out. Right column: one, one, one. Times one, they stay ones.

Add them up: minus two plus three is one.

Only one row goes from dark to bright here, so it's a weak edge.

Got five? Then the minus signs went missing. Got eight? You added without multiplying.

And this little grid of nine numbers has a name: a filter.

Quick one! The filter sits in the middle of the heart, where every pixel is one.

Pause and predict: a big number, or zero? Then comment your guess!

*(Pause and try it: 5 s countdown)*

Zero! Minus three on the left, plus three on the right. They cancel out.

Same brightness on both sides means no change. And no change means no edge.

## The whole heart

Now slide the filter everywhere: one pixel at a time, row after row.

At the border, it hangs off the picture. We count the outside as black: zeros.

Every stop gives one number. Sixty-four stops make a new eight-by-eight grid.

Positive numbers glow green: dark to bright. Negative numbers glow amber: bright to dark.

Look! The heart's left side glows green, and its right side glows amber.

The biggest numbers, three and minus three, sit where the heart is widest.

But this filter only spots changes from left to right.

So turn the same nine numbers on their side, and it finds top and bottom edges.

Add up the sizes of both answers, and the heart's whole outline lights up.

## Real photo numbers

Now, a real photo. Here's our kitten from episode one, as twelve by twelve pixels.

Put the filter where the dark background meets the bright fur.

So it's just the right column minus the left: four hundred eighty-six minus fifty-two.

That's four hundred thirty-four. A huge number: a strong edge!

Now try the middle of the fur: four hundred eighty-nine minus five hundred two.

Minus thirteen. Close to zero, so there's almost no edge.

## The kitten's outline

Now the whole photo, shrunk to two hundred fifty-six pixels on each side.

Two filters each stop about sixty-five thousand times, with nine multiplications per stop.

That's over a million multiplications. A computer does them in a blink.

And out comes… the kitten's outline!

Ears, eyes, nose and whiskers glow: the places where the numbers change fast.

## Real image AIs

Real image AIs use filters too. Lots of them.

A famous image AI, built in two thousand twelve, had ninety-six filters in its first layer.

Each was eleven by eleven, across three colors: three hundred sixty-three numbers, not nine!

And here's the big difference: nobody typed those numbers in.

The AI learned them from about one point two million photos, by measuring and nudging.

Many of its filters ended up spotting edges at different angles. Others, blobs of color.

## Where it breaks

But one filter only sees a tiny patch. And an edge isn't a cat!

So image AIs stack layers of filters. Roughly: edges, then shapes, then parts like ears.

Real layers are messier than that. But each filter still just multiplies and adds.

## The math you used

Look at the math you just used.

Multiplying each pixel by a filter number, then adding all nine.

Negative numbers, whose sign showed the edge's direction. And subtracting: right minus left.

## Last video's challenge

Before we wrap up: last video's challenge!

In quarters, sun is two parts, moon one, star one. Square each part: four, one and one.

That's six parts in all. Sun gets four sixths, which is two thirds.

A is moon's new chance. B forgot to re-share. C left the dial alone. E is dial zero. It's D!

## Your challenge

Now here's your challenge!

A filter has minus one down its left column, zero down the middle, and one down its right column. It sits on a patch of pixels where every row, from left to right, reads ten, fifty, ninety. What number does it give? A, minus two hundred forty. B, eighty. C, two hundred forty. D, three hundred. Or E, four hundred fifty.

Comment your letter below. I'll reveal the answer in the next video!

## The big idea

So how does an AI find edges? It slides a tiny grid of numbers, multiplying and adding.

Next time: why one line isn't enough, and how layers of deciders fix it. Happy edge hunting!
