---
title: Formula Images
order: 7
description: Turn a formula you keep getting wrong into a small scene that shows what each part does. With full examples from calculus and chemistry.
---

# Formula Images

Turn a formula you keep getting wrong into a small scene. Each part of the scene does what that part of the formula does. Then solve a problem with it, because the problem is part of the technique.

**On this page:** [before you make a picture](#before-you-make-a-picture) · [calculus example](#example-1-calculus) · [find the part you miss](#find-the-part-you-miss) · [steps](#steps) · [practice on your notes](#practice-on-your-own-notes) · [when not to use it](#when-not-to-use-it) · [chemistry example](#example-2-chemistry) · [reading list](#reading-list)

## Why use it

On a closed-book test, one swapped sign gives you a wrong answer even when you understand the problem. Reading the formula again doesn't tell you which way the sign goes. A good scene does, because it gives you a reason for the sign.

## Before you make a picture

Pictures are for the few formulas you keep missing. Most formulas don't need one. Do these first:

1. **Learn what it means.** Say what each symbol stands for and when the formula is true.
2. **Look for a pattern.** If the formula belongs to a family, one rule may give you several formulas at once. See [chunking](/techniques/chunking/).
3. **Practice.** Write the formula from memory, then use it on a problem. Do it again on another day.

If you still miss the same spot, make a picture for that spot. In [two experiments with chemistry concepts](/evidence/#formula-images), testing yourself worked about as well as making memory aids and took about half the time.

## How it works

Say you need the area of a rectangle, base times height.

- **Not a formula image:** a basketball bounces off a hat, for *b* and *h*. It gives you two letters, but not what to do with them.
- **A formula image:** you cover a floor with square tiles. The base tells you how many tiles fit in a row, and the height tells you how many rows. Now you can see why you multiply.

Picture what the parts **do**, not what the letters look like. Letters change from book to book, and they can mislead you. In a [study of middle school students](/evidence/#formula-images), more of them misread an expression when *c* stood for the price of a cake than when the letter was *x*. Some took *c* to mean the cake itself.

Memory teachers [Harry Lorayne and Jerry Lucas](https://www.penguinrandomhouse.com/books/103600/the-memory-book-by-harry-lorayne-and-jerry-lucas/) do turn letters and signs into pictures, and link them in order. That can hold the order, but it won't tell you why a sign is minus.

These questions help you find what a part does:

| In the formula | Ask |
|---|---|
| Two things multiplied | What happens if one of them doubles? What if it's zero? |
| Something on the bottom of a fraction | What is being shared, and who shares it? |
| A plus or minus sign | Does this part push the answer up or down? |
| A square or a root | Why does this number count twice, or less than you'd expect? |

## Example 1: calculus

### What you're learning

A *derivative* tells you how fast something is changing right now. The derivative of *f* is written *f*′ and read "f prime." A *quotient* is one thing divided by another. The **quotient rule** gives you the derivative of a quotient:

> <math display="block" style="font-size: 1.35em"><msup><mrow><mo>(</mo><mfrac><mi>f</mi><mi>g</mi></mfrac><mo>)</mo></mrow><mo>′</mo></msup><mo>=</mo><mfrac><mrow><msup><mi>f</mi><mo>′</mo></msup><mo>·</mo><mi>g</mi><mo>−</mo><mi>f</mi><mo>·</mo><msup><mi>g</mi><mo>′</mo></msup></mrow><msup><mi>g</mi><mn>2</mn></msup></mfrac></math>
>
> **In words:** the derivative of the top times the bottom, minus the top times the derivative of the bottom, all divided by the bottom squared.

**When it's true:** *f* and *g* both have derivatives at that point, and *g* isn't zero there.

**The common error:** swapping the two parts on top. That flips the sign of your answer.

### The scene

You're laying a rectangular lawn, and you always use all the grass you have. *f* is how much grass you have. *g* is how wide the lawn is. So *f* divided by *g* is **how long the lawn is**. How fast is that length changing?

<figure class="drawing">
<svg viewBox="0 0 400 250" role="img" aria-label="A rectangular lawn, seen from above. Its width is g and its length is f divided by g. A new strip runs down the whole right side, where the lawn got wider. Another new strip runs along the bottom end, where the lawn got longer."><rect x="90" y="30" width="180" height="140" fill="none" stroke="currentColor" stroke-width="3"/><g fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="6 4"><rect x="270" y="30" width="28" height="140"/><rect x="90" y="170" width="180" height="26"/></g><g fill="currentColor" font-size="16"><text x="180" y="20" text-anchor="middle">width g</text><text x="80" y="105" text-anchor="end">length f / g</text><text x="180" y="105" text-anchor="middle">grass f</text><text x="308" y="96">wider:</text><text x="308" y="116">uses grass</text><text x="180" y="218" text-anchor="middle">longer: gets what's left</text></g></svg>
</figure>

1. **More grass arrives.** That's *f*′. If nothing else changes, the lawn gets **longer**.
2. **The lawn gets wider.** That's *g*′. The new strip down the side is as long as the lawn, *f* / *g*. So it uses up (*f* / *g*) · *g*′ of the grass.
3. **The rest goes on the end.** What's left is *f*′ − (*f* / *g*) · *g*′. The end is *g* wide, so divide by *g* to get the extra length.
4. **Tidy it up.** Multiply the top and bottom by *g*, and you have the rule.

If the side strip needs more grass than arrives, you take some off the end, and the lawn gets **shorter**.

Now each part has a reason:

- **The part with *f*′ is plus,** because more grass makes a longer lawn.
- **The part with *g*′ is minus,** because the side strip uses up grass.
- **The bottom is squared,** because you divide by the width twice: once to find the length, and once to spread what's left along the end.
- ***g* can't be zero,** because a lawn with no width can't hold any grass.

This is the picture for [the product rule](#the-product-rule), used backward. [CLP-1 Calculus](https://clp.math.uky.edu/clp1/sec_proof_arith_deriv.html), a free textbook, gets the rule the same way, without the lawn.

### Try it with numbers

You have 12 square feet of grass, and the lawn is 4 feet wide, so it's 3 feet long. Right now, grass is arriving at 2 square feet a minute, and the lawn is getting 1 foot wider a minute.

- **Top:** 2 · 4 − 12 · 1 = 8 − 12 = −4
- **Bottom:** 4² = 16
- **Answer:** −4 / 16 = −0.25

The lawn is getting shorter by a quarter of a foot per minute. That makes sense: the side strip needs 3 square feet a minute, and only 2 arrive. The missing 1 comes off the end, which is 4 feet wide. With the top swapped, you'd get +0.25, and the lawn would be getting longer. The scene tells you that's wrong.

The answer is the speed at this moment. One minute later the lawn is 14 / 5 = 2.8 feet long, a drop of 0.2 and not 0.25, because the speed keeps changing as the lawn gets wider.

### Use it on a problem

Find the derivative of x² / (3x + 1).

1. **Top:** *f* = x², so *f*′ = 2x.
2. **Bottom:** *g* = 3x + 1, so *g*′ = 3.
3. **Top of the answer:** 2x · (3x + 1) − x² · 3 = 6x² + 2x − 3x² = 3x² + 2x
4. **Bottom of the answer:** (3x + 1)²

> <math display="block" style="font-size: 1.35em"><mfrac><mrow><mn>3</mn><msup><mi>x</mi><mn>2</mn></msup><mo>+</mo><mn>2</mn><mi>x</mi></mrow><msup><mrow><mo>(</mo><mn>3</mn><mi>x</mi><mo>+</mo><mn>1</mn><mo>)</mo></mrow><mn>2</mn></msup></mfrac></math>
>
> **In words:** 3x squared plus 2x, all divided by the square of 3x plus 1.

This is true wherever 3x + 1 isn't zero, so x can't be −1/3.

**Check the rule on something easy.** When x isn't zero, x³ / x is just x², and you know its derivative is 2x. The rule gives (3x² · x − x³ · 1) / x². That's 2x³ / x², which is 2x. It works.

### Check yourself

1. You have 20 square feet of grass, and the lawn is 5 feet wide. Grass arrives at 3 square feet a minute, and the lawn gets 1 foot wider a minute. How fast is its length changing?
2. The width stays the same, so *g*′ = 0. What does the rule turn into, and does the scene agree?

**Answers:** (1) (3 · 5 − 20 · 1) / 5² = −5 / 25 = −0.2. The lawn is getting shorter by 0.2 of a foot per minute. (2) It becomes *f*′ · *g* / *g*², which is *f*′ / *g*. The scene agrees: all the new grass goes on the end, which is *g* wide.

## Find the part you miss

A picture should protect the exact spot where you go wrong. When you write a formula in your notes, add the common error beside it. The error tells you what the picture has to show. Say why the wrong version looks right, and why it isn't.

### The square of a sum

- **Formula:** (a + b)² = a² + 2ab + b²
- **When it's true:** for any numbers.
- **Common error:** leaving out 2ab.
- **The picture has to show the two extra strips.** A square garden has sides of length *a*. Each side grows by *b*. The garden gains two long strips, each with an area of *a* · *b*, and a small corner, *b*². The cut-up square is [Euclid's](https://mathcs.clarku.edu/~djoyce/java/elements/bookII/propII4.html); the garden is ours.
- **Easy check:** if a and b are both 1, (1 + 1)² is 4. Without 2ab, you'd get 2.

### The product rule

- **Formula:** (*f* · *g*)′ = *f*′ · *g* + *f* · *g*′
- **When it's true:** when *f* and *g* both have derivatives at that point.
- **Common error:** writing *f*′ · *g*′.
- **The picture has to show two changes, added.** A rectangle is *f* wide and *g* tall. As it gets wider, it gains a strip on the side: *f*′ · *g*. As it gets taller, it gains a strip along the top: *f* · *g*′. The corner where the strips meet is too tiny to count.
- **Easy check:** x · x has the derivative 1 · x + x · 1 = 2x. The wrong version gives 1.

### The standard error of a mean

This tells you how much an average would vary from one sample to the next. Here, σ (sigma) is how spread out the individual values are, and n is how many are in your sample.

- **Formula:** standard error = σ / √n
- **When it's true:** when each value is picked independently, at random, from the same population.
- **Easy to miss:** you divide by the square root of n, not by n.
- **The picture has to show the root.** A wave as high as σ rolls toward n people standing in a square block. Only the front row splits it. With 9 people the block is 3 by 3, so you divide by 3.
- **Easy check:** if n is 1, your "average" is just one value, so the standard error is σ. To cut it in half, you need four times as many people, because that doubles the front row.

The block only helps you remember the root. When you add up n values, some highs and lows cancel, so the total's spread is only √n times σ. The average is that total divided by n, and √n · σ / n is [the same as σ / √n](https://onlinestatbook.com/2/sampling_distributions/samp_dist_mean.html).

## Steps

1. **Copy the formula from your course materials.** Check every sign, exponent and symbol.
2. **Say it in words.** Say what each symbol means, its units, and when the formula is true.
3. **Circle the part you get wrong.** Look at old homework if you aren't sure.
4. **Push each part.** Finish this sentence: "If this goes up, the answer goes ___, because ___."
5. **Find a small situation that behaves the same way,** such as laying a lawn, filling a room or pushing on a wall. Give the part you circled its own action.
6. **Try to break it.** Push one part to zero, or to something huge, and see if the scene and the formula agree. Then swap two parts of the formula. If the scene still seems fine, it isn't protecting you yet.
7. **Close your notes.** Run the scene, write the formula, and check it symbol by symbol.
8. **Test an easy case** where you already know the answer. If the formula has units, check that both sides match.
9. **Solve a real problem with it now,** and a different one tomorrow.

Make your own scene when you can. In [experiments with chemistry facts](/evidence/#link-method), people who made up their own memory aids remembered more than people who were given someone else's. The [link method](/techniques/link-method/#steps) page gives the other side.

## Practice on your own notes

Set aside about 20 minutes, for **one** formula.

1. Look through old homework and quizzes for a formula you've missed more than once. Circle the exact part you missed.
2. Write what each symbol means and when the formula is true. If you can't, go back to your textbook first.
3. Do the "if this goes up" sentence for each part.
4. Write your scene in two sentences, or sketch it.
5. Turn the page over. Write the formula, then check every symbol.
6. Solve one homework problem that uses it.

Then make three [retrieval cards](/templates/retrieval-card/): one asks for the formula, one asks when it's true, and one gives a problem that uses it. Put the common error on the back of the problem card.

**Tomorrow,** start with a problem and not with the scene. **In a few days,** mix it with problems that need other formulas, so you also practice choosing. [Interleaving](/techniques/interleaving/) shows how. Once you can write the formula without the scene, you can let the scene go.

## Common mistakes

- **You learn it wrong.** A missed minus sign, well remembered, costs you every time. Check the formula before you make the scene.
- **You leave out the conditions.** "*g* isn't zero" is part of the rule. Put it in the scene, like the lawn with no width.
- **You treat the scene as a proof.** It's a memory aid. The proof is in your textbook.

## Without pictures

The "if this goes up" sentences work with no picture at all. You can also:

- **Say it as a phrase.** Many students learn the quotient rule as "low d-high minus high d-low, over low squared." *Low* is the bottom, *high* is the top, and *d* means "the derivative of."
- **Use your hands.** For the product rule, hold up two fists. Open one and close it, then open the other. Say the matching part each time.
- **Rebuild it.** Learn where the formula comes from, and practice working it out. Here are [four steps for the quotient rule](/student-resources/sierra-college/calculus-1/#rebuild-the-quotient-rule).

## When not to use it

- **You get a formula sheet.** Ask your instructor. If you do, practice choosing the right formula.
- **You can work it out in seconds.** If you know V = I · R, you can get I = V / R as long as R isn't zero. Learn one formula, not three.
- **You don't know what the symbols mean yet.** Get help with the idea first.
- **You have a whole family of similar formulas.** Use [chunking](/techniques/chunking/) to find the pattern. Make a picture only for the one you still miss.
- **You're short on time.** Test yourself and do problems.

## Example 2: chemistry

This one is optional. It shows a formula where the common error is a unit, not a sign.

### What you're learning

The **ideal gas law** connects four things you can measure about a gas:

> <math display="block" style="font-size: 1.35em"><mi>P</mi><mo>·</mo><mi>V</mi><mo>=</mo><mi>n</mi><mo>·</mo><mi>R</mi><mo>·</mo><mi>T</mi></math>
>
> **In words:** pressure times volume equals the number of moles, times the gas constant, times the temperature.

- ***P*, pressure:** how hard the gas pushes on each bit of the walls.
- ***V*, volume:** how much space the gas has.
- ***n*, moles:** how much gas there is. A mole is a fixed, very large number of particles.
- ***T*, temperature in kelvin:** how much energy of motion the particles have, on average. Kelvin is Celsius plus 273.15.
- ***R*, the gas constant:** a fixed number that makes the units agree. It's 0.08206 when you use liters, atmospheres, moles and kelvin.

**When it's true:** it's a model of a perfect gas. Real gases follow it closely at low pressure, as long as they aren't too cold.

**The common error:** using Celsius.

### The scene

A bounce house is full of kids. The kids are the gas particles. *P* is how hard they thump each bit of the walls, and *V* is the size of the house. *n* is how many kids there are, and *T* is how much energy they have. *R* never changes, so nothing in the scene acts it out. Don't leave it out of the formula, and remember that its number depends on which units you use.

| What happens | In the scene | In the formula |
|---|---|---|
| The house shrinks to half its size | The same kids hit each bit of the walls twice as often | *V* halves, so *P* doubles |
| Twice as many kids get in | Twice as much thumping | *n* doubles, so *P* doubles |
| The kids get twice the energy, and the walls can stretch | The house swells to twice its size | *T* doubles in kelvin, so *V* doubles |
| The kids have no energy at all | No thumping | *T* = 0, so *P* = 0 |

In each row, everything the row doesn't mention stays the same.

The last row is why you need kelvin. Zero kelvin means the kids have no energy to give. Zero Celsius is only the point where water freezes, and the kids are still running. If you put 0 °C into the formula as *T* = 0, you'd get no pressure at all, as if the air stopped pushing on a freezing day.

### Use it on a problem

How much space does 0.500 mol of gas take up at 25 °C and 1.00 atm?

1. **Change to kelvin:** 25 + 273.15 = 298.15 K
2. **Solve for the volume:** *V* = *n* · *R* · *T* / *P*
3. **Put in the numbers:** 0.500 · 0.08206 · 298.15 / 1.00 = 12.2 L

If you forget step 1 and use 25, you get about 1.03 L, which is far too small.

### Check yourself

1. You heat a gas in a sealed steel tank. What happens to the pressure, and why?
2. A gas goes from 20 °C to 40 °C, and its pressure stays the same. Does its volume double?

**Answers:** (1) It goes up. The walls can't move, so kids with more energy thump them harder and more often. (2) No. In kelvin, it goes from 293.15 to 313.15, so the volume grows by only about 7%.

## How good is the evidence?

It's thin. We found no study that tests scenes like these on college formulas.

- **Children and teenagers:** stories that act out math rules helped in small studies. Masachika Nakane, a school principal in Japan, developed this kind of story. In one study, 8-year-olds learned fraction rules through a story about joggers and a swimming pool. We read about it in a later review, not in the original. In another, 13- and 14-year-olds with learning disabilities in math kept their gains longer with stories than with copying the steps.
- **College students:** in one small calculus study, an arrow *diagram* helped students use the chain rule. That's a picture, but not a scene. In a [survey of 1,323 statistics students](/evidence/#formula-images), the memory aids they could remember weren't always the ones they could use on a problem. That's why step 9 has you solve one.

Spreading practice over several days has better support. For testing yourself, the evidence in math is thinner: a [2025 review](/evidence/#retrieval-practice) combined seven studies and found a small gain that could be chance. The [Evidence page](/evidence/#formula-images) has the sources.

To see whether a scene helps you, pick two formulas you keep missing. Make a scene for one and only practice the other, for the same amount of time. Test both a week later.

## Reading list

### Free to read

- [Visualizing the chain rule and product rule](https://www.3blue1brown.com/lessons/chain-rule-and-product-rule/), Grant Sanderson, 3Blue1Brown. Video and text. It shows the product rule as a growing rectangle, like the one in our product rule section.
- [How to Understand Derivatives: The Product, Power & Chain Rules](https://betterexplained.com/articles/derivatives-product-power-chain/), BetterExplained. Everyday meanings for each rule.
- [How to Think About the Product and Quotient Rules](https://www.themathdoctors.org/how-to-think-about-the-product-and-quotient-rules/), The Math Doctors. Compares the "low d-high" phrase with other ways to keep the order straight, and shows where the rules come from.
- [Using Math in Physics: Anchor Equations](https://arxiv.org/abs/2011.12761), Edward Redish. Why it helps to know a few basic equations well. It's written for physics teachers.
- [Uses of Mnemonics in Educational Settings](https://www.jstage.jst.go.jp/article/psysoc/45/2/45_2_69/_pdf/-char/en) (PDF), Emmanuel Manalo. A research review. Pages 72 to 75 describe the math stories, with fractions as bugs and numbers as warriors.
- [Ultra Memory](https://www.youtube.com/watch?v=cPdqhDxuitM&t=4462s), Bob Kittell, 1990. A free video. Physics formulas start at 1:14:22. They picture the words, not what each part does.

### Books to buy

- [A Mind for Numbers](https://www.penguinrandomhouse.com/books/314056/a-mind-for-numbers-by-barbara-oakley-phd/), Barbara Oakley. How to study math and science, by an engineering professor. Chapter 14 shows how to find the hidden meaning in an equation.
- [Your Memory: How It Works and How to Improve It](https://www.hachettebookgroup.com/titles/kenneth-l-higbee-phd/your-memory/9780738212975/), Kenneth Higbee. By a psychologist who studied math stories like these. It mentions them only briefly.

### Learn more about the examples

We checked the formulas in these free textbooks. The scenes, numbers and problems are our own.

- Product and quotient rules: [Calculus Volume 1, section 3.3](https://openstax.org/books/calculus-volume-1/pages/3-3-differentiation-rules), OpenStax
- Standard error: [Introductory Statistics 2e, section 7.1](https://openstax.org/books/introductory-statistics-2e/pages/7-1-the-central-limit-theorem-for-sample-means-averages), OpenStax
- Ideal gas law: [Chemistry 2e, section 9.2](https://openstax.org/books/chemistry-2e/pages/9-2-relating-pressure-volume-amount-and-temperature-the-ideal-gas-law), OpenStax
