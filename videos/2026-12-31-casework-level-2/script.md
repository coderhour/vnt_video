# AMC 10 Core Strategy: Casework, Level 2

## The strategy

Three dice. How often is one number the product of the other two?

Two hundred sixteen rolls. Only two cases!

Hi, I'm Vantee.

Today's strategy is casework, level two. Casework means you split a count into small cases, then add them.

What's new: pick the split that kills the most cases, split again inside a case, and count twins once.

## When to use it

Signal one: several rules at once, like a multiple of five, all digits different, with a given sum.

Signal two: one thing controls the rest, like the smallest die. Change it, and the count changes.

Signal three: nobody is special. Every kid, or every corner, follows the same rules. Expect equal cases!

## How it works

Step one: choose the split. Ask the question that leaves the fewest cases alive.

Step two: cross out the dead cases, the ones where some rule must break.

Step three: find twins, cases that work exactly the same way. Count one, then multiply.

Step four: does the count still change inside a case? Split that case again. Then add everything.

Let's try it. A red and a blue counter go on two different squares of a three-by-three board.

They can't touch, not even corner to corner. How many ways?

Red has nine squares. Nine cases? No, only three kinds: center, corner, and side.

Center: red touches every other square. Blue has nowhere to go. Dead!

Corner: red touches three squares, so blue has five. Four corner twins: four times five is twenty.

Side: red touches five squares, so blue has three. Four side twins: four times three is twelve.

Twenty plus twelve: thirty-two ways!

Why can we trust this? Red sits on exactly one square, so every way lands in exactly one case.

And why are the corners twins? Turn the board, and one corner becomes another.

Every way in one case turns into exactly one way in the other. So the counts must be equal.

## Example 1: the last digit

Example one. How many four-digit multiples of five have four different digits that add up to twenty-six?

The signal: several rules at once. So which digit should we split by?

The first digit has nine options. The last digit has only two: zero or five. Split there!

Say it ends in zero. The other three add up to at most nine plus eight plus seven, twenty-four. Dead!

So it ends in five. The other three digits are different, none is a five, and they add up to twenty-one.

With a nine, the other two make twelve: eight and four. Nine and three, or seven and five, repeat a digit.

Without a nine, the biggest three are eight, seven and six. That's exactly twenty-one!

So there are two groups of three, and each can be written in six orders. Two times six is twelve numbers!

## Example 2: three dice

Example two is contest-style. Roll a red, a white and a blue die. That makes two hundred sixteen different rolls.

In how many of them is one number equal to the product of the other two?

Pause the video and try it.

*(Pause and try it: 5 s countdown)*

The signal: one thing controls the rest. Split by the smallest number.

If it's three or more, any two dice multiply to at least nine. Dead! So the smallest is one or two.

Case one: the smallest is a one. Multiplying by one changes nothing, so the other two dice must match.

Are we done? Not yet. Split again: are all three dice ones, or not?

All ones is just one roll. If not, it's a one and a pair: twos, threes, fours, fives or sixes.

That's five pairs, and the one can be on any of the three dice. Fifteen rolls. With all ones, sixteen.

Case two: the smallest is a two. Two times two is four. Two times three is six. After that, it's too big.

Split again. Two, two, four has a repeat, so three rolls. Two, three, six are all different, so six. Nine rolls.

Sixteen plus nine is twenty-five. The answer is D!

Choice A, sixteen, stops after case one.

B, twenty-two, gives two, three, six only three rolls. But three different numbers can go in six orders.

C, twenty-four, forgets the roll with all ones.

E, twenty-seven, counts all ones three times. Swap two ones, and it's still the same roll.

## Example 3: the rabbit schedule

Example three is a challenge. Nora, Omar, Ruby and Theo feed the class rabbit, Monday to Thursday.

Two of them go each day. Each friend goes on exactly two days, and no pair goes together twice.

How many different schedules are there?

Pause the video and try it.

*(Pause and try it: 5 s countdown)*

The signal: nobody is special. All four friends follow the same rules, so look for twins.

Monday has six possible pairs. Swap some names, and one pair becomes another. Six twins!

So say it's Nora and Omar on Monday. We'll count that one case, and multiply by six at the end.

Now Tuesday. Ask one question: how many of Monday's pair come back? Both? Same pair again. Dead!

One comes back: Nora or Omar, with Ruby or Theo. Two times two: four twins. Say it's Nora and Ruby.

Now Nora is finished. Theo still needs both days left: once with Omar, once with Ruby.

Either one can be first. Two ways, times four twins, is eight.

None comes back: then Tuesday is Ruby and Theo. Now everyone needs one more day.

Wednesday can be any of the four unused pairs. The other two friends go on Thursday, and they're a new pair too.

Eight plus four is twelve. Times six for Monday: seventy-two schedules. The answer is C!

Choice A, twelve, forgets Monday's six twins.

B, thirty-six, forgets Tuesday's four twins: two plus four is six, times six.

D, eighty-four, lets an old pair come back on Wednesday: six ways there, not four.

E, ninety, drops the pair rule completely. Then Tuesday can even copy Monday.

## Common traps

Three traps. Trap one: false twins. On our board, corners and sides look alike: four of each.

But eight times five is forty, and that's wrong. From a side, blue has three squares, not five.

Trap two: a special rule can break twins. Cut one corner off the board, and put red on a side.

Next to the missing corner, blue still has three squares. On the other two sides, blue has only two.

Trap three: cases aren't always equally likely. For our dice, eight of the fifty-six number groups work.

But the chance isn't eight out of fifty-six. All ones is one roll. Two, three, six is six rolls. Count rolls!

Also, learn when NOT to use casework. Roll four times, and a six shows up at least once? That's four cases.

No six at all is just one. Count that and subtract: that's complementary counting.

## Pro tips

Two quick tips. Can't find a good split? Look for the thing with the fewest options.

Tip two: check with a different split. Sort our twelve numbers by the first digit.

Four, six, seven and nine give two numbers each, and eight gives four. Eight plus four is twelve. It matches!

## Last video's challenge

Before we wrap up: last video's challenge!

Three states: call the average minutes left x from the ground, y from stair one, and z from stair two.

From stair two, it's done half the time, and back on the ground half the time. So z is one plus half of x.

From stair one: y is one, plus half of x, plus half of z. That's three halves, plus three fourths of x.

From the ground: x is one, plus half of x, plus half of y. So y is x minus two, and x is fourteen. The answer is D!

## Your challenge

Now here's your challenge!

Raise x squared minus five x plus five to the power x squared minus four x minus twelve. For how many integers x is the result one?

Comment your letter below. I'll reveal the answer in the next video!

## Summary

To sum up. The signals: several rules at once, one thing that controls the rest, or nobody is special.

The steps: choose the split that kills the most cases, and cross out the dead ones.

Count one twin, then multiply. If the count still changes inside a case, split again. Then add.

Split smart, and count twins once! Keep hunting for twins, and see you next time!
