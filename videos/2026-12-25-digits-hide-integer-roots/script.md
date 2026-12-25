# Which 3-Digit Numbers Hide Integer Roots? | AMC 10 Algebra

## The question

Twelve times thirteen is one hundred fifty-six. That just solved one quadratic!

Here's an AMC 10-style question. A three-digit number has digits a, b, c, in that order.

For how many such numbers does a x squared, plus b x, plus c, equals zero have two integer roots?

The two roots may be equal.

Choice A: nineteen. Choice B: thirty-two. Choice C: forty-four. Choice D: fifty-one. Choice E: ninety.

Hi, I'm Vantee.

Take one hundred fifty-six. Its digits make x squared, plus five x, plus six, equals zero.

The roots are minus two and minus three. Both are integers, so this number counts!

The first digit can't be zero, but b and c can be.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: factor, then two cases

Welcome back! First, a detective question. Can a root be positive?

If x were positive, a x squared would be positive too. No digit is negative, so the total can't be zero.

So each root is zero or negative. Let's call the roots minus u and minus v.

Then our quadratic is a, times x plus u, times x plus v.

Multiply out and match. We get b equals a times the sum, u plus v.

And c equals a times the product, u times v. So a divides both b and c!

Case one: c is zero. Then x is in both terms, so one root is zero.

The other root is minus b over a. It's an integer exactly when b is a multiple of a.

When a is one, b can be any digit, zero through nine. That's ten numbers.

When a is two, b has five choices. When a is three, four choices. When a is four, three choices.

When a is five through nine, b is zero or a itself. Five times two is ten more.

Ten plus five plus four plus three plus ten is thirty-two numbers.

Case two: c is not zero. Now u and v are both positive. Let's keep u the smaller, or equal.

Start with a equals one. The sum and the product must both be at most nine.

If u is one, then v can be one through eight. That's eight pairs.

If u is two, v can be two, three or four. If u is three, v can only be three. That makes twelve pairs.

When a is two, doubling must stay at most nine. So the sum and product are at most four: four pairs.

When a is three, they're at most three. Only two pairs fit.

When a is four, the sum and product are at most two. Only one and one fit, for the number four hundred eighty-four.

From a equals five on, even one plus one is too big. Five times two is ten, and that's not a digit.

Twelve plus four plus two plus one is nineteen numbers.

Thirty-two plus nineteen is fifty-one. The answer is choice D!

## Solution 2: put in x = 10

Now, how did twelve times thirteen solve a quadratic? Put in ten for x!

We get one hundred a, plus ten b, plus c. That's the three-digit number itself!

So our number is a, times ten plus u, times ten plus v.

Twelve is ten plus two, and thirteen is ten plus three. So the roots are minus two and minus three!

One warning: nothing may carry. In twelve times fifteen, two times five is ten, and ten isn't a digit.

With a equals one, ten times ten through nineteen gives ten numbers with no carrying.

Eleven times eleven through eighteen gives eight. Twelve times twelve, thirteen or fourteen gives three.

Thirteen times thirteen is the last one. That's twenty-two starters!

Every other number is a starter times the first digit, still with no carrying.

To double, every digit must be at most four. Nine starters work.

To triple, at most three: six starters. For a equals four, at most two: four starters.

For five through nine, only one hundred and one hundred ten work. That's ten more.

Twenty-two, nine, six, four and ten add up to fifty-one again!

Factoring works even for bigger coefficients. Pick the ten trick when a, b and c are digits.

## Common traps

Choice A, nineteen, leaves out every number where c is zero. But zero is an integer root too!

Choice B, thirty-two, leaves out every number where c is not zero.

Choice C, forty-four, is thirty-two plus twelve. It stops case two after a equals one.

Choice E, ninety, is what you'd get by counting every number that ends in zero.

But two hundred thirty gives a root of minus three over two. That's not an integer.

## Your turn: a variant

Your turn! Same question, but now each digit is at most six. How many numbers work?

Pause here, and watch those digits!

*(Pause and try it: 5 s countdown)*

Go back to our twenty-two starters. With digits at most six, fourteen of them survive.

To double, digits must be at most three: six starters. To triple, at most two: four starters.

For four, five and six, only one hundred and one hundred ten work. That's six more.

Fourteen plus six plus four plus six is thirty numbers!

## Recap

Factor first. The leading digit must divide the other two digits.

Then count the cases. Don't forget the case where c is zero.

Happy solving!
