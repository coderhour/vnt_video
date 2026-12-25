# Double It, Triple It: How Many Divisors?

## The question

A marching band can line up in equal rows in exactly twenty ways.

Double the band, and there are only twenty-four.

A positive integer N has twenty positive divisors. Two N has twenty-four,

and three N has thirty. How many positive divisors does six N have?

Hi, I'm Vantee.

A divisor of N goes into it with nothing left over. For the band, it's a possible number of rows.

We don't know N. We only know three counts: twenty, twenty-four and thirty.

Our goal is how many divisors six N has. That's N doubled AND tripled.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Sort into rows

Let's start with a small number. Twelve has six divisors. Sort them by how many twos they use.

One and three use no twos. Two and six use one two. Four and twelve use two.

Each row is the row above it, times two. So all the rows have the same length.

Now double twelve. Twenty-four has one more two to use.

The old divisors all stay, and we get exactly one new row: eight and twenty-four.

Threes work the same way. So sort the divisors of N by how many threes they use.

Tripling N adds exactly one new row. The count goes from twenty to thirty, so that row holds ten.

All the rows match. So the twenty old divisors must make two rows of ten.

Now look at two N. Doubling gives no new threes, so it still has two rows.

It has twenty-four divisors in two equal rows. That's twelve in each row.

Now triple it. One more row of twelve joins in.

Twenty-four plus twelve is thirty-six. The answer is B!

## Solution 2: Count the choices

The second way counts choices. Say N is built from x twos, y threes, and maybe other primes.

A divisor can use zero twos, one two, and so on, up to all x. That's x plus one choices.

In the same way, the threes give y plus one choices. Say the other primes give k choices.

Any choice goes with any other, so we multiply. The total is twenty.

Doubling N changes only the twos. Their choices grow from x plus one to x plus two.

So x plus two over x plus one is twenty-four over twenty. That's six over five.

The choices went up by just one, from five to six. So x plus one is five.

Tripling changes only the threes. Thirty over twenty is three over two, so y plus one is two.

Five times two is ten. We need twenty, so k is two.

For six N, the twos have six choices, and the threes have three. The others still have two.

Six times three times two is thirty-six. It matches!

Here's a shortcut. Tripling N multiplied its count by three over two. Tripling two N does the same.

So take twenty-four times three over two. That's thirty-six again.

Let's test a real number. Two hundred forty has twenty divisors, and six times it has thirty-six.

When would you pick this one? When the question asks for the powers inside our number.

## Common traps

Choice A: thirty-four adds both gains to twenty. Four from doubling, and ten from tripling.

But six N has two more divisors. They use the extra two AND the extra three.

Choice C: forty is what you'd get if you multiplied the two gains, four times ten.

Choice D: forty-four is what you'd get if you added twenty and twenty-four.

But every divisor of N also divides two N. That sum counts them twice.

Choice E: forty-eight is what you'd get if tripling doubled the twenty-four.

That happens only when N has no threes. Our N already has one three.

## Your turn

Your turn! A new number N has twelve positive divisors.

Two N has sixteen, and five N has eighteen. How many does ten N have?

Pause the video and work it out!

*(Pause and try it: 5 s countdown)*

Sort by fives this time. Five N has six new divisors, so each row holds six.

That means the twelve original divisors make two rows of six.

Two N has sixteen divisors, still in two rows. That's eight in each row.

Times five adds one more row of eight. Sixteen plus eight is twenty-four!

## Recap

Multiply a number by a prime, and its divisors gain exactly one new row for that prime.

Divide the old count by that new row, and you know how many rows there were before.

See you at the next one!
