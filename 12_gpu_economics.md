---
title: What it costs
dek: A GPU hour has a price. A useful GPU hour has a different one. Most of the savings lie between the two.
quiz:
  - q: "You own GPUs that cost $1.50 per clock hour and use them 30% of the time. What does a useful hour cost?"
    a: "$1.50 / 0.3 = $5.00. At that rate, renting at $3.92 is cheaper."
  - q: "A GPU rents for $4 an hour and makes 2,000 tokens a second. What do a million tokens cost?"
    a: "$4 / (2,000 × 3,600) × 1,000,000 = about $0.56."
  - q: "Chip B costs twice as much per hour as chip A and is three times faster on your job. Which is cheaper?"
    a: "B. Cost per job is price divided by speed: 2/3 of A’s."
ten: |
  Suppose you buy a bicycle and ride it once a year. Each ride was very expensive! Your friend rides the same bicycle every day, so each ride costs almost nothing.

  Computers for AI are the same. They cost a lot, so the clever thing is to keep them busy. If you only need one now and then, borrow it.
try: "Choose something at home that cost a lot. Guess how many times it has been used and divide the price by that number. Which thing in your home was the best bargain?"
src: [price-aim, price-cfg, price-lambda, q3, gb200-doc, nv-blackwell]
---
## Prices this winter

GPU prices move weekly, and the same chip can differ threefold between sellers. These were on-demand list prices in late 2026:

<div class="tw" markdown="1">

| GPU | Per GPU per hour | Source |
|---|---|---|
| H100 | median $3.92 | AIMultiple index |
| H100, large sellers | $4.39 to $6.16 | ComputingForGeeks, late November |
| B200 | $7.69 to $8.60 | ComputingForGeeks, late November |
| B200 in reserved clusters | $8.87 | Lambda’s price page |

</div>

One thing may surprise you. The H100 is four years old, and it is not cheap. As long as demand exceeds supply, old chips hold their price.

Three other prices are attached to each of these. **Reserved** capacity, for a year or more, costs less. **Spot** capacity costs much less, and can be taken away with a few minutes’ notice. And **leaving**: moving data out of a cloud is charged by the gigabyte.

## Rent or buy

<div class="lab" data-lab="own"></div>

The curve is steep on the left. A machine that is used one hour in ten is ten times as expensive as it looks. Teams overestimate their own use, because they remember the busy weeks.

Electricity is a smaller share than most people expect. The purchase dominates. This is why owners run chips flat out, and why an idle GPU is the most expensive kind.

What the lab leaves out can decide the matter: the people who look after the machines, the months until delivery, the network and storage, and what the chips will fetch when you sell them.

## The number that counts

Nobody wants GPU hours. They want a trained model or an answer. So convert.

<div class="lab" data-lab="tokens"></div>

<div class="eq">$ per million tokens = $ per hour ÷ (tokens per second × 3,600) × 1,000,000</div>

Now you can compare a dear, fast chip with a cheap, slow one. It also shows where the savings are. Haggling might bring the rent down by a fifth. Batching, small numbers and prefix caching can multiply throughput several times. The last three are free.

Output tokens usually cost several times more than input tokens, on every price list. The reason is in [chapter 1](01_gpu_fundamentals.md): reading a prompt is limited by arithmetic, and writing the answer is limited by memory.

## The company’s side

In the quarter that ended in October 2026, NVIDIA reported revenue of $115.8 billion, 103% more than a year before. Data centres brought in $107.6 billion of that, and the largest cloud companies about $60.1 billion. It expected about $130 billion in the next quarter.

Such figures carry a risk that is worth understanding, whichever side you are on. More than half comes from a few customers, and every one of them is designing its own chips. [The next chapter](13_asics_and_competitors.md) is about those.

## Seven ways to spend less

1. **Turn things off.** Idle notebooks are the most common waste.
2. **Pick the smallest model that passes your tests.** It beats every other item here.
3. **Match the chip to the limit.** If memory speed is what you lack, buy memory speed and not petaflops.
4. **Batch.** Use the cheaper batch tier for work that can wait until tomorrow.
5. **Use spot capacity for training**, with checkpoints every few minutes.
6. **Quantise.** FP8 at least.
7. **Measure cost per result**, put it on a chart and look at it every week.
