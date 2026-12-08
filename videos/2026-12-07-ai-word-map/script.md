# How Does AI Turn Words Into Numbers? | The Math Behind AI

## Math with words?

Puppy, minus dog, plus cat. What could that equal?

It sounds silly. But AI really can do math with words.

Hi, I'm Vantee.

Today, you'll put words on a map, and solve that puzzle by hand.

## Spelling won't work

Last time, we saw that a picture is just numbers to a computer.

Words are trickier. Say a chat app reads: I have a pet, blank.

Cat fits. Truck doesn't. How can a computer tell, using only numbers?

Could it use the spelling? Let's test that.

Cat and car differ by just one letter. But they mean totally different things!

Cat and kitten look really different. Yet they mean nearly the same thing.

So spelling won't help. The computer needs numbers for MEANING.

## A map of words

Here's the trick: put every word on a map, a coordinate plane.

Going across: is it a machine or an animal? Zero is machine, ten is animal.

Going up: how big is it? Zero is tiny, ten is huge.

A cat is an animal, and small. So cat goes at nine, two.

Nine across, then two up. Across always comes first.

A kitten is even smaller: nine, one. A dog is bigger: nine, four.

An elephant is huge: nine, nine.

Now the machines. Bike at one, three. Car at one, six. Truck at one, nine.

Now look. Cat and car, one letter apart, are on opposite sides of the map!

Cat and kitten sit right next door.

On a good word map, close in meaning means close on the map.

Words that fit I have a pet sit here: animals, and not too big.

Truck is far away, in the machine corner. So our map tells them apart!

Your turn! A new word lands at one, eight. Which word is its nearest neighbor?

Pause and find it, then comment your answer!

*(Pause and try it: 5 s countdown)*

One across, then eight up.

Truck is one square away. Car is two. So truck is the nearest.

It's on the machine side. The new word is bus!

Careful: swap the numbers, and eight, one lands next to kitten!

A word's list of numbers like this has a name. We call it an embedding.

## Puppy minus dog plus cat

Now, back to our puzzle. It needs a new map, with two new directions.

Going across: cat-like or dog-like? Zero is all cat, ten is all dog.

Going up: how old? Babies are low, grown-ups are high.

Dog is at nine across, seven up. Puppy, a baby dog, is at nine across, three up.

And cat is at one, seven.

Puppy minus dog means: what's the move from dog to puppy?

Subtract each coordinate. Nine minus nine is zero. Three minus seven is negative four.

So the move is zero across, four down. It turns a grown-up into a baby.

Plus cat means: make the same move, starting from cat. Where do you land?

Pause and work it out, then comment your answer!

*(Pause and try it: 5 s countdown)*

Start at cat: one, seven. Move zero across, four down.

One plus zero is one. Seven minus four is three.

We land at one, three. And who lives there?

A kitten! Our kitten from the first map!

Puppy minus dog plus cat equals kitten. You just did math with words!

On this map, grown-up to baby is the same move for both animals.

## Real word maps

Real AI systems build word maps like this too, just much bigger.

In 2013, a team of scientists made a program called word two vec that builds word maps.

Their paper describes a famous example: king, minus man, plus woman.

Leaving out king, man and woman, the closest word is queen!

Their maps don't use just two directions. They use hundreds!

The AI learns those directions by itself, from huge amounts of text.

We picked two directions we can name. The AI's directions usually have no simple names.

One honest limit: maps like this one only have spots for words they've seen.

A made-up word, like flurbo, has no spot yet. So the map can't help.

## The math you used

Look at all the math you just used.

The coordinate plane, with every point an ordered pair: across first, then up.

Moves, by subtracting and adding coordinates. Even a negative number!

It's the same math from your math class. And AI uses it on words!

## Last video's challenge

Before we wrap up: last video's challenge!

Ten times ten is one hundred pixels. But one hundred forgets the colors!

Each pixel has three numbers: red, green and blue. One hundred times three is three hundred.

Twenty and thirty add instead of multiply. One thousand multiplies ten three times. It's D!

## Your challenge

Now here's your challenge!

On a word map, big is at three, nine, and small is at three, one. Tall is at six, eight. Make the move from big to small, starting at tall. Where do you land? A, zero, negative eight. B, six, zero. C, negative two, eight. D, six, sixteen. Or E, three, one.

Comment your letter below. I'll reveal the answer in the next video!

## The big idea

So how does AI handle words? Each word gets a spot, and close meanings sit close.

Next time: how does AI measure how close two things are? See you there!
