---
title: Why a GPU
dek: A CPU finishes one thing quickly. A GPU finishes a very large number of things together. Almost everything else follows from that choice.
hero: cpugpu
quiz:
  - q: "95% of your program can run in parallel. What is the most any GPU can speed it up?"
    a: "20 times. The remaining 5% still runs one step at a time, and 1 / 0.05 = 20."
  - q: "A kernel does 2 calculations for each byte it reads, on an H100. What limits it?"
    a: "Memory. It can reach 2 × 3.35 = 6.7 trillion calculations a second, out of a peak of 1,979 trillion. It needs about 591 per byte to be limited by arithmetic."
  - q: "Why does a GPU need thousands of threads when it has fewer lanes than that?"
    a: "To have somebody ready while others wait. Memory takes hundreds of cycles to answer. The spare threads fill the time."
ten: |
  A sports car can carry two people very fast. A train is slower, but it carries a thousand. If one friend wants to visit, send the car. If the whole town wants to go, send the train.

  A computer has both. The CPU is the car. The GPU is the train. Pictures and AI need millions of small sums done at once, so they take the train.
try: "Time yourself writing the numbers 1 to 40. Now share the job: you and three friends write ten each. It is faster, but probably not four times faster. Where did the time go? Somebody had to say who writes what."
src: [amdahl, roofline, hopper-wp, pmpp, alexnet]
---
## Two ways to spend the same silicon

Every chip designer has a budget of transistors. A CPU designer spends most of it on making *one* sequence of instructions finish soon. The core guesses which way a branch will go. It runs instructions out of order, and keeps a large cache so that data is close.

A GPU designer assumes something different: that there are always thousands of similar things to do. Then guessing is pointless. When one group of threads has to wait, switch to another. The transistors saved on guessing become arithmetic units.

Neither is better. They answer different questions. *How soon will this one finish?* is called **latency**. *How many will finish this second?* is called **throughput**.

<div class="lab" data-lab="race"></div>

Two costs appear in that lab, and beginners tend to forget both. Work has to **travel** to the GPU, and it has to be **big enough** to fill it. For ten thousand items the CPU has finished before the GPU begins.

## The part that will not split

Gene Amdahl pointed out in 1967 that the part of a program you cannot parallelise sets a hard limit on the whole.

<div class="eq">speed-up = 1 / ( (1 − p) + p / s )<small>p is the share that can be parallel, s is how much faster that share runs</small></div>

Take p = 0.95. With a thousandfold speed-up on the parallel part, the program runs 19.6 times faster. With an infinitely fast GPU it reaches 20. The last 5% is now all that matters.

In practice the stubborn part is rarely the mathematics. It is loading files, building batches in Python, copying to the GPU and waiting for a result to come back. [Chapter 6](05_optimization_stack.md) starts there for that reason.

There is a kinder way to look at it. People rarely use a faster computer to do the same work sooner. They do *more* work. A bigger model has the same few lines of serial code and vastly more multiplication, so the serial share shrinks.

## The hierarchy, from the top

Learn these five names now. The rest of the guide uses them on every page.

- **GPU.** The whole chip. An H100 has 132 working SMs.
- **SM**, streaming multiprocessor. A small self-contained processor with its own schedulers, registers and fast memory.
- **Warp.** 32 threads that always execute the same instruction together.
- **Thread.** One stream of your code working on one piece of data.
- **Lane.** The hardware slot in which one thread’s instruction is carried out. NVIDIA’s marketing name is “CUDA core”. It is an arithmetic unit, not a core in the CPU sense.

On an H100 each SM can keep 64 warps of 32 threads resident. That is 132 × 64 × 32 = **270,336 threads** on the chip at once, sharing 16,896 lanes. Sixteen threads for every lane sounds wasteful. It is what lets the chip stay busy while most of them wait for memory.

## The question that matters most

A multiplication on a modern GPU is almost free. Getting the two numbers to the multiplier is not. So the most useful thing you can know about a piece of code is how many calculations it does for every byte it reads. This ratio is its **operational intensity**.

<div class="eq">reachable speed = min( peak arithmetic, memory speed × intensity )</div>

Plot that and you get a sloping line that meets a flat one. Its authors called it the **roofline**.

<div class="lab" data-lab="roof"></div>

Adding two long vectors does one addition for every twelve bytes moved. It lives far down the slope, and will run at well under 1% of the peak on any GPU ever built. Multiplying two large matrices reuses each number many times, so it reaches the flat roof.

This explains several things that otherwise look like separate facts:

- **Training is limited by arithmetic.** It multiplies big matrices.
- **Generating text for one person is limited by memory.** Each new token reads the entire model and uses each weight once.
- **Batching helps.** Reading the weights once and using them for sixty people multiplies the intensity by sixty.
- **Smaller number formats help twice.** Fewer bytes to fetch, and simpler multipliers.

## When not to use one

A GPU is a poor choice when the work is small, when each step depends on the last, when the code follows pointers through memory, or when every item takes a different path. Compilers, databases with small queries and most web servers are happiest on a CPU.

It is a good choice when the same operation applies to a great deal of data that sits in neat rows. In 2012 three researchers in Toronto noticed that neural networks fit that description and trained one on two gaming cards. The network was AlexNet. The next ten chapters are about what the industry did next.
