# More 1s Than 0s in Base 2

## The question

The tempting answer is one hundred twenty-eight, exactly half. It's wrong!

The ones get a secret head start. Let's find it.

Here's the full question. Take the positive integers less than two hundred fifty-six.

How many have more ones than zeros when written in base two?

Hi, I'm Vantee.

Base two uses only ones and zeros. Each place is worth double the place to its right.

So thirteen is eight plus four plus one. Three ones, one zero: thirteen counts!

Twelve has two ones and two zeros. That's a tie, so twelve does NOT count.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by length

Let's sort the numbers by length. Below two hundred fifty-six, there are at most eight digits.

A number never starts with zero. So the first digit is always one!

Every other place is free: zero or one. Our job is to choose where the zeros go.

And the zeros must stay under half of the digits.

One digit: there's just the number one. That's one way.

Two digits: a single zero would tie. So no zeros at all, and that's one way.

Three digits: no zeros is one way. One zero has two places to go. That's three in total.

Four digits: two zeros would tie, so one zero at most. One plus three is four.

Five digits can have up to two zeros, in four free places.

No zeros: one way. One zero: four ways.

Two zeros: four places for the first, three for the second. That's twelve.

But swapping the two zeros changes nothing. So we cut it in half: six ways.

One plus four plus six is eleven.

Six digits: still two zeros at most, now in five free places. One plus five plus ten is sixteen.

Seven digits can have up to three zeros, in six free places.

For three zeros, six times five times four is one hundred twenty.

Each trio of places got counted in six orders. So divide by six: twenty ways.

One plus six plus fifteen plus twenty is forty-two.

Eight digits: three zeros at most, with seven free places. The same counting gives sixty-four.

Now add up all eight lengths.

The total is one hundred forty-two. That's choice D!

## Solution 2: flip the digits

Here's a faster way: let's flip digits! There are two hundred fifty-five numbers in all.

Keep the first one, and flip every free digit. Eighteen turns into twenty-nine.

Flip again, and we're back at eighteen. So these two are partners.

Eighteen has more zeros among its other digits. Even with the first one, it doesn't count.

But its partner has more ones there, so it does count. In pairs like this, exactly one counts!

What if the other digits tie? Look at five and six.

The first digit breaks the tie, so BOTH count. There's the secret head start!

Let's count those ties. They need an even number of free places: zero, two, four or six.

The number one has no free places. Zero against zero is a tie, so that's one.

The others are two, six and twenty. We counted those before! The sum is twenty-nine.

That leaves two hundred twenty-six numbers. Half of them count: one hundred thirteen.

One hundred thirteen plus twenty-nine is one hundred forty-two. It matches!

Pick this way when flipping digits swaps the two sides.

## Common traps

Choice B, one hundred twenty-eight, is half. But the first digit is always one, so the match isn't fair.

Choice C, one hundred forty-one, forgets the number one. One is more than zero, so it counts!

Choice A, ninety-three, is what you'd get if you filled every number up to eight digits.

Then seven gets five extra zeros in front, and it looks like a loser. Those zeros aren't really there!

Choice E, one hundred sixty-three, adds the same extra zeros, and then counts the ties too.

## Your turn: a variant

Your turn! Now take the positive integers less than sixty-four.

How many have more ZEROS than ones in base two?

Comment your answer, then pause and work it out!

*(Pause and try it: 5 s countdown)*

Now there are at most six digits, and the first one works against us.

With one or two digits, the zeros can't win.

Three digits: just the number four. Four digits: just the number eight.

Five digits need three or four zeros in four free places. Four plus one is five ways.

Six digits need four or five zeros in five free places. Five plus one is six ways.

One plus one plus five plus six is thirteen!

## Recap

Sort by length. The first digit is always one, so only choose the places after it.

And watch out for ties!

You have got this!
