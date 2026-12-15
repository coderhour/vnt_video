# 144 Dots, One Line: Does It Hit Two? | AMC 10 Probability

## The question

The tempting answer here is seventeen over thirty-six.

It's backwards. It counts exactly the wrong dots.

A point x, y is picked at random. Both x and y are whole numbers from one to twelve.

That's one hundred forty-four dots on a grid, all equally likely.

Draw the line from zero, zero through the chosen dot.

What's the chance this line passes through at least one other dot?

Hi, I'm Vantee.

Let's call a dot good if its line hits another dot, and lonely if it doesn't.

We want the number of good dots, over one hundred forty-four.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Which dots line up?

Let's test the dot four and six. Four and six share a factor of two.

Divide both by two. The line moves in steps of two across, three up.

It stops at two, three, at four, six, at six, nine, and at eight, twelve. So four, six is good.

Now test five, eight. They share no factor, so the step is five, eight itself.

Eight over five can't be written with smaller whole numbers. So no dot fits in between.

The next stop, ten, sixteen, is off the grid. So five, eight is lonely.

So a dot is good if either of two things is true.

One: x and y share a factor. Divide it out, and you get a smaller dot on the line.

Two: x and y are both six or less. Double them, and the new dot still fits.

Lonely means no shared factor, and a number seven or more, which doubles past twelve.

## Solution 1: Count the good dots

First, the six by six corner box. Every dot there doubles and stays on the grid.

That's thirty-six good dots.

Outside the box, a dot needs a shared factor. Let's sort these dots into L-shaped rings.

Ring seven holds the dots whose bigger number is seven: two arms and a corner.

On each arm, the other number goes from one to six. None of them shares a factor with seven.

Only the corner, seven, seven, does. One good dot.

Ring eight: two, four and six on each arm, plus the corner. Seven good dots.

Ring nine: three and six on each arm, plus the corner. Five.

Ring ten: two, four, five, six and eight on each arm, plus the corner. Eleven.

Ring eleven: only the corner. One.

Ring twelve: from one to eleven, all but one, five, seven and eleven share a factor.

That's seven per arm, plus the corner: fifteen.

Add up the rings: forty good dots outside the box.

Thirty-six plus forty gives seventy-six good dots in all.

The chance is seventy-six over one hundred forty-four, which is nineteen over thirty-six.

## Solution 2: Count the lonely dots

Now flip it, and count the lonely dots on the same rings.

This time the other number must share NO factor with the ring number. Corners never count.

Ring seven: one to six, so six. Ring eight: the odd numbers, so four.

Ring nine: all but three and six, so six. Ring ten: one, three, seven and nine, so four.

Ring eleven: one to ten, so ten. Ring twelve: one, five, seven and eleven, so four.

That's thirty-four on each arm. Two arms make sixty-eight lonely dots.

One hundred forty-four minus sixty-eight is seventy-six. Same answer!

When would you pick this one? When the bad cases follow one simple rule.

## Common traps

Seventeen over thirty-six is the sixty-eight lonely dots. It answers the opposite question.

One over two is seventy-two dots. That's what you'd get if only dots up to five could double.

But six doubles to twelve, and twelve is still on the grid.

Seven over twelve is eighty-four dots: you'd get it by forgetting ring twelve's eight lonely dots.

Twenty-three over thirty-six is ninety-two dots. That's sixteen more good dots than there are.

And look past the dot, too. Three, five has nothing before it, but six, ten comes after it.

## Your turn

Your turn. Same question, but x and y go from one to ten. That's one hundred dots.

What's the chance now? Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Now dots up to five can double, so lonely dots live on rings six to ten.

Lonely numbers per arm: two, six, four, six and four. That's twenty-two.

Two arms make forty-four lonely dots, so fifty-six are good.

The chance is fifty-six over one hundred, which is fourteen over twenty-five.

## Recap

The dots on a line through zero, zero are equal steps of its smallest dot.

So a dot has company if it shrinks to a smaller dot, or doubles and still fits.

You have got this!
