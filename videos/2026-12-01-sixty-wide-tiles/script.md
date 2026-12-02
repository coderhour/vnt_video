# Ten Largest Square Tiles, Side Sixty | AMC 8-Style Level 5

## The question

Ravi's rectangle takes exactly ten giant square tiles. Guess how long it is!

Hi, I'm Vantee.

Here's today's AMC 8-style puzzle. A rectangle is n by sixty, where n is a whole number.

It's covered exactly by the largest possible identical square tiles, with whole-number sides.

Exactly ten tiles are used. What is the sum of all possible values of n?

Thirty, one hundred eighty, six hundred thirty, seven hundred fifty, or seven hundred eighty?

Largest possible tiles means the tile side is the biggest number that divides both n and sixty.

That's their greatest common factor. Find every n that gives exactly ten tiles, then add them.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split the ten

Welcome back! Say x tiles fit along the side of length n, and y tiles along the sixty side.

Ten tiles in all, so x times y equals ten.

One more fact: x and y share no common factor except one.

If they did, tiles would merge: if both were even, every two by two block makes a bigger square.

Let's make a list. Ten splits as one times ten, two times five, five times two, or ten times one.

No pair shares a factor bigger than one, so all four splits can work. Let's turn each one into n.

First, y is one: one tile fits across sixty, so the tile side is sixty.

Then x is ten, and n is ten times sixty, six hundred.

Next, y is two: the tile side is thirty.

Then x is five, so n is five times thirty, one hundred fifty.

When y is five, the tile side is twelve. Then x is two, so n is two times twelve, twenty-four.

When y is ten, the tile side is six. Then x is one, so n is just six.

Let's add them. Six plus twenty-four is thirty.

One hundred fifty plus six hundred is seven hundred fifty.

Thirty plus seven hundred fifty. The sum of all possible values of n is

Seven hundred eighty! That's choice E.

## Solution 2: use the area

Here's another way: count area. Call the tile side d. Ten tiles, each d by d, cover n by sixty.

So sixty times n equals ten times d squared. Divide both sides by ten: six n equals d squared.

So d squared is a multiple of two and of three. That means d itself is a multiple of six.

And the side d must divide sixty, so the tiles fit across it exactly.

The factors of sixty that are multiples of six: six, twelve, thirty, sixty.

Now n is d squared over six. Thirty-six over six is six.

One hundred forty-four over six is twenty-four.

Nine hundred over six is one hundred fifty. Three thousand six hundred over six is six hundred.

The same four values! And each one's greatest common factor with sixty really is d.

When would you pick this one? When the tile count is given, area finds every tile size fast.

## Common traps

Choice B: one hundred eighty. That's six plus twenty-four plus one hundred fifty.

It leaves out six hundred.

Six hundred is easy to miss: each tile is the full sixty by sixty, ten in one long row.

Choice C: six hundred thirty. That's six plus twenty-four plus six hundred.

That leaves out one hundred fifty, the case with thirty by thirty tiles.

Choice A: thirty. That's what you'd get if you only kept n smaller than sixty.

Six plus twenty-four.

Choice D: seven hundred fifty. That's what you'd get if you only kept n bigger than sixty.

## Your turn: an n by 24 rectangle

Your turn! An n by twenty-four rectangle is covered by the largest possible square tiles.

Exactly four tiles are used. What is the sum of all possible values of n?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## n by 24: the answer

Four splits as one times four, two times two, or four times one.

Two times two fails: both are even. Those four tiles would make one bigger square.

With y equal to one, the tile side is twenty-four, and n is four times twenty-four, ninety-six.

With y equal to four, the tile side is six, and n is just six.

Ninety-six plus six. The sum is

One hundred two!

## Recap

The big idea: split the tile count into two factors whose only common factor is one.

Turn each split back into a tile size and a length, then add up every n you found.

Pick a new tile count tonight, and hunt down every length. Keep stepping!
