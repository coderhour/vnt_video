# 10 Balls, 4 Boxes: Can You Count the Ways? | AMC 10 Counting

## The question

The tempting answer is thirty-four. It's wrong, and one small word is why.

Ten identical balls are put into four boxes, numbered one to four.

Each box gets at most four balls, and box one gets more balls than box two.

In how many ways can this be done?

Is it twenty-eight, thirty-four, forty, fifty-six or sixty-eight?

Hi, I'm Vantee.

The balls are identical, so all that matters is how many balls each box gets.

Here's one way: box one gets four, box two gets one, box three gets two, and box four gets three.

At most four means four is okay, but five is too many. And a box may stay empty.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Split the boxes into teams

Welcome back! Let's make two teams: boxes one and two, and boxes three and four.

There are ten balls, and a team can hold eight at most. So each team needs at least two.

That means the first team holds anywhere from two to eight balls. Let's make a table.

Say the first team has two balls. Box one must be ahead, so only two and zero works. One way.

The other team has eight balls: four and four. One way too. One times one is one.

Next, the first team has three balls: three and zero, or two and one. Two ways.

The other team has seven: four and three, or three and four. No rule there, so both count.

Each way for the first team goes with each way for the other team. Two times two is four.

Four balls: four and zero, or three and one. Two ways. Two and two is a tie, so it's out.

The other team has six: four and two, three and three, or two and four. Two times three is six.

Five balls: four and one, or three and two. The other five can split four ways. Two times four is eight.

Six balls: only four and two. The other four can split five ways. One times five is five.

Seven balls: only four and three. The other three can split four ways. One times four is four.

Eight balls: four and four. That's a tie, so zero ways.

Now add the table: one plus four plus six plus eight plus five plus four. Altogether, that's…

Twenty-eight ways! The answer is choice A.

## Solution 2: Count all, then swap

Here's another way. Forget the box one rule for now, and count every way that fits.

Four boxes with four spaces each make sixteen spaces. Ten hold balls, so six stay empty.

Let's share out the empties instead! Line up all six of them, with three dividers.

The dividers cut the row into four piles, one for each box. That's nine spots in the row.

Choose three spots for the dividers: nine times eight times seven, over three times two times one, is eighty-four.

But a box has only four spaces, so it can't have five empties or more. Let's take those out.

Give one box five empties. One is left, and it can go to any of the four boxes. Four bad ways.

Any of the four boxes could be too empty, so that's sixteen. Two at once would need ten empties.

Eighty-four minus sixteen is sixty-eight ways that fit.

Now bring the rule back. Sometimes boxes one and two tie, so let's take out the ties.

One ball each leaves eight for the other team: one way. Two each leaves six: three ways.

Three each leaves four: five ways. Four each leaves two: three ways.

Zero each won't work, because ten balls can't fit in the other two boxes. So there are twelve ties.

Sixty-eight minus twelve is fifty-six. In each of those, box one or box two is ahead.

Swap those two boxes' balls, and a box one win becomes a box two win. So the wins split evenly.

Half of fifty-six is twenty-eight. It matches!

When would you pick this one? When you can swap two boxes and every other rule still holds.

## Common traps

Choice B, thirty-four, is half of sixty-eight, with the ties still inside. But a tie is not MORE!

Choice C, forty, is what you'd get if you let the ties count: twenty-eight plus twelve.

Choice D, fifty-six, takes out the ties but never halves. Box two is ahead in half of those.

Choice E, sixty-eight, forgets the rule about boxes one and two.

## Your turn: a variant

Your turn! Now eight identical balls go into four boxes, and each box gets at most THREE.

Box one still gets more balls than box two. In how many ways can this be done?

Pause and work it out, then comment what you got!

*(Pause and try it: 5 s countdown)*

Four boxes with three spaces each make twelve spaces. Eight hold balls, so four stay empty.

Four empties and three dividers make seven spots. Choose three of them: thirty-five ways.

A box can't have all four empties. That's one bad way for each box. Thirty-five minus four is thirty-one.

One each leaves six: one way. Two each leaves four: three ways. Three each leaves two: three ways.

That's seven ties. Thirty-one minus seven is twenty-four, and half of that is…

Twelve ways!

## Recap

The big idea: count every way that fits, take out the ties, then take half of what's left.

Half is fair, because every box one win can be swapped into a box two win.

You have got this!
